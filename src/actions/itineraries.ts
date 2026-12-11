"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { deleteBlob } from "@/lib/blob";
import { geocodeAddress } from "@/lib/geocode";
import { getTripById } from "@/features/trips/data";
import { getItineraryById } from "@/features/itineraries/data";
import { itinerarySchema } from "@/lib/validation/schemas";
import {
  databaseErrorMessage,
  failure,
  invalid,
  success,
} from "@/lib/validation/errors";
import type { ActionResult } from "@/types/actions";

function revalidateItinerarySurfaces(tripId: string) {
  revalidatePath("/itinerary");
  revalidatePath(`/itinerary?trip=${tripId}`);
  revalidatePath(`/travel-plan/${tripId}`);
  revalidatePath("/dashboard");
  revalidatePath("/report");
}

export async function createItineraryAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = itinerarySchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;
  const trip = await getTripById(user.id, data.tripId);
  if (!trip) return failure("Perjalanan tidak ditemukan.");

  if (
    data.activityDate < trip.departureDate ||
    data.activityDate > trip.returnDate
  ) {
    return failure(
      "Tanggal aktivitas harus berada dalam rentang tanggal perjalanan.",
    );
  }

  const coordinates = await geocodeAddress(
    data.locationName,
    data.locationAddress ?? "",
    trip.city,
    trip.country,
  );

  const sql = getSql();

  try {
    const rows = (await sql`
      INSERT INTO itineraries (
        trip_id, activity_name, activity_date, start_time, end_time,
        location_name, location_address, latitude, longitude,
        category, description, estimated_cost, image_url
      )
      VALUES (
        ${data.tripId}, ${data.activityName}, ${data.activityDate},
        ${data.startTime}, ${data.endTime}, ${data.locationName},
        ${data.locationAddress}, ${coordinates?.latitude ?? null},
        ${coordinates?.longitude ?? null}, ${data.category},
        ${data.description}, ${data.estimatedCost}, ${data.imageUrl}
      )
      RETURNING id
    `) as unknown as Array<{ id: string }>;

    const itinerary = rows[0];
    if (!itinerary) return failure("Tidak dapat menambahkan aktivitas ini.");

    revalidateItinerarySurfaces(data.tripId);
    return success(
      coordinates
        ? "Aktivitas ditambahkan dan lokasinya sudah dipetakan."
        : "Aktivitas ditambahkan. Lokasinya tetap tersimpan meski tanpa penanda peta.",
      { id: itinerary.id },
    );
  } catch (error) {
    console.error("Itinerary creation failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function updateItineraryAction(
  itineraryId: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const parsed = itinerarySchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const existing = await getItineraryById(user.id, itineraryId);
  if (!existing) return failure("Aktivitas tidak ditemukan.");

  const data = parsed.data;
  if (data.tripId !== existing.tripId) {
    return failure("Aktivitas tidak dapat dipindahkan ke perjalanan lain.");
  }

  const trip = await getTripById(user.id, data.tripId);
  if (!trip) return failure("Perjalanan tidak ditemukan.");

  if (
    data.activityDate < trip.departureDate ||
    data.activityDate > trip.returnDate
  ) {
    return failure(
      "Tanggal aktivitas harus berada dalam rentang tanggal perjalanan.",
    );
  }

  const coordinates = await geocodeAddress(
    data.locationName,
    data.locationAddress ?? "",
    trip.city,
    trip.country,
  );

  const sql = getSql();

  try {
    await sql`
      UPDATE itineraries
      SET
        activity_name = ${data.activityName},
        activity_date = ${data.activityDate},
        start_time = ${data.startTime},
        end_time = ${data.endTime},
        location_name = ${data.locationName},
        location_address = ${data.locationAddress},
        latitude = ${coordinates?.latitude ?? null},
        longitude = ${coordinates?.longitude ?? null},
        category = ${data.category},
        description = ${data.description},
        estimated_cost = ${data.estimatedCost},
        image_url = ${data.imageUrl},
        updated_at = now()
      WHERE id = ${itineraryId}
    `;

    if (existing.imageUrl && existing.imageUrl !== data.imageUrl) {
      await deleteBlob(existing.imageUrl);
    }

    revalidateItinerarySurfaces(data.tripId);
    return success("Aktivitas sudah diperbarui.");
  } catch (error) {
    console.error("Itinerary update failed", error);
    return failure(databaseErrorMessage(error));
  }
}

export async function deleteItineraryAction(
  itineraryId: string,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return failure("Sesi kamu sudah berakhir. Silakan masuk lagi.");

  const existing = await getItineraryById(user.id, itineraryId);
  if (!existing) return failure("Aktivitas tidak ditemukan.");

  const sql = getSql();

  try {
    await sql`
      DELETE FROM itineraries
      WHERE id = ${itineraryId}
    `;

    if (existing.imageUrl) await deleteBlob(existing.imageUrl);

    revalidateItinerarySurfaces(existing.tripId);
    return success("Aktivitas sudah dihapus dari rencana perjalanan.");
  } catch (error) {
    console.error("Itinerary deletion failed", error);
    return failure(databaseErrorMessage(error));
  }
}
