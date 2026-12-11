import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = {
  title: "Buat akun",
};

export default function RegisterPage() {
  return (
    <div className="animate-fade-up">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-steel">
        Mulai dari sini
      </p>
      <h2 className="mt-3 font-display text-[2.4rem] font-medium leading-[0.95] text-ink">
        Buat akun NOCTURNE.
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-secondary/60">
        Buat jurnal perjalanan pribadi untuk tempat-tempat yang belum kamu temui.
      </p>

      <div className="mt-8">
        <RegisterForm />
      </div>

      <p className="mt-7 text-center text-xs text-secondary/55">
        Sudah punya jurnal?{" "}
        <Link
          href="/login"
          className="font-medium text-ink underline decoration-steel/40 underline-offset-4 transition hover:decoration-ink"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
