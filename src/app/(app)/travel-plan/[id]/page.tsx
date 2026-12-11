import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Compass,
  MapPin,
  Pencil,
  Route,
  Users,
  Wallet,
} from "lucide-react";
import { deleteTripAction } from "@/actions/trips";
import { GalleryManager } from "@/components/gallery/gallery-manager";
import { DeleteActionButton } from "@/components/ui/delete-action-button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { getBudgetsWithSpent } from "@/features/budgets/data";
import { getGallery } from "@/features/gallery/data";
import { getItineraries } from "@/features/itineraries/data";
import { getTripById } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import {
  budgetCategoryLabel,
  itineraryCategoryLabel,
  tripStatusLabel,
  travelMoodLabel,
} from "@/lib/constants";
import { buttonClass, surface } from "@/lib/styles";
import {
  coverForMood,
  daysBetween,
  formatCurrency,
  formatDate,
  formatMonthDay,
  formatTime,
  isUuid,
  percent,
} from "@/lib/utils";
import type { TripStatus } from "@/types";

const STATUS_DOT: Record<TripStatus, string> = {
  Planning: "bg-taupe",
  Upcoming: "bg-steel",
  Ongoing: "bg-sage",
  Completed: "bg-secondary",
  Cancelled: "bg-danger",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return { title: "Perjalanan" };
  const user = await requireUser();
  const trip = await getTripById(user.id, id);
  return { title: trip?.tripName ?? "Perjalanan" };
}

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const user = await requireUser();
  const trip = await getTripById(user.id, id);
  if (!trip) notFound();

  const [itineraries, budgets, gallery] = await Promise.all([
    getItineraries(user.id, trip.id),
    getBudgetsWithSpent(user.id, trip.id),
    getGallery(user.id, trip.id),
  ]);

  const duration = daysBetween(trip.departureDate, trip.returnDate);
  const totalAllocated = budgets.reduce(
    (sum, budget) => sum + budget.allocatedAmount,
    0,
  );
  const utilization = percent(trip.totalExpenses, trip.totalBudget);
  const remaining = trip.totalBudget - trip.totalExpenses;
  const upcomingActivities = itineraries.slice(0, 4);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/travel-plan"
          className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Semua perjalanan
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/travel-plan/${trip.id}/edit`}
            className={buttonClass("secondary", "sm")}
          >
            <Pencil className="h-3.5 w-3.5" />
            Ubah perjalanan
          </Link>
          <DeleteActionButton
            action={deleteTripAction.bind(null, trip.id)}
            title="Lepaskan perjalanan ini?"
            description="Perjalanan, itinerari, anggaran, pengeluaran, catatan galeri, dan berkas yang diunggah akan dihapus secara permanen."
            label="Hapus"
            confirmLabel="Hapus perjalanan"
            redirectTo="/travel-plan"
          />
        </div>
      </div>

      <section className="relative overflow-hidden rounded-[2rem] bg-night shadow-lift">
        <div className="relative aspect-[16/10] sm:aspect-[21/9]">
          <Image
            src={coverForMood(trip.travelMood, trip.coverImageUrl)}
            alt={`${trip.destination}, ${trip.country}`}
            fill
            priority
            sizes="100vw"
            className="cinematic-photo object-cover"
          />
          <div className="cinematic-overlay absolute inset-0" />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 bg-canvas/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-sm">
              <span
                className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[trip.status]} opacity-80`}
              />
              {tripStatusLabel(trip.status)}
            </span>
            <span className="rounded-full border border-ivory/20 bg-panel/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-ivory/75 backdrop-blur-sm">
              {travelMoodLabel(trip.travelMood)}
            </span>
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.4rem,5vw,4.8rem)] font-medium leading-[0.92] text-ivory">
            {trip.tripName}
          </h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-ivory/70">
            <MapPin className="h-4 w-4 text-sage" />
            {trip.destination} · {trip.city}, {trip.country}
          </p>
          <p className="mt-2 flex items-center gap-2 text-xs text-ivory/55">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDate(trip.departureDate)} — {formatDate(trip.returnDate)} ·{" "}
            {duration} hari
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Durasi",
            value: `${duration} hari`,
            icon: Clock3,
          },
          {
            label: "Peserta",
            value: `${trip.travelers}`,
            icon: Users,
          },
          {
            label: "Estimasi anggaran",
            value: formatCurrency(trip.totalBudget, user.preferredCurrency),
            icon: Wallet,
          },
          {
            label: "Terpakai sejauh ini",
            value: formatCurrency(trip.totalExpenses, user.preferredCurrency),
            icon: Compass,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className={`${surface} p-4`}>
              <Icon className="h-4 w-4 text-steel" strokeWidth={1.6} />
              <p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-muted">
                {item.label}
              </p>
              <p className="mt-1 font-display text-lg text-ink sm:text-xl">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <div className="space-y-6">
          <section className={`${surface} p-5 sm:p-7`}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              Ceritanya
            </p>
            <h2 className="mt-1.5 font-display text-2xl text-ink">
              Apa yang dibawa perjalanan ini
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-[1.8] text-secondary/60">
              {trip.description ||
                "Belum ada kata. Kadang tempatnya sendiri yang menuliskan cerita untukmu."}
            </p>
          </section>

          <section className={`${surface} p-5 sm:p-7`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
                  Itinerari
                </p>
                <h2 className="mt-1.5 font-display text-2xl text-ink">
                  Hari-hari yang menanti
                </h2>
              </div>
              <Link
                href={`/itinerary?trip=${trip.id}`}
                className={buttonClass("secondary", "sm")}
              >
                Buka lini masa
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {upcomingActivities.length > 0 ? (
              <div className="mt-5 space-y-3">
                {upcomingActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex gap-3 rounded-2xl border border-hairline/70 bg-forest/40 px-4 py-3"
                  >
                    <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-night-soft/60 px-2 py-1.5 text-center">
                      <span className="text-[9px] uppercase tracking-[0.12em] text-steel">
                        {formatMonthDay(activity.activityDate)}
                      </span>
                      <span className="mt-0.5 text-[11px] font-semibold text-ink">
                        {formatTime(activity.startTime) || "—"}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {activity.activityName}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-secondary/50">
                        {activity.locationName} ·{" "}
                        {itineraryCategoryLabel(activity.category)}
                      </p>
                    </div>
                  </div>
                ))}
                {itineraries.length > 4 ? (
                  <Link
                    href={`/itinerary?trip=${trip.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-steel transition hover:text-ink"
                  >
                    Lihat semua {itineraries.length} aktivitas
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-steel/25 bg-forest/30 px-5 py-8 text-center">
                <Route className="mx-auto h-6 w-6 text-steel/70" />
                <p className="mt-2 text-xs text-secondary/50">
                  Lini masa masih kosong. Tambahkan pagi pertama yang tenang.
                </p>
                <Link
                  href={`/itinerary/new?trip=${trip.id}`}
                  className={buttonClass("secondary", "sm", "mt-4")}
                >
                  Tambah aktivitas
                </Link>
              </div>
            )}
          </section>

          <GalleryManager tripId={trip.id} items={gallery} />
        </div>

        <aside className="space-y-6">
          <section className={`${surface} p-5 sm:p-6`}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              Denyut anggaran
            </p>
            <h2 className="mt-1.5 font-display text-2xl text-ink">
              Hitungan yang tenang
            </h2>
            <div className="mt-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.18em] text-muted">
                    Terpakai
                  </p>
                  <p className="mt-1 font-display text-3xl text-ink">
                    {utilization}%
                  </p>
                </div>
                <p className="text-right text-xs text-secondary/50">
                  {formatCurrency(trip.totalExpenses, user.preferredCurrency)}
                  <span className="block text-[10px] text-muted">
                    dari {formatCurrency(trip.totalBudget, user.preferredCurrency)}
                  </span>
                </p>
              </div>
              <ProgressBar
                value={utilization}
                className={utilization > 100 ? "bg-danger" : "bg-steel"}
                trackClassName="mt-3 h-2.5"
              />
              <div className="mt-3 flex items-center justify-between text-[10px] text-secondary/45">
                <span>
                  Dialokasikan{" "}
                  {formatCurrency(totalAllocated, user.preferredCurrency)}
                </span>
                <span
                  className={
                    remaining < 0 ? "font-semibold text-danger" : "text-olive"
                  }
                >
                  {remaining < 0 ? "Lebih " : "Sisa "}
                  {formatCurrency(Math.abs(remaining), user.preferredCurrency)}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {budgets
                .filter((budget) => budget.allocatedAmount > 0 || budget.spent > 0)
                .slice(0, 5)
                .map((budget) => {
                  const used =
                    budget.allocatedAmount > 0
                      ? percent(budget.spent, budget.allocatedAmount)
                      : budget.spent > 0
                        ? 100
                        : 0;
                  return (
                    <div key={budget.id}>
                      <div className="flex items-center justify-between gap-3 text-[11px]">
                        <span className="text-secondary/60">
                          {budgetCategoryLabel(budget.category)}
                        </span>
                        <span className="text-secondary/40">
                          {formatCurrency(budget.spent, user.preferredCurrency)}
                        </span>
                      </div>
                      <ProgressBar value={used} className="mt-1.5 h-1.5" />
                    </div>
                  );
                })}
              {budgets.every(
                (budget) => budget.allocatedAmount === 0 && budget.spent === 0,
              ) ? (
                <p className="rounded-xl bg-forest/50 px-3 py-3 text-[11px] text-secondary/50">
                  Belum ada alokasi. Bagi anggaran ke dalam kategori untuk
                  melihat denyutnya di sini.
                </p>
              ) : null}
            </div>

            <Link
              href={`/budget?trip=${trip.id}`}
              className={buttonClass("primary", "sm", "mt-5 w-full")}
            >
              <Wallet className="h-3.5 w-3.5" />
              Buka perencana anggaran
            </Link>
          </section>

          <section className={`${surface} p-5 sm:p-6`}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              Halaman terkait
            </p>
            <div className="mt-3 space-y-2">
              {[
                {
                  href: `/itinerary?trip=${trip.id}`,
                  label: "Lini masa itinerari",
                  detail: `${itineraries.length} aktivitas`,
                  icon: Route,
                },
                {
                  href: `/budget?trip=${trip.id}`,
                  label: "Anggaran & pengeluaran",
                  detail: formatCurrency(trip.totalExpenses, user.preferredCurrency),
                  icon: Wallet,
                },
                {
                  href: `/report?trip=${trip.id}`,
                  label: "Laporan perjalanan",
                  detail: "Grafik, ringkasan & PDF",
                  icon: Compass,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-forest/60"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-steel/30 text-steel">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-ink">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-muted">
                        {item.detail}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted transition group-hover:text-ink" />
                  </Link>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
