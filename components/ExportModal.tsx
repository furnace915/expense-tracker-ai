"use client";

import { useState, useMemo } from "react";
import { Expense, ExpenseCategory } from "@/types/expense";
import { EXPENSE_CATEGORIES } from "@/lib/utils";
import {
  exportExpenses,
  filterExpensesForExport,
  ExportFormat,
} from "@/lib/exportUtils";
import { formatCurrency, formatDate } from "@/lib/utils";

interface ExportModalProps {
  expenses: Expense[];
  isOpen: boolean;
  onClose: () => void;
}

export default function ExportModal({
  expenses,
  isOpen,
  onClose,
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [filename, setFilename] = useState("expenses-export");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<
    ExpenseCategory[]
  >([]);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  // Calculate filtered expenses
  const filteredExpenses = useMemo(() => {
    return filterExpensesForExport(expenses, {
      format,
      filename,
      startDate,
      endDate,
      categories: selectedCategories.length > 0 ? selectedCategories : undefined,
    });
  }, [expenses, format, filename, startDate, endDate, selectedCategories]);

  const totalAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const handleCategoryToggle = (category: ExpenseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === EXPENSE_CATEGORIES.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([...EXPENSE_CATEGORIES]);
    }
  };

  const handleExport = async () => {
    setError("");
    setIsExporting(true);

    try {
      // Simulate a slight delay for UX (shows loading state)
      await new Promise((resolve) => setTimeout(resolve, 500));

      exportExpenses(filteredExpenses, {
        format,
        filename,
        startDate,
        endDate,
        categories: selectedCategories.length > 0 ? selectedCategories : undefined,
      });

      // Close modal on success
      setTimeout(() => {
        onClose();
        // Reset form
        setFormat("csv");
        setFilename("expenses-export");
        setStartDate("");
        setEndDate("");
        setSelectedCategories([]);
        setShowPreview(false);
      }, 300);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Advanced Export
                </h2>
                <p className="text-blue-100 text-sm mt-1">
                  Configure your export settings and preview data
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:bg-blue-500 rounded-full p-2 transition-colors"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="space-y-6">
              {/* Export Format Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Export Format
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(["csv", "json", "pdf"] as ExportFormat[]).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setFormat(fmt)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        format === fmt
                          ? "border-blue-600 bg-blue-50 shadow-md"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-2xl mb-2">
                          {fmt === "csv"
                            ? "📊"
                            : fmt === "json"
                            ? "📋"
                            : "📄"}
                        </span>
                        <span
                          className={`text-sm font-semibold uppercase ${
                            format === fmt ? "text-blue-700" : "text-gray-700"
                          }`}
                        >
                          {fmt}
                        </span>
                        <span className="text-xs text-gray-500 mt-1">
                          {fmt === "csv"
                            ? "Spreadsheet"
                            : fmt === "json"
                            ? "Data Format"
                            : "Document"}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Filename Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Filename
                </label>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter filename"
                  />
                  <span className="ml-2 text-sm text-gray-500 font-mono">
                    .{format}
                  </span>
                </div>
              </div>

              {/* Date Range Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Date Range (Optional)
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Categories (Optional)
                  </label>
                  <button
                    onClick={handleSelectAllCategories}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {selectedCategories.length === EXPENSE_CATEGORIES.length
                      ? "Deselect All"
                      : "Select All"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {EXPENSE_CATEGORIES.map((category) => (
                    <label
                      key={category}
                      className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category)}
                        onChange={() => handleCategoryToggle(category)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        {category}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Export Summary */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Export Summary
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-gray-600">Records</div>
                    <div className="text-2xl font-bold text-blue-700">
                      {filteredExpenses.length}
                    </div>
                    <div className="text-xs text-gray-500">
                      of {expenses.length} total
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">Total Amount</div>
                    <div className="text-2xl font-bold text-green-700">
                      {formatCurrency(totalAmount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">Format</div>
                    <div className="text-2xl font-bold text-purple-700 uppercase">
                      {format}
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview Toggle */}
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="w-full flex items-center justify-center px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <svg
                  className={`h-5 w-5 mr-2 transition-transform ${
                    showPreview ? "rotate-90" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
                <span className="font-medium text-gray-700">
                  {showPreview ? "Hide" : "Show"} Data Preview
                </span>
              </button>

              {/* Data Preview Table */}
              {showPreview && (
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto max-h-64">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                            Category
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                            Amount
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredExpenses.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              className="px-4 py-8 text-center text-gray-500"
                            >
                              No expenses match the selected filters
                            </td>
                          </tr>
                        ) : (
                          filteredExpenses.slice(0, 10).map((expense) => (
                            <tr
                              key={expense.id}
                              className="hover:bg-gray-50"
                            >
                              <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                                {formatDate(expense.date)}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-700">
                                {expense.category}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                                {formatCurrency(expense.amount)}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {expense.description.length > 40
                                  ? expense.description.substring(0, 37) +
                                    "..."
                                  : expense.description}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  {filteredExpenses.length > 10 && (
                    <div className="bg-gray-50 px-4 py-2 text-xs text-gray-600 text-center border-t">
                      Showing first 10 of {filteredExpenses.length} records
                    </div>
                  )}
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 text-red-600 mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="text-sm text-red-700">{error}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <button
                onClick={onClose}
                className="px-5 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                disabled={isExporting || filteredExpenses.length === 0 || !filename}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center"
              >
                {isExporting ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Exporting...
                  </>
                ) : (
                  <>
                    <svg
                      className="h-5 w-5 mr-2"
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
                    Export Data
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
