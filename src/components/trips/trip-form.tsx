"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { createTripAction, updateTripAction } from "@/actions/trips";
import { Field } from "@/components/ui/form";
import { MediaUpload } from "@/components/ui/media-upload";
import { notify } from "@/lib/client";
import {
  TRAVEL_MOODS,
  TRIP_STATUSES,
  tripStatusLabel,
  travelMoodLabel,
} from "@/lib/constants";
import { buttonClass, inputClass, surface } from "@/lib/styles";
import { formatCurrency } from "@/lib/utils";
import type { FieldErrors } from "@/types/actions";
import type { TripWithTotals } from "@/types";

interface TripFormProps {
  mode: "create" | "edit";
  initialTrip?: TripWithTotals;
  defaultDeparture: string;
  defaultReturn: string;
  currency?: string;
}

export function TripForm({
  mode,
  initialTrip,
  defaultDeparture,
  defaultReturn,
  currency = "IDR",
}: TripFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [departureDate, setDepartureDate] = useState(
    initialTrip?.departureDate ?? defaultDeparture,
  );
  const [budgetPreview, setBudgetPreview] = useState(
    initialTrip?.totalBudget ? String(initialTrip.totalBudget) : "",
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      tripName: formData.get("tripName"),
      destination: formData.get("destination"),
      city: formData.get("city"),
      country: formData.get("country"),
      departureDate: formData.get("departureDate"),
      returnDate: formData.get("returnDate"),
      travelers: formData.get("travelers"),
      description: formData.get("description"),
      travelMood: formData.get("travelMood"),
      totalBudget: formData.get("totalBudget"),
      coverImageUrl: formData.get("coverImageUrl"),
      status: formData.get("status") || "Planning",
    };

    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createTripAction(payload)
          : await updateTripAction(initialTrip!.id, payload);

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      notify(result.message, "success");
      const id =
        mode === "create" && "data" in result && result.data
          ? result.data.id
          : initialTrip?.id;
      router.push(id ? `/travel-plan/${id}` : "/travel-plan");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3.5 text-sm leading-relaxed text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className={`${surface} p-5 sm:p-7`}>
        <div className="mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
            Perjalanan
          </p>
          <h2 className="mt-1.5 font-display text-2xl text-ink">
            Ke mana jalan ini akan membawamu?
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Nama perjalanan"
            htmlFor="tripName"
            error={fieldErrors.tripName}
            className="sm:col-span-2"
          >
            <input
              id="tripName"
              name="tripName"
              defaultValue={initialTrip?.tripName ?? ""}
              placeholder="Mengejar Cahaya Utara"
              required
              minLength={2}
              maxLength={120}
              className={inputClass}
            />
          </Field>

          <Field
            label="Destinasi"
            htmlFor="destination"
            error={fieldErrors.destination}
          >
            <input
              id="destination"
              name="destination"
              defaultValue={initialTrip?.destination ?? ""}
              placeholder="Lofoten Islands"
              required
              className={inputClass}
            />
          </Field>

          <Field label="Kota" htmlFor="city" error={fieldErrors.city}>
            <input
              id="city"
              name="city"
              defaultValue={initialTrip?.city ?? ""}
              placeholder="Reine"
              required
              className={inputClass}
            />
          </Field>

          <Field label="Negara" htmlFor="country" error={fieldErrors.country}>
            <input
              id="country"
              name="country"
              defaultValue={initialTrip?.country ?? ""}
              placeholder="Norway"
              required
              className={inputClass}
            />
          </Field>

          <Field
            label="Suasana perjalanan"
            htmlFor="travelMood"
            error={fieldErrors.travelMood}
          >
            <select
              id="travelMood"
              name="travelMood"
              defaultValue={initialTrip?.travelMood ?? "Somewhere Unknown"}
              className={inputClass}
            >
              {TRAVEL_MOODS.map((mood) => (
                <option key={mood} value={mood}>
                  {travelMoodLabel(mood)}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Tanggal keberangkatan"
            htmlFor="departureDate"
            error={fieldErrors.departureDate}
          >
            <input
              id="departureDate"
              name="departureDate"
              type="date"
              value={departureDate}
              onChange={(event) => setDepartureDate(event.target.value)}
              required
              className={inputClass}
            />
          </Field>

          <Field
            label="Tanggal kepulangan"
            htmlFor="returnDate"
            error={fieldErrors.returnDate}
          >
            <input
              id="returnDate"
              name="returnDate"
              type="date"
              min={departureDate}
              defaultValue={initialTrip?.returnDate ?? defaultReturn}
              required
              className={inputClass}
            />
          </Field>

          <Field
            label="Jumlah peserta"
            htmlFor="travelers"
            error={fieldErrors.travelers}
          >
            <input
              id="travelers"
              name="travelers"
              type="number"
              min={1}
              max={50}
              defaultValue={initialTrip?.travelers ?? 1}
              required
              className={inputClass}
            />
          </Field>

          <Field
            label={`Estimasi anggaran total (${currency})`}
            htmlFor="totalBudget"
            error={fieldErrors.totalBudget}
            hint={
              budgetPreview
                ? `${formatCurrency(Number(budgetPreview) || 0, currency)} dialokasikan untuk perjalanan ini`
                : "Rincian alokasi per kategori bisa kamu atur nanti."
            }
          >
            <input
              id="totalBudget"
              name="totalBudget"
              type="number"
              min={0}
              step={1000}
              value={budgetPreview}
              onChange={(event) => setBudgetPreview(event.target.value)}
              placeholder="5000000"
              required
              className={inputClass}
            />
          </Field>

          {mode === "edit" ? (
            <Field
              label="Status perjalanan"
              htmlFor="status"
              error={fieldErrors.status}
              hint="Tanggal tetap menentukan status Sedang Berlangsung dan Selesai secara otomatis."
            >
              <select
                id="status"
                name="status"
                defaultValue={initialTrip?.status ?? "Planning"}
                className={inputClass}
              >
                {TRIP_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {tripStatusLabel(status)}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}

          <Field
            label="Deskripsi perjalanan"
            htmlFor="description"
            error={fieldErrors.description}
            className="sm:col-span-2"
          >
            <textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={initialTrip?.description ?? ""}
              placeholder="Seminggu yang tenang di antara laut dan langit. Perjalanan panjang, pelabuhan kecil, dan tak ada tempat yang harus dituju."
              maxLength={3000}
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <div className={`${surface} p-5 sm:p-7`}>
        <div className="mb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
            Gambar sampul
          </p>
          <h2 className="mt-1.5 font-display text-2xl text-ink">
            Tentukan bingkai pertamanya.
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Biarkan kosong, dan NOCTURNE akan memakai sampul yang sesuai dengan
            suasana perjalananmu.
          </p>
        </div>
        <MediaUpload
          name="coverImageUrl"
          kind="cover"
          initialUrl={initialTrip?.coverImageUrl}
          label="Sampul perjalanan"
          hint="JPG, PNG, WebP, atau AVIF · maks 4 MB · disimpan di Vercel Blob"
        />
      </div>

      <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <Link
          href={initialTrip ? `/travel-plan/${initialTrip.id}` : "/travel-plan"}
          className={buttonClass("secondary", "md")}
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
              Menyimpan perjalanan…
            </>
          ) : (
            <>
              {mode === "create" ? "Buat perjalanan" : "Simpan perubahan"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
