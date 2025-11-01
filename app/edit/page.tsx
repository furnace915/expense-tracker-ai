"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Expense } from "@/types/expense";
import { storage } from "@/lib/storage";
import PageLayout from "@/components/PageLayout";
import ExpenseForm from "@/components/ExpenseForm";

export default function EditExpensePage() {
  const router = useRouter();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const editExpenseData = sessionStorage.getItem("editExpense");
    if (editExpenseData) {
      setExpense(JSON.parse(editExpenseData));
    } else {
      // No expense to edit, redirect to expenses page
      router.push("/expenses");
    }
    setIsLoading(false);
  }, [router]);

  const handleSubmit = (updatedExpense: Expense) => {
    storage.updateExpense(updatedExpense.id, updatedExpense);
    sessionStorage.removeItem("editExpense");
    router.push("/expenses");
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

  if (!expense) {
    return null;
  }

  return (
    <PageLayout
      title="Edit Expense"
      description="Update the details of your expense"
    >
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <ExpenseForm
            onSubmit={handleSubmit}
            initialData={expense}
            submitLabel="Update Expense"
          />
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              sessionStorage.removeItem("editExpense");
              router.push("/expenses");
            }}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            ← Cancel and go back
          </button>
        </div>
      </div>
    </PageLayout>
  );
}
