"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { getAllocationExcluding } from "@/features/budgets/data";
import { getTripById } from "@/features/trips/data";
import { BUDGET_CATEGORY_LABELS } from "@/lib/constants";
import { budgetSchema } from "@/lib/validation/schemas";
import {
  databaseErrorMessage,
  failure,
  invalid,
  success,
} from "@/lib/validation/errors";
import { formatCurrency } from "@/lib/utils";
import type { ActionResult } from "@/types/actions";

export async function updateBudgetAllocationAction(
  input: unknown,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;
  const trip = await getTripById(user.id, data.tripId);
  if (!trip) return failure("Perjalanan tidak ditemukan.");

  const otherAllocations = await getAllocationExcluding(
    user.id,
    data.tripId,
    data.category,
  );
  const nextTotal = otherAllocations + data.allocatedAmount;

  if (nextTotal > trip.totalBudget) {
    return failure(
      `Total alokasi kategori (${formatCurrency(nextTotal)}) akan melebihi anggaran perjalanan ini (${formatCurrency(trip.totalBudget)}). Kurangi alokasi kategori lain atau naikkan total anggaran terlebih dahulu.`,
    );
  }

  const sql = getSql();

  try {
    await sql`
      INSERT INTO budgets (trip_id, category, allocated_amount)
      VALUES (${data.tripId}, ${data.category}, ${data.allocatedAmount})
      ON CONFLICT (trip_id, category)
      DO UPDATE SET
        allocated_amount = EXCLUDED.allocated_amount,
        updated_at = now()
    `;

    revalidatePath("/budget");
    revalidatePath(`/budget?trip=${data.tripId}`);
    revalidatePath("/dashboard");
    revalidatePath("/report");
    revalidatePath(`/travel-plan/${data.tripId}`);

    return success(
      `Alokasi ${BUDGET_CATEGORY_LABELS[data.category]} sudah diperbarui.`,
    );
  } catch (error) {
    console.error("Budget update failed", error);
    return failure(databaseErrorMessage(error));
  }
}
