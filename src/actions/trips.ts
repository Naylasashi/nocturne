"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { deleteBlob } from "@/lib/blob";
import { BUDGET_CATEGORIES, TRIP_STATUSES } from "@/lib/constants";
import { getTripById } from "@/features/trips/data";
import { tripSchema } from "@/lib/validation/schemas";
import {
  databaseErrorMessage,
  failure,
  invalid,
  success,
} from "@/lib/validation/errors";
import { normalizeStatusForSave } from "@/lib/utils";
import type { ActionResult } from "@/types/actions";
import type { TripStatus } from "@/types";

function revalidateTripSurfaces(tripId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/travel-plan");
  revalidatePath("/itinerary");
  revalidatePath("/budget");
  revalidatePath("/report");
  if (tripId) revalidatePath(`/travel-plan/${tripId}`);
}

export async function createTripAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = tripSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;
  const status = normalizeStatusForSave(
    data.status,
    data.departureDate,
    data.returnDate,
  );
  const sql = getSql();

  try {
    const rows = (await sql`
      INSERT INTO trips (
        user_id, trip_name, destination, city, country,
        departure_date, return_date, travelers, description,
        travel_mood, total_budget, cover_image_url, status
      )
      VALUES (
        ${user.id}, ${data.tripName}, ${data.destination}, ${data.city}, ${data.country},
        ${data.departureDate}, ${data.returnDate}, ${data.travelers}, ${data.description},
        ${data.travelMood}, ${data.totalBudget}, ${data.coverImageUrl}, ${status}
      )
      RETURNING id
    `) as unknown as Array<{ id: string }>;

    const trip = rows[0];
    if (!trip) return failure("Tidak dapat membuat perjalanan. Silakan coba lagi.");

    for (const category of BUDGET_CATEGORIES) {
      await sql`
        INSERT INTO budgets (trip_id, category, allocated_amount)
        VALUES (${trip.id}, ${category}, 0)
        ON CONFLICT (trip_id, category) DO NOTHING
      `;
    }

    revalidateTripSurfaces(trip.id);
    return success("Perjalananmu sudah ditambahkan ke NOCTURNE.", { id: trip.id });
  } catch (error) {
    console.error("Trip creation failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function updateTripAction(
  tripId: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = tripSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const existing = await getTripById(user.id, tripId);
  if (!existing) return failure("Perjalanan tidak ditemukan.");

  const data = parsed.data;
  const status = normalizeStatusForSave(
    data.status,
    data.departureDate,
    data.returnDate,
  );
  const sql = getSql();

  try {
    await sql`
      UPDATE trips
      SET
        trip_name = ${data.tripName},
        destination = ${data.destination},
        city = ${data.city},
        country = ${data.country},
        departure_date = ${data.departureDate},
        return_date = ${data.returnDate},
        travelers = ${data.travelers},
        description = ${data.description},
        travel_mood = ${data.travelMood},
        total_budget = ${data.totalBudget},
        cover_image_url = ${data.coverImageUrl},
        status = ${status},
        updated_at = now()
      WHERE id = ${tripId} AND user_id = ${user.id}
    `;

    if (existing.coverImageUrl && existing.coverImageUrl !== data.coverImageUrl) {
      await deleteBlob(existing.coverImageUrl);
    }

    revalidateTripSurfaces(tripId);
    return success("Detail perjalanan sudah diperbarui.");
  } catch (error) {
    console.error("Trip update failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function updateTripStatusAction(
  tripId: string,
  status: string,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  if (!TRIP_STATUSES.includes(status as TripStatus)) {
    return failure("Pilih status perjalanan yang valid.");
  }

  const existing = await getTripById(user.id, tripId);
  if (!existing) return failure("Perjalanan tidak ditemukan.");

  const normalized = normalizeStatusForSave(
    status as TripStatus,
    existing.departureDate,
    existing.returnDate,
  );
  const sql = getSql();

  try {
    await sql`
      UPDATE trips
      SET status = ${normalized}, updated_at = now()
      WHERE id = ${tripId} AND user_id = ${user.id}
    `;

    revalidateTripSurfaces(tripId);
    return success("Status perjalanan sudah diperbarui.");
  } catch (error) {
    console.error("Trip status update failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function deleteTripAction(tripId: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const existing = await getTripById(user.id, tripId);
  if (!existing) return failure("Perjalanan tidak ditemukan.");

  const sql = getSql();

  try {
    const files = (await sql`
      SELECT cover_image_url AS url FROM trips
      WHERE id = ${tripId} AND user_id = ${user.id}
      UNION ALL
      SELECT image_url AS url FROM itineraries WHERE trip_id = ${tripId}
      UNION ALL
      SELECT receipt_url AS url FROM expenses WHERE trip_id = ${tripId}
      UNION ALL
      SELECT image_url AS url FROM gallery WHERE trip_id = ${tripId}
    `) as unknown as Array<{ url: string | null }>;

    await sql`
      DELETE FROM trips
      WHERE id = ${tripId} AND user_id = ${user.id}
    `;

    await Promise.all(
      files
        .map((file) => file.url)
        .filter((url): url is string => Boolean(url))
        .map((url) => deleteBlob(url)),
    );

    revalidateTripSurfaces();
    return success("Perjalanan beserta kenangannya sudah dihapus.");
  } catch (error) {
    console.error("Trip deletion failed", error);
    return failure(databaseErrorMessage(error));
  }
}
