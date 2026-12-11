import type {
  BudgetCategory,
  ExpenseCategory,
  ItineraryCategory,
  PaymentMethod,
  TravelMood,
  TripStatus,
} from "@/types";

export const APP_NAME = "NOCTURNE";
export const APP_TAGLINE = "Somewhere beyond the familiar.";

export const TRIP_STATUSES: TripStatus[] = [
  "Planning",
  "Upcoming",
  "Ongoing",
  "Completed",
  "Cancelled",
];

export const TRAVEL_MOODS: TravelMood[] = [
  "Coastal Escape",
  "Quiet Countryside",
  "Into the Mountains",
  "City Wanderer",
  "Somewhere Unknown",
];

export const ITINERARY_CATEGORIES: ItineraryCategory[] = [
  "Transportation",
  "Accommodation",
  "Food",
  "Sightseeing",
  "Activities",
  "Shopping",
  "Other",
];

export const BUDGET_CATEGORIES: BudgetCategory[] = [
  "Transportation",
  "Accommodation",
  "Food & Drinks",
  "Activities",
  "Shopping",
  "Others",
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Transportation",
  "Accommodation",
  "Food",
  "Activities",
  "Shopping",
  "Other",
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  "Cash",
  "Debit Card",
  "Credit Card",
  "E-Wallet",
  "Bank Transfer",
  "Other",
];

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  Planning: "Direncanakan",
  Upcoming: "Akan Datang",
  Ongoing: "Sedang Berlangsung",
  Completed: "Selesai",
  Cancelled: "Dibatalkan",
};

export const TRAVEL_MOOD_LABELS: Record<TravelMood, string> = {
  "Coastal Escape": "Pelarian Pesisir",
  "Quiet Countryside": "Pedesaan Sunyi",
  "Into the Mountains": "Menuju Pegunungan",
  "City Wanderer": "Penjelajah Kota",
  "Somewhere Unknown": "Entah Di Mana",
};

export const ITINERARY_CATEGORY_LABELS: Record<ItineraryCategory, string> = {
  Transportation: "Transportasi",
  Accommodation: "Akomodasi",
  Food: "Makan",
  Sightseeing: "Jelajah Tempat",
  Activities: "Aktivitas",
  Shopping: "Belanja",
  Other: "Lainnya",
};

export const BUDGET_CATEGORY_LABELS: Record<BudgetCategory, string> = {
  Transportation: "Transportasi",
  Accommodation: "Akomodasi",
  "Food & Drinks": "Makan & Minum",
  Activities: "Aktivitas",
  Shopping: "Belanja",
  Others: "Lainnya",
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  Transportation: "Transportasi",
  Accommodation: "Akomodasi",
  Food: "Makan",
  Activities: "Aktivitas",
  Shopping: "Belanja",
  Other: "Lainnya",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  Cash: "Tunai",
  "Debit Card": "Kartu Debit",
  "Credit Card": "Kartu Kredit",
  "E-Wallet": "Dompet Digital",
  "Bank Transfer": "Transfer Bank",
  Other: "Lainnya",
};

export function tripStatusLabel(status: TripStatus) {
  return TRIP_STATUS_LABELS[status] ?? status;
}

export function travelMoodLabel(mood: TravelMood) {
  return TRAVEL_MOOD_LABELS[mood] ?? mood;
}

export function itineraryCategoryLabel(category: ItineraryCategory) {
  return ITINERARY_CATEGORY_LABELS[category] ?? category;
}

export function budgetCategoryLabel(category: BudgetCategory) {
  return BUDGET_CATEGORY_LABELS[category] ?? category;
}

export function expenseCategoryLabel(category: ExpenseCategory) {
  return EXPENSE_CATEGORY_LABELS[category] ?? category;
}

export function paymentMethodLabel(method: PaymentMethod) {
  return PAYMENT_METHOD_LABELS[method] ?? method;
}

export const BUDGET_CATEGORY_META: Record<
  BudgetCategory,
  { label: string; color: string; icon: string }
> = {
  Transportation: {
    label: BUDGET_CATEGORY_LABELS.Transportation,
    color: "#8FA3AA",
    icon: "Plane",
  },
  Accommodation: {
    label: BUDGET_CATEGORY_LABELS.Accommodation,
    color: "#788A7E",
    icon: "BedDouble",
  },
  "Food & Drinks": {
    label: BUDGET_CATEGORY_LABELS["Food & Drinks"],
    color: "#C2A98A",
    icon: "UtensilsCrossed",
  },
  Activities: {
    label: BUDGET_CATEGORY_LABELS.Activities,
    color: "#A9BCC4",
    icon: "Compass",
  },
  Shopping: {
    label: BUDGET_CATEGORY_LABELS.Shopping,
    color: "#B8AA96",
    icon: "ShoppingBag",
  },
  Others: {
    label: BUDGET_CATEGORY_LABELS.Others,
    color: "#9AA79A",
    icon: "Sparkles",
  },
};

export const EXPENSE_CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Transportation: "#8FA3AA",
  Accommodation: "#788A7E",
  Food: "#C2A98A",
  Activities: "#A9BCC4",
  Shopping: "#B8AA96",
  Other: "#9AA79A",
};

export const BUDGET_FOR_EXPENSE: Record<ExpenseCategory, BudgetCategory> = {
  Transportation: "Transportation",
  Accommodation: "Accommodation",
  Food: "Food & Drinks",
  Activities: "Activities",
  Shopping: "Shopping",
  Other: "Others",
};

export const EXPENSE_FOR_BUDGET: Record<BudgetCategory, ExpenseCategory> = {
  Transportation: "Transportation",
  Accommodation: "Accommodation",
  "Food & Drinks": "Food",
  Activities: "Activities",
  Shopping: "Shopping",
  Others: "Other",
};

/*
 * All photography is intentionally muted: blue hour, fog, overcast coastlines,
 * quiet roads and small towns at dusk. CSS applies a gentle desaturation so the
 * imagery settles into the dark journal palette instead of glowing above it.
 */
export const MOOD_COVERS: Record<TravelMood, string> = {
  "Coastal Escape":
    "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1800&q=82",
  "Quiet Countryside":
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=82",
  "Into the Mountains":
    "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=1800&q=82",
  "City Wanderer":
    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=82",
  "Somewhere Unknown":
    "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1800&q=82",
};

export const SITE_IMAGES = {
  hero: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=2000&q=82",
  quote:
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=82",
  auth: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=1800&q=82",
  report:
    "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1800&q=82",
};

export const TRAVEL_QUOTES = [
  "Sedikit pelarian dari segala hal.",
  "Entah di mana, jauh dari yang familiar.",
  "Dunia masih menunggu.",
  "Kumpulkan momen, bukan sekadar destinasi.",
  "Setiap perjalanan meninggalkan sesuatu.",
  "Temukan tempat yang terasa seperti kenangan.",
  "Tidak semua perjalanan harus memiliki tujuan.",
  "Mungkin ada tempat yang sedang menunggumu.",
];

export const SESSION_COOKIE = "nocturne_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export const CURRENCIES = [
  "IDR",
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "SGD",
  "AUD",
  "MYR",
  "CAD",
  "CHF",
] as const;

// Vercel serverless functions limit request bodies to roughly 4.5 MB, so the
// application cap stays below that even when multipart overhead is included.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_RECEIPT_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  "application/pdf",
] as const;

export const CURRENCY = "IDR";

