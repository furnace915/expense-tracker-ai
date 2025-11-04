"use client";

import { useState, useEffect } from "react";
import { Expense } from "@/types/expense";
import {
  EXPORT_TEMPLATES,
  INTEGRATION_SERVICES,
  ExportTemplate,
  IntegrationService,
  ExportHistoryItem,
  ScheduledExport,
  exportToCloud,
  getExportHistory,
  getScheduledExports,
  saveScheduledExport,
  deleteScheduledExport,
  calculateNextRun,
  generateShareableLink,
  generateQRCode,
  sendEmail,
  ScheduleFrequency,
} from "@/lib/cloudExportService";
import { formatDate } from "@/lib/utils";

interface CloudExportPanelProps {
  expenses: Expense[];
  isOpen: boolean;
  onClose: () => void;
}

export default function CloudExportPanel({
  expenses,
  isOpen,
  onClose,
}: CloudExportPanelProps) {
  const [activeTab, setActiveTab] = useState<
    "templates" | "integrations" | "history" | "schedule"
  >("templates");
  const [selectedTemplate, setSelectedTemplate] =
    useState<ExportTemplate | null>(null);
  const [selectedIntegration, setSelectedIntegration] =
    useState<IntegrationService | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportHistory, setExportHistory] = useState<ExportHistoryItem[]>([]);
  const [scheduledExports, setScheduledExports] = useState<ScheduledExport[]>(
    []
  );
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [scheduleFrequency, setScheduleFrequency] =
    useState<ScheduleFrequency>("monthly");

  useEffect(() => {
    if (isOpen) {
      setExportHistory(getExportHistory());
      setScheduledExports(getScheduledExports());
    }
  }, [isOpen]);

  const handleExport = async () => {
    if (!selectedTemplate || !selectedIntegration) return;

    setIsExporting(true);

    try {
      // Special handling for email
      if (selectedIntegration.id === "email" && emailAddress) {
        await sendEmail(
          emailAddress,
          `${selectedTemplate.name} Export`,
          expenses
        );
      }

      const historyItem = await exportToCloud(
        expenses,
        selectedTemplate.id,
        selectedIntegration.id
      );

      setExportHistory([historyItem, ...exportHistory]);

      // Show share modal for non-email exports
      if (selectedIntegration.id !== "email" && historyItem.shareLink) {
        setShareLink(historyItem.shareLink);
        const qr = await generateQRCode(historyItem.shareLink);
        setQrCode(qr);
        setShowShareModal(true);
      }

      // Reset selection
      setSelectedTemplate(null);
      setSelectedIntegration(null);
      setEmailAddress("");
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleScheduleExport = () => {
    if (!selectedTemplate || !selectedIntegration) return;

    const schedule: ScheduledExport = {
      id: Math.random().toString(36).substring(2, 15),
      templateId: selectedTemplate.id,
      destination: selectedIntegration.id,
      frequency: scheduleFrequency,
      nextRun: calculateNextRun(scheduleFrequency),
      enabled: true,
    };

    saveScheduledExport(schedule);
    setScheduledExports([schedule, ...scheduledExports]);
    setActiveTab("schedule");
  };

  const toggleSchedule = (id: string) => {
    const updated = scheduledExports.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    setScheduledExports(updated);
    const schedule = updated.find((s) => s.id === id);
    if (schedule) saveScheduledExport(schedule);
  };

  const removeSchedule = (id: string) => {
    deleteScheduledExport(id);
    setScheduledExports(scheduledExports.filter((s) => s.id !== id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border border-gray-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                  <span className="text-4xl">☁️</span>
                  Cloud Export Hub
                </h2>
                <p className="text-indigo-100 text-sm mt-2">
                  Export, share, and automate your expense data across platforms
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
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

            {/* Tabs */}
            <div className="flex gap-2 mt-6">
              {[
                { id: "templates", label: "Templates", icon: "📄" },
                { id: "integrations", label: "Integrations", icon: "🔗" },
                { id: "history", label: "History", icon: "📜" },
                { id: "schedule", label: "Automation", icon: "⚡" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() =>
                    setActiveTab(
                      tab.id as "templates" | "integrations" | "history" | "schedule"
                    )
                  }
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-white text-indigo-700 shadow-lg"
                      : "text-white hover:bg-white/20"
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-8 overflow-y-auto max-h-[calc(90vh-240px)]">
            {activeTab === "templates" && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Choose Export Template
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {EXPORT_TEMPLATES.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template)}
                      className={`p-5 rounded-xl border-2 transition-all text-left ${
                        selectedTemplate?.id === template.id
                          ? "border-indigo-600 bg-indigo-50 shadow-lg scale-105"
                          : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                      }`}
                    >
                      <div
                        className={`inline-block px-3 py-1 rounded-lg bg-gradient-to-r ${template.color} text-white text-2xl mb-3`}
                      >
                        {template.icon}
                      </div>
                      <h4 className="font-bold text-gray-900 mb-1">
                        {template.name}
                      </h4>
                      <p className="text-sm text-gray-600 mb-3">
                        {template.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-1 bg-gray-100 rounded text-gray-700 font-medium uppercase">
                          {template.format}
                        </span>
                        <span className="text-gray-500">
                          {template.fields.length} fields
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "integrations" && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Select Destination
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {INTEGRATION_SERVICES.map((service) => (
                    <button
                      key={service.id}
                      onClick={() => setSelectedIntegration(service)}
                      className={`p-6 rounded-xl border-2 transition-all text-left ${
                        selectedIntegration?.id === service.id
                          ? "border-indigo-600 bg-indigo-50 shadow-lg"
                          : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{service.icon}</span>
                          <div>
                            <h4 className="font-bold text-gray-900">
                              {service.name}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {service.description}
                            </p>
                          </div>
                        </div>
                        {service.connected && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                            Connected
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {service.features.map((feature, idx) => (
                          <span
                            key={idx}
                            className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Email Input */}
                {selectedIntegration?.id === "email" && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === "history" && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Export History
                </h3>
                {exportHistory.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <svg
                      className="h-16 w-16 mx-auto mb-4 text-gray-300"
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
                    <p>No exports yet. Start by selecting a template!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {exportHistory.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-semibold text-gray-900">
                                {item.template}
                              </h4>
                              <span
                                className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                  item.status === "completed"
                                    ? "bg-green-100 text-green-700"
                                    : item.status === "pending"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {item.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>→ {item.destination}</span>
                              <span>• {item.recordCount} records</span>
                              {item.size && <span>• {item.size}</span>}
                              <span>
                                • {formatDate(item.timestamp.split("T")[0])}
                              </span>
                            </div>
                          </div>
                          {item.shareLink && (
                            <button
                              onClick={async () => {
                                setShareLink(item.shareLink!);
                                const qr = await generateQRCode(item.shareLink!);
                                setQrCode(qr);
                                setShowShareModal(true);
                              }}
                              className="ml-4 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                            >
                              Share
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "schedule" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    Scheduled Exports
                  </h3>
                  {selectedTemplate && selectedIntegration && (
                    <div className="flex items-center gap-3">
                      <select
                        value={scheduleFrequency}
                        onChange={(e) =>
                          setScheduleFrequency(
                            e.target.value as ScheduleFrequency
                          )
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                      </select>
                      <button
                        onClick={handleScheduleExport}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                      >
                        Schedule Export
                      </button>
                    </div>
                  )}
                </div>

                {scheduledExports.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <svg
                      className="h-16 w-16 mx-auto mb-4 text-gray-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p>No scheduled exports. Automate your workflow!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scheduledExports.map((schedule) => {
                      const template = EXPORT_TEMPLATES.find(
                        (t) => t.id === schedule.templateId
                      );
                      const integration = INTEGRATION_SERVICES.find(
                        (s) => s.id === schedule.destination
                      );

                      return (
                        <div
                          key={schedule.id}
                          className="p-4 bg-white rounded-lg border border-gray-200"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                              <button
                                onClick={() => toggleSchedule(schedule.id)}
                                className={`w-12 h-6 rounded-full transition-colors ${
                                  schedule.enabled
                                    ? "bg-green-500"
                                    : "bg-gray-300"
                                }`}
                              >
                                <div
                                  className={`w-5 h-5 bg-white rounded-full transition-transform ${
                                    schedule.enabled
                                      ? "translate-x-6"
                                      : "translate-x-1"
                                  }`}
                                />
                              </button>
                              <div>
                                <h4 className="font-semibold text-gray-900">
                                  {template?.name} → {integration?.name}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  {schedule.frequency.charAt(0).toUpperCase() +
                                    schedule.frequency.slice(1)}{" "}
                                  • Next run:{" "}
                                  {formatDate(schedule.nextRun.split("T")[0])}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => removeSchedule(schedule.id)}
                              className="text-red-600 hover:text-red-700 p-2"
                            >
                              <svg
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-8 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                {selectedTemplate && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-gray-700">Template:</span>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full font-medium">
                      {selectedTemplate.name}
                    </span>
                  </div>
                )}
                {selectedIntegration && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-gray-700">
                      Destination:
                    </span>
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
                      {selectedIntegration.name}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={handleExport}
                disabled={
                  isExporting ||
                  !selectedTemplate ||
                  !selectedIntegration ||
                  (selectedIntegration.id === "email" && !emailAddress)
                }
                className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl font-semibold flex items-center gap-2"
              >
                {isExporting ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5"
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
                    Exporting to Cloud...
                  </>
                ) : (
                  <>
                    <svg
                      className="h-5 w-5"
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
                    Export to Cloud
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black bg-opacity-50"
            onClick={() => setShowShareModal(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
              Share Your Export
            </h3>

            <div className="mb-6">
              <p className="text-sm text-gray-600 mb-3 text-center">
                Scan QR code or copy link to share
              </p>
              {qrCode && (
                <div className="flex justify-center mb-4">
                  <img
                    src={qrCode}
                    alt="QR Code"
                    className="border-4 border-indigo-200 rounded-lg"
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(shareLink);
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Copy
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowShareModal(false)}
              className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
