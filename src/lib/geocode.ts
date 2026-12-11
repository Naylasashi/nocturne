import "server-only";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Best-effort geocoding through OpenStreetMap Nominatim.
 * It returns null on failure so an itinerary can always be saved without
 * inventing coordinates. A valid contact User-Agent is required by Nominatim.
 */
export async function geocodeAddress(
  locationName: string,
  address: string,
  city: string,
  country: string,
): Promise<Coordinates | null> {
  const query = [locationName, address, city, country]
    .filter(Boolean)
    .join(", ")
    .trim();

  if (query.length < 3) return null;

  const userAgent =
    process.env.GEOCODING_USER_AGENT ||
    "nocturne-travel-planner/1.0 (personal itinerary map)";

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");
    url.searchParams.set("addressdetails", "0");

    const response = await fetch(url, {
      headers: {
        "User-Agent": userAgent,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });

    if (!response.ok) return null;

    const results = (await response.json()) as Array<{
      lat?: string;
      lon?: string;
    }>;

    const first = results[0];
    if (!first?.lat || !first?.lon) return null;

    const latitude = Number(first.lat);
    const longitude = Number(first.lon);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return null;
    }

    return { latitude, longitude };
  } catch (error) {
    console.warn("Geocoding unavailable; saving itinerary without a marker.", error);
    return null;
  }
}
