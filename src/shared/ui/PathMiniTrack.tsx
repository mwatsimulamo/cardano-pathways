interface PathMiniTrackProps {
  stepCount: number;
  currentIndex?: number;
  compact?: boolean;
}

export function PathMiniTrack({
  stepCount,
  currentIndex = 0,
  compact = false,
}: PathMiniTrackProps) {
  const nodes = Array.from({ length: Math.min(stepCount, 5) }, (_, index) => index);

  return (
    <div aria-hidden="true" className="flex items-center">
      {nodes.map((index) => {
        const isActive = index === currentIndex;
        const isPast = index < currentIndex;

        return (
          <span key={index} className="flex items-center">
            {index > 0 && (
              <span
                className={`h-0.5 ${compact ? "w-5" : "w-7"} ${
                  isPast || isActive
                    ? "bg-[var(--color-brand)]"
                    : "bg-[var(--color-border)]"
                }`}
              />
            )}
            <span
              className={`flex items-center justify-center rounded-full border-2 font-medium ${
                compact ? "h-5 w-5 text-[10px]" : "h-6 w-6 text-[11px]"
              } ${
                isActive
                  ? "border-[var(--color-brand-text)] bg-[var(--color-brand)] text-[var(--color-on-brand)]"
                  : isPast
                    ? "border-[var(--color-brand-text)] bg-[var(--color-canvas)] text-[var(--color-brand-text)]"
                    : "border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-text-muted)]"
              }`}
            >
              {index + 1}
            </span>
          </span>
        );
      })}
      {stepCount > 5 && (
        <span className="ml-2 type-meta text-[var(--color-text-muted)]">
          +{stepCount - 5}
        </span>
      )}
    </div>
  );
}
