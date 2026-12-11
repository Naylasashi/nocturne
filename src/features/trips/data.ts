import "server-only";
import { getSql } from "@/lib/db";
import {
  mapTripWithTotals,
  type TripRow,
} from "@/lib/data/mappers";
import type { TripWithTotals } from "@/types";

const TRIP_SELECT = `
  SELECT
    t.id, t.user_id, t.trip_name, t.destination, t.city, t.country,
    t.departure_date, t.return_date, t.travelers, t.description,
    t.travel_mood, t.total_budget, t.cover_image_url,
    CASE
      WHEN t.status = 'Cancelled' THEN 'Cancelled'
      WHEN t.return_date < CURRENT_DATE THEN 'Completed'
      WHEN t.departure_date <= CURRENT_DATE AND t.return_date >= CURRENT_DATE THEN 'Ongoing'
      WHEN t.departure_date > CURRENT_DATE AND t.status IN ('Ongoing', 'Completed') THEN 'Upcoming'
      ELSE t.status
    END AS status,
    t.created_at, t.updated_at,
    COALESCE(e.total_expenses, 0) AS total_expenses,
    COALESCE(b.total_allocated, 0) AS total_allocated,
    COALESCE(i.itinerary_count, 0) AS itinerary_count
  FROM trips t
  LEFT JOIN (
    SELECT trip_id, SUM(amount) AS total_expenses
    FROM expenses
    GROUP BY trip_id
  ) e ON e.trip_id = t.id
  LEFT JOIN (
    SELECT trip_id, SUM(allocated_amount) AS total_allocated
    FROM budgets
    GROUP BY trip_id
  ) b ON b.trip_id = t.id
  LEFT JOIN (
    SELECT trip_id, COUNT(*)::int AS itinerary_count
    FROM itineraries
    GROUP BY trip_id
  ) i ON i.trip_id = t.id
`;

export async function getTrips(userId: string): Promise<TripWithTotals[]> {
  const sql = getSql();
  const rows = (await sql.query(
    `${TRIP_SELECT}
     WHERE t.user_id = $1
     ORDER BY
       CASE
         WHEN t.status = 'Cancelled' THEN 3
         WHEN t.return_date < CURRENT_DATE THEN 2
         WHEN t.departure_date <= CURRENT_DATE THEN 0
         ELSE 1
       END,
       t.departure_date ASC`,
    [userId],
  )) as unknown as TripRow[];

  return rows.map(mapTripWithTotals);
}

export async function getTripById(
  userId: string,
  tripId: string,
): Promise<TripWithTotals | null> {
  const sql = getSql();
  const rows = (await sql.query(
    `${TRIP_SELECT}
     WHERE t.id = $1 AND t.user_id = $2
     LIMIT 1`,
    [tripId, userId],
  )) as unknown as TripRow[];

  return rows[0] ? mapTripWithTotals(rows[0]) : null;
}

export async function getUpcomingTrip(
  userId: string,
): Promise<TripWithTotals | null> {
  const sql = getSql();
  const rows = (await sql.query(
    `${TRIP_SELECT}
     WHERE t.user_id = $1
       AND t.status <> 'Cancelled'
       AND t.return_date >= CURRENT_DATE
     ORDER BY t.departure_date ASC
     LIMIT 1`,
    [userId],
  )) as unknown as TripRow[];

  return rows[0] ? mapTripWithTotals(rows[0]) : null;
}

export async function tripBelongsToUser(userId: string, tripId: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT id
    FROM trips
    WHERE id = ${tripId} AND user_id = ${userId}
    LIMIT 1
  `) as unknown as Array<{ id: string }>;

  return Boolean(rows[0]);
}

export async function getTripBudget(userId: string, tripId: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT total_budget
    FROM trips
    WHERE id = ${tripId} AND user_id = ${userId}
    LIMIT 1
  `) as unknown as Array<{ total_budget: string | number }>;

  return rows[0] ? Number(rows[0].total_budget) : null;
}
