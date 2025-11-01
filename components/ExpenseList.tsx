"use client";

import { useState } from "react";
import { Expense, ExpenseFilters } from "@/types/expense";
import { filterExpenses } from "@/lib/utils";
import ExpenseItem from "./ExpenseItem";
import ExpenseFiltersComponent from "./ExpenseFilters";

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseList({
  expenses,
  onEdit,
  onDelete,
}: ExpenseListProps) {
  const [filters, setFilters] = useState<ExpenseFilters>({
    category: "All",
    startDate: "",
    endDate: "",
    searchQuery: "",
  });

  const filteredExpenses = filterExpenses(expenses, filters);

  // Sort by date, most recent first
  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  return (
    <div>
      <ExpenseFiltersComponent filters={filters} onFilterChange={setFilters} />

      {sortedExpenses.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No expenses found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {expenses.length === 0
              ? "Get started by adding a new expense."
              : "Try adjusting your filters."}
          </p>
        </div>
      ) : (
        <div>
          <div className="mb-4 text-sm text-gray-600">
            Showing {sortedExpenses.length} of {expenses.length} expenses
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedExpenses.map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
