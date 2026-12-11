import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { TripsEmptyState } from "@/components/trips/trips-empty-state";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { TripCard } from "@/components/trips/trip-card";
import { getTrips } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { tripStatusLabel } from "@/lib/constants";
import { buttonClass, surface } from "@/lib/styles";
import { formatCurrency, firstParam } from "@/lib/utils";
import type { TripStatus } from "@/types";

export const metadata: Metadata = {
  title: "Rencana Perjalanan",
};

const FILTERS: Array<{ value: "all" | TripStatus; label: string }> = [
  { value: "all", label: "Semua perjalanan" },
  { value: "Planning", label: tripStatusLabel("Planning") },
  { value: "Upcoming", label: tripStatusLabel("Upcoming") },
  { value: "Ongoing", label: tripStatusLabel("Ongoing") },
  { value: "Completed", label: tripStatusLabel("Completed") },
  { value: "Cancelled", label: tripStatusLabel("Cancelled") },
];

export default async function TravelPlanPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const requested = firstParam(params.status);
  const active =
    FILTERS.find((filter) => filter.value === requested)?.value ?? "all";

  const trips = await getTrips(user.id);
  const filtered =
    active === "all" ? trips : trips.filter((trip) => trip.status === active);

  const totalBudget = trips.reduce((sum, trip) => sum + trip.totalBudget, 0);
  const totalSpent = trips.reduce((sum, trip) => sum + trip.totalExpenses, 0);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Rencana Perjalanan"
        title="Perjalanan di cakrawala."
        description="Setiap jalan bermula dari sebuah rencana yang tenang. Simpan tempat-tempat yang terasa seperti kenangan, bahkan sebelum sempat tiba."
        actions={
          <Link href="/travel-plan/new" className={buttonClass("primary", "md")}>
            <Plus className="h-4 w-4" />
            Buat Perjalanan
          </Link>
        }
      />

      <section className="grid gap-3 sm:grid-cols-3">
        <div className={`${surface} p-5`}>
          <p className="text-[9px] uppercase tracking-[0.2em] text-muted">
            Total perjalanan
          </p>
          <p className="mt-2 font-display text-3xl text-ink">{trips.length}</p>
        </div>
        <div className={`${surface} p-5`}>
          <p className="text-[9px] uppercase tracking-[0.2em] text-muted">
            Anggaran seluruh perjalanan
          </p>
          <p className="mt-2 font-display text-2xl text-ink">
            {formatCurrency(totalBudget, user.preferredCurrency)}
          </p>
        </div>
        <div className={`${surface} p-5`}>
          <p className="text-[9px] uppercase tracking-[0.2em] text-muted">
            Terpakai sejauh ini
          </p>
          <p className="mt-2 font-display text-2xl text-ink">
            {formatCurrency(totalSpent, user.preferredCurrency)}
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={
              filter.value === "all"
                ? "/travel-plan"
                : `/travel-plan?status=${filter.value}`
            }
            className={
              active === filter.value
                ? "rounded-full border border-sage/25 bg-morning/80 px-3.5 py-2 text-[11px] font-medium text-ink shadow-soft"
                : "rounded-full border border-hairline/70 bg-panel px-3.5 py-2 text-[11px] font-medium text-secondary/60 transition hover:border-steel/60 hover:text-ink"
            }
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {trips.length === 0 ? (
        <TripsEmptyState />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-5 w-5" />}
          title="Belum ada perjalanan di bawah cahaya ini."
          description="Tidak ada perjalanan dengan status ini. Pilih saringan lain, atau mulai rencanakan sesuatu yang baru."
          action={
            <Link href="/travel-plan" className={buttonClass("secondary", "md")}>
              Tampilkan semua perjalanan
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              currency={user.preferredCurrency}
            />
          ))}
        </div>
      )}
    </div>
  );
}

