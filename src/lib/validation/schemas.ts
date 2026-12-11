import { z } from "zod";
import {
  BUDGET_CATEGORIES,
  EXPENSE_CATEGORIES,
  ITINERARY_CATEGORIES,
  PAYMENT_METHODS,
  TRAVEL_MOODS,
  TRIP_STATUSES,
} from "@/lib/constants";
import type {
  BudgetCategory,
  ExpenseCategory,
  ItineraryCategory,
  PaymentMethod,
  TravelMood,
  TripStatus,
} from "@/types";

function isValidDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const dateString = z
  .string()
  .trim()
  .refine(isValidDateOnly, "Gunakan tanggal yang valid (YYYY-MM-DD).");

const timeString = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Gunakan waktu yang valid (HH:MM).");

const optionalTime = z
  .union([timeString, z.literal("")])
  .optional()
  .transform((value) => (value ? value : null));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter.`)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null));

const optionalUrl = z
  .string()
  .trim()
  .max(2048, "Tautan terlalu panjang.")
  .optional()
  .nullable()
  .transform((value) => (value && value.length > 0 ? value : null))
  .refine(
    (value) => value === null || /^https:\/\/[^\s]+$/i.test(value),
    "Gunakan tautan media https:// yang aman.",
  );

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ceritakan namamu (minimal 2 karakter).")
    .max(80, "Nama terlalu panjang."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Masukkan alamat email yang valid."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(128, "Kata sandi terlalu panjang."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Masukkan alamat email yang valid."),
  password: z.string().min(1, "Masukkan kata sandimu."),
});

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama terlalu panjang."),
  preferredCurrency: z
    .string()
    .trim()
    .length(3, "Gunakan kode mata uang 3 huruf.")
    .toUpperCase(),
  avatarUrl: optionalUrl,
});

export const tripSchema = z
  .object({
    tripName: z
      .string()
      .trim()
      .min(2, "Beri nama untuk perjalanan ini.")
      .max(120, "Nama perjalanan terlalu panjang."),
    destination: z
      .string()
      .trim()
      .min(2, "Ke mana kamu akan pergi?")
      .max(160, "Nama destinasi terlalu panjang."),
    city: z.string().trim().min(1, "Kota wajib diisi.").max(120, "Nama kota terlalu panjang."),
    country: z.string().trim().min(1, "Negara wajib diisi.").max(120, "Nama negara terlalu panjang."),
    departureDate: dateString,
    returnDate: dateString,
    travelers: z.coerce
      .number()
      .int("Jumlah peserta harus bilangan bulat.")
      .min(1, "Minimal satu peserta perjalanan.")
      .max(50, "Maksimal 50 peserta."),
    description: z
      .string()
      .trim()
      .max(3000, "Deskripsi terlalu panjang.")
      .optional()
      .default(""),
    travelMood: z.enum(TRAVEL_MOODS as [TravelMood, ...TravelMood[]], {
      message: "Pilih suasana perjalanan.",
    }),
    totalBudget: z.coerce
      .number()
      .min(0, "Anggaran tidak boleh negatif.")
      .max(1_000_000_000_000, "Anggaran terlalu besar."),
    coverImageUrl: optionalUrl,
    status: z
      .enum(TRIP_STATUSES as [TripStatus, ...TripStatus[]], {
        message: "Pilih status perjalanan.",
      })
      .optional()
      .default("Planning"),
  })
  .refine((value) => value.returnDate >= value.departureDate, {
    message: "Tanggal pulang tidak boleh lebih awal dari tanggal berangkat.",
    path: ["returnDate"],
  });

export const itinerarySchema = z
  .object({
    tripId: z.string().uuid("Pilih perjalanan yang valid."),
    activityName: z
      .string()
      .trim()
      .min(2, "Beri nama untuk aktivitas ini.")
      .max(160, "Nama aktivitas terlalu panjang."),
    activityDate: dateString,
    startTime: optionalTime,
    endTime: optionalTime,
    locationName: z
      .string()
      .trim()
      .min(1, "Nama lokasi wajib diisi.")
      .max(180, "Nama lokasi terlalu panjang."),
    locationAddress: optionalText(400),
    category: z.enum(
      ITINERARY_CATEGORIES as [ItineraryCategory, ...ItineraryCategory[]],
      { message: "Pilih kategori aktivitas." },
    ),
    description: optionalText(2000),
    estimatedCost: z.coerce
      .number()
      .min(0, "Estimasi biaya tidak boleh negatif.")
      .max(1_000_000_000_000, "Estimasi biaya terlalu besar."),
    imageUrl: optionalUrl,
  })
  .refine(
    (value) =>
      !value.startTime ||
      !value.endTime ||
      value.endTime >= value.startTime,
    {
      message: "Waktu selesai tidak boleh lebih awal dari waktu mulai.",
      path: ["endTime"],
    },
  );

export const budgetSchema = z.object({
  tripId: z.string().uuid("Pilih perjalanan yang valid."),
  category: z.enum(BUDGET_CATEGORIES as [BudgetCategory, ...BudgetCategory[]], {
    message: "Pilih kategori anggaran.",
  }),
  allocatedAmount: z.coerce
    .number()
    .min(0, "Alokasi tidak boleh negatif.")
    .max(1_000_000_000_000, "Alokasi terlalu besar."),
});

export const expenseSchema = z.object({
  tripId: z.string().uuid("Pilih perjalanan yang valid."),
  expenseName: z
    .string()
    .trim()
    .min(2, "Beri nama untuk pengeluaran ini.")
    .max(160, "Nama pengeluaran terlalu panjang."),
  amount: z.coerce
    .number()
    .positive("Jumlah harus lebih dari nol.")
    .max(1_000_000_000_000, "Jumlah terlalu besar."),
  category: z.enum(EXPENSE_CATEGORIES as [ExpenseCategory, ...ExpenseCategory[]], {
    message: "Pilih kategori pengeluaran.",
  }),
  transactionDate: dateString,
  paymentMethod: z.enum(PAYMENT_METHODS as [PaymentMethod, ...PaymentMethod[]], {
    message: "Pilih metode pembayaran.",
  }),
  notes: optionalText(1000),
  receiptUrl: optionalUrl,
});

export const gallerySchema = z.object({
  tripId: z.string().uuid("Pilih perjalanan yang valid."),
  imageUrl: z
    .string()
    .trim()
    .url("Unggah gambar sebelum menyimpan."),
  imageName: z
    .string()
    .trim()
    .min(1, "Beri nama untuk bingkai ini.")
    .max(160, "Nama gambar terlalu panjang."),
  caption: optionalText(500),
});

export const uploadKindSchema = z.enum([
  "cover",
  "itinerary",
  "receipt",
  "gallery",
  "avatar",
]);

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type TripInput = z.infer<typeof tripSchema>;
export type ItineraryInput = z.infer<typeof itinerarySchema>;
export type BudgetInput = z.infer<typeof budgetSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type GalleryInput = z.infer<typeof gallerySchema>;
