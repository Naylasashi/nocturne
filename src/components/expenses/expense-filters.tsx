"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Filter, RotateCcw, Search } from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  expenseCategoryLabel,
} from "@/lib/constants";
import { buttonClass, inputClass } from "@/lib/styles";

export interface ExpenseFilterValues {
  q: string;
  category: string;
  from: string;
  to: string;
  sort: string;
}

export function ExpenseFilters({
  tripId,
  values,
}: {
  tripId: string;
  values: ExpenseFilterValues;
}) {
  const router = useRouter();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    params.set("trip", tripId);

    for (const key of ["q", "category", "from", "to", "sort"] as const) {
      const value = String(formData.get(key) ?? "").trim();
      if (value && value !== "all") params.set(key, value);
    }

    router.push(`/budget?${params.toString()}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-hairline/70 bg-forest/45 p-3.5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
          <Filter className="h-3 w-3 text-steel" />
          Saring catatan
        </p>
        <Link
          href={`/budget?trip=${tripId}`}
          className="inline-flex items-center gap-1 text-[10px] font-medium text-muted transition hover:text-ink"
        >
          <RotateCcw className="h-3 w-3" />
          Atur Ulang
        </Link>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Cari pengeluaran</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-steel" />
          <input
            name="q"
            defaultValue={values.q}
            placeholder="Cari pengeluaran"
            className={`${inputClass} py-2 pl-9 text-xs`}
          />
        </label>

        <label>
          <span className="sr-only">Kategori pengeluaran</span>
          <select
            name="category"
            defaultValue={values.category || "all"}
            className={`${inputClass} py-2 text-xs`}
          >
            <option value="all">Semua kategori</option>
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {expenseCategoryLabel(category)}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Dari tanggal</span>
          <input
            name="from"
            type="date"
            defaultValue={values.from}
            className={`${inputClass} py-2 text-xs`}
            aria-label="Dari tanggal"
          />
        </label>

        <label>
          <span className="sr-only">Sampai tanggal</span>
          <input
            name="to"
            type="date"
            defaultValue={values.to}
            className={`${inputClass} py-2 text-xs`}
            aria-label="Sampai tanggal"
          />
        </label>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Urutkan pengeluaran</span>
          <select
            name="sort"
            defaultValue={values.sort || "date_desc"}
            className={`${inputClass} py-2 text-xs`}
          >
            <option value="date_desc">Terbaru dahulu</option>
            <option value="date_asc">Terlama dahulu</option>
            <option value="amount_desc">Jumlah tertinggi</option>
            <option value="amount_asc">Jumlah terendah</option>
          </select>
        </label>
        <button type="submit" className={buttonClass("primary", "sm")}>
          Terapkan
        </button>
      </div>
    </form>
  );
}
