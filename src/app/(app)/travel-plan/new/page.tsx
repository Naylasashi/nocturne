import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TripForm } from "@/components/trips/trip-form";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/auth/session";
import { addDays, toDateOnly } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Buat Perjalanan",
};

export default async function NewTripPage() {
  const user = await requireUser();
  const today = new Date();
  const defaultDeparture = toDateOnly(addDays(today, 30));
  const defaultReturn = toDateOnly(addDays(today, 37));

  return (
    <div className="space-y-7">
      <Link
        href="/travel-plan"
        className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Semua perjalanan
      </Link>

      <PageHeader
        eyebrow="Perjalanan Baru"
        title="Sebutkan tempat yang terus kamu impikan."
        description="Sebuah perjalanan bisa dimulai dari garis pantai, jendela kereta, atau sekadar perasaan. Tentukan tanggalnya, dan anggaran akan mengikuti."
      />

      <TripForm
        mode="create"
        defaultDeparture={defaultDeparture}
        defaultReturn={defaultReturn}
        currency={user.preferredCurrency}
      />
    </div>
  );
}
