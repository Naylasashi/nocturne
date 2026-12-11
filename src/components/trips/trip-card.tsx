import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Users } from "lucide-react";
import { tripStatusLabel, travelMoodLabel } from "@/lib/constants";
import {
  coverForMood,
  daysBetween,
  formatCurrency,
  formatShortDate,
  truncate,
} from "@/lib/utils";
import { cardHover, surface } from "@/lib/styles";
import type { TripStatus, TripWithTotals } from "@/types";

const STATUS_DOT: Record<TripStatus, string> = {
  Planning: "bg-taupe",
  Upcoming: "bg-steel",
  Ongoing: "bg-sage",
  Completed: "bg-secondary",
  Cancelled: "bg-danger",
};

export function TripCard({
  trip,
  currency = "IDR",
}: {
  trip: TripWithTotals;
  currency?: string;
}) {
  const duration = daysBetween(trip.departureDate, trip.returnDate);

  return (
    <article
      className={`${surface} ${cardHover} group overflow-hidden`}
    >
      <Link href={`/travel-plan/${trip.id}`} className="block">
        <div className="relative aspect-[16/11] overflow-hidden">
          <Image
            src={coverForMood(trip.travelMood, trip.coverImageUrl)}
            alt={`${trip.destination}, ${trip.country}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="cinematic-photo object-cover transition duration-700 group-hover:scale-[1.035]"
          />
          <div className="cinematic-overlay absolute inset-0 opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
          <div className="absolute left-4 top-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory/25 bg-night/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-sm">
              <span
                className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[trip.status]} opacity-90`}
              />
              {tripStatusLabel(trip.status)}
            </span>
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/65">
                {travelMoodLabel(trip.travelMood)}
              </p>
              <h3 className="mt-1.5 font-display text-[1.7rem] font-medium leading-none text-ivory">
                {trip.tripName}
              </h3>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ivory/25 bg-panel/10 text-ivory backdrop-blur-sm transition group-hover:bg-panel group-hover:text-ink">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="flex items-center gap-1.5 text-xs text-secondary/60">
            <MapPin className="h-3.5 w-3.5 text-steel" />
            {trip.city}, {trip.country}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-secondary/55">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-steel" />
              {formatShortDate(trip.departureDate)} —{" "}
              {formatShortDate(trip.returnDate)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-steel" />
              {trip.travelers} peserta
            </span>
          </div>

          {trip.description ? (
            <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-secondary/50">
              {truncate(trip.description, 130)}
            </p>
          ) : null}

          <div className="mt-5 flex items-end justify-between border-t border-hairline/70 pt-4">
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-muted">
                Estimasi anggaran
              </p>
              <p className="mt-1 font-display text-lg text-ink">
                {formatCurrency(trip.totalBudget, currency)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-[0.18em] text-muted">
                Durasi
              </p>
              <p className="mt-1 text-xs font-medium text-secondary/70">
                {duration} hari
              </p>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
