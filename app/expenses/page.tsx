"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Expense } from "@/types/expense";
import { storage } from "@/lib/storage";
import { exportToCSV } from "@/lib/utils";
import PageLayout from "@/components/PageLayout";
import ExpenseList from "@/components/ExpenseList";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setExpenses(storage.getExpenses());
    setIsLoading(false);
  }, []);

  const handleEdit = (expense: Expense) => {
    // Store the expense to edit in sessionStorage
    sessionStorage.setItem("editExpense", JSON.stringify(expense));
    router.push("/edit");
  };

  const handleDelete = (id: string) => {
    const newExpenses = storage.deleteExpense(id);
    setExpenses(newExpenses);
  };

  const handleExport = () => {
    if (expenses.length === 0) {
      alert("No expenses to export");
      return;
    }
    exportToCSV(expenses);
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading...</div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="All Expenses"
      description="View, search, and manage your expenses"
    >
      <div className="mb-6 flex justify-end">
        <button
          onClick={handleExport}
          disabled={expenses.length === 0}
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <svg
            className="mr-2 h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Export to CSV
        </button>
      </div>

      <ExpenseList
        expenses={expenses}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </PageLayout>
  );
}
