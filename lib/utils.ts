import { Expense, ExpenseCategory, ExpenseSummary, ExpenseFilters } from "@/types/expense";
import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function calculateSummary(expenses: Expense[]): ExpenseSummary {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const monthlyExpenses = expenses.filter((exp) => {
    const expDate = parseISO(exp.date);
    return isWithinInterval(expDate, { start: monthStart, end: monthEnd });
  });

  const monthlyTotal = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const categoryBreakdown: Record<ExpenseCategory, number> = {
    Food: 0,
    Transportation: 0,
    Entertainment: 0,
    Shopping: 0,
    Bills: 0,
    Other: 0,
  };

  expenses.forEach((exp) => {
    categoryBreakdown[exp.category] += exp.amount;
  });

  let topCategory: ExpenseCategory = "Other";
  let maxAmount = 0;
  (Object.entries(categoryBreakdown) as [ExpenseCategory, number][]).forEach(
    ([category, amount]) => {
      if (amount > maxAmount) {
        maxAmount = amount;
        topCategory = category;
      }
    }
  );

  const averageExpense = expenses.length > 0 ? total / expenses.length : 0;

  return {
    total,
    monthlyTotal,
    categoryBreakdown,
    topCategory,
    averageExpense,
  };
}

export function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  return expenses.filter((expense) => {
    // Category filter
    if (filters.category && filters.category !== "All" && expense.category !== filters.category) {
      return false;
    }

    // Date range filter
    if (filters.startDate) {
      const expDate = new Date(expense.date);
      const startDate = new Date(filters.startDate);
      if (expDate < startDate) return false;
    }

    if (filters.endDate) {
      const expDate = new Date(expense.date);
      const endDate = new Date(filters.endDate);
      if (expDate > endDate) return false;
    }

    // Search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      return (
        expense.description.toLowerCase().includes(query) ||
        expense.category.toLowerCase().includes(query)
      );
    }

    return true;
  });
}

export function exportToCSV(expenses: Expense[]): void {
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

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", `expenses-${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Other",
];
