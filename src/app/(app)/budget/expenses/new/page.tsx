import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plus, Wallet } from "lucide-react";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { TripSelect } from "@/components/trips/trip-select";
import { getTrips } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { buttonClass } from "@/lib/styles";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Catat Pengeluaran",
};

export default async function NewExpensePage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string | string[] }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const requestedTrip = firstParam(params.trip);

  const trips = await getTrips(user.id);
  const trip =
    trips.find((item) => item.id === requestedTrip) ??
    trips.find((item) => item.status !== "Cancelled") ??
    trips[0];

  if (!trip) {
    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow="Pengeluaran Baru"
          title="Setiap biaya milik sebuah perjalanan."
          description="Buat rencana perjalanan terlebih dahulu. Pengeluaran, struk, dan total anggaran selalu terikat pada perjalanan tertentu."
        />
        <EmptyState
          icon={<Wallet className="h-5 w-5" />}
          title="Belum ada perjalanan untuk dicatat."
          description="Rencanakan perjalanan, tetapkan perkiraan anggarannya, lalu catat pengeluaran pertama di sini."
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

  return (
    <div className="space-y-7">
      <Link
        href={`/budget?trip=${trip.id}`}
        className="inline-flex items-center gap-2 text-xs font-medium text-secondary/65 transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke anggaran
      </Link>

      <PageHeader
        eyebrow="Pengeluaran Baru"
        title="Catat apa yang telah dibelanjakan."
        description="Satu hidangan, tiket kereta, kamar kecil di tepi air. Kategori yang sesuai terhubung otomatis agar setiap total tetap jujur."
      />

      {trips.length > 1 ? (
        <TripSelect
          trips={trips}
          selectedId={trip.id}
          basePath="/budget/expenses/new"
          label="Perjalanan untuk pengeluaran ini"
        />
      ) : null}

      <ExpenseForm
        mode="create"
        trip={{
          id: trip.id,
          tripName: trip.tripName,
          city: trip.city,
          country: trip.country,
          totalBudget: trip.totalBudget,
        }}
        currency={user.preferredCurrency}
      />
    </div>
  );
}
