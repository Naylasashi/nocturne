import "server-only";
import { BUDGET_CATEGORIES } from "@/lib/constants";
import { getSql } from "@/lib/db";
import { addDays, daysBetween, toDate, toDateOnly } from "@/lib/utils";
import { getTripById } from "@/features/trips/data";
import { getBudgetsWithSpent } from "@/features/budgets/data";
import { getExpensesForTrip } from "@/features/expenses/data";
import { getItineraryCount } from "@/features/itineraries/data";
import type { BudgetCategory, TripReport } from "@/types";

export async function getTripReport(
  userId: string,
  tripId: string,
): Promise<TripReport | null> {
  const trip = await getTripById(userId, tripId);
  if (!trip) return null;

  const [budgets, expenses, itineraryCount] = await Promise.all([
    getBudgetsWithSpent(userId, tripId),
    getExpensesForTrip(userId, tripId),
    getItineraryCount(userId, tripId),
  ]);

  const budgetByCategory = new Map<BudgetCategory, number>();
  const spentByCategory = new Map<BudgetCategory, number>();

  for (const budget of budgets) {
    budgetByCategory.set(budget.category, budget.allocatedAmount);
    spentByCategory.set(budget.category, budget.spent);
  }

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalBudget = trip.totalBudget;
  const remainingBudget = totalBudget - totalExpenses;

  const categoryBreakdown = BUDGET_CATEGORIES.map((category) => {
    const allocated = budgetByCategory.get(category) ?? 0;
    const actual = spentByCategory.get(category) ?? 0;
    const percentage =
      allocated > 0
        ? Math.round((actual / allocated) * 1000) / 10
        : actual > 0
          ? 100
          : 0;

    return {
      category,
      budget: allocated,
      actual,
      remaining: allocated - actual,
      percentage,
    };
  });

  const totalDays = daysBetween(trip.departureDate, trip.returnDate);
  const spendingByDate = new Map<string, number>();
  for (const expense of expenses) {
    spendingByDate.set(
      expense.transactionDate,
      (spendingByDate.get(expense.transactionDate) ?? 0) + expense.amount,
    );
  }

  const start = toDate(trip.departureDate);
  const dailySpending: Array<{ date: string; amount: number }> = [];
  if (start) {
    const daysToRender = Math.min(totalDays, 366);
    for (let index = 0; index < daysToRender; index += 1) {
      const date = toDateOnly(addDays(start, index));
      dailySpending.push({
        date,
        amount: spendingByDate.get(date) ?? 0,
      });
    }
  }

  const highest = [...categoryBreakdown].sort((a, b) => b.actual - a.actual)[0];

  return {
    trip,
    totalBudget,
    totalExpenses,
    remainingBudget,
    utilization:
      totalBudget > 0
        ? Math.round((totalExpenses / totalBudget) * 1000) / 10
        : totalExpenses > 0
          ? 100
          : 0,
    averageDailySpending:
      totalExpenses > 0 ? Math.round(totalExpenses / Math.max(1, totalDays)) : 0,
    highestCategory:
      highest && highest.actual > 0
        ? { category: highest.category, amount: highest.actual }
        : null,
    categoryBreakdown,
    dailySpending,
    expenseCount: expenses.length,
    itineraryCount,
    expenses,
  };
}

export async function getReportTripIds(userId: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT id
    FROM trips
    WHERE user_id = ${userId}
    ORDER BY departure_date DESC
  `) as unknown as Array<{ id: string }>;

  return rows.map((row) => row.id);
}
