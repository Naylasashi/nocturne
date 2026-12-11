"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BUDGET_CATEGORY_META, budgetCategoryLabel } from "@/lib/constants";
import { formatCurrency, formatShortDate } from "@/lib/utils";
import type { BudgetCategory, TripReport } from "@/types";

const TOOLTIP_STYLE = {
  borderRadius: 14,
  border: "1px solid #D8DDD7",
      background: "#F5F5EF",
      color: "#414C4B",
  fontSize: 11,
  boxShadow: "0 18px 40px -24px rgba(65,76,75,0.25)",
} as const;

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-hairline/60 bg-forest/40 px-6 text-center">
      <p className="font-display text-lg text-ink">
        Belum ada yang bisa digambarkan.
      </p>
      <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-muted">
        {message}
      </p>
    </div>
  );
}

export function CategoryDonut({
  breakdown,
  currency,
}: {
  breakdown: TripReport["categoryBreakdown"];
  currency: string;
}) {
  const data = breakdown
    .filter((item) => item.actual > 0)
    .map((item) => ({
      name: budgetCategoryLabel(item.category as BudgetCategory),
      value: item.actual,
      color: BUDGET_CATEGORY_META[item.category as BudgetCategory].color,
    }));

  if (data.length === 0) {
    return (
      <EmptyChart message="Catat sebuah pengeluaran untuk melihat bagaimana anggaran terbagi antar kategori." />
    );
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="grid items-center gap-3 sm:grid-cols-[200px_1fr]">
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={3}
              stroke="#F5F5EF"
              strokeWidth={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value) => formatCurrency(Number(value), currency)}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="min-w-0 flex-1 truncate text-[11px] text-secondary/70">
              {item.name}
            </span>
            <span className="shrink-0 text-[11px] font-medium text-ink">
              {formatCurrency(item.value, currency)}
            </span>
            <span className="w-10 shrink-0 text-right text-[10px] text-muted">
              {total > 0 ? Math.round((item.value / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BudgetComparisonBar({
  breakdown,
  currency,
}: {
  breakdown: TripReport["categoryBreakdown"];
  currency: string;
}) {
  const data = breakdown
    .filter((item) => item.budget > 0 || item.actual > 0)
    .map((item) => ({
      category: budgetCategoryLabel(item.category as BudgetCategory),
      budget: item.budget,
      actual: item.actual,
    }));

  if (data.length === 0) {
    return (
      <EmptyChart message="Alokasikan sebuah kategori dan catat pengeluaran untuk membandingkan rencana dengan kenyataan." />
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 5"
            vertical={false}
            stroke="#A9BCC4"
            strokeOpacity={0.18}
          />
          <XAxis
            dataKey="category"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#B5B6AF", fontSize: 9, opacity: 0.7 }}
            interval={0}
            angle={-18}
            textAnchor="end"
            height={46}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#B5B6AF", fontSize: 9, opacity: 0.55 }}
            tickFormatter={(value: number) =>
              formatCurrency(value, currency, { compact: true })
            }
            width={70}
          />
          <Tooltip
            cursor={{ fill: "rgba(101,125,139,0.08)" }}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: "#74807D" }}
            itemStyle={{ color: "#414C4B" }}
            formatter={(value) => formatCurrency(Number(value), currency)}
          />
          <Legend
            iconType="circle"
            iconSize={7}
            wrapperStyle={{ fontSize: 10, color: "#B5B6AF" }}
          />
          <Bar
            dataKey="budget"
            name="Alokasi"
            fill="#A9BCC4"
            radius={[4, 4, 0, 0]}
            maxBarSize={20}
          />
          <Bar
            dataKey="actual"
            name="Realisasi"
            fill="#788A7E"
            radius={[4, 4, 0, 0]}
            maxBarSize={20}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailySpendingLine({
  data,
  currency,
}: {
  data: TripReport["dailySpending"];
  currency: string;
}) {
  if (data.length === 0) {
    return (
      <EmptyChart message="Tanggal perjalanan akan membentuk garis pengeluaran harian begitu tersedia." />
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 5"
            vertical={false}
            stroke="#A9BCC4"
            strokeOpacity={0.18}
          />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#B5B6AF", fontSize: 9, opacity: 0.6 }}
            tickFormatter={(value: string) => value.slice(5)}
            minTickGap={24}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#B5B6AF", fontSize: 9, opacity: 0.55 }}
            tickFormatter={(value: number) =>
              formatCurrency(value, currency, { compact: true })
            }
            width={70}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: "#74807D" }}
            itemStyle={{ color: "#414C4B" }}
            labelFormatter={(label) =>
              `Pengeluaran pada ${formatShortDate(String(label))}`
            }
            formatter={(value) => [
              formatCurrency(Number(value), currency),
              "Pengeluaran",
            ]}
          />
          <Line
            type="monotone"
            dataKey="amount"
            name="Pengeluaran"
            stroke="#A9BCC4"
            strokeWidth={2.2}
            dot={{ r: 2.5, fill: "#B5B6AF", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#B5B6AF" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}


