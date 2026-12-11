import type {
  Budget,
  BudgetCategory,
  BudgetWithSpent,
  Expense,
  ExpenseCategory,
  GalleryItem,
  Itinerary,
  ItineraryCategory,
  PaymentMethod,
  TravelMood,
  Trip,
  TripStatus,
  TripWithTotals,
  User,
} from "@/types";

export function toNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = toNumber(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function toDateOnly(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") return value.slice(0, 10);
  return "";
}

export function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  return new Date(0).toISOString();
}

export function toNullableIso(value: unknown): string | null {
  if (!value) return null;
  return toIso(value);
}

export function toNullableString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value);
  return text.length > 0 ? text : null;
}

export interface UserRow {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  preferred_currency: string;
  created_at: unknown;
  updated_at: unknown;
}

export function mapUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: row.avatar_url,
    preferredCurrency: row.preferred_currency || "IDR",
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export interface TripRow {
  id: string;
  user_id: string;
  trip_name: string;
  destination: string;
  city: string;
  country: string;
  departure_date: unknown;
  return_date: unknown;
  travelers: unknown;
  description: string | null;
  travel_mood: string;
  total_budget: unknown;
  cover_image_url: string | null;
  status: string;
  created_at: unknown;
  updated_at: unknown;
  total_expenses?: unknown;
  total_allocated?: unknown;
  itinerary_count?: unknown;
}

export function mapTrip(row: TripRow): Trip {
  return {
    id: row.id,
    userId: row.user_id,
    tripName: row.trip_name,
    destination: row.destination,
    city: row.city,
    country: row.country,
    departureDate: toDateOnly(row.departure_date),
    returnDate: toDateOnly(row.return_date),
    travelers: toNumber(row.travelers) || 1,
    description: row.description ?? "",
    travelMood: row.travel_mood as TravelMood,
    totalBudget: toNumber(row.total_budget),
    coverImageUrl: row.cover_image_url,
    status: row.status as TripStatus,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapTripWithTotals(row: TripRow): TripWithTotals {
  return {
    ...mapTrip(row),
    totalExpenses: toNumber(row.total_expenses),
    totalAllocated: toNumber(row.total_allocated),
    itineraryCount: toNumber(row.itinerary_count),
  };
}

export interface ItineraryRow {
  id: string;
  trip_id: string;
  activity_name: string;
  activity_date: unknown;
  start_time: string | null;
  end_time: string | null;
  location_name: string;
  location_address: string | null;
  latitude: unknown;
  longitude: unknown;
  category: string;
  description: string | null;
  estimated_cost: unknown;
  image_url: string | null;
  created_at: unknown;
  updated_at: unknown;
}

export function mapItinerary(row: ItineraryRow): Itinerary {
  return {
    id: row.id,
    tripId: row.trip_id,
    activityName: row.activity_name,
    activityDate: toDateOnly(row.activity_date),
    startTime: row.start_time,
    endTime: row.end_time,
    locationName: row.location_name,
    locationAddress: row.location_address,
    latitude: toNullableNumber(row.latitude),
    longitude: toNullableNumber(row.longitude),
    category: row.category as ItineraryCategory,
    description: row.description,
    estimatedCost: toNumber(row.estimated_cost),
    imageUrl: row.image_url,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export interface BudgetRow {
  id: string;
  trip_id: string;
  category: string;
  allocated_amount: unknown;
  created_at: unknown;
  updated_at: unknown;
  spent?: unknown;
  expense_count?: unknown;
}

export function mapBudget(row: BudgetRow): Budget {
  return {
    id: row.id,
    tripId: row.trip_id,
    category: row.category as BudgetCategory,
    allocatedAmount: toNumber(row.allocated_amount),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapBudgetWithSpent(row: BudgetRow): BudgetWithSpent {
  return {
    ...mapBudget(row),
    spent: toNumber(row.spent),
    expenseCount: toNumber(row.expense_count),
  };
}

export interface ExpenseRow {
  id: string;
  trip_id: string;
  budget_id: string | null;
  expense_name: string;
  amount: unknown;
  category: string;
  payment_method: string;
  transaction_date: unknown;
  notes: string | null;
  receipt_url: string | null;
  created_at: unknown;
  updated_at: unknown;
}

export function mapExpense(row: ExpenseRow): Expense {
  return {
    id: row.id,
    tripId: row.trip_id,
    budgetId: row.budget_id,
    expenseName: row.expense_name,
    amount: toNumber(row.amount),
    category: row.category as ExpenseCategory,
    paymentMethod: row.payment_method as PaymentMethod,
    transactionDate: toDateOnly(row.transaction_date),
    notes: row.notes,
    receiptUrl: row.receipt_url,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export interface GalleryRow {
  id: string;
  trip_id: string;
  image_url: string;
  image_name: string;
  caption: string | null;
  created_at: unknown;
}

export function mapGallery(row: GalleryRow): GalleryItem {
  return {
    id: row.id,
    tripId: row.trip_id,
    imageUrl: row.image_url,
    imageName: row.image_name,
    caption: row.caption,
    createdAt: toIso(row.created_at),
  };
}
