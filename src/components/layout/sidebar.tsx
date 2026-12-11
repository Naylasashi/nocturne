"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useEffect, useState, useTransition } from "react";
import {
  ChevronUp,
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

function SidebarContent({
  user,
  onNavigate,
}: {
  user: ShellUser;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [pending, startTransition] = useTransition();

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
    <div className="flex h-full min-h-0 flex-col">
      <div className="px-6 pb-8 pt-7">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="group flex items-center gap-3"
        >
          <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 bg-ivory/[0.06] text-ivory transition group-hover:border-steel/60">
            <MoonStar className="h-5 w-5" strokeWidth={1.4} />
            <span className="absolute inset-1 rounded-full border border-ivory/10" />
          </span>
          <span>
            <span className="block font-display text-[1.35rem] font-medium tracking-[0.28em] text-ivory">
              NOCTURNE
            </span>
            <span className="mt-0.5 block text-[10px] uppercase tracking-[0.2em] text-steel">
              Somewhere beyond the familiar.
            </span>
          </span>
        </Link>
      </div>

      <nav className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-1" aria-label="Navigasi utama">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition duration-300",
                active
                  ? "bg-night-soft text-ivory shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  : "text-secondary/80 hover:bg-storm/40 hover:text-ivory",
              )}
            >
              <span
                className={cn(
                  "absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-sage transition-all duration-300",
                  active ? "opacity-100" : "opacity-0 group-hover:opacity-50",
                )}
              />
              <Icon
                className={cn(
                  "h-[18px] w-[18px] transition",
                  active
                    ? "text-sage"
                    : "text-steel/55 group-hover:text-sage",
                )}
                strokeWidth={1.6}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 pb-5">
        <div className="rounded-2xl border border-ivory/8 bg-ivory/[0.035] px-4 py-4">
          <p className="font-display text-[15px] italic leading-relaxed text-ivory/75">
            “Kumpulkan momen, bukan sekadar destinasi.”
          </p>
          <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-steel/60">
            Catatan perjalanan NOCTURNE
          </p>
        </div>
      </div>

      <div className="relative border-t border-ivory/8 px-3 py-4">
        {profileOpen ? (
          <>
            <button
              type="button"
              aria-label="Tutup menu profil"
              className="fixed inset-0 z-10 cursor-default"
              onClick={() => setProfileOpen(false)}
            />
            <div className="animate-fade-up absolute bottom-[calc(100%-4px)] left-3 right-3 z-20 overflow-hidden rounded-2xl border border-steel/25 bg-night-soft p-1.5 shadow-lift">
              <Link
                href="/settings"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-ivory/75 transition hover:bg-ivory/8 hover:text-ivory"
              >
                <Settings className="h-4 w-4 text-steel" />
                Pengaturan profil
              </Link>
              <button
                type="button"
                onClick={logout}
                disabled={pending}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs text-ivory/75 transition hover:bg-danger/15 hover:text-ivory disabled:opacity-60"
              >
                <LogOut className="h-4 w-4 text-danger" />
                {pending ? "Sedang keluar…" : "Keluar"}
              </button>
            </div>
          </>
        ) : null}

        <button
          type="button"
          onClick={() => setProfileOpen((open) => !open)}
          aria-expanded={profileOpen}
          className="flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left transition hover:bg-ivory/6"
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ivory/15 bg-steel/20 text-xs font-semibold text-ivory">
            {user.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt={user.name}
                fill
                sizes="40px"
                className="object-cover"
              />
            ) : (
              initials(user.name)
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-ivory/90">
              {user.name}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-steel/50">
              {user.email}
            </span>
          </span>
          <ChevronUp
            className={cn(
              "h-3.5 w-3.5 text-steel/50 transition",
              profileOpen && "rotate-180",
            )}
          />
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ user }: { user: ShellUser }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <aside className="sidebar-texture fixed inset-y-0 left-0 z-40 hidden h-dvh w-[272px] flex-col overflow-hidden lg:flex">
        <SidebarContent user={user} />
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-steel/15 bg-canvas/92 px-4 backdrop-blur-md lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-night text-ivory">
            <MoonStar className="h-4 w-4" />
          </span>
          <span className="font-display text-lg tracking-[0.24em] text-ink">
            NOCTURNE
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-steel/25 bg-panel text-ink"
          aria-label="Buka navigasi"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className={cn(
            "absolute inset-0 bg-night/75 backdrop-blur-[2px] transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={cn(
            "sidebar-texture absolute inset-y-0 left-0 flex w-[286px] flex-col overflow-hidden shadow-lift transition-transform duration-300 ease-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="absolute right-3 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-ivory/15 text-ivory/70 transition hover:bg-ivory/8 hover:text-ivory"
            aria-label="Tutup navigasi"
          >
            <X className="h-4 w-4" />
          </button>
          <SidebarContent user={user} onNavigate={() => setMobileOpen(false)} />
        </aside>
      </div>
    </>
  );
}
