"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { deleteBlob } from "@/lib/blob";
import { getGalleryItemById } from "@/features/gallery/data";
import { tripBelongsToUser } from "@/features/trips/data";
import { gallerySchema } from "@/lib/validation/schemas";
import {
  databaseErrorMessage,
  failure,
  invalid,
  success,
} from "@/lib/validation/errors";
import type { ActionResult } from "@/types/actions";

export async function addGalleryItemAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = gallerySchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const ownsTrip = await tripBelongsToUser(user.id, parsed.data.tripId);
  if (!ownsTrip) return failure("Perjalanan tidak ditemukan.");

  const sql = getSql();

  try {
    const rows = (await sql`
      INSERT INTO gallery (trip_id, image_url, image_name, caption)
      VALUES (
        ${parsed.data.tripId}, ${parsed.data.imageUrl},
        ${parsed.data.imageName}, ${parsed.data.caption}
      )
      RETURNING id
    `) as unknown as Array<{ id: string }>;

    if (!rows[0]) return failure("Tidak dapat menyimpan bingkai ini.");

    revalidatePath(`/travel-plan/${parsed.data.tripId}`);
    return success("Bingkai baru sudah ditambahkan ke perjalananmu.", {
      id: rows[0].id,
    });
  } catch (error) {
    console.error("Gallery creation failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function deleteGalleryItemAction(
  itemId: string,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const existing = await getGalleryItemById(user.id, itemId);
  if (!existing) return failure("Bingkai tidak ditemukan.");

  const sql = getSql();

  try {
    await sql`DELETE FROM gallery WHERE id = ${itemId}`;
    await deleteBlob(existing.imageUrl);

    revalidatePath(`/travel-plan/${existing.tripId}`);
    return success("Bingkai sudah dihapus.");
  } catch (error) {
    console.error("Gallery deletion failed", error);
    return failure(databaseErrorMessage(error));
  }
}
