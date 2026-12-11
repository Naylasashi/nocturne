import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MOOD_COVERS, TRAVEL_QUOTES } from "@/lib/constants";
import type { TravelMood, Trip, TripStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  value: number,
  currency = "IDR",
  options: { compact?: boolean } = {},
) {
  const safe = Number.isFinite(value) ? value : 0;

  if (options.compact && Math.abs(safe) >= 1_000_000) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(safe);
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(Number.isFinite(value) ? value : 0);
}

export function formatDate(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  },
) {
  const date = toDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("id-ID", options).format(date);
}

export function formatShortDate(value: string | Date) {
  return formatDate(value, { day: "2-digit", month: "short", year: "numeric" });
}

export function formatMonthDay(value: string | Date) {
  return formatDate(value, { weekday: "short", day: "numeric", month: "short" });
}

export function formatTime(value: string | null) {
  if (!value) return "";
  return value.slice(0, 5);
}

export function toDate(value: string | Date): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T12:00:00`);
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toDateOnly(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return String(value).slice(0, 10);
}

export function todayDateOnly() {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function daysBetween(start: string, end: string) {
  const a = toDate(start);
  const b = toDate(end);
  if (!a || !b) return 1;
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86_400_000) + 1);
}

export function countdownTo(date: string) {
  const target = toDate(date);
  if (!target) return { days: 0, label: "—" };
  const today = toDate(todayDateOnly())!;
  const days = Math.ceil((target.getTime() - today.getTime()) / 86_400_000);

  if (days < 0) return { days, label: `${Math.abs(days)} hari lalu` };
  if (days === 0) return { days, label: "Hari ini" };
  if (days === 1) return { days, label: "Besok" };
  return { days, label: `${days} hari lagi` };
}

export function deriveTripStatus(
  trip: Pick<Trip, "status" | "departureDate" | "returnDate">,
): TripStatus {
  if (trip.status === "Cancelled") return "Cancelled";

  const today = todayDateOnly();
  if (trip.returnDate < today) return "Completed";
  if (trip.departureDate <= today && trip.returnDate >= today) return "Ongoing";
  if (trip.departureDate > today) {
    return trip.status === "Planning" ? "Planning" : "Upcoming";
  }

  return trip.status;
}

export function normalizeStatusForSave(
  status: TripStatus,
  departureDate: string,
  returnDate: string,
): TripStatus {
  if (status === "Cancelled") return "Cancelled";
  const today = todayDateOnly();
  if (returnDate < today) return "Completed";
  if (departureDate <= today && returnDate >= today) return "Ongoing";
  if (departureDate > today && (status === "Ongoing" || status === "Completed")) {
    return "Upcoming";
  }
  return status;
}

export function coverForMood(mood: string, cover?: string | null) {
  if (cover) return cover;
  return MOOD_COVERS[(mood as TravelMood) ?? "Somewhere Unknown"] ?? MOOD_COVERS["Somewhere Unknown"];
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Selamat pagi";
  if (hour < 17) return "Selamat siang";
  return "Selamat malam";
}

export function getDailyQuote() {
  const day = Math.floor(Date.now() / 86_400_000);
  return TRAVEL_QUOTES[day % TRAVEL_QUOTES.length];
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function percent(part: number, total: number) {
  if (!total || total <= 0) return 0;
  return Math.min(999, Math.round((part / total) * 1000) / 10);
}

export function clampPercent(value: number) {
  return Math.max(0, Math.min(100, value));
}

export function sanitizeFilename(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function truncate(value: string, max = 120) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}

export function dayKey(date: string) {
  return toDateOnly(date);
}
