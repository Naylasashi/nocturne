import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Layers,
  Plus,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { AllocationCard } from "@/components/budgets/allocation-card";
import { ExpenseFilters } from "@/components/expenses/expense-filters";
import { ExpenseList } from "@/components/expenses/expense-list";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { TripSelect } from "@/components/trips/trip-select";
import { getBudgetsWithSpent } from "@/features/budgets/data";
import {
  getExpenses,
  type ExpenseFilters as ExpenseQuery,
} from "@/features/expenses/data";
import { getTrips } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import {
  BUDGET_CATEGORIES,
  BUDGET_CATEGORY_META,
  EXPENSE_CATEGORIES,
} from "@/lib/constants";
import { buttonClass, surface } from "@/lib/styles";
import { firstParam, formatCurrency, percent } from "@/lib/utils";
import type { ExpenseCategory } from "@/types";

export const metadata: Metadata = {
  title: "Anggaran & Pengeluaran",
};

const SORT_VALUES = [
  "date_desc",
  "date_asc",
  "amount_desc",
  "amount_asc",
] as const;

function isDateOnly(value: string | undefined) {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export default async function BudgetPage({
  searchParams,
}: {
  searchParams: Promise<{
    trip?: string | string[];
    q?: string | string[];
    category?: string | string[];
    from?: string | string[];
    to?: string | string[];
    sort?: string | string[];
  }>;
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
          eyebrow="Anggaran & Pengeluaran"
          title="Sebuah catatan butuh perjalanan."
          description="Saat rencana perjalanan sudah ada, NOCTURNE dapat menyimpan alokasinya, pengeluarannya, dan aritmetika sunyi di antaranya."
        />
        <EmptyState
          icon={<Wallet className="h-5 w-5" />}
          title="Belum ada yang bisa dihitung."
          description="Buat rencana perjalanan dengan perkiraan anggaran. Lalu kembali ke sini untuk membaginya ke dalam kategori dan mencatat apa yang telah dibelanjakan."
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

  const rawCategory = firstParam(params.category);
  const category =
    rawCategory &&
    EXPENSE_CATEGORIES.includes(rawCategory as ExpenseCategory)
      ? rawCategory
      : "all";
  const rawSort = firstParam(params.sort);
  const sort = SORT_VALUES.includes((rawSort ?? "") as (typeof SORT_VALUES)[number])
    ? (rawSort as ExpenseQuery["sort"])
    : "date_desc";
  const from = firstParam(params.from);
  const to = firstParam(params.to);
  const q = firstParam(params.q) ?? "";

  const filters: ExpenseQuery = {
    search: q,
    category,
    from: isDateOnly(from) ? from : undefined,
    to: isDateOnly(to) ? to : undefined,
    sort,
  };

  const [budgets, expenses] = await Promise.all([
    getBudgetsWithSpent(user.id, trip.id),
    getExpenses(user.id, trip.id, filters),
  ]);

  const budgetMap = new Map(
    budgets.map((budget) => [budget.category, budget] as const),
  );

  const totalAllocated = budgets.reduce(
    (sum, budget) => sum + budget.allocatedAmount,
    0,
  );
  const totalSpent = trip.totalExpenses;
  const remaining = trip.totalBudget - totalSpent;
  const unallocated = trip.totalBudget - totalAllocated;
  const utilization = percent(totalSpent, trip.totalBudget);
  const overBudget = remaining < 0;
  const overAllocated = unallocated < 0;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Anggaran & Pengeluaran"
        title="Aritmetika sunyi sebuah perjalanan."
        description="Bagi perkiraan ke dalam kategori, catat setiap biaya, dan biarkan semua total menghitung ulang dirinya saat sesuatu berubah."
        actions={
          <Link
            href={`/budget/expenses/new?trip=${trip.id}`}
            className={buttonClass("primary", "md")}
          >
            <Plus className="h-4 w-4" />
            Catat Pengeluaran
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TripSelect trips={trips} selectedId={trip.id} basePath="/budget" />
        <Link
          href={`/travel-plan/${trip.id}/edit`}
          className="text-xs font-medium text-secondary/65 transition hover:text-ink"
        >
          Ubah anggaran perjalanan
        </Link>
      </div>

      <section className={`${surface} overflow-hidden`}>
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
                {trip.tripName}
              </p>
              <span className="rounded-full border border-steel/20 bg-panel/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-secondary/45">
                {trip.city}, {trip.country}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1">
              <p className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none text-ink">
                {formatCurrency(totalSpent, user.preferredCurrency)}
              </p>
              <p className="pb-1 text-xs text-muted">
                terpakai dari total anggaran{" "}
                {formatCurrency(trip.totalBudget, user.preferredCurrency)}
              </p>
            </div>

            <ProgressBar
              value={utilization}
              color={overBudget ? "#C99289" : "#8FA3AA"}
              trackClassName="mt-5 h-2.5"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted">
              <span>{utilization}% dari perkiraan terpakai</span>
              <span
                className={
                  overBudget ? "font-medium text-danger" : "text-olive"
                }
              >
                {overBudget ? "Melebihi anggaran " : "Sisa anggaran "}
                {formatCurrency(Math.abs(remaining), user.preferredCurrency)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-hairline/60 bg-forest/60 p-3.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                Dialokasikan
              </p>
              <p className="mt-1.5 font-display text-xl text-ink">
                {formatCurrency(totalAllocated, user.preferredCurrency)}
              </p>
            </div>
            <div className="rounded-2xl border border-hairline/60 bg-forest/60 p-3.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                {overAllocated ? "Melebihi anggaran" : "Belum dialokasikan"}
              </p>
              <p
                className={`mt-1.5 font-display text-xl ${
                  overAllocated ? "text-danger" : "text-ink"
                }`}
              >
                {formatCurrency(Math.abs(unallocated), user.preferredCurrency)}
              </p>
            </div>
            <div className="rounded-2xl border border-hairline/60 bg-forest/70 p-3.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                Total Pengeluaran
              </p>
              <p className="mt-1.5 font-display text-xl text-ink">
                {trip.totalExpenses > 0 ? formatCurrency(totalSpent, user.preferredCurrency) : "â€”"}
              </p>
            </div>
            <div className="rounded-2xl border border-hairline/60 bg-forest/70 p-3.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                Baris catatan
              </p>
              <p className="mt-1.5 font-display text-xl text-ink">
                {expenses.length}
                <span className="ml-1 text-[10px] font-sans text-muted">
                  tersaring
                </span>
              </p>
            </div>
          </div>
        </div>

        {overAllocated ? (
          <div className="flex items-start gap-2.5 border-t border-danger/25 bg-danger/8 px-5 py-3 text-xs leading-relaxed text-danger">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Alokasi kategori melebihi anggaran perjalanan. Naikkan anggaran di
            halaman perjalanan atau turunkan salah satu alokasi di bawah.
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.08fr]">
        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
                Alokasi Anggaran
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink">
                Bagi perkiraannya.
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
              <Layers className="h-3.5 w-3.5 text-steel" />
              {BUDGET_CATEGORIES.length} kategori
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {BUDGET_CATEGORIES.map((categoryName) => {
              const budget = budgetMap.get(categoryName);
              return (
                <AllocationCard
                  key={categoryName}
                  tripId={trip.id}
                  category={categoryName}
                  allocated={budget?.allocatedAmount ?? 0}
                  spent={budget?.spent ?? 0}
                  currency={user.preferredCurrency}
                  color={BUDGET_CATEGORY_META[categoryName].color}
                />
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
                Catatan Pengeluaran
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink">
                Yang dibayar oleh perjalanan.
              </h2>
            </div>
            <Link
              href={`/budget/expenses/new?trip=${trip.id}`}
              className={buttonClass("secondary", "sm")}
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah
            </Link>
          </div>

          <ExpenseFilters
            tripId={trip.id}
            values={{
              q,
              category,
              from: from ?? "",
              to: to ?? "",
              sort: sort ?? "date_desc",
            }}
          />

          <ExpenseList
            expenses={expenses}
            currency={user.preferredCurrency}
          />

          <Link
            href={`/report?trip=${trip.id}`}
            className={`${surface} flex items-center justify-between gap-3 p-4 transition hover:shadow-lift`}
          >
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-panel text-steel">
                <ReceiptText className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-xs font-medium text-ink">
                  Buka laporan perjalanan
                </span>
                <span className="mt-0.5 block text-[10px] text-muted">
                  Grafik, ringkasan kategori, dan PDF yang siap dicetak.
                </span>
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted" />
          </Link>
        </section>
      </div>
    </div>
  );
}

