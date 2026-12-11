import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Masuk",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : undefined;

  return (
    <div className="animate-fade-up">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-steel">
        Selamat datang kembali
      </p>
      <h2 className="mt-3 font-display text-[2.4rem] font-medium leading-[0.95] text-ink">
        Masuk ke akunmu.
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-secondary/60">
        Lanjutkan perjalananmu dan kelola setiap rencana dengan tenang.
      </p>

      <div className="mt-8">
        <LoginForm nextPath={nextPath} />
      </div>

      <p className="mt-7 text-center text-xs text-secondary/55">
        Baru di NOCTURNE?{" "}
        <Link
          href="/register"
          className="font-medium text-ink underline decoration-steel/40 underline-offset-4 transition hover:decoration-ink"
        >
          Mulai perjalanan pertamamu
        </Link>
      </p>
    </div>
  );
}
