"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, MapPinned } from "lucide-react";
import { inputClass } from "@/lib/styles";

interface TripOption {
  id: string;
  tripName: string;
  destination: string;
  status: string;
}

export function TripSelect({
  trips,
  selectedId,
  basePath,
  label = "Perjalanan terpilih",
}: {
  trips: TripOption[];
  selectedId: string;
  basePath: string;
  label?: string;
}) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-3 rounded-2xl border border-hairline/70 bg-panel px-3.5 py-2.5 shadow-soft">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-morning/45 text-sage">
        <MapPinned className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-muted">
          {label}
        </span>
        <span className="relative mt-0.5 block">
          <select
            value={selectedId}
            onChange={(event) => {
              router.push(`${basePath}?trip=${event.target.value}`);
            }}
            className="w-full appearance-none bg-transparent pr-6 text-xs font-medium text-ink outline-none"
          >
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.tripName} â€” {trip.destination}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
        </span>
      </span>
      <span className="sr-only">
        <span className={inputClass} />
      </span>
    </label>
  );
}

