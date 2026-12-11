import { tripStatusLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { TripStatus } from "@/types";

const STYLES: Record<TripStatus, string> = {
  Planning: "border-sand/80 bg-sand/35 text-[#7a6a58]",
  Upcoming: "border-mist/70 bg-mist/20 text-[#6f8791]",
  Ongoing: "border-sage/35 bg-morning/55 text-sage-dark",
  Completed: "border-hairline bg-forest/70 text-secondary",
  Cancelled: "border-danger/25 bg-danger/10 text-danger",
};

export function StatusBadge({
  status,
  className,
}: {
  status: TripStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]",
        STYLES[status],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {tripStatusLabel(status)}
    </span>
  );
}
