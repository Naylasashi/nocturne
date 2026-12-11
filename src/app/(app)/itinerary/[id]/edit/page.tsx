import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ItineraryForm } from "@/components/itineraries/itinerary-form";
import { PageHeader } from "@/components/ui/page-header";
import { getItineraryById } from "@/features/itineraries/data";
import { getTripById } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { isUuid } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return { title: "Ubah Aktivitas" };
  const user = await requireUser();
  const itinerary = await getItineraryById(user.id, id);
  return {
    title: itinerary ? `Ubah ${itinerary.activityName}` : "Ubah Aktivitas",
  };
}

export default async function EditItineraryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const user = await requireUser();
  const itinerary = await getItineraryById(user.id, id);
  if (!itinerary) notFound();

  const trip = await getTripById(user.id, itinerary.tripId);
  if (!trip) notFound();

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
        eyebrow="Ubah Aktivitas"
        title="Geser jam-jam dengan lembut."
        description="Ubah waktu, tempat, atau perkiraan biaya kecil. Garis waktu dan peta akan ikut menyesuaikan."
      />

      <ItineraryForm
        mode="edit"
        trip={{
          id: trip.id,
          tripName: trip.tripName,
          city: trip.city,
          country: trip.country,
          departureDate: trip.departureDate,
          returnDate: trip.returnDate,
        }}
        currency={user.preferredCurrency}
        defaultDate={itinerary.activityDate}
        initialItinerary={itinerary}
      />
    </div>
  );
}
