import "server-only";
import { getSql } from "@/lib/db";
import { mapExpense, type ExpenseRow } from "@/lib/data/mappers";
import type { Expense } from "@/types";

export interface ExpenseFilters {
  search?: string;
  category?: string;
  from?: string;
  to?: string;
  sort?: "date_desc" | "date_asc" | "amount_desc" | "amount_asc";
}

const EXPENSE_SELECT = `
  SELECT e.*
  FROM expenses e
  INNER JOIN trips t ON t.id = e.trip_id
`;

function orderBy(sort: ExpenseFilters["sort"]) {
  switch (sort) {
    case "date_asc":
      return "e.transaction_date ASC, e.created_at ASC";
    case "amount_desc":
      return "e.amount DESC, e.transaction_date DESC";
    case "amount_asc":
      return "e.amount ASC, e.transaction_date DESC";
    case "date_desc":
    default:
      return "e.transaction_date DESC, e.created_at DESC";
  }
}

export async function getExpenses(
  userId: string,
  tripId: string,
  filters: ExpenseFilters = {},
): Promise<Expense[]> {
  const sql = getSql();
  const conditions = ["t.user_id = $1", "e.trip_id = $2"];
  const params: unknown[] = [userId, tripId];

  if (filters.search?.trim()) {
    params.push(`%${filters.search.trim()}%`);
    conditions.push(`e.expense_name ILIKE $${params.length}`);
  }

  if (filters.category && filters.category !== "all") {
    params.push(filters.category);
    conditions.push(`e.category = $${params.length}`);
  }

  if (filters.from) {
    params.push(filters.from);
    conditions.push(`e.transaction_date >= $${params.length}`);
  }

  if (filters.to) {
    params.push(filters.to);
    conditions.push(`e.transaction_date <= $${params.length}`);
  }

  const query = `${EXPENSE_SELECT}
    WHERE ${conditions.join(" AND ")}
    ORDER BY ${orderBy(filters.sort)}`;

  const rows = (await sql.query(query, params)) as unknown as ExpenseRow[];
  return rows.map(mapExpense);
}

export async function getExpenseById(
  userId: string,
  expenseId: string,
): Promise<Expense | null> {
  const sql = getSql();
  const rows = (await sql.query(
    `${EXPENSE_SELECT}
     WHERE e.id = $1 AND t.user_id = $2
     LIMIT 1`,
    [expenseId, userId],
  )) as unknown as ExpenseRow[];

  return rows[0] ? mapExpense(rows[0]) : null;
}

export async function getExpensesForTrip(
  userId: string,
  tripId: string,
): Promise<Expense[]> {
  const sql = getSql();
  const rows = (await sql.query(
    `${EXPENSE_SELECT}
     WHERE t.user_id = $1 AND e.trip_id = $2
     ORDER BY e.transaction_date ASC, e.created_at ASC`,
    [userId, tripId],
  )) as unknown as ExpenseRow[];

  return rows.map(mapExpense);
}

export async function getExpenseTotal(userId: string, tripId?: string) {
  const sql = getSql();
  const rows = tripId
    ? ((await sql`
        SELECT COALESCE(SUM(e.amount), 0) AS total
        FROM expenses e
        INNER JOIN trips t ON t.id = e.trip_id
        WHERE t.user_id = ${userId} AND e.trip_id = ${tripId}
      `) as unknown as Array<{ total: string | number }>)
    : ((await sql`
        SELECT COALESCE(SUM(e.amount), 0) AS total
        FROM expenses e
        INNER JOIN trips t ON t.id = e.trip_id
        WHERE t.user_id = ${userId}
      `) as unknown as Array<{ total: string | number }>);

  return Number(rows[0]?.total ?? 0);
}
