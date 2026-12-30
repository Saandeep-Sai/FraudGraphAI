"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  Globe,
  Phone,
  Link as LinkIcon,
  CreditCard,
  Search,
  ChevronRight,
  Copy,
  Check,
} from "lucide-react";
import { Badge } from "../ui/Badge";
import { formatDate, getIndicatorTypeInfo } from "../../lib/formatters";
import { useInvestigation } from "../../context/InvestigationContext";

const TYPE_ICONS = {
  phone: Phone,
  domain: Globe,
  url: LinkIcon,
  payment: CreditCard,
};

export function ReportsView() {
  const { reports, graphData, selectCluster } = useInvestigation();
  const [activeTab, setActiveTab] = useState("reports"); // 'reports' | 'indicators'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [copiedText, setCopiedText] = useState(null);

  const copyToClipboard = (text) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Indicators list derived from graph
  const indicators = useMemo(() => {
    return (graphData.nodes || []).filter((n) => n.type === "indicator");
  }, [graphData]);

  // Filtered reports
  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (!q) return true;
      return (
        (r.report_id || "").toLowerCase().includes(q) ||
        (r.summary || "").toLowerCase().includes(q) ||
        (r.source_ref || "").toLowerCase().includes(q) ||
        (r.cluster_id || "").toLowerCase().includes(q)
      );
    });
  }, [reports, searchQuery]);

  // Filtered indicators
  const filteredIndicators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return indicators.filter((ind) => {
      if (selectedType !== "all") {
        if (selectedType === "common" && !ind.is_common) return false;
        if (selectedType !== "common" && (ind.indicator_type || "").toLowerCase() !== selectedType) {
          return false;
        }
      }
      if (!q) return true;
      return (
        (ind.normalized_value || ind.label || "").toLowerCase().includes(q) ||
        (ind.indicator_type || "").toLowerCase().includes(q) ||
        (ind.original_values || []).some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [indicators, searchQuery, selectedType]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Top Navigation & Filter Bar */}
      <div className="p-4 glass-panel border-b flex flex-wrap items-center justify-between gap-4 shrink-0 select-none">
        <div className="flex items-center gap-2">
          {/* Tabs */}
          <div className="flex bg-white/[0.04] p-1 rounded-xl border border-white/[0.06]">
            <button
              onClick={() => setActiveTab("reports")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === "reports"
                  ? "bg-white/[0.1] text-white font-semibold"
                  : "text-[#9aa1ad] hover:text-white"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Scam Reports</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono-code ml-1 ${
                activeTab === "reports" ? "bg-white/[0.15] text-white" : "bg-white/[0.04] text-[#9aa1ad]"
              }`}>
                {reports.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("indicators")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === "indicators"
                  ? "bg-white/[0.1] text-white font-semibold"
                  : "text-[#9aa1ad] hover:text-white"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Normalized Entities</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono-code ml-1 ${
                activeTab === "indicators" ? "bg-white/[0.15] text-white" : "bg-white/[0.04] text-[#9aa1ad]"
              }`}>
                {indicators.length}
              </span>
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9aa1ad]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="field pl-8 text-xs font-mono-code"
            />
          </div>

          {activeTab === "indicators" && (
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="field py-1.5 px-3 text-xs w-auto cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="phone">Phone Numbers</option>
              <option value="domain">Domains</option>
              <option value="url">URLs</option>
              <option value="payment">Payment Identifiers</option>
              <option value="common">Common (Excluded)</option>
            </select>
          )}
        </div>
      </div>

      {/* Main Content Table */}
      <div className="flex-1 overflow-auto p-6 max-w-7xl w-full mx-auto">
        {activeTab === "reports" ? (
          /* Reports Table */
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-white/[0.02] text-[#9aa1ad] font-mono-code text-[11px] border-b border-white/[0.06]">
                  <tr>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Report ID</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Reported Timestamp</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Source Reference</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Incident Summary</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Cluster</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider text-right">Indicators</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#9aa1ad]">
                        No reports found matching &quot;{searchQuery}&quot;
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((report) => (
                      <tr key={report.report_id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4 font-mono-code font-semibold text-[#a9cde6] whitespace-nowrap">
                          {report.report_id}
                        </td>
                        <td className="py-3 px-4 font-mono-code text-[#9aa1ad] whitespace-nowrap">
                          {formatDate(report.reported_at)}
                        </td>
                        <td className="py-3 px-4 font-mono-code text-[#9ed4b8] whitespace-nowrap">
                          {report.source_ref}
                        </td>
                        <td className="py-3 px-4 text-[#eceef2] max-w-md leading-relaxed">
                          {report.summary}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {report.cluster_id ? (
                            <Link
                              href="/clusters"
                              onClick={() => selectCluster(report.cluster_id)}
                              className="inline-flex items-center gap-1 font-mono-code text-[11px] px-2 py-0.5 rounded-md bg-white/[0.04] text-[#eceef2] hover:bg-white/[0.08] transition-colors"
                            >
                              <span>{report.cluster_id}</span>
                              <ChevronRight className="w-3 h-3 text-[#6b7280]" />
                            </Link>
                          ) : (
                            <span className="text-[#6b7280] font-mono-code text-[11px]">Singleton</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono-code text-right font-semibold text-white tabular-nums">
                          {report.indicators?.length || report.indicator_count || 0}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Indicators Table */
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-white/[0.02] text-[#9aa1ad] font-mono-code text-[11px] border-b border-white/[0.06]">
                  <tr>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Type</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Normalized Value</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Observed Raw Variations</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Status</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider">Associated Reports</th>
                    <th className="py-3 px-4 font-semibold uppercase tracking-wider text-right">Reports Linked</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {filteredIndicators.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#9aa1ad]">
                        No indicators found matching criteria
                      </td>
                    </tr>
                  ) : (
                    filteredIndicators.map((ind) => {
                      const typeConfig = getIndicatorTypeInfo(ind.indicator_type);
                      return (
                        <tr key={ind.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <Badge variant={ind.indicator_type} size="sm">
                              {typeConfig.label}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 font-mono-code font-semibold text-white max-w-xs break-all">
                            <div className="flex items-center gap-1.5">
                              <span>{ind.normalized_value || ind.label}</span>
                              <button
                                onClick={() => copyToClipboard(ind.normalized_value || ind.label)}
                                className="text-[#6b7280] hover:text-white p-0.5 shrink-0"
                                title="Copy Value"
                              >
                                {copiedText === (ind.normalized_value || ind.label) ? (
                                  <Check className="w-3.5 h-3.5 text-[#9ed4b8]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono-code text-[11px] text-[#9aa1ad] max-w-xs break-all">
                            {(ind.original_values || []).join(", ") || "—"}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {ind.is_common ? (
                              <Badge variant="common" size="sm">
                                Common Excluded
                              </Badge>
                            ) : (
                              <span className="text-[11px] text-[#9ed4b8] font-mono-code">
                                Active Linker
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap gap-1">
                              {(ind.source_report_ids || []).map((repId) => (
                                <span
                                  key={repId}
                                  className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-white/[0.04] text-[#a9cde6]"
                                >
                                  {repId}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono-code text-right font-semibold text-[#9ed4b8] tabular-nums">
                            {ind.source_report_ids?.length || 1}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
