"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertCircle, Check, Loader2, Wallet } from "lucide-react";
import { updateBudgetAllocationAction } from "@/actions/budgets";
import { ProgressBar } from "@/components/ui/progress-bar";
import { budgetCategoryLabel } from "@/lib/constants";
import { notify } from "@/lib/client";
import { buttonClass, inputClass, surface } from "@/lib/styles";
import { formatCurrency, percent } from "@/lib/utils";
import type { BudgetCategory } from "@/types";

export function AllocationCard({
  tripId,
  category,
  allocated,
  spent,
  currency,
  color,
}: {
  tripId: string;
  category: BudgetCategory;
  allocated: number;
  spent: number;
  currency: string;
  color: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(allocated > 0 ? String(allocated) : "");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const usage =
    allocated > 0 ? percent(spent, allocated) : spent > 0 ? 100 : 0;
  const remaining = allocated - spent;
  const dirty = (Number(value) || 0) !== allocated;
  const label = budgetCategoryLabel(category);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await updateBudgetAllocationAction({
        tripId,
        category,
        allocatedAmount: value === "" ? "0" : value,
      });

      if (!result.ok) {
        setError(result.error);
        notify(result.error, "error");
        return;
      }

      notify(result.message, "success");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`${surface} flex h-full flex-col p-4 transition hover:shadow-lift sm:p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ backgroundColor: `${color}24`, color }}
          >
            <Wallet className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-ink">{label}</p>
            <p className="mt-0.5 text-[10px] text-muted">
              {formatCurrency(spent, currency)} terpakai
            </p>
          </div>
        </div>
        <span className="rounded-full border border-hairline/70 bg-forest/70 px-2 py-1 text-[9px] font-medium uppercase tracking-[0.14em] text-muted">
          {allocated > 0 ? `${usage}%` : "—"}
        </span>
      </div>

      <div className="mt-4">
        <ProgressBar
          value={usage}
          color={usage > 100 ? "#B27C72" : color}
          className="h-1.5"
        />
        <div className="mt-2 flex items-center justify-between text-[10px] text-muted">
          <span>{formatCurrency(allocated, currency)} dialokasikan</span>
          <span className={remaining < 0 ? "font-medium text-danger" : ""}>
            {remaining < 0 ? "Melebihi " : "Sisa "}
            {formatCurrency(Math.abs(remaining), currency)}
          </span>
        </div>
      </div>

      <div className="mt-auto flex items-end gap-2 pt-4">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Alokasi {label}</span>
          <input
            type="number"
            min={0}
            step={1000}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="0"
            className={`${inputClass} px-3 py-2 text-xs`}
          />
        </label>
        <button
          type="submit"
          disabled={pending || !dirty}
          aria-label={`Simpan alokasi ${label}`}
          className={buttonClass("secondary", "sm", "h-[38px] w-[38px] px-0")}
        >
          {pending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Check className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {error ? (
        <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-danger">
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
          {error}
        </p>
      ) : null}
    </form>
  );
}
