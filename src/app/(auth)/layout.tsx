import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MoonStar } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { SITE_IMAGES } from "@/lib/constants";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#d8ddd6] text-ink">
      <Image
        src={SITE_IMAGES.auth}
        alt="Pemandangan alam sinematik saat senja"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(245,245,239,0.62)_0%,rgba(245,245,239,0.34)_36%,rgba(65,76,75,0.10)_68%,rgba(65,76,75,0.22)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(65,76,75,0.30)_0%,rgba(245,245,239,0.02)_38%,rgba(245,245,239,0.10)_100%)]" />

      <header className="relative z-20 mx-auto flex w-full max-w-[1520px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12 lg:py-7">
        <Link href="/login" className="group flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-panel/55 text-ink backdrop-blur-md transition group-hover:bg-panel/75">
            <MoonStar className="h-5 w-5" strokeWidth={1.4} />
          </span>
          <span>
            <span className="block font-display text-[1.35rem] font-medium tracking-[0.28em] text-ink">
              NOCTURNE
            </span>
            <span className="mt-0.5 hidden text-[9px] uppercase tracking-[0.24em] text-secondary/80 sm:block">
              Travel Management Journal
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi autentikasi" className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="rounded-full border border-transparent px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-secondary transition hover:text-ink"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="rounded-full border border-ink/10 bg-panel/55 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink backdrop-blur-md transition hover:bg-panel/80"
          >
            Buat Akun
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1520px] items-end gap-10 px-5 pb-10 pt-4 sm:px-8 lg:min-h-[calc(100dvh-96px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,460px)] lg:items-center lg:gap-12 lg:px-12 lg:pb-14 lg:pt-0 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,480px)]">
        <section className="max-w-3xl pb-2 lg:pb-10">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-secondary/80">
            <span className="h-px w-8 bg-sage/50" />
            Jurnal perjalanan pribadi
          </p>
          <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.8rem,7vw,5.8rem)] font-medium leading-[0.9] tracking-[-0.02em] text-balance text-ink">
            Beyond Every
            <span className="block text-sage">Destination.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-secondary/85 sm:text-base">
            Rencanakan perjalanan, susun pengalaman, dan simpan setiap destinasi
            sebagai cerita yang layak dikenang.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[10px] uppercase tracking-[0.22em] text-secondary/70">
            <span className="inline-flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-sage" />
              Rencana perjalanan
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-sage" />
              Anggaran &amp; pengeluaran
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-sage" />
              Laporan perjalanan
            </span>
          </div>

          <p className="mt-14 hidden max-w-sm font-display text-lg italic leading-relaxed text-secondary/70 lg:block">
            &ldquo;Is this the place that I&apos;ve been dreaming of?&rdquo;
          </p>
        </section>

        <section className="w-full lg:justify-self-end">
          <div className="rounded-[1.75rem] border border-hairline/80 bg-panel/82 p-6 shadow-[0_30px_90px_-45px_rgba(65,76,75,0.35)] backdrop-blur-xl sm:p-8">
            {children}
          </div>
          <p className="mt-5 text-center text-[10px] uppercase tracking-[0.22em] text-secondary/60">
            Kumpulkan momen, bukan sekadar destinasi.
          </p>
        </section>
      </main>
    </div>
  );
}
