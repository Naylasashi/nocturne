import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plus, Route } from "lucide-react";
import { ItineraryForm } from "@/components/itineraries/itinerary-form";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { TripSelect } from "@/components/trips/trip-select";
import { getTrips } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { buttonClass } from "@/lib/styles";
import { firstParam, todayDateOnly } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tambah Aktivitas",
};

function suggestDate(departureDate: string, returnDate: string) {
  const today = todayDateOnly();
  if (today < departureDate) return departureDate;
  if (today > returnDate) return returnDate;
  return today;
}

export default async function NewItineraryPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string | string[]; date?: string | string[] }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const requestedTrip = firstParam(params.trip);
  const requestedDate = firstParam(params.date);

  const trips = await getTrips(user.id);
  const trip =
    trips.find((item) => item.id === requestedTrip) ??
    trips.find((item) => item.status !== "Cancelled") ??
    trips[0];

  if (!trip) {
    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow="Aktivitas Baru"
          title="Garis waktu butuh perjalanan lebih dulu."
          description="Buat rencana perjalanan, lalu kembali ke sini untuk menambahkan tempat-tempat yang akan mengisi hari-hari."
        />
        <EmptyState
          icon={<Route className="h-5 w-5" />}
          title="Belum ada perjalanan untuk dibentuk."
          description="NOCTURNE membutuhkan tanggal dan tujuan perjalanan sebelum sebuah aktivitas bisa menjadi bagiannya."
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

  const dateWithinRange =
    requestedDate &&
    requestedDate >= trip.departureDate &&
    requestedDate <= trip.returnDate
      ? requestedDate
      : suggestDate(trip.departureDate, trip.returnDate);

  return (
    <div className="space-y-7">
      <Link
        href={`/itinerary?trip=${trip.id}`}
        className="inline-flex items-center gap-2 text-xs font-medium text-secondary/55 transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke garis waktu
      </Link>

      <PageHeader
        eyebrow="Aktivitas Baru"
        title="Biarkan hari menampung satu hal lagi."
        description="Kereta di tengah hari, meja di tepi air, museum yang hampir terlewat. Tambahkan ke garis waktu, dan peta akan menyusul bila bisa."
      />

      {trips.length > 1 ? (
        <TripSelect
          trips={trips}
          selectedId={trip.id}
          basePath="/itinerary/new"
          label="Perjalanan untuk aktivitas ini"
        />
      ) : null}

      <ItineraryForm
        mode="create"
        trip={{
          id: trip.id,
          tripName: trip.tripName,
          city: trip.city,
          country: trip.country,
          departureDate: trip.departureDate,
          returnDate: trip.returnDate,
        }}
        currency={user.preferredCurrency}
        defaultDate={dateWithinRange}
      />
    </div>
  );
}
