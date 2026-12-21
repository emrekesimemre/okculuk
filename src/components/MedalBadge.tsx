const finishes = ["gold", "silver", "bronze"] as const;

export function MedalBadge({ place }: { place: number }) {
  const metal = finishes[place];
  const id = "medal-" + metal;
  return (
    <svg
      className="badge"
      aria-hidden="true"
      viewBox="0 0 96 112"
      style={{ color: `var(--medal-${metal})` }}
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.85" y2="1">
          <stop stopColor="currentColor" stopOpacity=".65" />
          <stop offset=".47" stopColor="currentColor" stopOpacity=".22" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".82" />
        </linearGradient>
      </defs>
      <g fill="var(--brand-primary)">
        <path d="M51 5H76L56 40H32Z" />
        <path d="M20 5H45L64 40H39Z" fill="var(--brand-bright)" />
      </g>
      <path
        d="M26 5L44 38M39 5L57 38M57 5L51 16M70 5L57 29"
        stroke="var(--surface-card)"
        strokeWidth="1.4"
        opacity=".8"
      />
      <g fill="none" stroke="currentColor">
        <rect x="39" y="33" width="18" height="10" rx="4" strokeWidth="3" />
        <circle cx="48" cy="72" r="35" fill="currentColor" />
        <circle
          cx="48"
          cy="70"
          r="35"
          fill="var(--surface-card)"
          strokeWidth="2"
        />
        <circle cx="48" cy="70" r="33" fill={`url(#${id})`} />
        <circle
          cx="48"
          cy="70"
          r="29"
          strokeWidth="1.5"
          strokeDasharray="1 2.8"
        />
        <circle
          cx="48"
          cy="70"
          r="26"
          fill="var(--surface-card)"
          fillOpacity=".68"
        />
        <g strokeWidth="1.6" strokeLinecap="round">
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(48 70) scale(${side} 1)`}>
              <path d="M2 20Q24 14 20 -5" />
              <path d="M9 17Q8 13 5 12 M9 17L15 17 M15 12L12 6 M15 12L20 11 M19 5L16 0 M19 5L23 1" />
            </g>
          ))}
        </g>
        <path
          d="m48 52 3.9 8.8 9.6 1.1-7.1 6.6 2 9.4-8.4-4.8-8.4 4.8 2-9.4-7.1-6.6 9.6-1.1Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}
