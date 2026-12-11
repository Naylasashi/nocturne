import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { PageHeader } from "@/components/ui/page-header";
import { getExpenseById } from "@/features/expenses/data";
import { getTripById } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { isUuid } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return { title: "Ubah Pengeluaran" };
  const user = await requireUser();
  const expense = await getExpenseById(user.id, id);
  return {
    title: expense ? `Ubah ${expense.expenseName}` : "Ubah Pengeluaran",
  };
}

export default async function EditExpensePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const user = await requireUser();
  const expense = await getExpenseById(user.id, id);
  if (!expense) notFound();

  const trip = await getTripById(user.id, expense.tripId);
  if (!trip) notFound();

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
        eyebrow="Ubah Pengeluaran"
        title="Perbaiki catatan."
        description="Ubah jumlah, kategori, atau struk. Total perjalanan dan laporan perjalanan langsung dihitung ulang."
      />

      <ExpenseForm
        mode="edit"
        trip={{
          id: trip.id,
          tripName: trip.tripName,
          city: trip.city,
          country: trip.country,
          totalBudget: trip.totalBudget,
        }}
        currency={user.preferredCurrency}
        initialExpense={expense}
      />
    </div>
  );
}
