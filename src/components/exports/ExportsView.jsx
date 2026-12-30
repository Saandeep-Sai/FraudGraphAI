"use client";

import React, { useState } from "react";
import {
  DownloadCloud,
  FileSpreadsheet,
  FileCode2,
  CheckCircle2,
  AlertTriangle,
  Layers,
} from "lucide-react";
import { Button } from "../ui/Button";
import { exportJsonApi, exportCsvApi } from "../../lib/api";
import { useInvestigation } from "../../context/InvestigationContext";

export function ExportsView() {
  const { clusters, summary } = useInvestigation();

  const [selectedClusterScope, setSelectedClusterScope] = useState("all");
  const [downloadingJson, setDownloadingJson] = useState(false);
  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState(null);
  const [downloadError, setDownloadError] = useState(null);

  const handleDownload = async (format) => {
    setDownloadStatus(null);
    setDownloadError(null);
    const clusterId = selectedClusterScope === "all" ? null : selectedClusterScope;

    try {
      if (format === "json") {
        setDownloadingJson(true);
        const { blob, filename } = await exportJsonApi(clusterId);
        triggerBlobDownload(blob, filename);
        setDownloadStatus(`Downloaded ${filename}`);
      } else {
        setDownloadingCsv(true);
        const { blob, filename } = await exportCsvApi(clusterId);
        triggerBlobDownload(blob, filename);
        setDownloadStatus(`Downloaded ${filename}`);
      }
    } catch (err) {
      setDownloadError(err.message || `Failed to export ${format.toUpperCase()} file`);
    } finally {
      setDownloadingJson(false);
      setDownloadingCsv(false);
    }
  };

  const triggerBlobDownload = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const selectedClusterObj = clusters.find((c) => c.cluster_id === selectedClusterScope);

  return (
    <div className="h-full overflow-y-auto p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div className="glass-card p-6 rounded-2xl">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <DownloadCloud className="w-5 h-5 text-[#7cb4d8]" />
          Investigation Intelligence Exports
        </h2>
        <p className="text-[13px] text-[#9aa1ad] mt-1 leading-relaxed">
          Export full or cluster-scoped investigation findings, relationship reasons, normalized indicators, and analyst reviews in standard JSON and CSV formats.
        </p>
      </div>

      {/* Scope Selector Card */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#7cb4d8]" />
            1. Select Export Scope
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div
            onClick={() => setSelectedClusterScope("all")}
            className={`p-4 rounded-xl border cursor-pointer transition-colors select-none ${
              selectedClusterScope === "all"
                ? "bg-white/[0.08] border-white/[0.15] text-white"
                : "bg-white/[0.02] border-white/[0.06] text-[#9aa1ad] hover:border-white/[0.1]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Entire Investigation</span>
              <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-white/[0.04] text-white">
                {summary.reports_imported} Reports
              </span>
            </div>
            <p className="text-[12px] mt-1.5 text-[#9aa1ad] leading-relaxed">
              Includes all accepted reports, deduplicated entities, discovered clusters, and review audit records.
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border transition-colors ${
              selectedClusterScope !== "all"
                ? "bg-white/[0.08] border-white/[0.15] text-white"
                : "bg-white/[0.02] border-white/[0.06] text-[#9aa1ad]"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold">Cluster Scope</span>
              <span className="text-[11px] font-mono-code text-[#a594d6]">
                Targeted Triage
              </span>
            </div>
            <select
              value={selectedClusterScope}
              onChange={(e) => setSelectedClusterScope(e.target.value)}
              className="field text-xs mt-1.5 cursor-pointer"
            >
              <option value="all">Choose specific cluster below...</option>
              {clusters.map((c) => (
                <option key={c.cluster_id} value={c.cluster_id}>
                  {c.cluster_id} — {c.label} ({c.priority_tier?.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Scope Summary */}
        <div className="p-3 bg-white/[0.02] rounded-xl border border-white/[0.06] text-xs font-mono-code flex items-center justify-between text-[#eceef2]">
          <span className="text-[#9aa1ad]">Current Scope:</span>
          <span className="text-[#9ed4b8] font-semibold">
            {selectedClusterScope === "all"
              ? "Full Investigation Dataset"
              : `Scoped to Cluster: ${selectedClusterScope} (${selectedClusterObj?.report_count || 0} reports)`}
          </span>
        </div>
      </div>

      {/* Format Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* JSON Card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-[#7cb4d8]">
                <FileCode2 className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-white/[0.04] text-[#6b7280]">
                GET /export/json
              </span>
            </div>
            <h3 className="text-sm font-semibold text-white">
              Structured JSON Package
            </h3>
            <p className="text-xs text-[#9aa1ad] leading-relaxed">
              Complete hierarchical JSON object containing dataset metadata, cluster graphs, score breakdowns, provenance, and analyst reviews.
            </p>
          </div>

          <div className="pt-3 border-t border-white/[0.06]">
            <Button
              variant="primary"
              size="md"
              loading={downloadingJson}
              onClick={() => handleDownload("json")}
              className="w-full"
              icon={DownloadCloud}
            >
              Download JSON
            </Button>
          </div>
        </div>

        {/* CSV Card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-[#6fbf98]">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-white/[0.04] text-[#6b7280]">
                GET /export/csv
              </span>
            </div>
            <h3 className="text-sm font-semibold text-white">
              Tabular Audit CSV
            </h3>
            <p className="text-xs text-[#9aa1ad] leading-relaxed">
              Tabular spreadsheet of reports, cluster identifiers, source references, and indicator counts suitable for spreadsheet analysis.
            </p>
          </div>

          <div className="pt-3 border-t border-white/[0.06]">
            <Button
              variant="secondary"
              size="md"
              loading={downloadingCsv}
              onClick={() => handleDownload("csv")}
              className="w-full"
              icon={DownloadCloud}
            >
              Download CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Feedback Messages */}
      {downloadStatus && (
        <div className="p-3.5 bg-[#6fbf98]/10 border border-[#6fbf98]/20 rounded-xl text-xs text-[#9ed4b8] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{downloadStatus}</span>
        </div>
      )}

      {downloadError && (
        <div className="p-3.5 bg-[#e2727f]/10 border border-[#e2727f]/20 rounded-xl text-xs text-[#f0a3ab] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{downloadError}</span>
        </div>
      )}
    </div>
  );
}
