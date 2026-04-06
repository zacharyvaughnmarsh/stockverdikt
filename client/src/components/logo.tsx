export function StockPulseLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-label="StockPulse logo"
      className="shrink-0"
    >
      {/* Background rounded square */}
      <rect width="32" height="32" rx="7" fill="hsl(240, 20%, 7%)" />
      <rect width="32" height="32" rx="7" stroke="#00d4ff" strokeWidth="0.5" strokeOpacity="0.3" />
      
      {/* Pulse/chart line going upward */}
      <path
        d="M5 22L9 18L12 20L16 14L19 16L23 9L27 12"
        stroke="#00d4ff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Arrow tip at the end */}
      <path
        d="M23 9L27 9L27 13"
        stroke="#00d4ff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.7"
      />
      
      {/* Glow dot at peak */}
      <circle cx="27" cy="9" r="1.5" fill="#00d4ff" opacity="0.8" />
    </svg>
  );
}
