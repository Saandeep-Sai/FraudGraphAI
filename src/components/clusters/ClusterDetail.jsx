"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Layers,
  FileText,
  Globe,
  Network,
  ShieldCheck,
  Check,
  GitBranch,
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
import { formatDate, getPriorityTierInfo, getIndicatorTypeInfo } from "../../lib/formatters";
import { useInvestigation } from "../../context/InvestigationContext";

export function ClusterDetail({ cluster }) {
  const { reports, graphData, handleReviewSubmit } = useInvestigation();

  const [reviewStatus, setReviewStatus] = useState(cluster?.review_status || "needs_review");
  const [reviewNote, setReviewNote] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState(null);

  if (!cluster) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-[#9aa1ad]">
        <Layers className="w-10 h-10 text-[#6b7280] mb-3" />
        <h4 className="text-sm font-semibold text-white">Select a Cluster to Inspect</h4>
        <p className="text-xs max-w-sm mt-1 text-[#6b7280]">
          Choose an identified campaign from the list to inspect its member reports, shared entities, and priority scoring rationale.
        </p>
      </div>
    );
  }

  const tierConfig = getPriorityTierInfo(cluster.priority_tier);

  // Find member reports
  const memberReports = reports.filter((r) =>
    (cluster.report_ids || []).includes(r.report_id)
  );

  // Find cluster indicators from graph
  const clusterIndicators = (graphData.nodes || []).filter(
    (n) => n.type === "indicator" && (cluster.indicator_ids || []).includes(n.id)
  );

  // Find relevant edges
  const memberReportNodeIds = new Set((cluster.report_ids || []).map((id) => `report:${id}`));
  const clusterEdges = (graphData.edges || []).filter(
    (e) => memberReportNodeIds.has(e.source)
  );

  // Indicator type distribution
  const typeCounts = clusterIndicators.reduce((acc, ind) => {
    const t = ind.indicator_type || "domain";
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(typeCounts).map(([type, count]) => ({
    type: type.toUpperCase(),
    count,
    color: getIndicatorTypeInfo(type).color,
  }));

  const handleSaveReview = async () => {
    setSavingReview(true);
    setReviewSuccess(false);
    setReviewError(null);
    try {
      await handleReviewSubmit({
        target_type: "cluster",
        target_id: cluster.cluster_id,
        status: reviewStatus,
        note: reviewNote,
      });
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      setReviewError(err.message || "Failed to save review");
    } finally {
      setSavingReview(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* Cluster Header */}
      <div className="glass-card p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-code text-xs px-2.5 py-0.5 rounded bg-white/[0.05] text-white font-medium">
              {cluster.cluster_id}
            </span>
            <Badge variant={cluster.priority_tier} size="sm">
              {tierConfig.label}
            </Badge>
            <Badge variant={cluster.review_status} size="sm">
              {cluster.review_status?.replace("_", " ")}
            </Badge>
          </div>
          <h2 className="text-base font-semibold text-white leading-tight">
            {cluster.label}
          </h2>
          <p className="text-xs text-[#9aa1ad]">
            Connected component containing {cluster.report_count} scam reports linked by shared indicators.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link href={`/graph?cluster_id=${encodeURIComponent(cluster.cluster_id)}`}>
            <Button variant="primary" size="sm" icon={Network}>
              Graph View
            </Button>
          </Link>
        </div>
      </div>

      {/* Priority Score & Factor Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Score Card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-1">
            <div className="text-[11px] uppercase font-semibold tracking-wide text-[#9aa1ad]">
              Priority Score
            </div>
            <p className="text-[11px] text-[#6b7280]">
              Deterministic rule-based triage score
            </p>
          </div>
          <div className="my-5 flex items-baseline gap-2">
            <span className="text-4xl font-bold font-mono-code tabular-nums text-white">
              {cluster.priority_score}
            </span>
            <span className="text-sm text-[#6b7280]">/ 100</span>
          </div>
          <div className="text-xs text-[#9aa1ad] border-t border-white/[0.06] pt-3 flex items-center justify-between font-mono-code">
            <span>Tier:</span>
            <span className="font-medium text-white">
              {cluster.priority_tier?.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Contributing Score Factors */}
        <div className="glass-card p-6 rounded-2xl space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="text-[11px] uppercase font-semibold tracking-wide text-[#9aa1ad]">
              Contributing Factors
            </div>
            <span className="text-[11px] font-mono-code text-[#7cb4d8]">
              Rule Contributions
            </span>
          </div>

          <div className="space-y-2 pt-1">
            {cluster.scoring_factors && Array.isArray(cluster.scoring_factors) && cluster.scoring_factors.length > 0 ? (
              cluster.scoring_factors.map((factor, idx) => (
                <div
                  key={factor.key || idx}
                  className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-white flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7cb4d8] shrink-0" />
                      {factor.label || factor.key}
                    </span>
                    <span className="font-mono-code text-[#a9cde6] font-semibold">
                      +{factor.points} pts
                    </span>
                  </div>
                  <div className="text-[11px] text-[#9aa1ad] pl-3.5">
                    {factor.explanation || `Raw metric value: ${factor.value}`}
                  </div>
                </div>
              ))
            ) : (cluster.score_factors || []).length > 0 ? (
              (cluster.score_factors || []).map((factor, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl text-xs flex items-start gap-2 text-[#eceef2]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7cb4d8] shrink-0 mt-1.5" />
                  <span>{typeof factor === 'string' ? factor : factor.label || JSON.stringify(factor)}</span>
                </div>
              ))
            ) : (
              <div className="text-xs text-[#6b7280] p-2">
                No scoring factors recorded.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Indicator Diversity Chart & Review Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Indicator Types Mini Chart */}
        <div className="glass-card p-6 rounded-2xl space-y-3">
          <div className="text-[11px] uppercase font-semibold tracking-wide text-[#9aa1ad]">
            Indicator Breakdown
          </div>
          <div className="h-36 w-full pt-1">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="type" stroke="#6b7280" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(20, 23, 30, 0.95)",
                      backdropFilter: "blur(12px)",
                      borderColor: "rgba(255, 255, 255, 0.1)",
                      fontSize: "11px",
                      borderRadius: "8px",
                      color: "#eceef2"
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#6b7280]">
                No indicator counts available
              </div>
            )}
          </div>
        </div>

        {/* Analyst Review Box */}
        <div className="glass-card p-6 rounded-2xl space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="text-[11px] uppercase font-semibold tracking-wide text-[#9aa1ad]">
              Analyst Verification & Audit Decision
            </div>
            <span className="text-[11px] text-[#6b7280] font-mono-code">
              POST /reviews
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-[#9aa1ad] block mb-1">
                Investigation Status:
              </label>
              <select
                value={reviewStatus}
                onChange={(e) => setReviewStatus(e.target.value)}
                className="field text-xs py-1.5 cursor-pointer"
              >
                <option value="needs_review">Needs Review (Triage pending)</option>
                <option value="confirmed">Confirmed (Verified infrastructure match)</option>
                <option value="dismissed">Dismissed (False positive or coincidental)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-[#9aa1ad] block mb-1">
                Analyst Audit Notes:
              </label>
              <input
                type="text"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Rationale or operational notes..."
                className="field text-xs py-1.5 font-mono-code text-[11px]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            {reviewSuccess ? (
              <span className="text-xs text-[#9ed4b8] flex items-center gap-1.5 font-medium">
                <Check className="w-3.5 h-3.5" />
                Review decision saved.
              </span>
            ) : reviewError ? (
              <span className="text-xs text-[#f0a3ab]">{reviewError}</span>
            ) : (
              <span className="text-[11px] text-[#6b7280]">
                Persisted to active database.
              </span>
            )}

            <Button
              variant="primary"
              size="sm"
              loading={savingReview}
              onClick={handleSaveReview}
              icon={ShieldCheck}
            >
              Save Decision
            </Button>
          </div>
        </div>
      </div>

      {/* Member Reports Table */}
      <div className="glass-card p-6 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#7cb4d8]" />
            Member Reports ({memberReports.length})
          </div>
        </div>

        <div className="overflow-x-auto border border-white/[0.06] rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-white/[0.02] text-[#9aa1ad] font-mono-code text-[11px] border-b border-white/[0.06]">
              <tr>
                <th className="py-3 px-4">Report ID</th>
                <th className="py-3 px-4">Reported Timestamp</th>
                <th className="py-3 px-4">Source Reference</th>
                <th className="py-3 px-4">Incident Summary</th>
                <th className="py-3 px-4 text-right">Indicators</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {memberReports.map((report) => (
                <tr key={report.report_id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4 font-mono-code font-semibold text-[#a9cde6]">
                    {report.report_id}
                  </td>
                  <td className="py-3 px-4 font-mono-code text-[#9aa1ad]">
                    {formatDate(report.reported_at)}
                  </td>
                  <td className="py-3 px-4 font-mono-code text-[#9ed4b8]">
                    {report.source_ref}
                  </td>
                  <td className="py-3 px-4 text-[#eceef2] max-w-md line-clamp-1">
                    {report.summary}
                  </td>
                  <td className="py-3 px-4 font-mono-code text-right text-white">
                    {report.indicators?.length || report.indicator_count || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Relevant Indicators Table */}
      <div className="glass-card p-6 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#a594d6]" />
            Relevant Non-Common Indicators ({clusterIndicators.length})
          </div>
        </div>

        <div className="overflow-x-auto border border-white/[0.06] rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-white/[0.02] text-[#9aa1ad] font-mono-code text-[11px] border-b border-white/[0.06]">
              <tr>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Normalized Canonical Value</th>
                <th className="py-3 px-4">Raw Variations</th>
                <th className="py-3 px-4 text-right">Reports Linked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {clusterIndicators.map((ind) => {
                const typeConfig = getIndicatorTypeInfo(ind.indicator_type);
                return (
                  <tr key={ind.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <Badge variant={ind.indicator_type} size="sm">
                        {typeConfig.label}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono-code font-semibold text-white">
                      {ind.normalized_value || ind.label}
                    </td>
                    <td className="py-3 px-4 font-mono-code text-[11px] text-[#9aa1ad]">
                      {(ind.original_values || []).join(", ") || "—"}
                    </td>
                    <td className="py-3 px-4 font-mono-code text-right text-[#9ed4b8] font-semibold">
                      {ind.source_report_ids?.length || 1}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evidence-Backed Connections */}
      <div className="glass-card p-6 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#6fbf98]" />
            Evidence-Backed Graph Relationships ({clusterEdges.length})
          </div>
        </div>

        <div className="space-y-2">
          {clusterEdges.map((edge) => (
            <div
              key={edge.id}
              className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 font-mono-code text-[12px]">
                  <span className="text-[#a9cde6] font-semibold">
                    {edge.source?.replace("report:", "")}
                  </span>
                  <span className="text-[#6b7280]">→</span>
                  <span className="text-[#9ed4b8] font-semibold">
                    {edge.target?.replace(/^indicator:[^:]+:/, "")}
                  </span>
                </div>
                <div className="text-[11px] text-[#9aa1ad]">
                  {edge.reason || edge.data?.reason || "Observed indicator in report"}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-mono-code text-[#6b7280] px-2 py-0.5 rounded bg-white/[0.04]">
                  Ref: {(() => {
                    const refs = edge.evidence_refs || edge.data?.evidence_refs || [];
                    if (!refs.length) return "N/A";
                    return refs.map(r => typeof r === "object" && r !== null ? (r.report_id || r.source_ref || "ref") : String(r)).join(", ");
                  })()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
