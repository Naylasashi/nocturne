import "server-only";
import { getSql } from "@/lib/db";
import { mapItinerary, type ItineraryRow } from "@/lib/data/mappers";
import type { Itinerary } from "@/types";

const ITINERARY_SELECT = `
  SELECT i.*
  FROM itineraries i
  INNER JOIN trips t ON t.id = i.trip_id
`;

export async function getItineraries(
  userId: string,
  tripId: string,
  date?: string,
): Promise<Itinerary[]> {
  const sql = getSql();
  const whereDate = date ? "AND i.activity_date = $3" : "";
  const params: unknown[] = [userId, tripId];
  if (date) params.push(date);

  const rows = (await sql.query(
    `${ITINERARY_SELECT}
     WHERE t.user_id = $1 AND i.trip_id = $2 ${whereDate}
     ORDER BY i.activity_date ASC, i.start_time ASC NULLS LAST, i.created_at ASC`,
    params,
  )) as unknown as ItineraryRow[];

  return rows.map(mapItinerary);
}

export async function getItineraryById(
  userId: string,
  itineraryId: string,
): Promise<Itinerary | null> {
  const sql = getSql();
  const rows = (await sql.query(
    `${ITINERARY_SELECT}
     WHERE i.id = $1 AND t.user_id = $2
     LIMIT 1`,
    [itineraryId, userId],
  )) as unknown as ItineraryRow[];

  return rows[0] ? mapItinerary(rows[0]) : null;
}

export async function getItineraryCount(userId: string, tripId: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT COUNT(*)::int AS count
    FROM itineraries i
    INNER JOIN trips t ON t.id = i.trip_id
    WHERE t.user_id = ${userId} AND i.trip_id = ${tripId}
  `) as unknown as Array<{ count: number | string }>;

  return Number(rows[0]?.count ?? 0);
}
