export type TripStatus =
  | "Planning"
  | "Upcoming"
  | "Ongoing"
  | "Completed"
  | "Cancelled";

export type TravelMood =
  | "Coastal Escape"
  | "Quiet Countryside"
  | "Into the Mountains"
  | "City Wanderer"
  | "Somewhere Unknown";

export type ItineraryCategory =
  | "Transportation"
  | "Accommodation"
  | "Food"
  | "Sightseeing"
  | "Activities"
  | "Shopping"
  | "Other";

export type BudgetCategory =
  | "Transportation"
  | "Accommodation"
  | "Food & Drinks"
  | "Activities"
  | "Shopping"
  | "Others";

export type ExpenseCategory =
  | "Transportation"
  | "Accommodation"
  | "Food"
  | "Activities"
  | "Shopping"
  | "Other";

export type PaymentMethod =
  | "Cash"
  | "Debit Card"
  | "Credit Card"
  | "E-Wallet"
  | "Bank Transfer"
  | "Other";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  preferredCurrency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trip {
  id: string;
  userId: string;
  tripName: string;
  destination: string;
  city: string;
  country: string;
  departureDate: string;
  returnDate: string;
  travelers: number;
  description: string;
  travelMood: TravelMood;
  totalBudget: number;
  coverImageUrl: string | null;
  status: TripStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TripWithTotals extends Trip {
  totalExpenses: number;
  totalAllocated: number;
  itineraryCount: number;
}

export interface Itinerary {
  id: string;
  tripId: string;
  activityName: string;
  activityDate: string;
  startTime: string | null;
  endTime: string | null;
  locationName: string;
  locationAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  category: ItineraryCategory;
  description: string | null;
  estimatedCost: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  tripId: string;
  category: BudgetCategory;
  allocatedAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetWithSpent extends Budget {
  spent: number;
  expenseCount: number;
}

export interface Expense {
  id: string;
  tripId: string;
  budgetId: string | null;
  expenseName: string;
  amount: number;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  transactionDate: string;
  notes: string | null;
  receiptUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  tripId: string;
  imageUrl: string;
  imageName: string;
  caption: string | null;
  createdAt: string;
}

export interface RecentActivity {
  id: string;
  type: "trip" | "itinerary" | "expense" | "budget";
  title: string;
  detail: string;
  occurredAt: string;
  href: string;
}

export interface DashboardStats {
  totalTrips: number;
  upcomingTrips: number;
  completedTrips: number;
  totalBudget: number;
  totalExpenses: number;
  remainingBudget: number;
}

export interface TripReport {
  trip: Trip;
  totalBudget: number;
  totalExpenses: number;
  remainingBudget: number;
  utilization: number;
  averageDailySpending: number;
  highestCategory: { category: string; amount: number } | null;
  categoryBreakdown: Array<{
    category: string;
    budget: number;
    actual: number;
    remaining: number;
    percentage: number;
  }>;
  dailySpending: Array<{ date: string; amount: number }>;
  expenseCount: number;
  itineraryCount: number;
  expenses: Expense[];
}

export interface SessionPayload {
  sub: string;
  email: string;
}
