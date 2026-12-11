"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BudgetChartPoint } from "@/features/dashboard/data";
import { formatCurrency } from "@/lib/utils";

export function DashboardBudgetChart({
  data,
  currency,
}: {
  data: BudgetChartPoint[];
  currency: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-forest/45 px-6 text-center">
        <p className="font-display text-xl text-ink">Belum ada catatan.</p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
          Buat perjalanan dan catat pengeluaran. Perbandingan akan muncul di
          sini saat ada yang bisa dibandingkan.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#A9BCC4" strokeOpacity={0.28} />
          <XAxis dataKey="trip" axisLine={false} tickLine={false} tick={{ fill: "#6E7A76", fontSize: 10 }} interval={0} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#74807D", fontSize: 9 }}
            tickFormatter={(value: number) => formatCurrency(value, currency, { compact: true })}
            width={72}
          />
          <Tooltip
            cursor={{ fill: "rgba(169,188,196,0.14)" }}
            contentStyle={{
              borderRadius: 14,
              border: "1px solid #D8DDD7",
              background: "#F5F5EF",
              color: "#414C4B",
              fontSize: 11,
              boxShadow: "0 18px 40px -24px rgba(65,76,75,0.35)",
            }}
            labelStyle={{ color: "#74807D" }}
            itemStyle={{ color: "#414C4B" }}
            formatter={(value, name) => [formatCurrency(Number(value), currency, { compact: true }), name]}
          />
          <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 10, color: "#5F6B69" }} />
          <Bar dataKey="budget" name="Anggaran" fill="#A9BCC4" radius={[5, 5, 0, 0]} maxBarSize={26} />
          <Bar dataKey="expenses" name="Terpakai" fill="#788A7E" radius={[5, 5, 0, 0]} maxBarSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
