"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Camera, Loader2, Plus } from "lucide-react";
import {
  addGalleryItemAction,
  deleteGalleryItemAction,
} from "@/actions/gallery";
import { DeleteActionButton } from "@/components/ui/delete-action-button";
import { Field } from "@/components/ui/form";
import { MediaUpload } from "@/components/ui/media-upload";
import { notify } from "@/lib/client";
import { buttonClass, inputClass, surface } from "@/lib/styles";
import type { FieldErrors } from "@/types/actions";
import type { GalleryItem } from "@/types";

export function GalleryManager({
  tripId,
  items,
}: {
  tripId: string;
  items: GalleryItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formKey, setFormKey] = useState(0);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      tripId,
      imageUrl: formData.get("imageUrl"),
      imageName: formData.get("imageName"),
      caption: formData.get("caption"),
    };

    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await addGalleryItemAction(payload);
      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      notify(result.message, "success");
      setFormKey((key) => key + 1);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className={`${surface} p-5 sm:p-6`}>
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-morning/45 text-sage">
            <Camera className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-xl text-ink">Bingkai perjalanan</h3>
            <p className="text-[11px] text-muted">
              Foto yang tersimpan di perjalanan ini, disimpan di Vercel Blob.
            </p>
          </div>
        </div>

        <form key={formKey} onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-[1.1fr_0.9fr]">
            <MediaUpload
              name="imageUrl"
              kind="gallery"
              label="Bingkai baru"
              aspect="wide"
              hint="JPG, PNG, WebP, atau AVIF Â· maks 4 MB"
            />
            <div className="space-y-4">
              <Field label="Nama bingkai" htmlFor="imageName" error={fieldErrors.imageName}>
                <input
                  id="imageName"
                  name="imageName"
                  required
                  placeholder="Hujan di jendela kereta"
                  className={inputClass}
                />
              </Field>
              <Field label="Keterangan" htmlFor="caption" error={fieldErrors.caption}>
                <textarea
                  id="caption"
                  name="caption"
                  rows={3}
                  maxLength={500}
                  placeholder="Sore seperti yang ingin kamu simpan."
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className={buttonClass("primary", "md", "w-full sm:w-auto")}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {pending ? "Menambahkan bingkaiâ€¦" : "Tambah bingkai"}
          </button>
        </form>
      </div>

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <figure
              key={item.id}
              className="group relative overflow-hidden rounded-2xl border border-hairline/70 bg-panel"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={item.imageUrl}
                  alt={item.imageName}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="cinematic-photo object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/15 to-transparent opacity-75 transition-opacity duration-500 group-hover:opacity-90" />
                <div className="absolute right-2 top-2 opacity-0 transition group-hover:opacity-100">
                  <DeleteActionButton
                    action={() => deleteGalleryItemAction(item.id)}
                    title="Hapus bingkai ini?"
                    description={`â€œ${item.imageName}â€ akan dihapus dari perjalanan dan berkasnya dihapus dari penyimpanan Blob.`}
                    label="Hapus bingkai"
                    confirmLabel="Hapus bingkai"
                    iconOnly
                  />
                </div>
                <figcaption className="absolute inset-x-3 bottom-3">
                  <p className="text-xs font-medium text-ivory">{item.imageName}</p>
                  {item.caption ? (
                    <p className="mt-0.5 line-clamp-2 text-[10px] leading-relaxed text-ivory/65">
                      {item.caption}
                    </p>
                  ) : null}
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-steel/25 bg-forest/40 px-5 py-8 text-center">
          <Camera className="mx-auto h-6 w-6 text-steel/70" />
          <p className="mt-2 text-xs text-secondary/50">
            Belum ada bingkai. Tambahkan foto pertama dari perjalanan ini.
          </p>
        </div>
      )}
    </div>
  );
}

