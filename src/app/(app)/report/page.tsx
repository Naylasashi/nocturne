import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  Compass,
  FileBarChart2,
  MapPin,
  ReceiptText,
  Route,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { TripSelect } from "@/components/trips/trip-select";
import {
  BudgetComparisonBar,
  CategoryDonut,
  DailySpendingLine,
} from "@/components/reports/report-charts";
import { ReportExport } from "@/components/reports/report-export";
import { getTripReport } from "@/features/reports/data";
import { getTrips } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import {
  BUDGET_CATEGORY_META,
  budgetCategoryLabel,
  expenseCategoryLabel,
  paymentMethodLabel,
  travelMoodLabel,
} from "@/lib/constants";
import { buttonClass, surface } from "@/lib/styles";
import {
  coverForMood,
  daysBetween,
  firstParam,
  formatCurrency,
  formatShortDate,
} from "@/lib/utils";
import type { BudgetCategory } from "@/types";

export const metadata: Metadata = {
  title: "Laporan Perjalanan",
};

export default async function ReportPage({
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
          eyebrow="Laporan Perjalanan"
          title="Sebuah cerita perlu sesuatu untuk diceritakan."
          description="Buat sebuah perjalanan dan catat beberapa pengeluaran. NOCTURNE akan merangkumnya menjadi ringkasan, grafik, dan PDF yang bisa kamu simpan."
        />
        <EmptyState
          icon={<FileBarChart2 className="h-5 w-5" />}
          title="Belum ada laporan untuk ditulis."
          description="Laporan perjalanan disusun dari perjalanan, anggaran, dan pengeluaran yang nyata. Rencanakan dulu, lalu kembali ke sini."
          action={
            <Link href="/travel-plan/new" className={buttonClass("primary", "md")}>
              Rencanakan Perjalanan
            </Link>
          }
        />
      </div>
    );
  }

  const report = await getTripReport(user.id, trip.id);
  if (!report) notFound();

  const exportData = {
    tripName: report.trip.tripName,
    destination: report.trip.destination,
    city: report.trip.city,
    country: report.trip.country,
    departureDate: formatShortDate(report.trip.departureDate),
    returnDate: formatShortDate(report.trip.returnDate),
    travelers: report.trip.travelers,
    status: report.trip.status,
    currency: user.preferredCurrency,
    totalBudget: report.totalBudget,
    totalExpenses: report.totalExpenses,
    remainingBudget: report.remainingBudget,
    utilization: report.utilization,
    averageDailySpending: report.averageDailySpending,
    expenseCount: report.expenseCount,
    itineraryCount: report.itineraryCount,
    highestCategory: report.highestCategory,
    categoryBreakdown: report.categoryBreakdown,
    expenses: report.expenses.map((expense) => ({
      expenseName: expense.expenseName,
      amount: expense.amount,
      category: expense.category,
      paymentMethod: expense.paymentMethod,
      transactionDate: formatShortDate(expense.transactionDate),
    })),
  };

  const duration = daysBetween(
    report.trip.departureDate,
    report.trip.returnDate,
  );
  const overBudget = report.remainingBudget < 0;

  const summaryCards = [
    {
      label: "Total Anggaran",
      value: formatCurrency(report.totalBudget, user.preferredCurrency),
      note: "Perkiraan awal",
      icon: Wallet,
      alert: false,
    },
    {
      label: "Total Pengeluaran",
      value: formatCurrency(report.totalExpenses, user.preferredCurrency),
      note: `${report.expenseCount} pengeluaran`,
      icon: ReceiptText,
      alert: false,
    },
    {
      label: overBudget ? "Melebihi Anggaran" : "Sisa Anggaran",
      value: formatCurrency(
        Math.abs(report.remainingBudget),
        user.preferredCurrency,
      ),
      note: `${report.utilization}% dari perkiraan`,
      icon: Compass,
      alert: overBudget,
    },
    {
      label: "Rata-rata per Hari",
      value: formatCurrency(
        report.averageDailySpending,
        user.preferredCurrency,
      ),
      note: `Perjalanan ${duration} hari`,
      icon: CalendarDays,
      alert: false,
    },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Laporan Perjalanan"
        title="Perjalanan, terhimpun."
        description="Ringkasan tenang tentang apa yang direncanakan, apa yang terpakai, dan apa yang tersisa â€” siap disimpan atau diunduh."
        actions={<ReportExport data={exportData} />}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TripSelect trips={trips} selectedId={trip.id} basePath="/report" />
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/budget?trip=${trip.id}`}
            className="text-xs font-medium text-secondary/50 transition hover:text-ink"
          >
            Buka anggaran
          </Link>
          <Link
            href={`/travel-plan/${trip.id}`}
            className="text-xs font-medium text-secondary/50 transition hover:text-ink"
          >
            Detail perjalanan
          </Link>
        </div>
      </div>

      <section className="relative overflow-hidden rounded-[2rem] border border-hairline/70 bg-sand/30 shadow-soft">
        <div className="relative min-h-[280px]">
          <Image
            src={coverForMood(report.trip.travelMood, report.trip.coverImageUrl)}
            alt={`Pemandangan ${report.trip.destination}, ${report.trip.country}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 80vw"
            className="object-cover cinematic-photo"
          />
          <div className="absolute inset-0 cinematic-overlay" />
          <div className="relative flex min-h-[280px] flex-col justify-end p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                status={report.trip.status}
                className="border-ivory/25 bg-ivory/14 text-ivory backdrop-blur-sm"
              />
              <span className="rounded-full border border-ivory/25 bg-ivory/14 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-ivory/80 backdrop-blur-sm">
                {travelMoodLabel(report.trip.travelMood)}
              </span>
            </div>
            <h2 className="mt-3 max-w-3xl font-display text-[clamp(2.2rem,4.5vw,3.8rem)] font-medium leading-[0.95] text-ivory">
              {report.trip.tripName}
            </h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ivory/65">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-sage" />
                {report.trip.city}, {report.trip.country}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-sage" />
                {formatShortDate(report.trip.departureDate)} â€”{" "}
                {formatShortDate(report.trip.returnDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-sage" />
                {report.trip.travelers} wisatawan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Route className="h-3.5 w-3.5 text-sage" />
                {report.itineraryCount} aktivitas
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`${surface} p-4 sm:p-5`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] uppercase tracking-[0.18em] text-muted">
                  {card.label}
                </p>
                <Icon className="h-4 w-4 text-steel" strokeWidth={1.6} />
              </div>
              <p
                className={`mt-2.5 truncate font-display text-lg leading-none sm:text-2xl ${
                  card.alert ? "text-danger" : "text-ink"
                }`}
              >
                {card.value}
              </p>
              <p className="mt-2 text-[10px] text-muted">{card.note}</p>
            </div>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`${surface} p-5 sm:p-6`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
                Komposisi Kategori
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink">
                Ke mana uang pergi.
              </h2>
            </div>
            {report.highestCategory ? (
              <span className="rounded-full border border-hairline/70 bg-forest/60 px-2.5 py-1 text-[9px] font-medium text-secondary">
                Tertinggi:{" "}
                {budgetCategoryLabel(
                  report.highestCategory.category as BudgetCategory,
                )}
              </span>
            ) : null}
          </div>
          <div className="mt-5">
            <CategoryDonut
              breakdown={report.categoryBreakdown}
              currency={user.preferredCurrency}
            />
          </div>
        </section>

        <section className={`${surface} p-5 sm:p-6`}>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              Rencana dan Kenyataan
            </p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              Yang dialokasikan dan yang terpakai.
            </h2>
          </div>
          <div className="mt-5">
            <BudgetComparisonBar
              breakdown={report.categoryBreakdown}
              currency={user.preferredCurrency}
            />
          </div>
        </section>
      </div>

      <section className={`${surface} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              Ritme Harian
            </p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              Pengeluaran dari hari ke hari.
            </h2>
          </div>
          <p className="text-[11px] text-secondary/70">
            {formatCurrency(report.totalExpenses, user.preferredCurrency)} selama{" "}
            {duration} hari
          </p>
        </div>
        <div className="mt-5">
          <DailySpendingLine
            data={report.dailySpending}
            currency={user.preferredCurrency}
          />
        </div>
      </section>

      <section className={`${surface} overflow-hidden`}>
        <div className="flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              Ringkasan Kategori
            </p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              Rincian selengkapnya.
            </h2>
          </div>
          <span className="text-[10px] text-muted">
            Sisa adalah alokasi dikurangi realisasi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-y border-hairline/70 bg-forest/50 text-[9px] uppercase tracking-[0.16em] text-muted">
                <th className="px-5 py-3 font-medium sm:px-6">Kategori</th>
                <th className="px-4 py-3 text-right font-medium">Alokasi</th>
                <th className="px-4 py-3 text-right font-medium">Realisasi</th>
                <th className="px-4 py-3 text-right font-medium">Sisa</th>
                <th className="px-5 py-3 font-medium sm:px-6">Pemakaian</th>
              </tr>
            </thead>
            <tbody>
              {report.categoryBreakdown.map((item) => {
                const color =
                  BUDGET_CATEGORY_META[item.category as BudgetCategory].color;
                return (
                  <tr
                    key={item.category}
                    className="border-b border-hairline/40 last:border-0"
                  >
                    <td className="px-5 py-3.5 sm:px-6">
                      <span className="flex items-center gap-2 text-xs text-ink">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        {budgetCategoryLabel(item.category as BudgetCategory)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-[11px] text-secondary/70">
                      {formatCurrency(item.budget, user.preferredCurrency)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[11px] font-medium text-ink">
                      {formatCurrency(item.actual, user.preferredCurrency)}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right text-[11px] ${
                        item.remaining < 0
                          ? "font-medium text-danger"
                          : "text-secondary/70"
                      }`}
                    >
                      {formatCurrency(item.remaining, user.preferredCurrency)}
                    </td>
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center gap-2">
                        <ProgressBar
                          value={item.percentage}
                          color={item.percentage > 100 ? "#C99289" : color}
                          className="h-1.5"
                          trackClassName="h-1.5 w-24"
                        />
                        <span className="w-10 text-right text-[10px] text-muted">
                          {item.percentage}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${surface} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              Catatan Pengeluaran
            </p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              Setiap biaya yang tercatat.
            </h2>
          </div>
          <Link
            href={`/budget?trip=${trip.id}`}
            className={buttonClass("secondary", "sm")}
          >
            Kelola pengeluaran
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {report.expenses.length > 0 ? (
          <div className="mt-4 divide-y divide-hairline/40">
            {report.expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-ink">
                    {expense.expenseName}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {formatShortDate(expense.transactionDate)} Â·{" "}
                    {expenseCategoryLabel(expense.category)} Â·{" "}
                    {paymentMethodLabel(expense.paymentMethod)}
                  </p>
                </div>
                <p className="shrink-0 text-xs font-medium text-ink">
                  {formatCurrency(expense.amount, user.preferredCurrency)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-hairline/60 bg-forest/40 px-5 py-8 text-center">
            <ReceiptText className="mx-auto h-6 w-6 text-steel/70" />
            <p className="mt-2 text-xs text-muted">
              Belum ada pengeluaran yang tercatat untuk perjalanan ini. Laporan
              akan terisi seiring bertambahnya catatan.
            </p>
            <Link
              href={`/budget/expenses/new?trip=${trip.id}`}
              className={buttonClass("secondary", "sm", "mt-4")}
            >
              Catat pengeluaran pertama
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}


