import { useMemo } from 'react';

// One-time device capability profile: particle budget, pixel ratio, bloom.
export function useDeviceProfile() {
  return useMemo(() => {
    const w = window.innerWidth;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const isMobile = coarse || w < 768;
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 8;
    let tier = 'high';
    if (isMobile || cores <= 4 || memory <= 4) tier = 'medium';
    if ((isMobile && (cores <= 4 || memory <= 3)) || reducedMotion) tier = 'low';
    return {
      tier,
      isMobile,
      reducedMotion,
      particleCount: { high: 16000, medium: 9000, low: 5000 }[tier],
      dustCount: tier === 'high' ? 1600 : 700,
      dpr: tier === 'high' ? [1, 1.75] : [1, 1.4],
      bloom: tier !== 'low',
    };
  }, []);
}
