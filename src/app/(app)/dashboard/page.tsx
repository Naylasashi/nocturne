import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPinned,
  MapPin,
  Plus,
  ReceiptText,
  Route,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { DashboardBudgetChart } from "@/components/dashboard/budget-chart";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { getDashboardData } from "@/features/dashboard/data";
import { getTrips } from "@/features/trips/data";
import { requireUser } from "@/lib/auth/session";
import { APP_TAGLINE, SITE_IMAGES } from "@/lib/constants";
import { buttonClass, cardHover, surface } from "@/lib/styles";
import {
  countdownTo,
  coverForMood,
  daysBetween,
  formatCurrency,
  formatShortDate,
  getDailyQuote,
  getGreeting,
  percent,
} from "@/lib/utils";
import type { RecentActivity } from "@/types";

export const metadata: Metadata = {
  title: "Dasbor",
};

const ACTIVITY_META: Record<
  RecentActivity["type"],
  { icon: typeof MapPinned; background: string; color: string }
> = {
  trip: { icon: MapPinned, background: "#DCE6DF", color: "#6E8377" },
  itinerary: { icon: Route, background: "#DEE8EA", color: "#7A949A" },
  expense: { icon: ReceiptText, background: "#EAE4D8", color: "#8A7A66" },
  budget: { icon: Wallet, background: "#E6EBE5", color: "#788A7E" },
};

export default async function DashboardPage() {
  const user = await requireUser();
  const [{ stats, upcomingTrip, budgetChart, activities }, trips] = await Promise.all([
    getDashboardData(user.id),
    getTrips(user.id),
  ]);

  const greeting = getGreeting();
  const quote = getDailyQuote();
  const firstName = user.name.split(" ")[0] ?? user.name;
  const remaining = stats.totalBudget - stats.totalExpenses;
  const utilization = percent(stats.totalExpenses, stats.totalBudget);
  const hasTrips = stats.totalTrips > 0;
  const upcomingDays = upcomingTrip
    ? daysBetween(upcomingTrip.departureDate, upcomingTrip.returnDate)
    : null;
  const memoryTrips = trips
    .filter((t) => t.status !== "Cancelled")
    .slice(0, 4);

  return (
    <div className="space-y-8 lg:space-y-10">
      <section className="px-1 pt-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-sage">
          {greeting}, {firstName}.
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,5.8vw,5rem)] font-medium leading-[0.94] tracking-[-0.02em] text-balance text-ink">
          Somewhere is waiting
          <span className="block italic text-sage">for you.</span>
        </h1>
        <p className="mt-5 max-w-xl font-display text-xl italic leading-relaxed text-secondary/80 sm:text-2xl">
          {APP_TAGLINE}
        </p>
      </section>

      <section className="relative overflow-hidden rounded-[2rem] border border-hairline/70 bg-sand/30 shadow-soft">
        <div className="relative min-h-[420px] sm:min-h-[460px] lg:min-h-[500px]">
          <Image
            src={
              upcomingTrip
                ? coverForMood(upcomingTrip.travelMood, upcomingTrip.coverImageUrl)
                : SITE_IMAGES.hero
            }
            alt={
              upcomingTrip
                ? `${upcomingTrip.destination}, ${upcomingTrip.country}`
                : "Pemandangan alam yang tenang"
            }
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1600px"
            className="cinematic-photo object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(65,76,75,0.34)_0%,rgba(65,76,75,0.16)_36%,rgba(65,76,75,0.06)_68%,rgba(65,76,75,0.18)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(65,76,75,0.52)_0%,rgba(65,76,75,0.04)_44%,rgba(65,76,75,0.10)_100%)]" />

          <div className="relative flex min-h-[420px] flex-col justify-between gap-8 p-6 sm:min-h-[460px] sm:p-8 lg:min-h-[500px] lg:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="inline-flex items-center gap-2 rounded-full border border-ivory/35 bg-ivory/18 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-ivory backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e7efe2]" />
                {upcomingTrip ? "Perjalanan berikutnya" : "Sebuah tempat menunggu"}
              </p>
              {upcomingTrip ? (
                <StatusBadge status={upcomingTrip.status} className="border-ivory/30 bg-ivory/16 text-ivory backdrop-blur-sm" />
              ) : null}
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div className="max-w-3xl">
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/72">
                  {upcomingTrip ? "Destinasi yang menanti" : "Catatan perjalanan"}
                </p>
                <h2 className="mt-4 font-display text-[clamp(2.4rem,5.2vw,4.8rem)] font-medium leading-[0.92] tracking-[-0.02em] text-balance text-ivory">
                  {upcomingTrip ? upcomingTrip.tripName : "A quiet place to begin."}
                </h2>
                {upcomingTrip ? (
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ivory/82">
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#dbe7da]" />
                      {upcomingTrip.destination}, {upcomingTrip.country}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-[#dbe7da]" />
                      {formatShortDate(upcomingTrip.departureDate)} – {formatShortDate(upcomingTrip.returnDate)}
                    </span>
                  </div>
                ) : (
                  <p className="mt-5 max-w-lg text-sm leading-relaxed text-ivory/78">
                    Rencanakan perjalanan, simpan pengeluaran, dan biarkan setiap tempat meninggalkan jejak yang lembut.
                  </p>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {upcomingTrip ? (
                    <Link href={`/travel-plan/${upcomingTrip.id}`} className={buttonClass("light", "lg")}>
                      Lihat perjalanan
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link href="/travel-plan/new" className={buttonClass("light", "lg")}>
                      <Plus className="h-4 w-4" />
                      Rencanakan perjalanan
                    </Link>
                  )}
                  <Link href="/report" className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-sm text-ivory/80 transition hover:text-ivory">
                    Lihat laporan
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {upcomingTrip ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:min-w-[280px] lg:grid-cols-1">
                  <div className="rounded-2xl border border-ivory/20 bg-ivory/12 px-4 py-4 backdrop-blur-md">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-ivory/62">Hitung mundur</p>
                    <p className="mt-2 font-display text-2xl text-ivory sm:text-3xl">{countdownTo(upcomingTrip.departureDate).label}</p>
                  </div>
                  <div className="rounded-2xl border border-ivory/20 bg-ivory/12 px-4 py-4 backdrop-blur-md">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-ivory/62">Durasi</p>
                    <p className="mt-2 font-display text-2xl text-ivory sm:text-3xl">{upcomingDays ?? 0} hari</p>
                    <p className="mt-1 text-[11px] text-ivory/62">rencana perjalanan</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total perjalanan", value: String(stats.totalTrips), note: hasTrips ? `${stats.completedTrips} selesai · ${stats.upcomingTrips} menanti` : "Belum ada perjalanan", icon: MapPinned },
          { label: "Total anggaran", value: formatCurrency(stats.totalBudget, user.preferredCurrency), note: "Untuk perjalanan aktif", icon: Wallet },
          { label: "Pengeluaran aktual", value: formatCurrency(stats.totalExpenses, user.preferredCurrency), note: `${utilization}% dari perkiraan`, icon: ReceiptText },
          { label: remaining < 0 ? "Melebihi anggaran" : "Sisa anggaran", value: formatCurrency(Math.abs(remaining), user.preferredCurrency), note: remaining < 0 ? "Perlu penyesuaian kecil" : "Masih tersedia", icon: remaining < 0 ? TrendingDown : TrendingUp },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-[1.5rem] border border-hairline/80 bg-panel/92 p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted">{item.label}</p>
                  <p className="mt-3 font-display text-[2rem] leading-none tracking-[-0.01em] text-ink sm:text-[2.2rem]">{item.value}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sage/15 bg-morning/35 text-sage">
                  <Icon className="h-4 w-4" strokeWidth={1.6} />
                </span>
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-secondary/65">{item.note}</p>
            </div>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
        <section className={`${surface} p-6 sm:p-7`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-sage">Denyut anggaran</p>
              <h2 className="mt-2 font-display text-2xl text-ink sm:text-[2rem]">Yang direncanakan, yang terpakai.</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-secondary/65">Gambaran tenang tentang bagaimana perjalananmu menggunakan anggaran yang sudah kamu siapkan.</p>
            </div>
            <Link href="/budget" className="inline-flex items-center gap-1.5 text-[11px] font-medium text-secondary/75 transition hover:text-ink">
              Lihat semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {hasTrips ? (
            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
              <div className="min-w-0">
                <DashboardBudgetChart data={budgetChart} currency={user.preferredCurrency} />
              </div>
              <div className="space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                    <span className="text-secondary/70">Terpakai sejauh ini</span>
                    <span className="font-medium text-ink">{utilization}%</span>
                  </div>
                  <ProgressBar value={utilization} color="#788A7E" />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-hairline/70 bg-forest/55 p-4">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-muted">Perkiraan</p>
                    <p className="mt-2 font-display text-xl text-ink">{formatCurrency(stats.totalBudget, user.preferredCurrency)}</p>
                  </div>
                  <div className="rounded-2xl border border-hairline/70 bg-forest/55 p-4">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-muted">Terpakai</p>
                    <p className="mt-2 font-display text-xl text-ink">{formatCurrency(stats.totalExpenses, user.preferredCurrency)}</p>
                  </div>
                  <div className="rounded-2xl border border-hairline/70 bg-forest/55 p-4">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-muted">{remaining < 0 ? "Lebih" : "Sisa"}</p>
                    <p className="mt-2 font-display text-xl text-ink">{formatCurrency(Math.abs(remaining), user.preferredCurrency)}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-hairline bg-forest/35 px-6 py-14 text-center">
              <p className="font-display text-2xl text-ink">Belum ada angka untuk diceritakan.</p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">Rencanakan perjalanan pertamamu dan anggaran akan mulai menemukan bentuknya.</p>
            </div>
          )}
        </section>

        <section className={`${surface} p-6 sm:p-7`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-sage">Aktivitas terbaru</p>
              <h2 className="mt-2 font-display text-2xl text-ink">Hal-hal yang kamu tinggalkan.</h2>
            </div>
          </div>
          {activities.length > 0 ? (
            <ul className="mt-6 space-y-4">
              {activities.slice(0, 6).map((activity, index) => {
                const meta = ACTIVITY_META[activity.type];
                const Icon = meta.icon;
                return (
                  <li key={`${activity.type}-${activity.id}`} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline/80" style={{ backgroundColor: meta.background, color: meta.color }}>
                        <Icon className="h-4 w-4" strokeWidth={1.6} />
                      </span>
                      {index < Math.min(activities.length, 6) - 1 ? <span className="mt-2 h-full w-px bg-hairline" /> : null}
                    </div>
                    <div className="min-w-0 pb-4">
                      <Link href={activity.href} className="block truncate text-sm font-medium text-ink transition hover:text-sage">{activity.title}</Link>
                      <p className="mt-1 truncate text-xs text-muted">{activity.detail}</p>
                      <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-muted/80">{formatShortDate(activity.occurredAt)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-8 rounded-[1.5rem] border border-dashed border-hairline bg-forest/35 px-6 py-10 text-center">
              <p className="font-display text-xl text-ink">Belum ada aktivitas yang tercatat.</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">Setiap rencana, catatan, dan pengeluaran akan muncul di sini.</p>
            </div>
          )}
        </section>
      </div>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 px-1">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-sage">Kenangan perjalanan</p>
            <h2 className="mt-2 font-display text-[2rem] text-ink sm:text-[2.4rem]">Places that stay with you.</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary/65">Potongan tempat yang pernah kamu simpan — seperti halaman dari jurnal perjalanan pribadi.</p>
          </div>
          <Link href="/travel-plan" className="inline-flex items-center gap-1.5 text-[11px] font-medium text-secondary/75 transition hover:text-ink">
            Lihat semua perjalanan <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {memoryTrips.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-12">
            {memoryTrips.map((trip, index) => {
              const span = index === 0 ? "md:col-span-7" : index === 1 ? "md:col-span-5" : index === 2 ? "md:col-span-5" : "md:col-span-7";
              const tall = index === 0 || index === 3;
              return (
                <Link key={trip.id} href={`/travel-plan/${trip.id}`} className={`${cardHover} group relative overflow-hidden rounded-[1.75rem] border border-hairline/70 bg-sand/20 ${span}`}>
                  <div className={`relative ${tall ? "min-h-[320px] sm:min-h-[380px]" : "min-h-[280px] sm:min-h-[380px]"}`}>
                    <Image
                      src={coverForMood(trip.travelMood, trip.coverImageUrl)}
                      alt={`${trip.destination}, ${trip.country}`}
                      fill
                      sizes={tall ? "(max-width: 768px) 100vw, 58vw" : "(max-width: 768px) 100vw, 42vw"}
                      className="cinematic-photo object-cover transition duration-700 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(65,76,75,0.58)] via-[rgba(65,76,75,0.10)] to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <p className="text-[9px] uppercase tracking-[0.2em] text-ivory/72">{trip.destination}, {trip.country}</p>
                      <p className="mt-2 font-display text-[1.8rem] leading-none text-ivory sm:text-[2.1rem]">{trip.tripName}</p>
                      <p className="mt-2 text-[11px] text-ivory/72">{formatShortDate(trip.departureDate)} – {formatShortDate(trip.returnDate)}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[1.75rem] border border-dashed border-hairline bg-panel/70 px-6 py-14 text-center">
            <p className="font-display text-2xl text-ink">Belum ada kenangan yang tersimpan.</p>
            <p className="mt-2 text-sm text-muted">Saat perjalanan dibuat, tempat-tempatmu akan muncul di sini.</p>
          </div>
        )}
      </section>

      <section className="rounded-[1.75rem] border border-hairline/70 bg-panel/85 p-6 shadow-soft sm:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-sage">Catatan kecil</p>
        <p className="mt-4 max-w-3xl font-display text-[2rem] leading-[1.15] text-ink sm:text-[2.6rem]">
          “{quote}”
        </p>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-secondary/65">
          Simpan perjalanan bukan hanya sebagai rencana, tapi sebagai cerita yang pelan-pelan kamu bentuk.
        </p>
      </section>
    </div>
  );
}
