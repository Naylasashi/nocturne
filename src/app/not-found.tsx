import Link from "next/link";
import { Compass, MoonStar } from "lucide-react";
import { buttonClass } from "@/lib/styles";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5 py-16">
      <div className="w-full max-w-xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-night text-ivory shadow-soft">
          <MoonStar className="h-6 w-6" strokeWidth={1.4} />
        </span>
        <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.3em] text-steel">
          Di luar peta
        </p>
        <h1 className="mt-3 font-display text-[clamp(3.5rem,10vw,7rem)] font-medium leading-none text-ink">
          404
        </h1>
        <h2 className="mt-2 font-display text-3xl text-ink">
          Jalan ini tidak ada.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-secondary/55">
          The page may have moved, or the journey you were looking for belongs
          to someone else. Return to a familiar place and continue from there.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <Link href="/dashboard" className={buttonClass("primary", "md")}>
            <Compass className="h-4 w-4" />
            Kembali ke beranda
          </Link>
          <Link href="/travel-plan" className={buttonClass("secondary", "md")}>
            Lihat rencana perjalanan
          </Link>
        </div>
      </div>
    </div>
  );
}
