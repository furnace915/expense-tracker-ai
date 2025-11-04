import { Expense } from "@/types/expense";
import { formatCurrency, formatDate } from "./utils";
import QRCode from "qrcode";

export type IntegrationType =
  | "email"
  | "google-sheets"
  | "dropbox"
  | "onedrive"
  | "notion"
  | "slack";

export type ExportTemplateType =
  | "tax-report"
  | "monthly-summary"
  | "category-analysis"
  | "expense-detail"
  | "quarterly-review"
  | "annual-report";

export type ScheduleFrequency = "daily" | "weekly" | "monthly" | "quarterly";

export interface ExportTemplate {
  id: ExportTemplateType;
  name: string;
  description: string;
  icon: string;
  fields: string[];
  format: "pdf" | "csv" | "excel";
  color: string;
}

export interface IntegrationService {
  id: IntegrationType;
  name: string;
  description: string;
  icon: string;
  connected: boolean;
  color: string;
  features: string[];
}

export interface ExportHistoryItem {
  id: string;
  timestamp: string;
  template: string;
  destination: string;
  recordCount: number;
  status: "completed" | "pending" | "failed";
  size?: string;
  shareLink?: string;
}

export interface ScheduledExport {
  id: string;
  templateId: ExportTemplateType;
  destination: IntegrationType;
  frequency: ScheduleFrequency;
  nextRun: string;
  enabled: boolean;
}

// Export Templates
export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: "tax-report",
    name: "Tax Report",
    description: "IRS-ready expense summary with categories and receipts",
    icon: "📊",
    fields: ["Date", "Category", "Amount", "Description", "Tax Category"],
    format: "pdf",
    color: "from-blue-500 to-blue-600",
  },
  {
    id: "monthly-summary",
    name: "Monthly Summary",
    description: "Quick overview of spending by category for the month",
    icon: "📅",
    fields: ["Month", "Category", "Total", "Count", "Average"],
    format: "pdf",
    color: "from-green-500 to-green-600",
  },
  {
    id: "category-analysis",
    name: "Category Analysis",
    description: "Deep dive into spending patterns across categories",
    icon: "📈",
    fields: ["Category", "Total", "Percentage", "Trend", "Insights"],
    format: "excel",
    color: "from-purple-500 to-purple-600",
  },
  {
    id: "expense-detail",
    name: "Detailed Export",
    description: "Complete expense data with all fields",
    icon: "📋",
    fields: ["All Fields"],
    format: "csv",
    color: "from-orange-500 to-orange-600",
  },
  {
    id: "quarterly-review",
    name: "Quarterly Review",
    description: "3-month financial analysis and trends",
    icon: "📊",
    fields: ["Quarter", "Category", "Total", "YoY Change"],
    format: "pdf",
    color: "from-indigo-500 to-indigo-600",
  },
  {
    id: "annual-report",
    name: "Annual Report",
    description: "Comprehensive year-end financial summary",
    icon: "📑",
    fields: ["Year", "Category", "Monthly Breakdown", "Trends"],
    format: "pdf",
    color: "from-red-500 to-red-600",
  },
];

// Integration Services
export const INTEGRATION_SERVICES: IntegrationService[] = [
  {
    id: "email",
    name: "Email",
    description: "Send exports directly to your inbox",
    icon: "✉️",
    connected: true,
    color: "bg-blue-50 border-blue-200 text-blue-700",
    features: ["Instant delivery", "Multiple recipients", "Scheduled sends"],
  },
  {
    id: "google-sheets",
    name: "Google Sheets",
    description: "Sync data to Google Sheets in real-time",
    icon: "📗",
    connected: false,
    color: "bg-green-50 border-green-200 text-green-700",
    features: ["Auto-sync", "Live updates", "Collaboration"],
  },
  {
    id: "dropbox",
    name: "Dropbox",
    description: "Automatically save exports to Dropbox",
    icon: "📦",
    connected: false,
    color: "bg-blue-50 border-blue-200 text-blue-600",
    features: ["Auto-backup", "Version history", "File sharing"],
  },
  {
    id: "onedrive",
    name: "OneDrive",
    description: "Store exports in Microsoft OneDrive",
    icon: "☁️",
    connected: false,
    color: "bg-sky-50 border-sky-200 text-sky-700",
    features: ["Cloud storage", "Office integration", "Sharing"],
  },
  {
    id: "notion",
    name: "Notion",
    description: "Export to Notion database",
    icon: "📓",
    connected: false,
    color: "bg-gray-50 border-gray-200 text-gray-700",
    features: ["Database sync", "Templates", "Workspace integration"],
  },
  {
    id: "slack",
    name: "Slack",
    description: "Post export summaries to Slack channels",
    icon: "💬",
    connected: false,
    color: "bg-purple-50 border-purple-200 text-purple-700",
    features: ["Channel posts", "Direct messages", "Notifications"],
  },
];

/**
 * Generate a shareable link for expense data
 */
export function generateShareableLink(expenses: Expense[]): string {
  const id = Math.random().toString(36).substring(2, 15);
  return `https://expense-tracker.app/share/${id}`;
}

/**
 * Generate QR code for sharing
 */
export async function generateQRCode(url: string): Promise<string> {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: {
        dark: "#2563eb",
        light: "#ffffff",
      },
    });
    return qrCodeDataUrl;
  } catch (error) {
    console.error("Error generating QR code:", error);
    return "";
  }
}

/**
 * Simulate cloud export to a service
 */
export async function exportToCloud(
  expenses: Expense[],
  template: ExportTemplateType,
  destination: IntegrationType
): Promise<ExportHistoryItem> {
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const historyItem: ExportHistoryItem = {
    id: Math.random().toString(36).substring(2, 15),
    timestamp: new Date().toISOString(),
    template: EXPORT_TEMPLATES.find((t) => t.id === template)?.name || template,
    destination:
      INTEGRATION_SERVICES.find((s) => s.id === destination)?.name ||
      destination,
    recordCount: expenses.length,
    status: "completed",
    size: `${Math.ceil((JSON.stringify(expenses).length / 1024) * 10) / 10}KB`,
    shareLink:
      destination === "email" ? undefined : generateShareableLink(expenses),
  };

  // Save to localStorage
  const history = getExportHistory();
  history.unshift(historyItem);
  localStorage.setItem("export-history", JSON.stringify(history.slice(0, 20)));

  return historyItem;
}

/**
 * Get export history from localStorage
 */
export function getExportHistory(): ExportHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const history = localStorage.getItem("export-history");
    return history ? JSON.parse(history) : [];
  } catch {
    return [];
  }
}

/**
 * Get scheduled exports
 */
export function getScheduledExports(): ScheduledExport[] {
  if (typeof window === "undefined") return [];
  try {
    const scheduled = localStorage.getItem("scheduled-exports");
    return scheduled ? JSON.parse(scheduled) : [];
  } catch {
    return [];
  }
}

/**
 * Save scheduled export
 */
export function saveScheduledExport(schedule: ScheduledExport): void {
  const scheduled = getScheduledExports();
  const index = scheduled.findIndex((s) => s.id === schedule.id);

  if (index >= 0) {
    scheduled[index] = schedule;
  } else {
    scheduled.push(schedule);
  }

  localStorage.setItem("scheduled-exports", JSON.stringify(scheduled));
}

/**
 * Delete scheduled export
 */
export function deleteScheduledExport(id: string): void {
  const scheduled = getScheduledExports().filter((s) => s.id !== id);
  localStorage.setItem("scheduled-exports", JSON.stringify(scheduled));
}

/**
 * Calculate next run date based on frequency
 */
export function calculateNextRun(frequency: ScheduleFrequency): string {
  const now = new Date();
  const next = new Date(now);

  switch (frequency) {
    case "daily":
      next.setDate(next.getDate() + 1);
      break;
    case "weekly":
      next.setDate(next.getDate() + 7);
      break;
    case "monthly":
      next.setMonth(next.getMonth() + 1);
      break;
    case "quarterly":
      next.setMonth(next.getMonth() + 3);
      break;
  }

  return next.toISOString();
}

/**
 * Simulate sending email
 */
export async function sendEmail(
  to: string,
  subject: string,
  expenses: Expense[]
): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  console.log(`Email sent to ${to} with ${expenses.length} expenses`);
  return true;
}
