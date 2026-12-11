import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { buttonClass } from "@/lib/styles";

export function TripsEmptyState() {
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-hairline/70 bg-panel/85 px-6 py-16 text-center shadow-soft sm:px-10">
      <div
        aria-hidden
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(169,188,196,0.28), transparent 50%), radial-gradient(circle at 80% 100%, rgba(213,207,192,0.35), transparent 45%)",
        }}
      />
      <div className="relative mx-auto max-w-lg">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-sage/20 bg-morning/45 text-sage">
          <Compass className="h-6 w-6" strokeWidth={1.4} />
        </span>
        <h2 className="mt-5 font-display text-[2.3rem] font-medium leading-tight text-ink">
          Belum ada perjalanan yang tertulis.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Sesuatu di luar yang familiar sedang menunggu sebuah nama, tanggal,
          dan anggaran yang tenang. Mulailah dari tempat yang terus kamu
          pikirkan.
        </p>
        <Link
          href="/travel-plan/new"
          className={buttonClass("primary", "lg", "mt-7")}
        >
          <Plus className="h-4 w-4" />
          Buat Perjalanan
        </Link>
      </div>
    </div>
  );
}
