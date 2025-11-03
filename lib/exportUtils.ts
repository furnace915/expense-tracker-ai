import { Expense, ExpenseCategory } from "@/types/expense";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatCurrency, formatDate } from "./utils";

export type ExportFormat = "csv" | "json" | "pdf";

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate?: string;
  endDate?: string;
  categories?: ExpenseCategory[];
}

/**
 * Filter expenses based on date range and categories
 */
export function filterExpensesForExport(
  expenses: Expense[],
  options: ExportOptions
): Expense[] {
  return expenses.filter((expense) => {
    // Filter by date range
    if (options.startDate) {
      const expenseDate = new Date(expense.date);
      const startDate = new Date(options.startDate);
      if (expenseDate < startDate) return false;
    }

    if (options.endDate) {
      const expenseDate = new Date(expense.date);
      const endDate = new Date(options.endDate);
      if (expenseDate > endDate) return false;
    }

    // Filter by categories
    if (options.categories && options.categories.length > 0) {
      if (!options.categories.includes(expense.category)) return false;
    }

    return true;
  });
}

/**
 * Export expenses to CSV format
 */
export function exportToCSV(expenses: Expense[], filename: string): void {
  const headers = ["Date", "Category", "Amount", "Description"];
  const rows = expenses.map((exp) => [
    exp.date,
    exp.category,
    exp.amount.toString(),
    exp.description,
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  downloadFile(csvContent, filename, "text/csv;charset=utf-8;");
}

/**
 * Export expenses to JSON format
 */
export function exportToJSON(expenses: Expense[], filename: string): void {
  const jsonContent = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      totalRecords: expenses.length,
      totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0),
      expenses: expenses.map((exp) => ({
        id: exp.id,
        date: exp.date,
        category: exp.category,
        amount: exp.amount,
        description: exp.description,
        createdAt: exp.createdAt,
      })),
    },
    null,
    2
  );

  downloadFile(jsonContent, filename, "application/json;charset=utf-8;");
}

/**
 * Export expenses to PDF format
 */
export function exportToPDF(expenses: Expense[], filename: string): void {
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text("Expense Report", 14, 20);

  // Add export info
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
  doc.text(`Total Records: ${expenses.length}`, 14, 34);

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  doc.text(`Total Amount: ${formatCurrency(totalAmount)}`, 14, 40);

  // Add table
  autoTable(doc, {
    startY: 48,
    head: [["Date", "Category", "Amount", "Description"]],
    body: expenses.map((exp) => [
      formatDate(exp.date),
      exp.category,
      formatCurrency(exp.amount),
      exp.description.length > 50
        ? exp.description.substring(0, 47) + "..."
        : exp.description,
    ]),
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [37, 99, 235], // Blue color
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251], // Light gray
    },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 35 },
      2: { cellWidth: 30, halign: "right" },
      3: { cellWidth: 95 },
    },
  });

  // Save the PDF
  doc.save(filename);
}

/**
 * Main export function that handles all formats
 */
export function exportExpenses(
  expenses: Expense[],
  options: ExportOptions
): void {
  // Filter expenses
  const filteredExpenses = filterExpensesForExport(expenses, options);

  if (filteredExpenses.length === 0) {
    throw new Error("No expenses match the selected filters");
  }

  // Add file extension if not present
  let filename = options.filename;
  const extension = `.${options.format}`;
  if (!filename.toLowerCase().endsWith(extension)) {
    filename += extension;
  }

  // Export based on format
  switch (options.format) {
    case "csv":
      exportToCSV(filteredExpenses, filename);
      break;
    case "json":
      exportToJSON(filteredExpenses, filename);
      break;
    case "pdf":
      exportToPDF(filteredExpenses, filename);
      break;
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
}

/**
 * Helper function to download a file
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
