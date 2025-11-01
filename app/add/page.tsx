"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Expense } from "@/types/expense";
import { storage } from "@/lib/storage";
import PageLayout from "@/components/PageLayout";
import ExpenseForm from "@/components/ExpenseForm";

export default function AddExpensePage() {
  const router = useRouter();
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (expense: Expense) => {
    storage.addExpense(expense);
    setShowSuccess(true);

    // Show success message briefly then hide it
    setTimeout(() => {
      setShowSuccess(false);
    }, 3000);
  };

  return (
    <PageLayout
      title="Add Expense"
      description="Record a new expense to track your spending"
    >
      {showSuccess && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg
              className="h-5 w-5 text-green-600 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm font-medium text-green-800">
              Expense added successfully!
            </p>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <ExpenseForm onSubmit={handleSubmit} />
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push("/expenses")}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            ← View all expenses
          </button>
        </div>
      </div>
    </PageLayout>
  );
}
