import "server-only";
import { getSql } from "@/lib/db";
import { budgetCategoryLabel, expenseCategoryLabel } from "@/lib/constants";
import { getUpcomingTrip } from "@/features/trips/data";
import type {
  BudgetCategory,
  DashboardStats,
  ExpenseCategory,
  RecentActivity,
  TripWithTotals,
} from "@/types";

interface DashboardStatsRow {
  total_trips: number | string;
  upcoming_trips: number | string;
  completed_trips: number | string;
  total_budget: string | number;
  total_expenses: string | number;
}

export interface BudgetChartPoint {
  trip: string;
  budget: number;
  expenses: number;
}

export interface DashboardData {
  stats: DashboardStats;
  upcomingTrip: TripWithTotals | null;
  budgetChart: BudgetChartPoint[];
  activities: RecentActivity[];
}

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      COUNT(*)::int AS total_trips,
      COUNT(*) FILTER (
        WHERE t.status <> 'Cancelled' AND t.departure_date > CURRENT_DATE
      )::int AS upcoming_trips,
      COUNT(*) FILTER (
        WHERE t.status <> 'Cancelled' AND t.return_date < CURRENT_DATE
      )::int AS completed_trips,
      COALESCE(SUM(
        CASE WHEN t.status <> 'Cancelled' THEN t.total_budget ELSE 0 END
      ), 0) AS total_budget,
      COALESCE((
        SELECT SUM(e.amount)
        FROM expenses e
        INNER JOIN trips et ON et.id = e.trip_id
        WHERE et.user_id = ${userId} AND et.status <> 'Cancelled'
      ), 0) AS total_expenses
    FROM trips t
    WHERE t.user_id = ${userId}
  `) as unknown as DashboardStatsRow[];

  const row = rows[0];
  const totalBudget = Number(row?.total_budget ?? 0);
  const totalExpenses = Number(row?.total_expenses ?? 0);

  return {
    totalTrips: Number(row?.total_trips ?? 0),
    upcomingTrips: Number(row?.upcoming_trips ?? 0),
    completedTrips: Number(row?.completed_trips ?? 0),
    totalBudget,
    totalExpenses,
    remainingBudget: totalBudget - totalExpenses,
  };
}

export async function getBudgetChart(userId: string): Promise<BudgetChartPoint[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      t.trip_name,
      t.total_budget,
      COALESCE(SUM(e.amount), 0) AS total_expenses
    FROM trips t
    LEFT JOIN expenses e ON e.trip_id = t.id
    WHERE t.user_id = ${userId} AND t.status <> 'Cancelled'
    GROUP BY t.id
    ORDER BY t.departure_date DESC
    LIMIT 6
  `) as unknown as Array<{
    trip_name: string;
    total_budget: string | number;
    total_expenses: string | number;
  }>;

  return rows
    .map((row) => ({
      trip:
        row.trip_name.length > 14
          ? `${row.trip_name.slice(0, 13)}…`
          : row.trip_name,
      budget: Number(row.total_budget),
      expenses: Number(row.total_expenses),
    }))
    .reverse();
}

interface ActivityRow {
  id: string;
  type: string;
  title: string;
  detail: string | null;
  category: string | null;
  occurred_at: unknown;
  href: string;
}

export async function getRecentActivities(userId: string): Promise<RecentActivity[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT * FROM (
      SELECT
        t.id,
        'trip' AS type,
        'Perjalanan dibuat' AS title,
        t.trip_name || ' · ' || t.destination AS detail,
        NULL::text AS category,
        t.created_at AS occurred_at,
        '/travel-plan/' || t.id AS href
      FROM trips t
      WHERE t.user_id = ${userId}

      UNION ALL

      SELECT
        i.id,
        'itinerary' AS type,
        'Aktivitas ditambahkan' AS title,
        i.activity_name || ' · ' || i.location_name AS detail,
        NULL::text AS category,
        i.created_at AS occurred_at,
        '/itinerary?trip=' || i.trip_id AS href
      FROM itineraries i
      INNER JOIN trips t ON t.id = i.trip_id
      WHERE t.user_id = ${userId}

      UNION ALL

      SELECT
        e.id,
        'expense' AS type,
        'Pengeluaran dicatat' AS title,
        e.expense_name AS detail,
        e.category AS category,
        e.created_at AS occurred_at,
        '/budget?trip=' || e.trip_id AS href
      FROM expenses e
      INNER JOIN trips t ON t.id = e.trip_id
      WHERE t.user_id = ${userId}

      UNION ALL

      SELECT
        b.id,
        'budget' AS type,
        'Anggaran diperbarui' AS title,
        NULL::text AS detail,
        b.category AS category,
        b.updated_at AS occurred_at,
        '/budget?trip=' || b.trip_id AS href
      FROM budgets b
      INNER JOIN trips t ON t.id = b.trip_id
      WHERE t.user_id = ${userId}
    ) activities
    ORDER BY occurred_at DESC
    LIMIT 8
  `) as unknown as ActivityRow[];

  return rows.map((row) => ({
    id: row.id,
    type: row.type as RecentActivity["type"],
    title: row.title,
    detail: activityDetail(row),
    occurredAt:
      row.occurred_at instanceof Date
        ? row.occurred_at.toISOString()
        : String(row.occurred_at),
    href: row.href,
  }));
}

function activityDetail(row: ActivityRow) {
  if (row.type === "expense" && row.category) {
    return `${row.detail ?? ""} · ${expenseCategoryLabel(
      row.category as ExpenseCategory,
    )}`;
  }

  if (row.type === "budget" && row.category) {
    return `${budgetCategoryLabel(
      row.category as BudgetCategory,
    )} · alokasi disesuaikan`;
  }

  return row.detail ?? "";
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [stats, upcomingTrip, budgetChart, activities] = await Promise.all([
    getDashboardStats(userId),
    getUpcomingTrip(userId),
    getBudgetChart(userId),
    getRecentActivities(userId),
  ]);

  return { stats, upcomingTrip, budgetChart, activities };
}
