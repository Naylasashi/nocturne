import "server-only";
import { getSql } from "@/lib/db";
import { mapGallery, type GalleryRow } from "@/lib/data/mappers";
import type { GalleryItem } from "@/types";

export async function getGallery(
  userId: string,
  tripId: string,
): Promise<GalleryItem[]> {
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT g.*
     FROM gallery g
     INNER JOIN trips t ON t.id = g.trip_id
     WHERE t.user_id = $1 AND g.trip_id = $2
     ORDER BY g.created_at DESC`,
    [userId, tripId],
  )) as unknown as GalleryRow[];

  return rows.map(mapGallery);
}

export async function getGalleryItemById(userId: string, id: string) {
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT g.*
     FROM gallery g
     INNER JOIN trips t ON t.id = g.trip_id
     WHERE g.id = $1 AND t.user_id = $2
     LIMIT 1`,
    [id, userId],
  )) as unknown as GalleryRow[];

  return rows[0] ? mapGallery(rows[0]) : null;
}
