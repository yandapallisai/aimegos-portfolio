import * as THREE from 'three';
import { mulberry32 } from '../../utils/random';

// Shaders for the Ember & Edge night camp. Everything is drawn procedurally and
// shares one set of uniforms: one wind, one fire light, one moon.

export const FIRE_POS = [-0.4, -0.75, 0];

// Random values baked into a small tiling texture: one lookup per noise sample
// instead of hashing four corners for every pixel.
function noiseTexture() {
  const rnd = mulberry32(99);
  const data = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < data.length; i++) data[i] = rnd() * 256;
  const t = new THREE.DataTexture(data, 256, 256);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function createUniforms() {
  return {
    uNoise: { value: noiseTexture() },
    uTime: { value: 0 },
    uWind: { value: 0.3 }, // current wind strength, signed (+ blows right)
    uDrift: { value: 0 }, // distance the air has travelled, for mist and smoke
    uFire: { value: 0.8 }, // fire light, flickers
    uHeight: { value: 0.7 }, // flame height
    uSparks: { value: 0.4 },
    uMist: { value: 0.8 },
    uStars: { value: 0.6 },
    uMoon: { value: new THREE.Vector2(16.7, 2) },
  };
}

const UNIFORMS = /* glsl */ `
  uniform float uTime, uWind, uDrift, uFire, uHeight, uSparks, uMist, uStars;
`;

const NOISE = /* glsl */ `
  uniform sampler2D uNoise;
  float hash(vec2 p){ return texture2D(uNoise, (floor(p) + .5)/256.).r; }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3. - 2.*f);
    return texture2D(uNoise, (i + f + .5)/256.).r;
  }
  float fbm(vec2 p){
    float a = .5, s = 0.;
    for(int i=0;i<4;i++){ s += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.7; a *= .5; }
    return s / .9375;
  }
`;

// Gusts travel across the camp, so plants bend one after another.
const WIND = /* glsl */ `
  vec3 bend(vec3 p, vec2 root, float h, float flex){
    float gust = .6 + .4*sin(uTime*.7 - root.x*.35 + root.y*.2) + .22*sin(uTime*1.9 - root.x*.9);
    vec2 w = vec2(uWind*gust, uWind*.25*sin(uTime*1.1 + root.x));
    w += .14*vec2(sin(uTime*1.3 + root.x*3.), cos(uTime*1.1 + root.y*3.))*(.35 + abs(uWind));
    float k = h*h*flex;
    p.xz += w*k;
    p.y -= dot(w, w)*k*.15;
    return p;
  }
`;

const LIGHT = /* glsl */ `
  const vec3 FIRE_P = vec3(${FIRE_POS.map((v) => v.toFixed(2)).join(',')});
  const vec3 MOON_D = vec3(.22, .72, -.66);
  vec3 lit(vec3 alb, vec3 n, vec3 p, float through){
    vec3 L = FIRE_P - p;
    float d2 = dot(L, L);
    float nd = dot(n, L) / sqrt(d2 + .0001);
    float f = max(nd, 0.) + through*max(-nd, 0.) + .12;
    vec3 fire = vec3(1., .36, .085) * uFire * f * 9. / (1. + d2*.55);
    float m = max(dot(n, MOON_D), 0.) + through*.35;
    vec3 moon = vec3(.30, .46, .52) * (.10 + .30*uStars) * m;
    return alb * (fire + moon + vec3(.028, .040, .042));
  }
  vec3 haze(vec3 col, float dist){
    float k = 1. - exp(-pow(max(dist - 7., 0.)*.058, 1.35) * (.75 + .5*uMist));
    return mix(col, vec3(.0075, .0125, .0135)*(1. + uMist*.5), k);
  }
`;

function shader(U, { vertex, fragment, uniforms = {}, ...opts }) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, ...uniforms },
    vertexShader: UNIFORMS + vertex,
    fragmentShader: UNIFORMS + fragment,
    ...opts,
  });
}

const OUT = '\n#include <colorspace_fragment>\n';

/* ---------- Sky: night gradient, stars, soft moon ---------- */
export const skyMaterial = (U) =>
  shader(U, {
    depthWrite: false,
    vertex: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragment: `${NOISE} varying vec2 vP; uniform vec2 uMoon;
      float stars(vec2 p, float s, float keep){
        vec2 g = p*s, i = floor(g); float h = hash(i);
        if (h < keep) return 0.;
        vec2 o = vec2(hash(i+3.1), hash(i+7.7))*.6 + .2;
        float tw = .65 + .35*sin(uTime*(1.+h*3.) + h*90.);
        return smoothstep(.13, .0, length(fract(g)-o)) * tw * (h-keep)/(1.-keep);
      }
      void main(){
        float y = clamp((vP.y + 8.)/24., 0., 1.);
        vec3 col = mix(vec3(.010,.021,.020), vec3(.0024,.0030,.0045), smoothstep(0.,.85,y));
        float band = fbm(vec2(vP.x*.09 + vP.y*.13, vP.y*.1 - vP.x*.05) + 4.);
        col += vec3(.006,.013,.011)*smoothstep(.45,.85,band)*uStars;
        float s = stars(vP, 1.15, .72)*1.0 + stars(vP+31., 2.3, .80)*.6 + stars(vP+77., .5, .80)*1.1;
        float d = length(vP - uMoon);
        float clear = smoothstep(1.2, 5., d);
        col += vec3(.82,.9,1.)*s*uStars*(.35+.65*y)*clear*.95;
        // Moon: pale disc with faint seas, and a halo in the damp air.
        float disc = smoothstep(1.32, 1.24, d);
        float seas = .78 + .35*fbm((vP - uMoon)*2.2 + 9.);
        float m = .35 + .5*uStars;
        col += vec3(.86,.84,.74)*disc*seas*m*.62;
        col += vec3(.20,.25,.25)*(exp(-d*.75)*.20 + exp(-d*.22)*.05)*m;
        gl_FragColor = vec4(col, 1.); ${OUT}
      }`,
  });

/* ---------- Far tree line, drawn as misty silhouettes ---------- */
export const ridgeMaterial = (U, { seed, tone, top }) =>
  shader(U, {
    transparent: true,
    depthWrite: false,
    uniforms: { uSeed: { value: seed }, uTone: { value: new THREE.Vector3(...tone) }, uTop: { value: top } },
    vertex: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragment: `${NOISE} varying vec2 vP; uniform float uSeed, uTop; uniform vec3 uTone;
      void main(){
        float x = vP.x + uSeed*17. + uWind*.10*sin(uTime*.8 + vP.x*.4)*smoothstep(0.,5.,vP.y);
        float crowns = fbm(vec2(x*.28, uSeed))*3.4;
        float leaves = fbm(vec2(x*1.9, vP.y*1.7))*1.5 + noise(vec2(x*7., vP.y*6.))*.42;
        float h = uTop - 2.6 + crowns + leaves;
        float a = smoothstep(h+.05, h-.10, vP.y);
        float low = smoothstep(4., -1., vP.y);
        vec3 col = uTone*(.55 + .7*fbm(vec2(x*2.,vP.y*2.)));
        col = mix(col, vec3(.012,.020,.021), low*(.35 + .45*uMist));
        gl_FragColor = vec4(col, a); ${OUT}
      }`,
  });

/* ---------- Ground ---------- */
export const groundMaterial = (U) =>
  shader(U, {
    vertex: `attribute float aBank; varying float vBank; varying vec3 vP, vN; varying float vD;
      void main(){ vBank = aBank; vP = position; vN = normal; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragment: `${NOISE}${LIGHT} varying float vBank; varying vec3 vP, vN; varying float vD;
      void main(){
        vec2 p = vP.xz;
        float a = fbm(p*1.7), b = fbm(p*7.), g = noise(p*34.);
        float e = .05;
        vec3 n = normalize(vN + vec3(b - fbm((p+vec2(e,0.))*7.), 0., b - fbm((p+vec2(0.,e))*7.))*4.2);
        vec3 soil = mix(vec3(.050,.030,.016), vec3(.13,.085,.045), b);
        vec3 moss = mix(vec3(.014,.026,.009), vec3(.055,.080,.022), b*g*1.6);
        vec3 alb = mix(soil, moss, smoothstep(.40,.62,a));
        // Fallen leaves, trodden ash by the fire, wet stones along the creek.
        alb = mix(alb, vec3(.22,.12,.04), step(.90, noise(p*13.+4.))*.6);
        float r = length(p - FIRE_P.xz);
        alb = mix(vec3(.035,.030,.028)*(.6+b), alb, smoothstep(.75, 1.9, r + a*.5));
        alb = mix(alb, vec3(.045,.045,.042)*(.4+g), (1.-smoothstep(.75,1.25,vBank))*.85);
        vec3 col = lit(alb, n, vP, 0.);
        gl_FragColor = vec4(haze(col, vD), 1.); ${OUT}
      }`,
  });

/* ---------- Creek: ripples that reflect the fire, the moon and the tents ---------- */
export const waterMaterial = (U) =>
  shader(U, {
    vertex: `varying vec3 vP, vCam; varying float vD;
      void main(){ vP = position; vCam = (inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragment: `${NOISE}${LIGHT} varying vec3 vP, vCam; varying float vD;
      float ripple(vec2 p){ return fbm(vec2(p.x*1.6 + uTime*.42, p.y*3.6 + sin(uTime*.3)*.2)) + .45*noise(vec2(p.x*7. + uTime*1.3, p.y*13. - uTime*.5)); }
      float glow(vec3 ro, vec3 rd, vec3 c, vec3 s){ // how close a reflected ray passes to a soft light
        vec3 o = (c - ro)/s, d = normalize(rd/s); float t = max(dot(o,d), 0.); vec3 q = o - d*t; return exp(-dot(q,q));
      }
      void main(){
        vec2 p = vP.xz; float e = .03, h = ripple(p);
        vec3 n = normalize(vec3((h - ripple(p+vec2(e,0.)))*1.1, 1., (h - ripple(p+vec2(0.,e)))*1.5 + .0001));
        n = normalize(mix(vec3(0.,1.,0.), n, .34));
        vec3 V = normalize(vP - vCam), R = reflect(V, n); R.y = abs(R.y);
        float fres = .06 + .94*pow(clamp(1. - dot(-V, n), 0., 1.), 4.);
        vec3 col = vec3(.0035,.0065,.0065);
        float fl = glow(vP, R, vec3(FIRE_P.x, FIRE_P.y + .35*uHeight, FIRE_P.z), vec3(.50, .95*max(uHeight,.3), .7));
        col += vec3(2.3,.78,.15)*fl*uFire*(.28 + fres);
        col += vec3(.55,.30,.11)*(glow(vP, R, vec3(-3.4,-.6,-6.5), vec3(1.5,1.,1.)) + glow(vP, R, vec3(2.5,-.6,-7.5), vec3(1.4,1.,1.)))*(.12+fres)*.5;
        col += vec3(.26,.34,.36)*pow(clamp(dot(R, normalize(vec3(.16,.22,-1.))), 0., 1.), 46.)*uStars*(.15+fres);
        col += vec3(.016,.024,.026)*fres;
        gl_FragColor = vec4(haze(col, vD), 1.); ${OUT}
      }`,
  });

/* ---------- Bamboo canes (instanced) ---------- */
export const caneMaterial = (U) =>
  shader(U, {
    vertex: `${WIND} attribute vec3 aRoot; attribute vec4 aDim; attribute vec2 aLean;
      varying vec3 vP, vN; varying float vH, vSeed, vD, vSide;
      void main(){
        float h = (position.y + .5)*aDim.x; vH = h; vSeed = aDim.z;
        float node = abs(fract(h*1.9 + vSeed*7.) - .5)*2.;
        float r = aDim.y*(1. - .55*h/aDim.x)*(1. + .16*smoothstep(.90,1.,node));
        vec3 p = aRoot + vec3(position.x*r + aLean.x*h*h*.1, h, position.z*r + aLean.y*h*h*.1);
        p = bend(p, aRoot.xz, h, .0075);
        vP = p; vN = vec3(normal.x, 0., normal.z); vSide = normal.x;
        vec4 mv = modelViewMatrix*vec4(p,1.); vD = -mv.z; gl_Position = projectionMatrix*mv;
      }`,
    fragment: `${NOISE}${LIGHT} varying vec3 vP, vN; varying float vH, vSeed, vD, vSide;
      void main(){
        float node = abs(fract(vH*1.9 + vSeed*7.) - .5)*2.;
        float ring = smoothstep(.93,.97,node);
        float streak = noise(vec2(vSide*9. + vSeed*40., vH*1.2));
        vec3 alb = mix(vec3(.070,.105,.026), vec3(.23,.20,.062), vSeed*.75 + streak*.25);
        alb *= .55 + .6*streak;
        alb = mix(alb, vec3(.35,.31,.17), ring*.7);
        alb *= 1. - .5*smoothstep(.985,1.,node);
        gl_FragColor = vec4(haze(lit(alb, normalize(vN), vP, .05), vD), 1.); ${OUT}
      }`,
  });

/* ---------- Leaves on canes and branches (instanced) ---------- */
export const leafMaterial = (U) =>
  shader(U, {
    side: THREE.DoubleSide,
    vertex: `${WIND} attribute vec3 aRoot, aPos; attribute vec4 aLeaf; attribute float aFlex;
      varying vec3 vP, vN; varying float vSeed, vD, vT;
      void main(){
        float flutter = sin(uTime*(3.+aLeaf.w*4.) + aLeaf.w*60.)*(.06 + .28*abs(uWind));
        float a = aLeaf.x + uWind*.25, b = aLeaf.y + flutter;
        mat3 yaw = mat3(cos(a),0.,-sin(a), 0.,1.,0., sin(a),0.,cos(a));
        mat3 pit = mat3(1.,0.,0., 0.,cos(b),sin(b), 0.,-sin(b),cos(b));
        mat3 m = yaw*pit;
        vec3 p = aRoot + aPos + m*(position*aLeaf.z);
        p = bend(p, aRoot.xz, aPos.y, aFlex);
        vP = p; vN = m*vec3(position.x*1.5, 1., .15); vSeed = aLeaf.w; vT = position.z;
        vec4 mv = modelViewMatrix*vec4(p,1.); vD = -mv.z; gl_Position = projectionMatrix*mv;
      }`,
    fragment: `${LIGHT} varying vec3 vP, vN; varying float vSeed, vD, vT;
      void main(){
        vec3 alb = mix(vec3(.030,.062,.014), vec3(.125,.150,.034), vSeed);
        alb = mix(alb, vec3(.26,.17,.05), step(.93, vSeed)*.8);
        alb *= .7 + .5*vT;
        gl_FragColor = vec4(haze(lit(alb, normalize(vN), vP, .75), vD), 1.); ${OUT}
      }`,
  });

/* ---------- Grass and ferns (instanced meshes) ---------- */
export const plantMaterial = (U, { dark, light }) =>
  shader(U, {
    side: THREE.DoubleSide,
    uniforms: { uDark: { value: new THREE.Vector3(...dark) }, uLight: { value: new THREE.Vector3(...light) } },
    vertex: `${WIND} attribute float aFlex; varying vec3 vP, vN; varying float vT, vD, vSeed;
      void main(){
        vec4 q = instanceMatrix*vec4(position,1.); vec2 root = instanceMatrix[3].xz;
        vec3 p = bend(q.xyz, root, aFlex, .34);
        vP = p; vN = mat3(instanceMatrix)*normal; vT = aFlex; vSeed = fract(root.x*7.13 + root.y*3.7);
        vec4 mv = modelViewMatrix*vec4(p,1.); vD = -mv.z; gl_Position = projectionMatrix*mv;
      }`,
    fragment: `${LIGHT} varying vec3 vP, vN; varying float vT, vD, vSeed; uniform vec3 uDark, uLight;
      void main(){
        vec3 alb = mix(uDark, uLight, clamp(vT*.8 + vSeed*.35, 0., 1.))*(.35 + .75*vT);
        vec3 n = normalize(vN + vec3(0.,.6,0.));
        gl_FragColor = vec4(haze(lit(alb, n, vP, .6), vD), 1.); ${OUT}
      }`,
  });

/* ---------- Solid things: bark, stones, bridge planks ---------- */
export const solidMaterial = (U, { dark, light, scale = [3, 3], bump = 1 }) =>
  shader(U, {
    uniforms: {
      uDark: { value: new THREE.Vector3(...dark) },
      uLight: { value: new THREE.Vector3(...light) },
      uScale: { value: new THREE.Vector2(...scale) },
      uBump: { value: bump },
    },
    vertex: `varying vec3 vP, vN; varying vec2 vUv2; varying float vD;
      void main(){
        vec4 q = vec4(position,1.); vec3 n = normal;
        #ifdef USE_INSTANCING
          q = instanceMatrix*q; n = mat3(instanceMatrix)*n;
        #endif
        vP = q.xyz; vN = n; vUv2 = uv + vec2(0., q.x*.37);
        vec4 mv = modelViewMatrix*q; vD = -mv.z; gl_Position = projectionMatrix*mv;
      }`,
    fragment: `${NOISE}${LIGHT} varying vec3 vP, vN; varying vec2 vUv2; varying float vD;
      uniform vec3 uDark, uLight; uniform vec2 uScale; uniform float uBump;
      void main(){
        vec2 p = vUv2*uScale; float b = fbm(p), e = .08;
        vec3 n = normalize(normalize(vN) + vec3(b - fbm(p+vec2(e,0.)), b - fbm(p+vec2(0.,e)), 0.)*2.6*uBump);
        vec3 alb = mix(uDark, uLight, b)*(.45 + .85*noise(p*2.7));
        gl_FragColor = vec4(haze(lit(alb, n, vP, 0.), vD), 1.); ${OUT}
      }`,
  });

/* ---------- Burning logs and the coal bed ---------- */
export const logMaterial = (U) =>
  shader(U, {
    vertex: `varying vec3 vP, vN; varying vec2 vU; varying float vD;
      void main(){ vP = position; vN = normal; vU = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragment: `${NOISE}${LIGHT} varying vec3 vP, vN; varying vec2 vU; varying float vD;
      void main(){
        // Charcoal breaks into blocks; heat shows through the cracks.
        vec2 p = vec2(vU.x*9., vU.y*8.); vec2 i = floor(p), f = fract(p); float d1 = 9., d2 = 9.;
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(x,y); vec2 c = i+g; float d = length(g + vec2(hash(c),hash(c+5.2)) - f); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; }
        float crack = 1. - smoothstep(.02, .20, d2-d1);
        float r = length(vP - vec3(FIRE_P.x, -1.25, FIRE_P.z));
        float hot = smoothstep(1.05, .15, r);
        float pulse = .55 + .45*fbm(vec2(vU.x*6., vU.y*5. - uTime*.35));
        vec3 char_ = mix(vec3(.016,.013,.012), vec3(.065,.055,.050), fbm(p*1.7));
        vec3 wood = mix(vec3(.07,.038,.018), vec3(.17,.10,.05), fbm(vec2(vU.x*22., vU.y*3.)));
        vec3 alb = mix(wood, char_, smoothstep(.05,.55,hot));
        vec3 col = lit(alb, normalize(vN), vP, .1)*.8;
        col += vec3(2.4,.46,.05)*crack*hot*pulse*(.5 + .7*uFire);
        col += vec3(.55,.07,.008)*hot*hot*pulse*.55;
        gl_FragColor = vec4(haze(col, vD), 1.); ${OUT}
      }`,
  });

export const coalMaterial = (U) =>
  shader(U, {
    transparent: true,
    depthWrite: false,
    vertex: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragment: `${NOISE} varying vec2 vP;
      void main(){
        float r = length(vP); vec2 p = vP*11.;
        float lump = fbm(p), vein = 1. - abs(noise(p*1.4 + 3.)*2. - 1.);
        float breath = .6 + .5*noise(vP*3. + uTime*.5);
        float heat = smoothstep(.72, .05, r + (lump-.5)*.35)*breath;
        vec3 col = vec3(.02,.016,.014)*lump + vec3(1.9,.34,.035)*pow(vein,3.)*heat*1.5 + vec3(2.2,.85,.18)*pow(heat,3.)*vein*.5;
        gl_FragColor = vec4(col*(.5+.6*uFire), smoothstep(.85,.55, r + (lump-.5)*.2)); ${OUT}
      }`,
  });

/* ---------- Flames: warped sheets of burning gas, layered in depth ---------- */
export const flameMaterial = (U, { seed, gain }) =>
  shader(U, {
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uSeed: { value: seed }, uGain: { value: gain } },
    vertex: `varying vec2 vUv2; void main(){ vUv2 = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragment: `${NOISE} varying vec2 vUv2; uniform float uSeed, uGain;
      void main(){
        vec2 p = vec2((vUv2.x - .5)*2., vUv2.y);
        float t = uTime*1.15 + uSeed*13.;
        float y = p.y / max(uHeight, .15);
        if (y > 1.45) discard;
        p.x -= uWind*.34*y*y*uHeight;                       // leans with the wind
        // Rising turbulence folds the sheet more the higher it gets.
        vec2 q = vec2(p.x*1.9, p.y*2.0 - t*1.05) + uSeed*5.;
        vec2 w = vec2(fbm(q), fbm(q*1.15 + 8.3)) - .5;
        vec2 f = p + w*vec2(.55, .30)*smoothstep(.0, .55, y);
        // Separate tongues of different heights.
        float tong = noise(vec2(f.x*3.6 + uSeed*9., t*.55))*.62 + noise(vec2(f.x*7.5 - uSeed*4., t*.9))*.38;
        float reach = (.34 + .95*tong)*(1. - smoothstep(.10,.66,abs(f.x))*.82);
        float body = 1. - f.y/max(uHeight*reach, .03);
        float width = 1. - smoothstep(.34, .60, abs(f.x));
        // Fine licking strands.
        float n = fbm(vec2(f.x*6.5, f.y*2.6 - t*1.75) + w*2.4);
        float strand = pow(clamp(1. - abs(n*2. - 1.), 0., 1.), 2.2);
        float heat = clamp(body*1.35 + (n-.52)*1.25, 0., 1.)*width;
        float edge = smoothstep(.02, .30, heat);
        float T = clamp(heat*(.20 + .86*strand), 0., 1.);
        T *= .30 + .70*smoothstep(.02, .24, p.y);          // logs stay visible at the base
        vec3 col = mix(vec3(.16,.012,.0), vec3(.80,.115,.008), smoothstep(.02,.34,T));
        col = mix(col, vec3(1.30,.36,.030), smoothstep(.28,.60,T));
        col = mix(col, vec3(1.60,.82,.19), smoothstep(.60,1.,T));
        float a = edge*smoothstep(.0,.26,T)*smoothstep(1.,.86,vUv2.y)*smoothstep(1.,.85,abs(vUv2.x-.5)*2.);
        gl_FragColor = vec4(col*a*uGain, a*.42*uGain); ${OUT}
      }`,
  });

/* ---------- Smoke above the fire ---------- */
export const smokeMaterial = (U) =>
  shader(U, {
    transparent: true,
    depthWrite: false,
    vertex: `varying vec2 vUv2; void main(){ vUv2 = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragment: `${NOISE} varying vec2 vUv2;
      void main(){
        vec2 p = vec2((vUv2.x-.5)*2., vUv2.y);
        p.x -= uWind*.75*p.y*p.y;
        if (abs(p.x) > .32 + p.y*.8) discard;
        vec2 q = vec2(p.x*2.4, p.y*2.2 - uTime*.30);
        vec2 w = vec2(fbm(q), fbm(q+5.)) - .5;
        float n = fbm(q*1.5 + w*2.6);
        float col = exp(-pow((p.x + w.x*.5)/(.10 + p.y*.36), 2.));
        float a = col*smoothstep(.38,.80,n)*smoothstep(.10,.34,p.y)*smoothstep(1.,.45,p.y);
        a *= smoothstep(1.,.75,abs(vUv2.x-.5)*2.);
        vec3 c = mix(vec3(.16,.060,.020)*uFire, vec3(.045,.052,.054), smoothstep(.12,.60,p.y));
        gl_FragColor = vec4(c, a*.42); ${OUT}
      }`,
  });

/* ---------- Mist drifting between the trees ---------- */
export const mistMaterial = (U, { seed, strength }) =>
  shader(U, {
    transparent: true,
    depthWrite: false,
    uniforms: { uSeed: { value: seed }, uStrength: { value: strength } },
    vertex: `varying vec2 vUv2; varying vec3 vP; void main(){ vUv2 = uv; vP = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragment: `${NOISE} varying vec2 vUv2; varying vec3 vP; uniform float uSeed, uStrength;
      void main(){
        vec2 q = vec2(vUv2.x*6. - uDrift*.16 + uSeed*9., vUv2.y*1.7 - uTime*.02);
        float n = fbm(q + fbm(q*1.6 + uTime*.04)*.9);
        float a = smoothstep(.36,.86,n)*smoothstep(0.,.22,vUv2.y)*smoothstep(1.,.30,vUv2.y);
        a *= smoothstep(0.,.1,vUv2.x)*smoothstep(1.,.9,vUv2.x);
        float warm = exp(-pow((vUv2.x-.5)*9., 2.))*uFire;
        vec3 col = vec3(.052,.073,.076) + vec3(.16,.060,.016)*warm*.55;
        gl_FragColor = vec4(col, a*uStrength*uMist); ${OUT}
      }`,
  });

/* ---------- Sparks: rise, swirl, ride the wind, die out ---------- */
export const sparkMaterial = (U, pixel) =>
  shader(U, {
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uPixel: { value: pixel } },
    vertex: `attribute vec4 aSeed; uniform float uPixel; varying float vA, vHeat;
      void main(){
        float sp = .16 + aSeed.y*.22, L = fract(uTime*sp + aSeed.x);
        float on = step(aSeed.z, uSparks);
        vec3 p = vec3(${FIRE_POS[0].toFixed(2)}, -1.15, 0.);
        float a = aSeed.w*6.283 + L*(3. + aSeed.y*5.);
        float r = .16 + aSeed.z*.25 + L*(.35 + aSeed.w*.7);
        p += vec3(cos(a)*r, L*(2.4 + aSeed.y*3.6)*(.55 + .5*uHeight), sin(a)*r*.7);
        p.x += uWind*L*L*(1.6 + aSeed.w*2.6) + sin(uTime*3. + aSeed.x*40.)*.07*L;
        vHeat = 1. - L;
        vA = on*smoothstep(0.,.06,L)*pow(1.-L, .8)*(.6 + .4*sin(uTime*18.*(.5+aSeed.y) + aSeed.x*50.));
        vec4 mv = modelViewMatrix*vec4(p,1.);
        gl_PointSize = (1.6 + aSeed.w*3.0)*uPixel*(9./max(-mv.z, 1.));
        gl_Position = projectionMatrix*mv;
      }`,
    fragment: `varying float vA, vHeat;
      void main(){
        float d = length(gl_PointCoord - .5); float a = smoothstep(.5,.05,d);
        vec3 col = mix(vec3(1.1,.16,.015), vec3(2.4,1.15,.30), vHeat*vHeat);
        gl_FragColor = vec4(col, a*vA); ${OUT}
      }`,
  });

/* ---------- Leaves carried past by the wind ---------- */
export const flyingLeafMaterial = (U) =>
  shader(U, {
    side: THREE.DoubleSide,
    vertex: `attribute vec4 aSeed; varying vec3 vP, vN; varying float vD, vS;
      void main(){
        float trip = fract(aSeed.x + uDrift*(.035 + aSeed.y*.03));
        vec3 c = vec3(mix(-11., 9., trip), mix(2.8, -1.1, fract(aSeed.z + trip*.8)), mix(-4., 4.2, aSeed.w));
        c.y += sin(uTime*1.3 + aSeed.x*20.)*.28; c.z += cos(uTime*.9 + aSeed.y*20.)*.3;
        float a = uTime*(1.2 + aSeed.y*2.2) + aSeed.z*6., b = uTime*(.9 + aSeed.w*1.6) + aSeed.x*6.;
        mat3 m = mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
        float s = (.13 + aSeed.y*.10)*smoothstep(0.,.08,trip)*smoothstep(1.,.92,trip);
        vP = c + m*(vec3(position.x*1.7, position.y, position.z - .5)*s);
        vN = m*vec3(0.,1.,0.); vS = aSeed.z;
        vec4 mv = modelViewMatrix*vec4(vP,1.); vD = -mv.z; gl_Position = projectionMatrix*mv;
      }`,
    fragment: `${LIGHT} varying vec3 vP, vN; varying float vD, vS;
      void main(){
        vec3 alb = mix(vec3(.30,.15,.035), vec3(.15,.17,.04), vS);
        gl_FragColor = vec4(haze(lit(alb, normalize(vN), vP, .8), vD), 1.); ${OUT}
      }`,
  });

/* ---------- Canvas bell tents, lit from inside ---------- */
export const tentMaterial = (U) =>
  shader(U, {
    side: THREE.DoubleSide,
    vertex: `attribute vec2 aTent; attribute float aWarm; varying vec2 vT; varying float vW, vD; varying vec3 vP, vN;
      void main(){ vT = aTent; vW = aWarm; vP = position; vN = normal; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragment: `${NOISE}${LIGHT} varying vec2 vT; varying float vW, vD; varying vec3 vP, vN;
      void main(){
        // vT.x: angle from the door (-pi..pi), vT.y: height 0..1
        float h = vT.y, a = vT.x;
        float seam = smoothstep(.06, .0, abs(fract(a*1.9099 + .5) - .5));
        float fold = fbm(vec2(a*5., h*3.));
        vec3 cloth = vec3(.34,.29,.21)*(.75 + .4*fold);
        vec3 col = lit(cloth, normalize(vN), vP, .15);
        float lamp = exp(-pow((h - .34)*2.6, 2.))*(.55 + .45*smoothstep(1.9,.2,abs(a)));
        float flick = .94 + .06*sin(uTime*2.3 + vW*9.);
        col += vec3(.62,.30,.085)*lamp*(.55 + .4*fold)*flick*vW;
        col *= 1. - .45*seam;
        // Door: a tall triangle with the flaps tied back.
        float door = .46*(1. - h/.60);
        float open = smoothstep(.03, -.03, abs(a) - door)*step(h, .60);
        vec3 inside = vec3(1.25,.66,.22)*(.35 + .75*exp(-pow((h-.22)*4.,2.)))*flick;
        inside *= .55 + .45*smoothstep(.0,.25,abs(a)+h*.3);
        col = mix(col, inside*vW, open);
        col += vec3(.5,.34,.16)*smoothstep(.07,.0,abs(abs(a)-door-.05))*step(h,.62)*.35*vW;
        gl_FragColor = vec4(mix(haze(col, vD), col, .45), 1.); ${OUT}
      }`,
  });

/* ---------- String lights ---------- */
export const bulbMaterial = (U, pixel) =>
  shader(U, {
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uPixel: { value: pixel } },
    vertex: `uniform float uPixel; attribute float aSag; varying float vA;
      void main(){
        vec3 p = position; p.x += uWind*.10*aSag*sin(uTime*2. + position.x*2.); p.y += uWind*.03*aSag*cos(uTime*2.3 + position.x*3.);
        vA = .8 + .2*sin(uTime*1.7 + position.x*13.);
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = 5.2*uPixel*(12./max(-mv.z,1.)); gl_Position = projectionMatrix*mv;
      }`,
    fragment: `varying float vA;
      void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.16,.04,d) + .28*smoothstep(.5,.0,d)*smoothstep(.5,.0,d); gl_FragColor = vec4(vec3(1.5,.82,.30), a*vA); ${OUT} }`,
  });
