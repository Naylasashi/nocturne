"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import {
  createExpenseAction,
  updateExpenseAction,
} from "@/actions/expenses";
import { Field } from "@/components/ui/form";
import { MediaUpload } from "@/components/ui/media-upload";
import { notify } from "@/lib/client";
import {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  expenseCategoryLabel,
  paymentMethodLabel,
} from "@/lib/constants";
import { buttonClass, inputClass, surface } from "@/lib/styles";
import { formatCurrency, todayDateOnly } from "@/lib/utils";
import type { FieldErrors } from "@/types/actions";
import type { Expense } from "@/types";

interface ExpenseTrip {
  id: string;
  tripName: string;
  city: string;
  country: string;
  totalBudget: number;
}

export function ExpenseForm({
  mode,
  trip,
  currency,
  initialExpense,
}: {
  mode: "create" | "edit";
  trip: ExpenseTrip;
  currency: string;
  initialExpense?: Expense;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [amount, setAmount] = useState(
    initialExpense?.amount ? String(initialExpense.amount) : "",
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      tripId: trip.id,
      expenseName: formData.get("expenseName"),
      amount: formData.get("amount"),
      category: formData.get("category"),
      transactionDate: formData.get("transactionDate"),
      paymentMethod: formData.get("paymentMethod"),
      notes: formData.get("notes"),
      receiptUrl: formData.get("receiptUrl"),
    };

    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createExpenseAction(payload)
          : await updateExpenseAction(initialExpense!.id, payload);

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      notify(result.message, "success");
      router.push(`/budget?trip=${trip.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger/8 px-4 py-3.5 text-sm leading-relaxed text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className={`${surface} p-5 sm:p-7`}>
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              {mode === "create" ? "Pengeluaran Baru" : "Ubah Pengeluaran"}
            </p>
            <h2 className="mt-1.5 font-display text-2xl text-ink">
              Catat apa yang dibayar perjalanan.
            </h2>
            <p className="mt-1 text-xs text-muted">
              {trip.tripName} Â· {trip.city}, {trip.country}
            </p>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-sage/30 bg-sage/10 px-3 py-1.5 text-[10px] font-medium text-olive sm:inline-flex">
            <ShieldCheck className="h-3 w-3" />
            {formatCurrency(trip.totalBudget, currency)} anggaran
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Nama pengeluaran"
            htmlFor="expenseName"
            error={fieldErrors.expenseName}
            className="sm:col-span-2"
          >
            <input
              id="expenseName"
              name="expenseName"
              defaultValue={initialExpense?.expenseName ?? ""}
              placeholder="Makan malam di pelabuhan"
              required
              minLength={2}
              maxLength={160}
              className={inputClass}
            />
          </Field>

          <Field
            label={`Jumlah (${currency})`}
            htmlFor="amount"
            error={fieldErrors.amount}
            hint={
              amount
                ? formatCurrency(Number(amount) || 0, currency)
                : "Disimpan sebagai nilai desimal dan dihitung ulang setiap kali diubah."
            }
          >
            <input
              id="amount"
              name="amount"
              type="number"
              min={1}
              step={1000}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
              placeholder="250000"
              className={inputClass}
            />
          </Field>

          <Field
            label="Kategori"
            htmlFor="category"
            error={fieldErrors.category}
            hint="Kategori anggaran yang sesuai terhubung otomatis."
          >
            <select
              id="category"
              name="category"
              defaultValue={initialExpense?.category ?? "Food"}
              className={inputClass}
            >
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {expenseCategoryLabel(category)}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Tanggal Transaksi"
            htmlFor="transactionDate"
            error={fieldErrors.transactionDate}
          >
            <input
              id="transactionDate"
              name="transactionDate"
              type="date"
              defaultValue={initialExpense?.transactionDate ?? todayDateOnly()}
              required
              className={inputClass}
            />
          </Field>

          <Field
            label="Metode Pembayaran"
            htmlFor="paymentMethod"
            error={fieldErrors.paymentMethod}
          >
            <select
              id="paymentMethod"
              name="paymentMethod"
              defaultValue={initialExpense?.paymentMethod ?? "Cash"}
              className={inputClass}
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {paymentMethodLabel(method)}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Catatan"
            htmlFor="notes"
            error={fieldErrors.notes}
            className="sm:col-span-2"
          >
            <textarea
              id="notes"
              name="notes"
              rows={3}
              defaultValue={initialExpense?.notes ?? ""}
              placeholder="Dibagi ke dua kartu, struk disimpan di map biru."
              maxLength={1000}
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <div className={`${surface} p-5 sm:p-7`}>
        <div className="mb-5 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-morning/50 text-sage">
            <ReceiptText className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">Struk</p>
            <p className="text-[11px] text-muted">
              Opsional. Gambar atau PDF, disimpan di Vercel Blob.
            </p>
          </div>
        </div>
        <MediaUpload
          name="receiptUrl"
          kind="receipt"
          initialUrl={initialExpense?.receiptUrl}
          label="Berkas struk"
          hint="JPG, PNG, WebP, AVIF, atau PDF Â· maks 4 MB"
          aspect="wide"
        />
      </div>

      <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <Link
          href={`/budget?trip=${trip.id}`}
          className={buttonClass("ghost", "md")}
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={pending}
          className={buttonClass("primary", "lg")}
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memperbarui catatanâ€¦
            </>
          ) : (
            <>
              {mode === "create" ? "Catat Pengeluaran" : "Simpan Perubahan"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

