export function ContributeIllustration() {
  return (
    <svg
      viewBox="0 0 360 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto h-auto w-full max-w-md"
    >
      <rect
        x="30"
        y="70"
        width="70"
        height="70"
        rx="8"
        fill="var(--color-canvas)"
        stroke="var(--color-border)"
        strokeWidth="1.5"
      />
      <rect
        x="145"
        y="50"
        width="70"
        height="70"
        rx="8"
        fill="var(--color-canvas)"
        stroke="var(--color-border)"
        strokeWidth="1.5"
      />
      <rect
        x="260"
        y="80"
        width="70"
        height="70"
        rx="8"
        fill="var(--color-canvas)"
        stroke="var(--color-border)"
        strokeWidth="1.5"
      />
      <path
        d="M100 105 H145"
        stroke="var(--color-border)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <path
        d="M215 85 H260"
        stroke="var(--color-border)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <circle cx="180" cy="85" r="12" fill="var(--color-accent)" />
      <circle cx="180" cy="85" r="4" fill="#ffffff" />
    </svg>
  );
}
