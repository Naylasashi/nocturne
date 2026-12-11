import "server-only";
import { getSql } from "@/lib/db";
import {
  mapBudgetWithSpent,
  type BudgetRow,
} from "@/lib/data/mappers";
import type { BudgetWithSpent } from "@/types";

const CATEGORY_TO_EXPENSE_CASE = `
  CASE b.category
    WHEN 'Food & Drinks' THEN 'Food'
    WHEN 'Others' THEN 'Other'
    ELSE b.category
  END
`;

export async function getBudgetsWithSpent(
  userId: string,
  tripId: string,
): Promise<BudgetWithSpent[]> {
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT
       b.id, b.trip_id, b.category, b.allocated_amount,
       b.created_at, b.updated_at,
       COALESCE(SUM(e.amount), 0) AS spent,
       COUNT(e.id)::int AS expense_count
     FROM budgets b
     INNER JOIN trips t ON t.id = b.trip_id
     LEFT JOIN expenses e
       ON e.trip_id = b.trip_id
       AND e.category = ${CATEGORY_TO_EXPENSE_CASE}
     WHERE t.user_id = $1 AND b.trip_id = $2
     GROUP BY b.id
     ORDER BY
       CASE b.category
         WHEN 'Transportation' THEN 1
         WHEN 'Accommodation' THEN 2
         WHEN 'Food & Drinks' THEN 3
         WHEN 'Activities' THEN 4
         WHEN 'Shopping' THEN 5
         ELSE 6
       END`,
    [userId, tripId],
  )) as unknown as BudgetRow[];

  return rows.map(mapBudgetWithSpent);
}

export async function getTotalAllocated(userId: string, tripId: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT COALESCE(SUM(b.allocated_amount), 0) AS total
    FROM budgets b
    INNER JOIN trips t ON t.id = b.trip_id
    WHERE t.user_id = ${userId} AND b.trip_id = ${tripId}
  `) as unknown as Array<{ total: string | number }>;

  return Number(rows[0]?.total ?? 0);
}

export async function getAllocationExcluding(
  userId: string,
  tripId: string,
  category: string,
) {
  const sql = getSql();
  const rows = (await sql`
    SELECT COALESCE(SUM(b.allocated_amount), 0) AS total
    FROM budgets b
    INNER JOIN trips t ON t.id = b.trip_id
    WHERE t.user_id = ${userId}
      AND b.trip_id = ${tripId}
      AND b.category <> ${category}
  `) as unknown as Array<{ total: string | number }>;

  return Number(rows[0]?.total ?? 0);
}
