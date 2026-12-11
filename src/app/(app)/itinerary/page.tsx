import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  CalendarDays,
  Camera,
  Compass,
  MapPin,
  Pencil,
  Plane,
  Plus,
  Route,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { deleteItineraryAction } from "@/actions/itineraries";
import { ItineraryMap } from "@/components/itineraries/itinerary-map";
import { DeleteActionButton } from "@/components/ui/delete-action-button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { TripSelect } from "@/components/trips/trip-select";
import { getItineraries } from "@/features/itineraries/data";
import { getTrips } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { itineraryCategoryLabel } from "@/lib/constants";
import { buttonClass, surface } from "@/lib/styles";
import {
  daysBetween,
  firstParam,
  formatCurrency,
  formatDate,
  formatMonthDay,
  formatTime,
} from "@/lib/utils";
import type { ItineraryCategory } from "@/types";

export const metadata: Metadata = {
  title: "Rencana Aktivitas",
};

function CategoryIcon({ category }: { category: ItineraryCategory }) {
  const className = "h-4 w-4";
  switch (category) {
    case "Transportation":
      return <Plane className={className} />;
    case "Accommodation":
      return <BedDouble className={className} />;
    case "Food":
      return <UtensilsCrossed className={className} />;
    case "Sightseeing":
      return <Camera className={className} />;
    case "Activities":
      return <Compass className={className} />;
    case "Shopping":
      return <ShoppingBag className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export default async function ItineraryPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string | string[]; date?: string | string[] }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const requestedTrip = firstParam(params.trip);
  const requestedDate = firstParam(params.date);

  const trips = await getTrips(user.id);
  const activeTrip =
    trips.find((trip) => trip.id === requestedTrip) ??
    trips.find((trip) => trip.status !== "Cancelled") ??
    trips[0];

  if (!activeTrip) {
    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow="Rencana Aktivitas"
          title="Beri hari-hari sebuah arah."
          description="Rencana aktivitas lahir setelah perjalanan ada. Buat perjalanan lebih dulu, lalu isi jam-jam yang sunyi."
        />
        <EmptyState
          icon={<Route className="h-5 w-5" />}
          title="Belum ada perjalanan untuk dibentuk."
          description="Buat rencana perjalanan lebih dulu. Setelah itu, kembali ke sini untuk menyusun garis waktu dan peta harian."
          action={
            <Link href="/travel-plan/new" className={buttonClass("primary", "md")}>
              <Plus className="h-4 w-4" />
              Rencanakan Perjalanan
            </Link>
          }
        />
      </div>
    );
  }

  const itineraries = await getItineraries(user.id, activeTrip.id);
  const dates = [...new Set(itineraries.map((item) => item.activityDate))].sort();
  const activeDate = dates.includes(requestedDate ?? "") ? requestedDate : undefined;
  const filtered = activeDate
    ? itineraries.filter((item) => item.activityDate === activeDate)
    : itineraries;

  const groups = filtered.reduce<Record<string, typeof filtered>>((acc, item) => {
    acc[item.activityDate] = acc[item.activityDate] ?? [];
    acc[item.activityDate].push(item);
    return acc;
  }, {});

  const mapPoints = filtered
    .filter(
      (item) =>
        typeof item.latitude === "number" && typeof item.longitude === "number",
    )
    .map((item) => ({
      id: item.id,
      name: item.activityName,
      location: item.locationName,
      date: formatMonthDay(item.activityDate),
      time: formatTime(item.startTime),
      latitude: item.latitude as number,
      longitude: item.longitude as number,
    }));

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Rencana Aktivitas"
        title="Garis waktu untuk jam-jam yang sunyi."
        description="Susun setiap hari dengan tenang. Waktu, tempat, biaya kecil, dan momen di antaranya."
        actions={
          <Link
            href={`/itinerary/new?trip=${activeTrip.id}`}
            className={buttonClass("primary", "md")}
          >
            <Plus className="h-4 w-4" />
            Tambah Aktivitas
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TripSelect
          trips={trips}
          selectedId={activeTrip.id}
          basePath="/itinerary"
          label="Perjalanan yang dipilih"
        />
        <Link
          href={`/travel-plan/${activeTrip.id}`}
          className="text-xs font-medium text-secondary/50 transition hover:text-ink"
        >
          Lihat detail perjalanan
        </Link>
      </div>

      <section className={`${surface} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              {activeTrip.tripName}
            </p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              {formatDate(activeTrip.departureDate)} â€”{" "}
              {formatDate(activeTrip.returnDate)}
            </h2>
          </div>
          <p className="text-xs text-secondary/45">
            {itineraries.length} aktivitas Â·{" "}
            {daysBetween(activeTrip.departureDate, activeTrip.returnDate)} hari
          </p>
        </div>

        {dates.length > 0 ? (
          <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
            <Link
              href={`/itinerary?trip=${activeTrip.id}`}
              className={
                !activeDate
                  ? "shrink-0 rounded-full border border-sage/25 bg-morning/80 px-3.5 py-2 text-[11px] font-medium text-ink shadow-soft"
                  : "shrink-0 rounded-full border border-steel/20 bg-panel px-3.5 py-2 text-[11px] font-medium text-secondary/55 transition hover:text-ink"
              }
            >
              Semua Hari
            </Link>
            {dates.map((date) => (
              <Link
                key={date}
                href={`/itinerary?trip=${activeTrip.id}&date=${date}`}
                className={
                  activeDate === date
                    ? "shrink-0 rounded-full border border-sage/25 bg-morning/80 px-3.5 py-2 text-[11px] font-medium text-ink shadow-soft"
                    : "shrink-0 rounded-full border border-steel/20 bg-panel px-3.5 py-2 text-[11px] font-medium text-secondary/55 transition hover:text-ink"
                }
              >
                {formatMonthDay(date)}
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {itineraries.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-5 w-5" />}
          title="Hari pertama masih belum tertulis."
          description="Tambahkan kedatangan, sarapan yang tenang, perjalanan kereta, atau matahari terbenam. NOCTURNE akan menyusunnya menjadi garis waktu."
          action={
            <Link
              href={`/itinerary/new?trip=${activeTrip.id}`}
              className={buttonClass("primary", "md")}
            >
              <Plus className="h-4 w-4" />
              Tambahkan aktivitas pertama
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
          <div className="space-y-6">
            {Object.entries(groups).map(([date, items]) => {
              const dayNumber = daysBetween(activeTrip.departureDate, date);
              const firstCategory = items[0]
                ? itineraryCategoryLabel(items[0].category)
                : "Hari";
              return (
                <section key={date}>
                  <div className="mb-3 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-steel/25 bg-panel text-steel">
                      <CalendarDays className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-steel">
                        Hari {String(dayNumber).padStart(2, "0")} â€” {firstCategory}
                      </p>
                      <p className="text-xs text-secondary/45">{formatDate(date)}</p>
                    </div>
                  </div>

                  <div className="relative ml-5 space-y-3 border-l border-steel/25 pl-5">
                    {items.map((item) => (
                      <article
                        key={item.id}
                        className={`${surface} group relative overflow-hidden p-4 transition hover:shadow-lift sm:p-5`}
                      >
                        <span className="absolute -left-[27px] top-6 h-3 w-3 rounded-full border-2 border-canvas bg-sage" />
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                          <div className="flex shrink-0 items-center gap-2 sm:w-24 sm:flex-col sm:items-start">
                            <p className="font-display text-xl text-ink">
                              {formatTime(item.startTime) || "â€”"}
                            </p>
                            {item.endTime ? (
                              <p className="text-[10px] text-secondary/40">
                                hingga {formatTime(item.endTime)}
                              </p>
                            ) : null}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-panel/70 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-secondary/55">
                                  <CategoryIcon category={item.category} />
                                  {itineraryCategoryLabel(item.category)}
                                </span>
                                <h3 className="mt-2 font-display text-2xl leading-tight text-ink">
                                  {item.activityName}
                                </h3>
                              </div>
                              <div className="flex items-center gap-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                                <Link
                                  href={`/itinerary/${item.id}/edit`}
                                  className={buttonClass("secondary", "sm", "h-9 w-9 px-0")}
                                  aria-label="Ubah aktivitas"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Link>
                                <DeleteActionButton
                                  action={deleteItineraryAction.bind(null, item.id)}
                                  title="Hapus aktivitas ini?"
                                  description={`"${item.activityName}â€ akan hilang dari garis waktu dan gambar yang diunggah akan dihapus.`}
                                  label="Hapus aktivitas"
                                  confirmLabel="Hapus aktivitas"
                                  iconOnly
                                />
                              </div>
                            </div>

                            {item.imageUrl ? (
                              <div className="relative mt-3 overflow-hidden rounded-xl border border-hairline/50">
                                <div className="relative aspect-[16/7]">
                                  <Image
                                    src={item.imageUrl}
                                    alt={item.activityName}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 60vw, 640px"
                                    className="cinematic-photo object-cover"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-night/55 via-night/10 to-transparent" />
                                </div>
                              </div>
                            ) : null}

                            <p className="mt-2 flex items-center gap-1.5 text-xs text-secondary/55">
                              <MapPin className="h-3.5 w-3.5 text-steel" />
                              {item.locationName}
                              {item.locationAddress ? (
                                <span className="text-secondary/35">
                                  Â· {item.locationAddress}
                                </span>
                              ) : null}
                            </p>

                            {item.description ? (
                              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-secondary/50">
                                {item.description}
                              </p>
                            ) : null}

                            <div className="mt-3 flex items-center justify-between gap-3 border-t border-steel/10 pt-3">
                              <span className="text-[10px] uppercase tracking-[0.14em] text-secondary/35">
                                Perkiraan
                              </span>
                              <span className="text-xs font-medium text-secondary/65">
                                {formatCurrency(
                                  item.estimatedCost,
                                  user.preferredCurrency,
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <aside className="space-y-4 xl:sticky xl:top-8 xl:self-start">
            <div className={`${surface} overflow-hidden p-4`}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
                    Peta
                  </p>
                  <p className="mt-1 text-xs text-secondary/45">
                    {mapPoints.length} lokasi di peta
                  </p>
                </div>
                <MapPin className="h-4 w-4 text-steel" />
              </div>
              <ItineraryMap points={mapPoints} />
              <p className="mt-3 text-[10px] leading-relaxed text-secondary/40">
                Koordinat diambil dari OpenStreetMap hanya saat lokasi ditemukan.
                Tidak ada penanda yang dibuat-buat.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

