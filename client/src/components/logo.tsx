export function StockVerdiktLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-label="StockVerdikt logo"
      className="shrink-0"
    >
      {/* Background rounded square */}
      <rect width="32" height="32" rx="7" fill="hsl(240, 20%, 7%)" />
      <rect width="32" height="32" rx="7" stroke="#00d4ff" strokeWidth="0.5" strokeOpacity="0.3" />
      
      {/* Stylized V that doubles as an upward trend line */}
      {/* Left stroke of V descending */}
      <path
        d="M7 8L14 22"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right stroke of V ascending into trend line */}
      <path
        d="M14 22L20 12L25 7"
        stroke="#00d4ff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Arrow tip at peak — upward momentum */}
      <path
        d="M22 7L25 7L25 10"
        stroke="#00d4ff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.7"
      />
      
      {/* Glow dot at the peak */}
      <circle cx="25" cy="7" r="1.5" fill="#00d4ff" opacity="0.8" />
      
      {/* Verdict underline — a horizontal bar like a gavel strike */}
      <line
        x1="9"
        y1="26"
        x2="23"
        y2="26"
        stroke="#00d4ff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.4"
      />
    </svg>
  );
}
