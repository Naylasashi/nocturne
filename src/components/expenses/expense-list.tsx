import Link from "next/link";
import { Paperclip, Pencil, ReceiptText } from "lucide-react";
import { deleteExpenseAction } from "@/actions/expenses";
import { DeleteActionButton } from "@/components/ui/delete-action-button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  EXPENSE_CATEGORY_COLORS,
  expenseCategoryLabel,
  paymentMethodLabel,
} from "@/lib/constants";
import { buttonClass } from "@/lib/styles";
import { formatCurrency, formatShortDate } from "@/lib/utils";
import type { Expense } from "@/types";

export function ExpenseList({
  expenses,
  currency,
}: {
  expenses: Expense[];
  currency: string;
}) {
  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText className="h-5 w-5" />}
        title="Belum ada pengeluaran."
        description="Belum ada yang cocok dengan saringan ini. Atur ulang catatan, atau catat biaya pertama perjalanan."
        className="px-5 py-10"
      />
    );
  }

  return (
    <div className="space-y-2.5">
      {expenses.map((expense) => (
        <article
          key={expense.id}
          className="group rounded-2xl border border-hairline/60 bg-panel p-3.5 transition hover:border-steel/40 hover:shadow-soft sm:p-4"
        >
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: `${EXPENSE_CATEGORY_COLORS[expense.category]}22`,
                color: EXPENSE_CATEGORY_COLORS[expense.category],
              }}
            >
              <ReceiptText className="h-4 w-4" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {expense.expenseName}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {formatShortDate(expense.transactionDate)} ·{" "}
                    {paymentMethodLabel(expense.paymentMethod)} ·{" "}
                    {expenseCategoryLabel(expense.category)}
                  </p>
                </div>
                <p className="shrink-0 font-display text-lg text-ink">
                  {formatCurrency(expense.amount, currency)}
                </p>
              </div>

              {expense.notes ? (
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-muted">
                  {expense.notes}
                </p>
              ) : null}

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                {expense.receiptUrl ? (
                  <a
                    href={expense.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[10px] font-medium text-steel transition hover:text-ink"
                  >
                    <Paperclip className="h-3 w-3" />
                    Lihat struk
                  </a>
                ) : (
                  <span className="text-[10px] text-muted">
                    Tanpa struk terlampir
                  </span>
                )}

                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/budget/expenses/${expense.id}/edit`}
                    className={buttonClass("secondary", "sm", "h-8 px-2.5")}
                  >
                    <Pencil className="h-3 w-3" />
                    Ubah
                  </Link>
                  <DeleteActionButton
                    action={deleteExpenseAction.bind(null, expense.id)}
                    title="Hapus pengeluaran ini?"
                    description={`“${expense.expenseName}” akan dihapus dan semua total anggaran akan dihitung ulang. Berkas struknya ikut dihapus dari penyimpanan Blob.`}
                    label="Hapus pengeluaran"
                    confirmLabel="Hapus pengeluaran"
                    iconOnly
                  />
                </div>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
