"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { deleteBlob } from "@/lib/blob";
import { BUDGET_FOR_EXPENSE } from "@/lib/constants";
import { getExpenseById } from "@/features/expenses/data";
import { getTripById } from "@/features/trips/data";
import { expenseSchema } from "@/lib/validation/schemas";
import {
  databaseErrorMessage,
  failure,
  invalid,
  success,
} from "@/lib/validation/errors";
import type { ActionResult } from "@/types/actions";

function revalidateExpenseSurfaces(tripId: string) {
  revalidatePath("/budget");
  revalidatePath(`/budget?trip=${tripId}`);
  revalidatePath("/dashboard");
  revalidatePath("/report");
  revalidatePath(`/travel-plan/${tripId}`);
}

async function findBudgetId(tripId: string, category: string) {
  const sql = getSql();
  const budgetCategory = BUDGET_FOR_EXPENSE[
    category as keyof typeof BUDGET_FOR_EXPENSE
  ];
  if (!budgetCategory) return null;

  const rows = (await sql`
    SELECT id
    FROM budgets
    WHERE trip_id = ${tripId} AND category = ${budgetCategory}
    LIMIT 1
  `) as unknown as Array<{ id: string }>;

  return rows[0]?.id ?? null;
}

export async function createExpenseAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = expenseSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;
  const trip = await getTripById(user.id, data.tripId);
  if (!trip) return failure("Perjalanan tidak ditemukan.");

  const budgetId = await findBudgetId(data.tripId, data.category);
  const sql = getSql();

  try {
    const rows = (await sql`
      INSERT INTO expenses (
        trip_id, budget_id, expense_name, amount, category,
        payment_method, transaction_date, notes, receipt_url
      )
      VALUES (
        ${data.tripId}, ${budgetId}, ${data.expenseName}, ${data.amount},
        ${data.category}, ${data.paymentMethod}, ${data.transactionDate},
        ${data.notes}, ${data.receiptUrl}
      )
      RETURNING id
    `) as unknown as Array<{ id: string }>;

    const expense = rows[0];
    if (!expense) return failure("Tidak dapat mencatat pengeluaran ini.");

    revalidateExpenseSurfaces(data.tripId);
    return success("Pengeluaran tercatat. Total anggaranmu sudah diperbarui.", {
      id: expense.id,
    });
  } catch (error) {
    console.error("Expense creation failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function updateExpenseAction(
  expenseId: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const existing = await getExpenseById(user.id, expenseId);
  if (!existing) return failure("Pengeluaran tidak ditemukan.");

  const parsed = expenseSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;
  if (data.tripId !== existing.tripId) {
    return failure("Pengeluaran tidak dapat dipindahkan ke perjalanan lain.");
  }

  const trip = await getTripById(user.id, data.tripId);
  if (!trip) return failure("Perjalanan tidak ditemukan.");

  const budgetId = await findBudgetId(data.tripId, data.category);
  const sql = getSql();

  try {
    await sql`
      UPDATE expenses
      SET
        budget_id = ${budgetId},
        expense_name = ${data.expenseName},
        amount = ${data.amount},
        category = ${data.category},
        payment_method = ${data.paymentMethod},
        transaction_date = ${data.transactionDate},
        notes = ${data.notes},
        receipt_url = ${data.receiptUrl},
        updated_at = now()
      WHERE id = ${expenseId}
    `;

    if (existing.receiptUrl && existing.receiptUrl !== data.receiptUrl) {
      await deleteBlob(existing.receiptUrl);
    }

    revalidateExpenseSurfaces(data.tripId);
    return success("Pengeluaran sudah diperbarui.");
  } catch (error) {
    console.error("Expense update failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function deleteExpenseAction(
  expenseId: string,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const existing = await getExpenseById(user.id, expenseId);
  if (!existing) return failure("Pengeluaran tidak ditemukan.");

  const sql = getSql();

  try {
    await sql`DELETE FROM expenses WHERE id = ${expenseId}`;
    if (existing.receiptUrl) await deleteBlob(existing.receiptUrl);

    revalidateExpenseSurfaces(existing.tripId);
    return success("Pengeluaran dihapus. Total anggaran sudah dihitung ulang.");
  } catch (error) {
    console.error("Expense deletion failed", error);
    return failure(databaseErrorMessage(error));
  }
}
