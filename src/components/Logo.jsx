import { useId } from 'react';

// AiMegos mark: two people holding hands, a heart between them, inside a chip.
// Traced from the original logo and recoloured to the site's gold.
const PINS = [82.6, 108.6, 135, 161, 187];
const PEOPLE =
  'M72.8 128.4H197.4V143H179L192.8 174.4H177.4L164.6 148.4L152.4 174.4H136.4L150.4 143H119.8L133.4 174.4H118.6L105.8 148.4L93.8 174.4H77.8L91 143H72.8Z';
const HEART = 'M135 139.6C128.8 135.4 130.4 131.4 133 131.6C134.2 131.7 135 133 135 133C135 133 135.8 131.7 137 131.6C139.6 131.4 141.2 135.4 135 139.6Z';

export default function Logo({ size = 38, withWord = true, className = '' }) {
  const gold = `logo-gold-${useId().replace(/:/g, '')}`;
  // Small sizes drop the inner frame and use bolder lines, so nothing blurs.
  const full = size >= 52;
  const line = full ? 6.4 : 8.5;
  const end = full ? 4 : 18; // where the pins stop
  return (
    <span className={`logo ${className}`}>
      <svg width={size} height={size} viewBox={full ? '0 0 270 270' : '13 13 244 244'} aria-hidden="true">
        <defs>
          <linearGradient id={gold} gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="240" y2="250">
            <stop offset="0" stopColor="#F6D79A" />
            <stop offset="0.5" stopColor="#E8B85C" />
            <stop offset="1" stopColor="#B4863B" />
          </linearGradient>
        </defs>
        <g fill="none" stroke={`url(#${gold})`} strokeWidth={line}>
          <path
            strokeLinecap="round"
            d={PINS.map((p) => `M${p} ${end}V48M${p} 222V${270 - end}M${end} ${p}H48M222 ${p}H${270 - end}`).join('')}
          />
          <rect x="48.6" y="48.6" width="172.8" height="172.8" rx="3" fill="#0D0F14" />
          {full && <rect x="61.5" y="61.5" width="147" height="147" strokeWidth="3" opacity="0.7" />}
        </g>
        <g fill={`url(#${gold})`} transform={full ? undefined : 'translate(135 135) scale(1.14) translate(-135 -131)'}>
          <circle cx="105.8" cy="105.8" r="18.8" />
          <circle cx="164.6" cy="105.8" r="18.8" />
          <path d={PEOPLE} />
          <path d={HEART} fill="#0D0F14" />
        </g>
      </svg>
      {withWord && (
        <span className="logo__word">
          Ai<span>Megos</span>
        </span>
      )}
    </span>
  );
}
