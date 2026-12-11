"use client";

import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { notify } from "@/lib/client";
import {
  budgetCategoryLabel,
  expenseCategoryLabel,
  paymentMethodLabel,
  tripStatusLabel,
} from "@/lib/constants";
import { buttonClass } from "@/lib/styles";
import type {
  BudgetCategory,
  ExpenseCategory,
  PaymentMethod,
  TripStatus,
} from "@/types";

export interface ReportExportData {
  tripName: string;
  destination: string;
  city: string;
  country: string;
  departureDate: string;
  returnDate: string;
  travelers: number;
  status: string;
  currency: string;
  totalBudget: number;
  totalExpenses: number;
  remainingBudget: number;
  utilization: number;
  averageDailySpending: number;
  expenseCount: number;
  itineraryCount: number;
  highestCategory: { category: string; amount: number } | null;
  categoryBreakdown: Array<{
    category: string;
    budget: number;
    actual: number;
    remaining: number;
    percentage: number;
  }>;
  expenses: Array<{
    expenseName: string;
    amount: number;
    category: string;
    paymentMethod: string;
    transactionDate: string;
  }>;
}

function pdfText(value: string) {
  return value
    .replace(/[â€”â€“]/g, "-")
    .replace(/[â€œâ€]/g, '"')
    .replace(/[â€˜â€™]/g, "'")
    .replace(/â€¦/g, "...")
    .replace(/Â·/g, "-");
}

function money(value: number, currency: string) {
  return `${currency} ${Math.round(value).toLocaleString("id-ID")}`;
}

function shorten(value: string, max: number) {
  const text = pdfText(value);
  return text.length > max ? `${text.slice(0, max - 1)}...` : text;
}

export function ReportExport({
  data,
  variant = "primary",
}: {
  data: ReportExportData;
  variant?: "primary" | "secondary";
}) {
  const [pending, setPending] = useState(false);

  async function exportPdf() {
    setPending(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 48;
      const contentWidth = pageWidth - margin * 2;
      const moneyLabel = (value: number) => money(value, data.currency);

      const paintPage = () => {
        doc.setFillColor(245, 245, 239);
        doc.rect(0, 0, pageWidth, pageHeight, "F");
      };

      const startPage = () => {
        doc.addPage();
        paintPage();
        return 64;
      };

      paintPage();

      doc.setFillColor(120, 138, 126);
      doc.rect(0, 0, pageWidth, 5, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(120, 138, 126);
      doc.text("N O C T U R N E", margin, 42);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(116, 128, 125);
      doc.text("Somewhere beyond the familiar.", margin, 55);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(120, 138, 126);
      doc.text("LAPORAN PERJALANAN", pageWidth - margin, 42, {
        align: "right",
      });

      doc.setFont("times", "bold");
      let titleSize = 28;
      doc.setFontSize(titleSize);
      doc.setTextColor(65, 76, 75);
      const title = shorten(data.tripName, 60);
      while (titleSize > 18 && doc.getTextWidth(title) > contentWidth) {
        titleSize -= 1;
        doc.setFontSize(titleSize);
      }
      doc.text(title, margin, 92);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(95, 107, 105);
      doc.text(
        shorten(
          `${data.destination} - ${data.city}, ${data.country}`,
          80,
        ),
        margin,
        114,
      );
      doc.setFontSize(9);
      doc.text(
        `${data.departureDate} hingga ${data.returnDate}   |   ${
          data.travelers
        } wisatawan   |   ${tripStatusLabel(data.status as TripStatus)}`,
        margin,
        132,
      );

      doc.setDrawColor(169, 188, 196);
      doc.setLineWidth(0.8);
      doc.line(margin, 150, pageWidth - margin, 150);

      let y = 182;

      doc.setTextColor(65, 76, 75);
      doc.setFont("times", "bold");
      doc.setFontSize(16);
      doc.text("Ringkasan Perjalanan", margin, y);
      doc.setDrawColor(169, 188, 196);
      doc.setLineWidth(1);
      doc.line(margin, y + 7, pageWidth - margin, y + 7);
      y += 27;

      const summary = [
        ["Total Anggaran", moneyLabel(data.totalBudget)],
        ["Total Pengeluaran", moneyLabel(data.totalExpenses)],
        [
          data.remainingBudget < 0 ? "Melebihi Anggaran" : "Sisa Anggaran",
          moneyLabel(Math.abs(data.remainingBudget)),
        ],
        ["Anggaran Terpakai", `${data.utilization}%`],
        ["Rata-rata per Hari", moneyLabel(data.averageDailySpending)],
        [
          "Kategori Tertinggi",
          data.highestCategory
            ? `${budgetCategoryLabel(
                data.highestCategory.category as BudgetCategory,
              )} (${moneyLabel(data.highestCategory.amount)})`
            : "Belum ada pengeluaran",
        ],
      ];

      const boxGap = 9;
      const boxWidth = (contentWidth - boxGap * 2) / 3;
      const boxHeight = 52;
      summary.forEach(([label, value], index) => {
        const column = index % 3;
        const row = Math.floor(index / 3);
        const x = margin + column * (boxWidth + boxGap);
        const boxY = y + row * (boxHeight + boxGap);

        doc.setFillColor(238, 241, 236);
        doc.setDrawColor(216, 221, 215);
        doc.roundedRect(x, boxY, boxWidth, boxHeight, 6, 6, "FD");

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(120, 138, 126);
        doc.text(label.toUpperCase(), x + 10, boxY + 17);

        doc.setFont("times", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(65, 76, 75);
        const valueLines = doc
          .splitTextToSize(shorten(value, 56), boxWidth - 20)
          .slice(0, 2);
        doc.text(valueLines, x + 10, boxY + 33);
      });
      y += boxHeight * 2 + boxGap + 30;

      doc.setFont("times", "bold");
      doc.setFontSize(16);
      doc.setTextColor(65, 76, 75);
      doc.text("Rincian Kategori", margin, y);
      doc.setDrawColor(169, 188, 196);
      doc.line(margin, y + 7, pageWidth - margin, y + 7);
      y += 26;

      const columns = {
        category: margin,
        budget: margin + 210,
        actual: margin + 320,
        remaining: margin + 414,
      };

      doc.setFillColor(232, 237, 232);
      doc.rect(margin, y - 12, contentWidth, 22, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(65, 76, 75);
      doc.text("KATEGORI", columns.category + 6, y + 2);
      doc.text("ALOKASI", columns.budget, y + 2);
      doc.text("REALISASI", columns.actual, y + 2);
      doc.text("SISA", columns.remaining, y + 2);
      y += 20;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      for (const item of data.categoryBreakdown) {
        if (y > pageHeight - 100) {
          y = startPage();
        }

        doc.setTextColor(65, 76, 75);
        doc.text(
          shorten(budgetCategoryLabel(item.category as BudgetCategory), 26),
          columns.category + 6,
          y,
        );
        doc.setTextColor(95, 107, 105);
        doc.text(moneyLabel(item.budget), columns.budget, y);
        doc.text(moneyLabel(item.actual), columns.actual, y);
        doc.setTextColor(
          item.remaining < 0 ? 176 : 95,
          item.remaining < 0 ? 122 : 107,
          item.remaining < 0 ? 114 : 105,
        );
        doc.text(moneyLabel(item.remaining), columns.remaining, y);
        doc.setDrawColor(216, 221, 215);
        doc.line(margin, y + 7, pageWidth - margin, y + 7);
        y += 20;
      }

      y += 26;
      if (y > pageHeight - 130) {
        y = startPage();
      }

      doc.setFont("times", "bold");
      doc.setFontSize(16);
      doc.setTextColor(65, 76, 75);
      doc.text("Catatan Pengeluaran", margin, y);
      doc.setDrawColor(169, 188, 196);
      doc.line(margin, y + 7, pageWidth - margin, y + 7);
      y += 26;

      doc.setFillColor(232, 237, 232);
      doc.rect(margin, y - 12, contentWidth, 22, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(65, 76, 75);
      doc.text("TANGGAL", margin + 6, y + 2);
      doc.text("PENGELUARAN", margin + 78, y + 2);
      doc.text("KATEGORI / METODE", margin + 280, y + 2);
      doc.text("JUMLAH", columns.remaining + 22, y + 2);
      y += 20;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);

      if (data.expenses.length === 0) {
        doc.setTextColor(120, 138, 126);
        doc.text(
          "Belum ada pengeluaran yang tercatat untuk perjalanan ini.",
          margin + 6,
          y,
        );
      }

      for (const expense of data.expenses) {
        if (y > pageHeight - 70) {
          y = startPage();
        }

        doc.setTextColor(116, 128, 125);
        doc.text(expense.transactionDate, margin + 6, y);
        doc.setTextColor(65, 76, 75);
        doc.text(shorten(expense.expenseName, 38), margin + 78, y);
        doc.setTextColor(120, 138, 126);
        doc.text(
          shorten(
            `${expenseCategoryLabel(
              expense.category as ExpenseCategory,
            )} / ${paymentMethodLabel(expense.paymentMethod as PaymentMethod)}`,
            32,
          ),
          margin + 280,
          y,
        );
        doc.setTextColor(65, 76, 75);
        doc.text(moneyLabel(expense.amount), columns.remaining + 22, y, {
          align: "right",
        });
        doc.setDrawColor(216, 221, 215);
        doc.line(margin, y + 6, pageWidth - margin, y + 6);
        y += 18;
      }

      y += 24;
      if (y > pageHeight - 80) {
        y = startPage();
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(120, 138, 126);
      doc.text(
        `Aktivitas itinerary: ${data.itineraryCount}   |   Pengeluaran tercatat: ${data.expenseCount}`,
        margin,
        y,
      );
      y += 14;
      doc.text(
        "Dibuat dari jurnal perjalanan NOCTURNE. Angka mengikuti catatan yang tersimpan saat ekspor.",
        margin,
        y,
        { maxWidth: contentWidth },
      );

      const pages = doc.getNumberOfPages();
      for (let page = 1; page <= pages; page += 1) {
        doc.setPage(page);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(116, 128, 125);
        doc.text(
          `NOCTURNE  |  ${pdfText(data.tripName)}`,
          margin,
          pageHeight - 26,
        );
        doc.text(
          `Halaman ${page} dari ${pages}`,
          pageWidth - margin,
          pageHeight - 26,
          { align: "right" },
        );
      }

      doc.setProperties({
        title: `Laporan Perjalanan - ${data.tripName}`,
        subject: "Laporan perjalanan pribadi dari NOCTURNE",
        creator: "NOCTURNE",
      });

      doc.save(
        `${shorten(data.tripName, 40)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "nocturne"}-laporan-perjalanan.pdf`,
      );
      notify("Laporan perjalanan berhasil diunduh sebagai PDF.", "success");
    } catch (error) {
      console.error("PDF export failed", error);
      notify("PDF tidak dapat dibuat. Silakan coba lagi.", "error");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={exportPdf}
      disabled={pending}
      className={buttonClass(variant, "md")}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <FileDown className="h-4 w-4" />
      )}
      {pending ? "Menyiapkan PDFâ€¦" : "Unduh PDF"}
    </button>
  );
}
