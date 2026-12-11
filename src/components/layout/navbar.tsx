"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  ChevronDown,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  MoonStar,
  Route,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { notify } from "@/lib/client";
import { cn, initials } from "@/lib/utils";

export interface ShellUser {
  name: string;
  email: string;
  avatarUrl: string | null;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: LayoutDashboard },
  { href: "/travel-plan", label: "Rencana Perjalanan", icon: MapPinned },
  { href: "/itinerary", label: "Rencana Aktivitas", icon: Route },
  { href: "/budget", label: "Anggaran & Pengeluaran", icon: Wallet },
  { href: "/report", label: "Laporan Perjalanan", icon: FileBarChart2 },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({ user }: { user: ShellUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  function logout() {
    startTransition(async () => {
      const result = await logoutAction();
      if (result.ok) {
        notify("Sudah keluar. Sampai jumpa di perjalanan berikutnya.", "info");
        router.push("/login");
        router.refresh();
      } else {
        notify(result.error, "error");
      }
    });
  }

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4 lg:px-8">
        <header className="mx-auto flex h-[68px] w-full max-w-none items-center justify-between rounded-[1.4rem] border border-hairline/80 bg-[#f5f5ef]/88 px-3 shadow-[0_12px_40px_-28px_rgba(65,76,75,0.35)] backdrop-blur-xl sm:px-4 lg:px-5">
          <Link href="/dashboard" className="flex items-center gap-3 pl-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-sage/25 bg-morning/40 text-sage">
              <MoonStar className="h-[18px] w-[18px]" strokeWidth={1.4} />
            </span>
            <span className="hidden sm:block">
              <span className="block font-display text-[1.2rem] font-medium tracking-[0.26em] text-ink">
                NOCTURNE
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2.5 text-[12px] font-medium tracking-[0.01em] transition duration-200",
                    active
                      ? "bg-morning/70 text-ink shadow-[inset_0_0_0_1px_rgba(120,138,126,0.18)]"
                      : "text-secondary/80 hover:bg-morning/35 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-3 rounded-full border border-hairline bg-panel/70 py-1.5 pl-1.5 pr-3 text-left transition hover:border-steel/30 hover:bg-morning/20"
              >
                <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sage/20 bg-morning/50 text-[10px] font-semibold text-ink">
                  {user.avatarUrl ? (
                    <Image src={user.avatarUrl} alt={user.name} fill sizes="32px" className="object-cover" />
                  ) : (
                    initials(user.name)
                  )}
                </span>
                <span className="hidden max-w-[140px] xl:block">
                  <span className="block truncate text-[12px] font-medium text-ink/90">{user.name}</span>
                </span>
                <ChevronDown className={cn("h-3.5 w-3.5 text-sage transition", profileOpen && "rotate-180")} />
              </button>

              {profileOpen ? (
                <>
                  <button type="button" aria-label="Tutup menu profil" className="fixed inset-0 z-10 cursor-default" onClick={() => setProfileOpen(false)} />
                  <div className="animate-fade-up absolute right-0 top-[calc(100%+10px)] z-20 w-60 overflow-hidden rounded-2xl border border-hairline bg-panel/96 p-1.5 shadow-lift backdrop-blur-xl">
                    <div className="border-b border-hairline/70 px-3 py-3">
                      <p className="truncate text-xs font-medium text-ink">{user.name}</p>
                      <p className="mt-0.5 truncate text-[10px] text-muted">{user.email}</p>
                    </div>
                    <div className="pt-1.5">
                      <Link
                        href="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-secondary transition hover:bg-morning/30 hover:text-ink"
                      >
                        <Settings className="h-4 w-4 text-sage" />
                        Pengaturan profil
                      </Link>
                      <button
                        type="button"
                        onClick={logout}
                        disabled={pending}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs text-secondary transition hover:bg-danger/10 hover:text-danger disabled:opacity-60"
                      >
                        <LogOut className="h-4 w-4 text-danger" />
                        {pending ? "Sedang keluar..." : "Keluar"}
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-panel/70 text-ink lg:hidden"
              aria-label="Buka navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>
      </div>

      <div
        className={cn("fixed inset-0 z-[60] lg:hidden", mobileOpen ? "pointer-events-auto" : "pointer-events-none")}
        aria-hidden={!mobileOpen}
      >
        <div
          className={cn("absolute inset-0 bg-night/20 backdrop-blur-[2px] transition-opacity duration-300", mobileOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(320px,calc(100vw-24px))] flex-col border-l border-hairline bg-[#f5f5ef]/96 shadow-lift backdrop-blur-xl transition-transform duration-300 ease-out",
            mobileOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-hairline/70 px-5 py-5">
            <span className="font-display text-lg tracking-[0.24em] text-ink">NOCTURNE</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-secondary transition hover:bg-morning/30 hover:text-ink"
              aria-label="Tutup navigasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition",
                    active ? "bg-morning/60 text-ink" : "text-secondary/85 hover:bg-morning/30 hover:text-ink",
                  )}
                >
                  <Icon className={cn("h-[18px] w-[18px]", active ? "text-sage" : "text-steel")} strokeWidth={1.6} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-hairline/70 p-4">
            <div className="mb-4 flex items-center gap-3 px-2">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sage/20 bg-morning/50 text-xs font-semibold text-ink">
                {user.avatarUrl ? (
                  <Image src={user.avatarUrl} alt={user.name} fill sizes="40px" className="object-cover" />
                ) : (
                  initials(user.name)
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium text-ink">{user.name}</span>
                <span className="block truncate text-[10px] text-muted">{user.email}</span>
              </span>
            </div>
            <Link
              href="/settings"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-secondary transition hover:bg-morning/30 hover:text-ink"
            >
              <Settings className="h-4 w-4 text-sage" />
              Pengaturan profil
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={pending}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs text-secondary transition hover:bg-danger/10 hover:text-danger disabled:opacity-60"
            >
              <LogOut className="h-4 w-4 text-danger" />
              {pending ? "Sedang keluar..." : "Keluar"}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
