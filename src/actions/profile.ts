"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { deleteBlob } from "@/lib/blob";
import { profileSchema } from "@/lib/validation/schemas";
import {
  databaseErrorMessage,
  failure,
  invalid,
  success,
} from "@/lib/validation/errors";
import type { ActionResult } from "@/types/actions";

export async function updateProfileAction(input: unknown): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const sql = getSql();

  try {
    await sql`
      UPDATE users
      SET
        name = ${parsed.data.name},
        preferred_currency = ${parsed.data.preferredCurrency},
        avatar_url = ${parsed.data.avatarUrl},
        updated_at = now()
      WHERE id = ${user.id}
    `;

    if (user.avatarUrl && user.avatarUrl !== parsed.data.avatarUrl) {
      await deleteBlob(user.avatarUrl);
    }

    revalidatePath("/", "layout");
    revalidatePath("/settings");
    return success("Profilmu sudah diperbarui.");
  } catch (error) {
    console.error("Profile update failed", error);
    return failure(databaseErrorMessage(error));
  }
}
