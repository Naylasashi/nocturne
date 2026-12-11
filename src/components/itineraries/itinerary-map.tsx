"use client";

import dynamic from "next/dynamic";
import type { MapPoint } from "@/components/itineraries/itinerary-map-inner";

const InnerMap = dynamic(
  () => import("@/components/itineraries/itinerary-map-inner"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] items-center justify-center rounded-2xl border border-hairline/50 bg-forest/60">
        <p className="text-xs text-muted">Menyiapkan petaâ€¦</p>
      </div>
    ),
  },
);

export function ItineraryMap({ points }: { points: MapPoint[] }) {
  return <InnerMap points={points} />;
}

