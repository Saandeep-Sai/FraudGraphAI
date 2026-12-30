"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldAlert,
  Network,
  Boxes,
  FileSpreadsheet,
  ShieldCheck,
  DownloadCloud,
  LayoutDashboard,
  UploadCloud,
  RefreshCw,
  WifiOff,
  Menu,
  X,
  Layers,
  Zap,
} from "lucide-react";
import { useInvestigation } from "../../context/InvestigationContext";
import { Button } from "../ui/Button";
import { ImportModal } from "../import/ImportModal";
import { QuickScanModal } from "../shield/QuickScanModal";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, href: "/" },
  { id: "graph", label: "Investigation Graph", icon: Network, href: "/graph" },
  { id: "clusters", label: "Clusters", icon: Boxes, href: "/clusters" },
  { id: "reports", label: "Reports & Entities", icon: FileSpreadsheet, href: "/reports" },
  { id: "reviews", label: "Analyst Reviews", icon: ShieldCheck, href: "/reviews" },
  { id: "shield", label: "Shield Scanner", icon: ShieldAlert, href: "/shield" },
  { id: "exports", label: "Exports", icon: DownloadCloud, href: "/exports" },
];

export function AppShell({ children }) {
  const pathname = usePathname();
  const {
    apiStatus,
    refreshHealth,
    summary,
    clusters,
    importModalOpen,
    setImportModalOpen,
    quickScanModalOpen,
    setQuickScanModalOpen,
    handleLoadDemo,
  } = useInvestigation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);

  const handleReconnect = async () => {
    setReconnecting(true);
    await refreshHealth();
    setReconnecting(false);
  };

  const currentRouteName =
    NAV_ITEMS.find((item) => item.href === pathname)?.label || "Workspace";

  return (
    <div className="flex h-screen w-screen overflow-hidden text-[#eceef2]">
      {/* Sidebar - Clean Minimal Glassmorphism */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-r shrink-0 select-none">
        {/* Brand */}
        <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-[#7cb4d8]">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-white flex items-center gap-1.5 font-mono-code">
                FraudGraph
                <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-white/[0.05] text-[#9aa1ad]">
                  core
                </span>
              </div>
              <div className="text-[11px] text-[#9aa1ad]">
                Entity Resolution & Triage
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="text-[11px] font-medium text-[#6b7280] px-3 pb-2 tracking-wide uppercase">
            Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-white/[0.08] text-white font-semibold"
                    : "text-[#9aa1ad] hover:text-[#eceef2] hover:bg-white/[0.04]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[#7cb4d8]" : "text-[#9aa1ad]"
                  }`}
                  strokeWidth={1.8}
                />
                <span>{item.label}</span>
                {item.id === "clusters" && clusters.length > 0 && (
                  <span
                    className={`ml-auto text-[11px] px-1.5 py-0.2 rounded font-mono-code tabular-nums ${
                      isActive
                        ? "bg-white/[0.1] text-white"
                        : "bg-white/[0.04] text-[#9aa1ad]"
                    }`}
                  >
                    {clusters.length}
                  </span>
                )}
                {item.id === "reviews" && summary.findings_needing_review > 0 && (
                  <span className="ml-auto text-[11px] px-1.5 py-0.2 rounded font-mono-code tabular-nums bg-[#d6a65c]/15 text-[#e6c38c]">
                    {summary.findings_needing_review}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Active Dataset & Connectivity Section */}
        <div className="p-3 border-t border-white/[0.06] space-y-3">
          {/* Active Dataset Card */}
          <div className="p-3 rounded-xl glass-card text-xs">
            <div className="flex items-center justify-between text-[11px] text-[#9aa1ad]">
              <span className="flex items-center gap-1.5 font-medium text-[#eceef2]">
                <Layers className="w-3.5 h-3.5 text-[#7cb4d8]" />
                Dataset
              </span>
              <span className="font-mono-code tabular-nums text-[#9aa1ad]">
                {summary.reports_imported} reports
              </span>
            </div>
            <div className="text-[12px] font-mono-code text-white truncate mt-1.5 font-medium">
              {summary.dataset_name}
            </div>
            <div className="mt-2.5 flex gap-1.5">
              <button
                onClick={() => setImportModalOpen(true)}
                className="w-full text-center py-1.5 text-[11px] font-medium bg-white/[0.05] hover:bg-white/[0.1] rounded-lg text-[#eceef2] transition-colors"
              >
                Import
              </button>
              <button
                onClick={handleLoadDemo}
                title="Reset to benchmark sample dataset"
                className="px-2.5 py-1.5 text-[11px] font-medium bg-white/[0.04] hover:bg-white/[0.08] text-[#9aa1ad] hover:text-white rounded-lg transition-colors font-mono-code shrink-0"
              >
                Demo
              </button>
            </div>
          </div>

          {/* Backend Status indicator */}
          <div className="flex items-center justify-between text-xs px-1">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  apiStatus.connected ? "bg-[#6fbf98]" : "bg-[#d6a65c]"
                }`}
              />
              <span className="text-[11px] text-[#9aa1ad] font-mono-code">
                {apiStatus.connected
                  ? apiStatus.dataset_loaded
                    ? "Backend Live"
                    : "Backend Ready"
                  : "Benchmark Demo"}
              </span>
            </div>
            <button
              onClick={handleReconnect}
              disabled={reconnecting}
              title="Test API connectivity to backend"
              className="text-[#9aa1ad] hover:text-white p-1 rounded-md hover:bg-white/[0.06] transition-colors"
            >
              <RefreshCw
                className={`w-3 h-3 ${
                  reconnecting ? "animate-spin text-[#7cb4d8]" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-14 border-b border-white/[0.06] glass-panel px-5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-lg hover:bg-white/10 text-[#9aa1ad] hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2 text-xs text-[#9aa1ad] min-w-0">
              <span className="font-semibold text-white text-[14px] tracking-tight truncate">
                {currentRouteName}
              </span>
              <span className="text-[#6b7280] hidden sm:inline">/</span>
              <span className="font-mono-code text-[12px] text-[#9aa1ad] hidden sm:inline truncate">
                {summary.dataset_name}
              </span>
            </div>
          </div>

          {/* Metrics in Header */}
          <div className="hidden lg:flex items-center gap-4 text-xs font-mono-code text-[#9aa1ad]">
            <div className="flex items-center gap-1.5">
              <span>Reports</span>
              <span className="font-semibold text-white tabular-nums">
                {summary.reports_imported}
              </span>
            </div>
            <span className="text-white/10">|</span>
            <div className="flex items-center gap-1.5">
              <span>Indicators</span>
              <span className="font-semibold text-[#9ed4b8] tabular-nums">
                {summary.indicators_normalized}
              </span>
            </div>
            <span className="text-white/10">|</span>
            <div className="flex items-center gap-1.5">
              <span>Clusters</span>
              <span className="font-semibold text-[#a9cde6] tabular-nums">
                {summary.clusters_discovered}
              </span>
            </div>
            <span className="text-white/10">|</span>
            <div className="flex items-center gap-1.5">
              <span>Needs Review</span>
              <span className="font-semibold text-[#e6c38c] tabular-nums">
                {summary.findings_needing_review}
              </span>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              icon={Zap}
              onClick={() => setQuickScanModalOpen(true)}
            >
              <span className="hidden sm:inline">Quick Scan</span>
              <span className="sm:hidden">Scan</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={UploadCloud}
              onClick={() => setImportModalOpen(true)}
            >
              <span className="hidden sm:inline">Import</span>
              <span className="sm:hidden">Import</span>
            </Button>
            <Link href="/exports">
              <Button variant="primary" size="sm" icon={DownloadCloud}>
                Export
              </Button>
            </Link>
          </div>
        </header>

        {/* Demo Mode Notice Banner if backend is offline */}
        {!apiStatus.connected && (
          <div className="px-5 py-2 bg-white/[0.02] border-b border-white/[0.06] text-xs text-[#9aa1ad] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <WifiOff className="w-3.5 h-3.5 shrink-0 text-[#9aa1ad]" />
              <span>
                <strong className="text-white font-medium">Evaluation Demo Mode:</strong> Running with local synthetic campaign datasets.
              </span>
            </div>
            <button
              onClick={handleReconnect}
              disabled={reconnecting}
              className="px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-[#eceef2] font-mono-code text-[11px] shrink-0 transition-colors"
            >
              {reconnecting ? "Connecting..." : "Reconnect"}
            </button>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-white/[0.06] bg-[#14171e]/95 backdrop-blur-2xl p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                    isActive
                      ? "bg-white/[0.08] text-white font-semibold"
                      : "text-[#9aa1ad] hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>

      {/* Global Modals */}
      <ImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />

      <QuickScanModal
        open={quickScanModalOpen}
        onClose={() => setQuickScanModalOpen(false)}
      />
    </div>
  );
}
