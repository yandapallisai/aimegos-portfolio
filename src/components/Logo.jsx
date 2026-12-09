// AiMegos mark: a geodesic node-ring echoing the final 3D brand structure.
export default function Logo({ size = 30, withWord = true, className = '' }) {
  return (
    <span className={`logo ${className}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6D79A" />
            <stop offset="0.55" stopColor="#E8B85C" />
            <stop offset="1" stopColor="#9C7330" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="17" fill="none" stroke="url(#lg-gold)" strokeWidth="1.4" opacity="0.9" />
        <ellipse cx="20" cy="20" rx="17" ry="6.5" fill="none" stroke="url(#lg-gold)" strokeWidth="1" opacity="0.55" transform="rotate(-28 20 20)" />
        <path d="M20 8 L30 26 L10 26 Z" fill="none" stroke="url(#lg-gold)" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="20" cy="8" r="2.3" fill="#F4F0E8" />
        <circle cx="30" cy="26" r="2.3" fill="#E8B85C" />
        <circle cx="10" cy="26" r="2.3" fill="#E8B85C" />
        <circle cx="20" cy="20.5" r="3.2" fill="url(#lg-gold)" />
      </svg>
      {withWord && (
        <span className="logo__word">
          Ai<span>Megos</span>
        </span>
      )}
    </span>
  );
}
