import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TripForm } from "@/components/trips/trip-form";
import { PageHeader } from "@/components/ui/page-header";
import { getTripById } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { isUuid } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return { title: "Ubah Perjalanan" };
  const user = await requireUser();
  const trip = await getTripById(user.id, id);
  return { title: trip ? `Ubah ${trip.tripName}` : "Ubah Perjalanan" };
}

export default async function EditTripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const user = await requireUser();
  const trip = await getTripById(user.id, id);
  if (!trip) notFound();

  return (
    <div className="space-y-7">
      <Link
        href={`/travel-plan/${trip.id}`}
        className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke perjalanan
      </Link>

      <PageHeader
        eyebrow="Ubah Perjalanan"
        title="Tulis ulang detailnya."
        description="Ubah jalan, tanggal, atau anggaran yang tenang. Semua yang terhubung dengan perjalanan ini tetap selaras."
      />

      <TripForm
        mode="edit"
        initialTrip={trip}
        defaultDeparture={trip.departureDate}
        defaultReturn={trip.returnDate}
        currency={user.preferredCurrency}
      />
    </div>
  );
}
