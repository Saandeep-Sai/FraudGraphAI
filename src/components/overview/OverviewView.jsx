"use client";

import React from "react";
import Link from "next/link";
import {
  Network,
  Boxes,
  UploadCloud,
  Clock,
  ArrowRight,
  Zap,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { formatDate, getPriorityTierInfo } from "../../lib/formatters";
import { useInvestigation } from "../../context/InvestigationContext";

export function OverviewView() {
  const {
    summary,
    clusters,
    graphData,
    setImportModalOpen,
    setQuickScanModalOpen,
    selectCluster,
  } = useInvestigation();

  // Find highest priority cluster
  const highestPriorityCluster = [...clusters].sort(
    (a, b) => (b.priority_score || 0) - (a.priority_score || 0)
  )[0];

  const highestTierConfig = highestPriorityCluster
    ? getPriorityTierInfo(highestPriorityCluster.priority_tier)
    : null;

  // Compute indicator distribution
  const indicatorNodes = (graphData.nodes || []).filter(
    (n) => n.type === "indicator"
  );
  const typeCounts = indicatorNodes.reduce((acc, ind) => {
    const t = (ind.indicator_type || "domain").toLowerCase();
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});

  const chartData = [
    { type: "Phone", count: typeCounts.phone || 0, color: "#6fbf98" },
    { type: "Domain", count: typeCounts.domain || 0, color: "#a594d6" },
    { type: "URL", count: typeCounts.url || 0, color: "#7cb4d8" },
    { type: "Payment", count: typeCounts.payment || 0, color: "#d6a65c" },
  ];

  return (
    <div className="h-full overflow-y-auto p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header Card */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9aa1ad]">
            <span className="font-mono-code text-[11px] px-2 py-0.5 rounded bg-white/[0.04] text-[#eceef2]">
              Dataset
            </span>
            <span>·</span>
            <span className="flex items-center gap-1.5 font-mono-code text-[11px]">
              <Clock className="w-3.5 h-3.5 text-[#6b7280]" />
              {formatDate(summary.imported_at)}
            </span>
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-white">
            {summary.dataset_name}
          </h1>

          <p className="text-[13px] text-[#9aa1ad] max-w-2xl leading-relaxed">
            Multi-report infrastructure clustering and evidence-backed triage of recurring fraud campaigns.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/graph">
            <Button variant="primary" size="md" icon={Network}>
              Investigation Graph
            </Button>
          </Link>
          <Button
            variant="secondary"
            size="md"
            icon={Zap}
            onClick={() => setQuickScanModalOpen(true)}
          >
            Quick Scan
          </Button>
          <Button
            variant="secondary"
            size="md"
            icon={UploadCloud}
            onClick={() => setImportModalOpen(true)}
          >
            Import Data
          </Button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        <div className="glass-card p-4 rounded-xl flex flex-col justify-between">
          <div className="text-[11px] text-[#9aa1ad] font-medium">
            Accepted Reports
          </div>
          <div className="text-2xl font-bold text-white font-mono-code tabular-nums my-1.5">
            {summary.reports_imported}
          </div>
          <div className="text-[11px] text-[#6b7280]">
            Deduplicated records
          </div>
        </div>

        <div className="glass-card p-4 rounded-xl flex flex-col justify-between">
          <div className="text-[11px] text-[#9ed4b8] font-medium">
            Normalized Entities
          </div>
          <div className="text-2xl font-bold text-[#9ed4b8] font-mono-code tabular-nums my-1.5">
            {summary.indicators_normalized}
          </div>
          <div className="text-[11px] text-[#6b7280]">
            Resolved indicators
          </div>
        </div>

        <div className="glass-card p-4 rounded-xl flex flex-col justify-between">
          <div className="text-[11px] text-[#a9cde6] font-medium">
            Discovered Clusters
          </div>
          <div className="text-2xl font-bold text-[#a9cde6] font-mono-code tabular-nums my-1.5">
            {summary.clusters_discovered}
          </div>
          <div className="text-[11px] text-[#6b7280]">
            Linked campaigns
          </div>
        </div>

        <div className="glass-card p-4 rounded-xl flex flex-col justify-between">
          <div className="text-[11px] text-[#9aa1ad] font-medium">
            Common Dampened
          </div>
          <div className="text-2xl font-bold text-white font-mono-code tabular-nums my-1.5">
            {summary.common_indicators_excluded ?? 0}
          </div>
          <div className="text-[11px] text-[#6b7280]">
            Shared infrastructure
          </div>
        </div>

        <div className="glass-card p-4 rounded-xl col-span-2 sm:col-span-1 flex flex-col justify-between">
          <div className="text-[11px] text-[#e6c38c] font-medium">
            Needs Review
          </div>
          <div className="text-2xl font-bold text-[#e6c38c] font-mono-code tabular-nums my-1.5">
            {summary.findings_needing_review}
          </div>
          <div className="text-[11px] text-[#6b7280]">
            Pending analyst review
          </div>
        </div>
      </div>

      {/* Main Grid: Priority Target & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Priority Investigation Spotlight */}
        <div className="lg:col-span-2 space-y-6">
          {highestPriorityCluster ? (
            <div className="glass-card p-6 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#e2727f]/15 text-[#f0a3ab] font-medium">
                      Top Triage Priority
                    </span>
                    <Badge variant={highestPriorityCluster.priority_tier} size="sm">
                      {highestTierConfig.label}
                    </Badge>
                  </div>
                  <h3 className="text-base font-semibold text-white">
                    {highestPriorityCluster.label}
                  </h3>
                  <div className="text-xs font-mono-code text-[#6b7280]">
                    {highestPriorityCluster.cluster_id}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-3xl font-bold font-mono-code tabular-nums text-white">
                    {highestPriorityCluster.priority_score}
                    <span className="text-xs text-[#6b7280] font-normal"> / 100</span>
                  </div>
                  <div className="text-[11px] text-[#9aa1ad] mt-0.5">
                    Priority Score
                  </div>
                </div>
              </div>

              {/* Factors list */}
              <div className="space-y-2">
                <div className="text-[11px] font-medium text-[#9aa1ad] uppercase tracking-wide">
                  Contributing Factors & Scoring Weights
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {((highestPriorityCluster.scoring_factors &&
                  highestPriorityCluster.scoring_factors.length > 0)
                    ? highestPriorityCluster.scoring_factors.map(
                        (f) =>
                          `${f.label || f.key}: +${f.points} pts (${
                            f.explanation || ""
                          })`
                      )
                    : highestPriorityCluster.score_factors || []
                  ).map((factor, i) => (
                    <div
                      key={i}
                      className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl text-xs text-[#eceef2] flex items-start gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7cb4d8] shrink-0 mt-1.5" />
                      <span className="leading-relaxed text-[12px]">
                        {typeof factor === "string"
                          ? factor
                          : factor.label || JSON.stringify(factor)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                <div className="flex items-center gap-3 text-xs text-[#9aa1ad] font-mono-code">
                  <span>
                    Reports:{" "}
                    <strong className="text-white">
                      {highestPriorityCluster.report_count}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    Indicators:{" "}
                    <strong className="text-[#9ed4b8]">
                      {highestPriorityCluster.indicator_count}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/graph?cluster_id=${encodeURIComponent(
                      highestPriorityCluster.cluster_id
                    )}`}
                  >
                    <Button variant="outline" size="sm" icon={Network}>
                      Graph
                    </Button>
                  </Link>
                  <Link
                    href="/clusters"
                    onClick={() =>
                      selectCluster(highestPriorityCluster.cluster_id)
                    }
                  >
                    <Button variant="secondary" size="sm" icon={ArrowRight}>
                      Inspect
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : null}

          {/* Discovered Clusters Table */}
          <div className="glass-card p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-2">
                <Boxes className="w-4 h-4 text-[#7cb4d8]" />
                Discovered Clusters ({clusters.length})
              </div>
              <Link
                href="/clusters"
                className="text-xs text-[#7cb4d8] hover:underline flex items-center gap-1 font-medium"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {clusters.slice(0, 5).map((c) => (
                <div
                  key={c.cluster_id}
                  className="p-3.5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] rounded-xl flex items-center justify-between gap-3 text-xs transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code font-semibold text-white">
                        {c.cluster_id}
                      </span>
                      <Badge variant={c.priority_tier} size="sm">
                        {c.priority_tier}
                      </Badge>
                      <Badge variant={c.review_status} size="sm">
                        {c.review_status?.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="text-[#9aa1ad] truncate text-[12px]">
                      {c.label}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 font-mono-code">
                    <div className="text-right">
                      <span className="font-semibold text-white tabular-nums text-sm">
                        {c.priority_score}
                      </span>
                      <span className="text-[#6b7280] text-[11px]"> / 100</span>
                    </div>
                    <Link
                      href="/clusters"
                      onClick={() => selectCluster(c.cluster_id)}
                    >
                      <Button variant="ghost" size="iconSm">
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Indicator Types & Methodology */}
        <div className="space-y-6">
          {/* Indicator Type Breakdown Chart */}
          <div className="glass-card p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-white uppercase tracking-wide">
                Indicator Diversity
              </div>
              <span className="text-[11px] font-mono-code text-[#9ed4b8]">
                {indicatorNodes.length} Resolved
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <XAxis
                    dataKey="type"
                    stroke="#6b7280"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={11}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(20, 23, 30, 0.95)",
                      backdropFilter: "blur(12px)",
                      borderColor: "rgba(255, 255, 255, 0.1)",
                      fontSize: "12px",
                      borderRadius: "8px",
                      color: "#eceef2",
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Indicator Dampening Explanation */}
          <div className="glass-card p-5 rounded-xl space-y-1.5 text-xs">
            <div className="font-semibold text-white text-[13px]">
              Indicator Dampening
            </div>
            <p className="text-[#9aa1ad] text-[12px] leading-relaxed">
              Common high-frequency indicators (e.g. public email providers, shared payment gateways) are automatically dampened to prevent synthetic linkage between unrelated reports.
            </p>
          </div>

          {/* Investigation Workflow Guide */}
          <div className="glass-card p-5 rounded-xl space-y-2 text-xs">
            <div className="font-semibold text-white text-[13px]">
              Triage Protocol
            </div>
            <ol className="list-decimal pl-4 space-y-1.5 text-[12px] text-[#9aa1ad]">
              <li>Ingest or load report dataset.</li>
              <li>Inspect bipartite links in Graph view.</li>
              <li>Examine evidence provenance in the side inspector.</li>
              <li>Audit cluster scoring weights and save review decisions.</li>
              <li>Export structured JSON or CSV findings for intelligence sharing.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
