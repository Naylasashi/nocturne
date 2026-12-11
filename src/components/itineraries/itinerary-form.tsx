"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertCircle, ArrowRight, Loader2, MapPin } from "lucide-react";
import {
  createItineraryAction,
  updateItineraryAction,
} from "@/actions/itineraries";
import { Field } from "@/components/ui/form";
import { MediaUpload } from "@/components/ui/media-upload";
import { notify } from "@/lib/client";
import { ITINERARY_CATEGORIES, itineraryCategoryLabel } from "@/lib/constants";
import { buttonClass, inputClass, surface } from "@/lib/styles";
import { formatCurrency, formatShortDate } from "@/lib/utils";
import type { FieldErrors } from "@/types/actions";
import type { Itinerary } from "@/types";

interface ItineraryTrip {
  id: string;
  tripName: string;
  city: string;
  country: string;
  departureDate: string;
  returnDate: string;
}

interface ItineraryFormProps {
  mode: "create" | "edit";
  trip: ItineraryTrip;
  currency: string;
  defaultDate: string;
  initialItinerary?: Itinerary;
}

export function ItineraryForm({
  mode,
  trip,
  currency,
  defaultDate,
  initialItinerary,
}: ItineraryFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [estimatedCost, setEstimatedCost] = useState(
    initialItinerary?.estimatedCost ? String(initialItinerary.estimatedCost) : "",
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      tripId: trip.id,
      activityName: formData.get("activityName"),
      activityDate: formData.get("activityDate"),
      startTime: formData.get("startTime"),
      endTime: formData.get("endTime"),
      locationName: formData.get("locationName"),
      locationAddress: formData.get("locationAddress"),
      category: formData.get("category"),
      description: formData.get("description"),
      estimatedCost: formData.get("estimatedCost"),
      imageUrl: formData.get("imageUrl"),
    };

    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createItineraryAction(payload)
          : await updateItineraryAction(initialItinerary!.id, payload);

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      notify(result.message, "success");
      const date = String(payload.activityDate ?? defaultDate);
      router.push(`/itinerary?trip=${trip.id}&date=${date}`);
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
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
              {mode === "create" ? "Aktivitas baru" : "Ubah aktivitas"}
            </p>
            <h2 className="mt-1.5 font-display text-2xl text-ink">
              Beri jam ini sebuah tempat.
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-steel/20 bg-panel/40 px-3 py-1.5 text-[10px] font-medium text-secondary/55">
            <MapPin className="h-3 w-3 text-steel" />
            {trip.tripName} · {trip.city}, {trip.country}
          </span>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field
            label="Nama Aktivitas"
            htmlFor="activityName"
            error={fieldErrors.activityName}
            className="sm:col-span-2"
          >
            <input
              id="activityName"
              name="activityName"
              defaultValue={initialItinerary?.activityName ?? ""}
              placeholder="Sarapan tenang di tepi pelabuhan"
              required
              minLength={2}
              maxLength={160}
              className={inputClass}
            />
          </Field>

          <Field
            label="Tanggal Aktivitas"
            htmlFor="activityDate"
            error={fieldErrors.activityDate}
            hint={`Dalam rentang ${formatShortDate(trip.departureDate)} — ${formatShortDate(trip.returnDate)}`}
          >
            <input
              id="activityDate"
              name="activityDate"
              type="date"
              min={trip.departureDate}
              max={trip.returnDate}
              defaultValue={initialItinerary?.activityDate ?? defaultDate}
              required
              className={inputClass}
            />
          </Field>

          <Field
            label="Kategori"
            htmlFor="category"
            error={fieldErrors.category}
          >
            <select
              id="category"
              name="category"
              defaultValue={initialItinerary?.category ?? "Sightseeing"}
              className={inputClass}
            >
              {ITINERARY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {itineraryCategoryLabel(category)}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Waktu Mulai"
            htmlFor="startTime"
            error={fieldErrors.startTime}
            hint="Opsional, tetapi membantu menjaga urutan garis waktu."
          >
            <input
              id="startTime"
              name="startTime"
              type="time"
              defaultValue={initialItinerary?.startTime?.slice(0, 5) ?? ""}
              className={inputClass}
            />
          </Field>

          <Field label="Waktu Selesai" htmlFor="endTime" error={fieldErrors.endTime}>
            <input
              id="endTime"
              name="endTime"
              type="time"
              defaultValue={initialItinerary?.endTime?.slice(0, 5) ?? ""}
              className={inputClass}
            />
          </Field>

          <Field
            label="Nama Lokasi"
            htmlFor="locationName"
            error={fieldErrors.locationName}
            className="sm:col-span-2"
            hint="OpenStreetMap dicari koordinatnya saat kamu menyimpan. Jika tempatnya tidak ditemukan, aktivitas tetap tersimpan."
          >
            <input
              id="locationName"
              name="locationName"
              defaultValue={initialItinerary?.locationName ?? ""}
              placeholder="Reine Harbour"
              required
              maxLength={180}
              className={inputClass}
            />
          </Field>

          <Field
            label="Alamat atau catatan tentang tempat"
            htmlFor="locationAddress"
            error={fieldErrors.locationAddress}
            className="sm:col-span-2"
          >
            <input
              id="locationAddress"
              name="locationAddress"
              defaultValue={initialItinerary?.locationAddress ?? ""}
              placeholder="Moskenesøya, Lofoten"
              maxLength={400}
              className={inputClass}
            />
          </Field>

          <Field
            label="Deskripsi"
            htmlFor="description"
            error={fieldErrors.description}
            className="sm:col-span-2"
          >
            <textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={initialItinerary?.description ?? ""}
              placeholder="Meja kecil dekat jendela, kopi, dan tak ada tempat lain yang dituju."
              maxLength={2000}
              className={inputClass}
            />
          </Field>

          <Field
            label={`Estimasi Biaya (${currency})`}
            htmlFor="estimatedCost"
            error={fieldErrors.estimatedCost}
            hint={
              estimatedCost
                ? `${formatCurrency(Number(estimatedCost) || 0, currency)} direncanakan untuk momen ini`
                : "Ini rencana, bukan transaksi. Pengeluaran dicatat terpisah."
            }
          >
            <input
              id="estimatedCost"
              name="estimatedCost"
              type="number"
              min={0}
              step={1000}
              value={estimatedCost}
              onChange={(event) => setEstimatedCost(event.target.value)}
              placeholder="0"
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <div className={`${surface} p-5 sm:p-7`}>
        <div className="mb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
            Sekeping gambar dari momen ini
          </p>
          <h2 className="mt-1.5 font-display text-2xl text-ink">
            Opsional, tetapi menyimpan rasanya.
          </h2>
        </div>
        <MediaUpload
          name="imageUrl"
          kind="itinerary"
          initialUrl={initialItinerary?.imageUrl}
          label="Gambar aktivitas"
          hint="JPG, PNG, WebP, atau AVIF · maks 4 MB · disimpan di Vercel Blob"
        />
      </div>

      <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <Link
          href={`/itinerary?trip=${trip.id}`}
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
              Mencari tempatnya…
            </>
          ) : (
            <>
              {mode === "create" ? "Tambahkan ke garis waktu" : "Simpan perubahan"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
