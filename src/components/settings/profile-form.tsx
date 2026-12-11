"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { updateProfileAction } from "@/actions/profile";
import { Field } from "@/components/ui/form";
import { MediaUpload } from "@/components/ui/media-upload";
import { notify } from "@/lib/client";
import { CURRENCIES } from "@/lib/constants";
import { buttonClass, inputClass, surface } from "@/lib/styles";
import type { FieldErrors } from "@/types/actions";
import type { User } from "@/types";

const CURRENCY_LABELS: Record<string, string> = {
  IDR: "Rupiah Indonesia",
  USD: "Dolar Amerika Serikat",
  EUR: "Euro",
  GBP: "Pound Inggris",
  JPY: "Yen Jepang",
  SGD: "Dolar Singapura",
  AUD: "Dolar Australia",
  MYR: "Ringgit Malaysia",
  CAD: "Dolar Kanada",
  CHF: "Franc Swiss",
};

export function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: formData.get("name"),
      preferredCurrency: formData.get("preferredCurrency"),
      avatarUrl: formData.get("avatarUrl"),
    };

    setError(null);
    setFieldErrors({});
    setSaved(false);

    startTransition(async () => {
      const result = await updateProfileAction(payload);
      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setSaved(true);
      notify(result.message, "success");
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

      {saved ? (
        <div className="flex items-center gap-2 rounded-2xl border border-sage/30 bg-sage/10 px-4 py-3 text-xs text-ivory">
          <Check className="h-4 w-4 text-sage" />
          Profilmu sudah diperbarui.
        </div>
      ) : null}

      <div className={`${surface} p-5 sm:p-7`}>
        <div className="mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-steel">
            Identitas
          </p>
          <h2 className="mt-1.5 font-display text-2xl text-ink">
            Bagaimana NOCTURNE mengenalmu.
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-5">
            <Field label="Nama" htmlFor="name" error={fieldErrors.name}>
              <input
                id="name"
                name="name"
                defaultValue={user.name}
                required
                minLength={2}
                maxLength={80}
                className={inputClass}
              />
            </Field>

            <Field
              label="Alamat Email"
              htmlFor="email"
              hint="Perubahan email belum tersedia pada versi ini. Alamat masukmu tetap sama."
            >
              <input
                id="email"
                type="email"
                value={user.email}
                readOnly
                disabled
                className={inputClass}
              />
            </Field>

            <Field
              label="Mata Uang Pilihan"
              htmlFor="preferredCurrency"
              error={fieldErrors.preferredCurrency}
              hint="Dipakai untuk anggaran, pengeluaran, laporan, dan PDF yang diekspor."
            >
              <select
                id="preferredCurrency"
                name="preferredCurrency"
                defaultValue={user.preferredCurrency}
                className={inputClass}
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code} — {CURRENCY_LABELS[code] ?? code}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <MediaUpload
            name="avatarUrl"
            kind="avatar"
            initialUrl={user.avatarUrl}
            label="Gambar Profil"
            hint="JPG, PNG, WebP, atau AVIF · maks 4 MB"
            aspect="square"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className={buttonClass("primary", "lg")}
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menyimpan profil…
            </>
          ) : (
            <>
              Simpan Perubahan
              <Check className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
