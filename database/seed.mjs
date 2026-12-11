import "../scripts/load-env.mjs";
import { createSql } from "../scripts/db-client.mjs";
import { hash } from "bcryptjs";

const sql = createSql(process.env.DATABASE_URL);
const DEMO_EMAIL = "alya@nocturne.app";
const DEMO_PASSWORD = "nocturne-2026";
const DEMO_NAME = "Alya Kamila";

function dateFromToday(offset) {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function allocate(totalBudget) {
  const shares = [
    ["Transportation", 0.28],
    ["Accommodation", 0.34],
    ["Food & Drinks", 0.18],
    ["Activities", 0.1],
    ["Shopping", 0.06],
  ];
  const result = {};
  let used = 0;
  for (const [category, share] of shares) {
    const amount = Math.round((totalBudget * share) / 1000) * 1000;
    result[category] = amount;
    used += amount;
  }
  result.Others = Math.max(0, totalBudget - used);
  return result;
}

const BUDGET_FOR_EXPENSE = {
  Transportation: "Transportation",
  Accommodation: "Accommodation",
  Food: "Food & Drinks",
  Activities: "Activities",
  Shopping: "Shopping",
  Other: "Others",
};

async function main() {
  const passwordHash = await hash(DEMO_PASSWORD, 12);

  const existingUsers = await sql`
    SELECT id FROM users WHERE lower(email) = lower(${DEMO_EMAIL}) LIMIT 1
  `;

  let userId = existingUsers[0]?.id;
  if (userId) {
    await sql`
      UPDATE users
      SET name = ${DEMO_NAME}, password_hash = ${passwordHash}, preferred_currency = ${"IDR"}, updated_at = now()
      WHERE id = ${userId}
    `;
    console.log("Updated the existing account.");
  } else {
    const created = await sql`
      INSERT INTO users (name, email, password_hash, preferred_currency)
      VALUES (${DEMO_NAME}, ${DEMO_EMAIL}, ${passwordHash}, ${"IDR"})
      RETURNING id
    `;
    userId = created[0].id;
    console.log("Created the account.");
  }

  const existingTrips = await sql`SELECT id FROM trips WHERE user_id = ${userId} LIMIT 1`;
  if (existingTrips.length > 0 && !process.argv.includes("--reset")) {
    console.log("Account already has journeys. Re-run with --reset to replace them.");
    console.log(`Email: ${DEMO_EMAIL}`);
    console.log(`Password: ${DEMO_PASSWORD}`);
    return;
  }
  if (existingTrips.length > 0) {
    await sql`DELETE FROM trips WHERE user_id = ${userId}`;
    console.log("Removed previous journeys.");
  }

  const trips = [
    {
      tripName: "North of the Silent Sea",
      destination: "Lofoten Islands",
      city: "Reine",
      country: "Norway",
      departureDate: dateFromToday(35),
      returnDate: dateFromToday(42),
      travelers: 2,
      description: "A quiet week between sea and sky. Long drives, small harbours, and nowhere to be before sunset.",
      travelMood: "Into the Mountains",
      totalBudget: 42000000,
      coverImageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=80",
      status: "Upcoming",
    },
    {
      tripName: "The Slow Kyoto Hours",
      destination: "Kansai",
      city: "Kyoto",
      country: "Japan",
      departureDate: dateFromToday(140),
      returnDate: dateFromToday(150),
      travelers: 2,
      description: "Temples before the crowds, a room with a garden, and one afternoon left entirely unplanned.",
      travelMood: "City Wanderer",
      totalBudget: 36000000,
      coverImageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80",
      status: "Planning",
    },
    {
      tripName: "Ubud, After the Rain",
      destination: "Bali",
      city: "Ubud",
      country: "Indonesia",
      departureDate: dateFromToday(-120),
      returnDate: dateFromToday(-112),
      travelers: 2,
      description: "A remembered week of rice terraces, warm rain, and long breakfasts that became lunch.",
      travelMood: "Quiet Countryside",
      totalBudget: 12500000,
      coverImageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1600&q=80",
      status: "Completed",
    },
    {
      tripName: "Amalfi in Blue Hour",
      destination: "Amalfi Coast",
      city: "Positano",
      country: "Italy",
      departureDate: dateFromToday(18),
      returnDate: dateFromToday(24),
      travelers: 3,
      description: "Cliffside roads, lemon trees, and evenings that smell like salt and citrus.",
      travelMood: "Coastal Escape",
      totalBudget: 48500000,
      coverImageUrl: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1600&q=80",
      status: "Upcoming",
    },
    {
      tripName: "A Winter in Hallstatt",
      destination: "Salzkammergut",
      city: "Hallstatt",
      country: "Austria",
      departureDate: dateFromToday(-25),
      returnDate: dateFromToday(-19),
      travelers: 2,
      description: "Snow on wooden roofs, a quiet lake, and mornings that felt like a postcard.",
      travelMood: "Into the Mountains",
      totalBudget: 28000000,
      coverImageUrl: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1600&q=80",
      status: "Completed",
    },
    {
      tripName: "Lisbon, Slowly",
      destination: "Lisbon",
      city: "Lisbon",
      country: "Portugal",
      departureDate: dateFromToday(-2),
      returnDate: dateFromToday(4),
      travelers: 1,
      description: "Tram bells, tiled walls, pastel de nata, and the river at golden hour.",
      travelMood: "City Wanderer",
      totalBudget: 18500000,
      coverImageUrl: "https://images.unsplash.com/photo-1513735492246-483525079686?auto=format&fit=crop&w=1600&q=80",
      status: "Ongoing",
    },
  ];

  for (const trip of trips) {
    const inserted = await sql`
      INSERT INTO trips (
        user_id, trip_name, destination, city, country, departure_date,
        return_date, travelers, description, travel_mood, total_budget, cover_image_url, status
      )
      VALUES (
        ${userId}, ${trip.tripName}, ${trip.destination}, ${trip.city}, ${trip.country},
        ${trip.departureDate}, ${trip.returnDate}, ${trip.travelers}, ${trip.description},
        ${trip.travelMood}, ${trip.totalBudget}, ${trip.coverImageUrl}, ${trip.status}
      )
      RETURNING id
    `;
    const tripId = inserted[0].id;
    const allocations = allocate(trip.totalBudget);
    const budgetIds = {};
    for (const [category, amount] of Object.entries(allocations)) {
      const budget = await sql`
        INSERT INTO budgets (trip_id, category, allocated_amount)
        VALUES (${tripId}, ${category}, ${amount}) RETURNING id
      `;
      budgetIds[category] = budget[0].id;
    }
    trip.localId = tripId;
    trip.budgetIds = budgetIds;
    console.log(`Seeded journey: ${trip.tripName}`);
  }

  const lofoten = trips[0];
  const kyoto = trips[1];
  const ubud = trips[2];
  const amalfi = trips[3];
  const hallstatt = trips[4];
  const lisbon = trips[5];

  const itineraries = [
    { trip: lofoten, activityName: "Arrive in Reine", date: dateFromToday(35), start: "15:30", end: "17:00", locationName: "Reine", address: "Moskenesoya, Lofoten", latitude: 67.9321, longitude: 13.0887, category: "Transportation", description: "Ferry, then the short drive to the red cabins by the water.", cost: 850000 },
    { trip: lofoten, activityName: "Breakfast at the harbour", date: dateFromToday(36), start: "08:30", end: "10:00", locationName: "Reine Harbour", address: "Reine, Lofoten", latitude: 67.931, longitude: 13.091, category: "Food", description: "Coffee, bread, and the sound of ropes against the boats.", cost: 220000 },
    { trip: lofoten, activityName: "Drive to A village", date: dateFromToday(37), start: "10:00", end: "13:00", locationName: "A i Lofoten", address: "A, Moskenesoya", latitude: 67.8884, longitude: 12.9824, category: "Sightseeing", description: "The end of the road, a stockfish museum, and grey water.", cost: 180000 },
    { trip: lofoten, activityName: "Kayak in the fjord", date: dateFromToday(38), start: "09:00", end: "12:00", locationName: "Reinefjorden", address: "Reine, Lofoten", latitude: 67.93, longitude: 13.08, category: "Activities", description: "A slow paddle under the mountains.", cost: 1200000 },
    { trip: lofoten, activityName: "Evening in Svolvaer", date: dateFromToday(39), start: "18:00", end: "21:00", locationName: "Svolvaer", address: "Svolvaer, Lofoten", latitude: 68.234, longitude: 14.568, category: "Food", description: "Arctic char and the last of the light.", cost: 900000 },

    { trip: kyoto, activityName: "Fushimi Inari before the crowds", date: dateFromToday(141), start: "06:30", end: "09:00", locationName: "Fushimi Inari Taisha", address: "68 Fukakusa Yabunouchicho, Kyoto", latitude: 34.9671, longitude: 135.7727, category: "Sightseeing", description: "Climb until the gates thin out and the city disappears.", cost: 0 },
    { trip: kyoto, activityName: "Tea in Uji", date: dateFromToday(143), start: "13:00", end: "15:30", locationName: "Uji", address: "Uji, Kyoto", latitude: 34.8844, longitude: 135.7997, category: "Food", description: "Matcha, a quiet room, and the river afterwards.", cost: 320000 },
    { trip: kyoto, activityName: "Arashiyama bamboo morning", date: dateFromToday(145), start: "07:00", end: "09:30", locationName: "Arashiyama Bamboo Grove", address: "Arashiyama, Kyoto", latitude: 35.0168, longitude: 135.6713, category: "Sightseeing", description: "Walk early before the path fills up.", cost: 0 },
    { trip: kyoto, activityName: "Kaiseki dinner", date: dateFromToday(146), start: "18:30", end: "20:30", locationName: "Gion", address: "Gion, Kyoto", latitude: 35.0037, longitude: 135.7788, category: "Food", description: "A slow dinner in a small room.", cost: 1500000 },

    { trip: ubud, activityName: "Rice terrace walk", date: dateFromToday(-118), start: "07:00", end: "10:00", locationName: "Tegallalang Rice Terrace", address: "Tegallalang, Gianyar, Bali", latitude: -8.4312, longitude: 115.2792, category: "Activities", description: "Down the ridge and back up before the heat settles.", cost: 150000 },
    { trip: ubud, activityName: "Long breakfast at the guesthouse", date: dateFromToday(-116), start: "08:30", end: "11:00", locationName: "Ubud", address: "Ubud, Gianyar, Bali", latitude: -8.5069, longitude: 115.2625, category: "Food", description: "Fruit, coffee, and the rain moving across the garden.", cost: 120000 },
    { trip: ubud, activityName: "Campuhan Ridge walk", date: dateFromToday(-115), start: "16:00", end: "18:00", locationName: "Campuhan Ridge Walk", address: "Ubud, Bali", latitude: -8.5036, longitude: 115.2547, category: "Sightseeing", description: "Golden light over the hills.", cost: 0 },
    { trip: ubud, activityName: "Spa afternoon", date: dateFromToday(-114), start: "14:00", end: "16:30", locationName: "Ubud Spa", address: "Ubud, Gianyar", latitude: -8.508, longitude: 115.263, category: "Activities", description: "Massage and a quiet hour after rain.", cost: 450000 },

    { trip: amalfi, activityName: "Check-in at Positano", date: dateFromToday(18), start: "14:00", end: "15:00", locationName: "Positano", address: "Positano, Amalfi Coast", latitude: 40.6281, longitude: 14.485, category: "Accommodation", description: "Drop bags and walk down to the beach.", cost: 0 },
    { trip: amalfi, activityName: "Sunset at Spiaggia Grande", date: dateFromToday(18), start: "17:30", end: "19:30", locationName: "Spiaggia Grande", address: "Positano", latitude: 40.6285, longitude: 14.4853, category: "Sightseeing", description: "The blue hour over the cliffside houses.", cost: 0 },
    { trip: amalfi, activityName: "Boat to Capri", date: dateFromToday(20), start: "08:00", end: "16:00", locationName: "Capri", address: "Capri, Italy", latitude: 40.5532, longitude: 14.2222, category: "Activities", description: "A day on the water and a slow lunch.", cost: 2800000 },
    { trip: amalfi, activityName: "Lemon garden lunch", date: dateFromToday(21), start: "12:30", end: "14:30", locationName: "Ravello", address: "Ravello, Amalfi Coast", latitude: 40.6493, longitude: 14.6117, category: "Food", description: "Pasta, lemons, and a view over the coast.", cost: 650000 },

    { trip: hallstatt, activityName: "Arrive by train and ferry", date: dateFromToday(-25), start: "11:00", end: "13:00", locationName: "Hallstatt", address: "Hallstatt, Austria", latitude: 47.5622, longitude: 13.6493, category: "Transportation", description: "Cross the lake to the village.", cost: 420000 },
    { trip: hallstatt, activityName: "Lake promenade walk", date: dateFromToday(-24), start: "09:00", end: "11:00", locationName: "Hallstatt Lake", address: "Hallstatt", latitude: 47.5619, longitude: 13.6496, category: "Sightseeing", description: "Snowy roofs reflected in still water.", cost: 0 },
    { trip: hallstatt, activityName: "Skywalk viewpoint", date: dateFromToday(-23), start: "10:00", end: "12:00", locationName: "Hallstatt Skywalk", address: "Salzberg, Hallstatt", latitude: 47.561, longitude: 13.642, category: "Activities", description: "Cable car up for the wide view.", cost: 550000 },

    { trip: lisbon, activityName: "Tram 28 ride", date: dateFromToday(-1), start: "09:30", end: "11:00", locationName: "Alfama", address: "Alfama, Lisbon", latitude: 38.7139, longitude: -9.1304, category: "Sightseeing", description: "Through the old hills and narrow streets.", cost: 60000 },
    { trip: lisbon, activityName: "Pasteis de nata stop", date: dateFromToday(0), start: "10:00", end: "10:45", locationName: "Belem", address: "Belem, Lisbon", latitude: 38.6979, longitude: -9.2065, category: "Food", description: "Warm custard tarts and coffee.", cost: 90000 },
    { trip: lisbon, activityName: "Sunset at Miradouro", date: dateFromToday(1), start: "18:00", end: "19:30", locationName: "Miradouro da Senhora do Monte", address: "Lisbon", latitude: 38.7192, longitude: -9.1329, category: "Sightseeing", description: "Watch the city turn gold over the river.", cost: 0 },
    { trip: lisbon, activityName: "Fado dinner", date: dateFromToday(2), start: "19:30", end: "22:00", locationName: "Bairro Alto", address: "Bairro Alto, Lisbon", latitude: 38.7136, longitude: -9.145, category: "Food", description: "A small table and a long song.", cost: 750000 },
  ];

  const expenses = [
    { trip: lofoten, name: "Harbour cabin deposit", amount: 6800000, category: "Accommodation", method: "Credit Card", date: dateFromToday(30), notes: "Three nights in a red cabin by the water." },
    { trip: lofoten, name: "Ferry crossing", amount: 1150000, category: "Transportation", method: "Debit Card", date: dateFromToday(34), notes: "Bodo to Moskenes, car included." },
    { trip: lofoten, name: "Car rental", amount: 4200000, category: "Transportation", method: "Credit Card", date: dateFromToday(33), notes: "Pickup at airport." },
    { trip: lofoten, name: "Dinner by the harbour", amount: 780000, category: "Food", method: "Credit Card", date: dateFromToday(36), notes: null },
    { trip: lofoten, name: "Kayak tour", amount: 1200000, category: "Activities", method: "E-Wallet", date: dateFromToday(38), notes: "Booked in advance." },
    { trip: lofoten, name: "Groceries and snacks", amount: 430000, category: "Food", method: "Cash", date: dateFromToday(37), notes: null },

    { trip: kyoto, name: "Garden room deposit", amount: 8500000, category: "Accommodation", method: "Bank Transfer", date: dateFromToday(120), notes: "Four nights, breakfast included." },
    { trip: kyoto, name: "Rail pass", amount: 4800000, category: "Transportation", method: "Credit Card", date: dateFromToday(122), notes: "Seven-day regional pass." },
    { trip: kyoto, name: "Tea ceremony booking", amount: 650000, category: "Activities", method: "Credit Card", date: dateFromToday(125), notes: "Small group session." },

    { trip: ubud, name: "Guesthouse week", amount: 3200000, category: "Accommodation", method: "Bank Transfer", date: dateFromToday(-121), notes: null },
    { trip: ubud, name: "Scooter rental", amount: 480000, category: "Transportation", method: "Cash", date: dateFromToday(-120), notes: "Three days, helmet included." },
    { trip: ubud, name: "Long breakfasts", amount: 640000, category: "Food", method: "Cash", date: dateFromToday(-116), notes: null },
    { trip: ubud, name: "Spa treatment", amount: 450000, category: "Activities", method: "Cash", date: dateFromToday(-114), notes: null },
    { trip: ubud, name: "Wooden bowl", amount: 210000, category: "Shopping", method: "Cash", date: dateFromToday(-115), notes: "Wrapped carefully for the flight home." },
    { trip: ubud, name: "Airport transfer", amount: 350000, category: "Transportation", method: "E-Wallet", date: dateFromToday(-112), notes: null },

    { trip: amalfi, name: "Cliffside hotel deposit", amount: 12500000, category: "Accommodation", method: "Credit Card", date: dateFromToday(10), notes: "Two rooms, sea view." },
    { trip: amalfi, name: "Flights", amount: 9800000, category: "Transportation", method: "Credit Card", date: dateFromToday(5), notes: "Round trip for three." },
    { trip: amalfi, name: "Boat to Capri", amount: 2800000, category: "Activities", method: "Credit Card", date: dateFromToday(20), notes: "Day tour." },
    { trip: amalfi, name: "Dinner in Positano", amount: 1450000, category: "Food", method: "Credit Card", date: dateFromToday(19), notes: null },
    { trip: amalfi, name: "Ceramic souvenir", amount: 680000, category: "Shopping", method: "Cash", date: dateFromToday(21), notes: "Hand-painted plate." },

    { trip: hallstatt, name: "Lakeside guesthouse", amount: 7200000, category: "Accommodation", method: "Credit Card", date: dateFromToday(-28), notes: "Four nights." },
    { trip: hallstatt, name: "Train tickets", amount: 2600000, category: "Transportation", method: "Debit Card", date: dateFromToday(-30), notes: "Vienna to Hallstatt return." },
    { trip: hallstatt, name: "Cable car and salt mine", amount: 980000, category: "Activities", method: "Debit Card", date: dateFromToday(-23), notes: null },
    { trip: hallstatt, name: "Cafe meals", amount: 860000, category: "Food", method: "Cash", date: dateFromToday(-24), notes: null },

    { trip: lisbon, name: "City apartment", amount: 4800000, category: "Accommodation", method: "Credit Card", date: dateFromToday(-5), notes: "Near Alfama." },
    { trip: lisbon, name: "Flight", amount: 5200000, category: "Transportation", method: "Credit Card", date: dateFromToday(-10), notes: "One-way flexible." },
    { trip: lisbon, name: "Metro and tram card", amount: 180000, category: "Transportation", method: "Cash", date: dateFromToday(-2), notes: null },
    { trip: lisbon, name: "Fado dinner", amount: 750000, category: "Food", method: "Debit Card", date: dateFromToday(2), notes: null },
    { trip: lisbon, name: "Pastel de nata and coffee", amount: 120000, category: "Food", method: "Cash", date: dateFromToday(0), notes: null },
    { trip: lisbon, name: "Local ceramics", amount: 340000, category: "Shopping", method: "Cash", date: dateFromToday(1), notes: "Small tiles from a local shop." },
  ];

  for (const item of expenses) {
    const budgetCategory = BUDGET_FOR_EXPENSE[item.category];
    const budgetId = item.trip.budgetIds[budgetCategory] ?? null;
    await sql`
      INSERT INTO expenses (
        trip_id, budget_id, expense_name, amount, category, payment_method, transaction_date, notes
      )
      VALUES (
        ${item.trip.localId}, ${budgetId}, ${item.name}, ${item.amount},
        ${item.category}, ${item.method}, ${item.date}, ${item.notes}
      )
    `;
  }

  const gallery = [
    { trip: ubud, url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80", name: "Rice terraces after the rain", caption: "Green in every direction, and the sound of water moving downhill." },
    { trip: ubud, url: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80", name: "The garden at dusk", caption: "Frangipani, wet stone, and a lamp coming on across the courtyard." },
    { trip: lofoten, url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80", name: "The road north", caption: "Grey water on both sides and nowhere to be before sunset." },
    { trip: amalfi, url: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80", name: "Cliffs of Positano", caption: "Houses stacked above the blue hour." },
    { trip: hallstatt, url: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80", name: "Lake Hallstatt", caption: "Snow, still water, and a quiet morning." },
    { trip: lisbon, url: "https://images.unsplash.com/photo-1513735492246-483525079686?auto=format&fit=crop&w=1200&q=80", name: "Lisbon rooftops", caption: "Warm light over the old city." },
  ];

  for (const item of gallery) {
    await sql`
      INSERT INTO gallery (trip_id, image_url, image_name, caption)
      VALUES (${item.trip.localId}, ${item.url}, ${item.name}, ${item.caption})
    `;
  }

  console.log("");
  console.log("Sample data is ready.");
  console.log(`Email: ${DEMO_EMAIL}`);
  console.log(`Password: ${DEMO_PASSWORD}`);
  console.log("Note: gallery images use public Unsplash photographs, not uploaded Blob files.");
}

main()
  .then(() => sql.end())
  .catch(async (error) => {
    console.error("Seeding failed", error);
    await sql.end();
    process.exit(1);
  });
