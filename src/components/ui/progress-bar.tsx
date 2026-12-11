import { clampPercent, cn } from "@/lib/utils";

export function ProgressBar({
  value,
  color = "#657D8B",
  className,
  trackClassName,
}: {
  value: number;
  color?: string;
  className?: string;
  trackClassName?: string;
}) {
  const width = clampPercent(value);

  return (
    <div
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-panel",
        trackClassName,
      )}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-700 ease-out",
          className,
        )}
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </div>
  );
}
