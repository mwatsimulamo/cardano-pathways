interface PathwaysMarkProps {
  size?: number;
  className?: string;
  /** When true, dots use currentColor (e.g. white on footer). */
  monochrome?: boolean;
}

/** Cardano-style six-dot mark used beside the wordmark and in hero art. */
export function PathwaysMark({
  size = 32,
  className = "",
  monochrome = false,
}: PathwaysMarkProps) {
  const fill = monochrome ? "currentColor" : "var(--color-brand)";

  const cx = 16;
  const cy = 16;
  const r = 6.5;
  const dot = 2.35;
  const angles = [90, 30, -30, -90, -150, 150];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {angles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x = cx + r * Math.cos(rad);
        const y = cy - r * Math.sin(rad);
        return <circle key={deg} cx={x} cy={y} r={dot} fill={fill} />;
      })}
    </svg>
  );
}

/** Same dot pattern for embedding inside larger SVGs (hero sun). */
export function PathwaysMarkGraphic({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  const cx = 16;
  const cy = 16;
  const r = 6.5;
  const dot = 2.35;
  const angles = [90, 30, -30, -90, -150, 150];

  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(-16 -16)`}>
      {angles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const px = cx + r * Math.cos(rad);
        const py = cy - r * Math.sin(rad);
        return <circle key={deg} cx={px} cy={py} r={dot} fill="var(--color-brand)" />;
      })}
    </g>
  );
}
