"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Expense } from "@/types/expense";
import { storage } from "@/lib/storage";
import PageLayout from "@/components/PageLayout";
import ExpenseList from "@/components/ExpenseList";
import CloudExportPanel from "@/components/CloudExportPanel";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCloudPanelOpen, setIsCloudPanelOpen] = useState(false);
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
          onClick={() => setIsCloudPanelOpen(true)}
          disabled={expenses.length === 0}
          className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-md hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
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
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          Cloud Export Hub
        </button>
      </div>

      <ExpenseList
        expenses={expenses}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Cloud Export Panel */}
      <CloudExportPanel
        expenses={expenses}
        isOpen={isCloudPanelOpen}
        onClose={() => setIsCloudPanelOpen(false)}
      />
    </PageLayout>
  );
}
