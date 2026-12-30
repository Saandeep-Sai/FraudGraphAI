"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Save,
  Check,
  AlertTriangle,
  Layers,
} from "lucide-react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { formatDate } from "../../lib/formatters";
import { useInvestigation } from "../../context/InvestigationContext";

export function ReviewsView() {
  const { clusters, handleReviewSubmit } = useInvestigation();
  const [statusFilter, setStatusFilter] = useState("all");

  // Track editable state per target
  const [editStates, setEditStates] = useState({});
  const [submittingTarget, setSubmittingTarget] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState({});
  const [saveErrors, setSaveErrors] = useState({});

  // Compute metrics
  const totalClusters = clusters.length;
  const needsReviewCount = clusters.filter((c) => c.review_status === "needs_review").length;
  const confirmedCount = clusters.filter((c) => c.review_status === "confirmed").length;
  const dismissedCount = clusters.filter((c) => c.review_status === "dismissed").length;

  const filteredClusters = clusters.filter((c) => {
    if (statusFilter === "all") return true;
    return c.review_status === statusFilter;
  });

  const handleStatusChange = (clusterId, newStatus) => {
    setEditStates((prev) => ({
      ...prev,
      [clusterId]: {
        ...(prev[clusterId] || {}),
        status: newStatus,
      },
    }));
  };

  const handleNoteChange = (clusterId, newNote) => {
    setEditStates((prev) => ({
      ...prev,
      [clusterId]: {
        ...(prev[clusterId] || {}),
        note: newNote,
      },
    }));
  };

  const handleSubmit = async (cluster) => {
    const currentEdit = editStates[cluster.cluster_id] || {};
    const statusToSubmit = currentEdit.status || cluster.review_status || "needs_review";
    const noteToSubmit = currentEdit.note !== undefined ? currentEdit.note : (cluster.reviews_history?.[0]?.note || "");

    setSubmittingTarget(cluster.cluster_id);
    setSaveErrors((prev) => ({ ...prev, [cluster.cluster_id]: null }));
    setSaveSuccess((prev) => ({ ...prev, [cluster.cluster_id]: false }));

    try {
      await handleReviewSubmit({
        target_type: "cluster",
        target_id: cluster.cluster_id,
        status: statusToSubmit,
        note: noteToSubmit,
      });

      setSaveSuccess((prev) => ({ ...prev, [cluster.cluster_id]: true }));
      setTimeout(() => {
        setSaveSuccess((prev) => ({ ...prev, [cluster.cluster_id]: false }));
      }, 3000);
    } catch (err) {
      setSaveErrors((prev) => ({
        ...prev,
        [cluster.cluster_id]: err.message || "Failed to save review",
      }));
    } finally {
      setSubmittingTarget(null);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Title & Governance Disclaimer */}
      <div className="glass-card p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#9ed4b8]" />
            Analyst Investigation Reviews & Governance
          </h2>
          <p className="text-[13px] text-[#9aa1ad] max-w-2xl leading-relaxed">
            Record human-in-the-loop triage decisions. Confirmed entries document verified infrastructure links; dismissed items mark coincidental overlaps.
          </p>
        </div>
        <div className="text-[11px] text-[#9aa1ad] bg-white/[0.02] p-3 rounded-xl border border-white/[0.06] max-w-xs shrink-0 leading-relaxed font-mono-code">
          Triage records operational review decisions and does not represent a legal determination.
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="glass-card p-4 rounded-xl">
          <div className="text-[11px] text-[#9aa1ad] font-medium">
            Total Targets
          </div>
          <div className="text-2xl font-bold text-white font-mono-code tabular-nums mt-1">
            {totalClusters}
          </div>
          <div className="text-[11px] text-[#6b7280] mt-0.5">Discovered clusters</div>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <div className="text-[11px] text-[#e6c38c] font-medium flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            Needs Review
          </div>
          <div className="text-2xl font-bold text-[#e6c38c] font-mono-code tabular-nums mt-1">
            {needsReviewCount}
          </div>
          <div className="text-[11px] text-[#6b7280] mt-0.5">Pending triage</div>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <div className="text-[11px] text-[#9ed4b8] font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Confirmed
          </div>
          <div className="text-2xl font-bold text-[#9ed4b8] font-mono-code tabular-nums mt-1">
            {confirmedCount}
          </div>
          <div className="text-[11px] text-[#6b7280] mt-0.5">Verified links</div>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <div className="text-[11px] text-[#9aa1ad] font-medium flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" />
            Dismissed
          </div>
          <div className="text-2xl font-bold text-white font-mono-code tabular-nums mt-1">
            {dismissedCount}
          </div>
          <div className="text-[11px] text-[#6b7280] mt-0.5">Coincidental links</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] w-fit select-none">
        {[
          { id: "all", label: "All Reviews", count: totalClusters },
          { id: "needs_review", label: "Needs Review", count: needsReviewCount },
          { id: "confirmed", label: "Confirmed", count: confirmedCount },
          { id: "dismissed", label: "Dismissed", count: dismissedCount },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
              statusFilter === tab.id
                ? "bg-white/[0.1] text-white font-semibold"
                : "text-[#9aa1ad] hover:text-white"
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono-code ${
              statusFilter === tab.id ? "bg-white/[0.15] text-white" : "bg-white/[0.04] text-[#9aa1ad]"
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Review Target Cards */}
      <div className="space-y-4">
        {filteredClusters.length === 0 ? (
          <div className="glass-card p-12 text-center text-[#9aa1ad] rounded-2xl">
            No clusters currently in &quot;{statusFilter.replace("_", " ")}&quot; status.
          </div>
        ) : (
          filteredClusters.map((cluster) => {
            const currentEdit = editStates[cluster.cluster_id] || {};
            const activeStatus = currentEdit.status || cluster.review_status || "needs_review";
            const activeNote =
              currentEdit.note !== undefined
                ? currentEdit.note
                : cluster.reviews_history?.[0]?.note || "";

            const isSubmitting = submittingTarget === cluster.cluster_id;
            const isSuccess = saveSuccess[cluster.cluster_id];
            const hasError = saveErrors[cluster.cluster_id];

            return (
              <div
                key={cluster.cluster_id}
                className="glass-card p-6 rounded-2xl space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] px-2 py-0.5 rounded bg-white/[0.05] text-white font-mono-code font-medium">
                        {cluster.cluster_id}
                      </span>
                      <Badge variant={cluster.priority_tier} size="sm">
                        Priority: {cluster.priority_score}
                      </Badge>
                      <Badge variant={cluster.review_status} size="sm">
                        {cluster.review_status?.replace("_", " ")}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-semibold text-white">
                      {cluster.label}
                    </h3>
                  </div>

                  <Link href="/clusters">
                    <Button variant="secondary" size="sm" icon={Layers}>
                      Cluster Details
                    </Button>
                  </Link>
                </div>

                {/* Evidence Summary */}
                <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl text-xs space-y-2">
                  <div className="text-[11px] text-[#9aa1ad] uppercase font-medium tracking-wide">
                    Supporting Infrastructure
                  </div>
                  <div className="text-[#eceef2] text-[12px] leading-relaxed">
                    Connects <strong className="text-white">{cluster.report_count}</strong> reports through <strong className="text-[#9ed4b8]">{cluster.indicator_count}</strong> shared indicators.
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {((cluster.scoring_factors && cluster.scoring_factors.length > 0)
                      ? cluster.scoring_factors.map(f => `${f.label || f.key}: +${f.points} pts`)
                      : (cluster.score_factors || [])
                    ).map((factor, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-white/[0.04] text-[#9aa1ad]"
                      >
                        {typeof factor === 'string' ? factor : factor.label || JSON.stringify(factor)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Decision Form */}
                <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] text-[#9aa1ad] block mb-1">
                        Review Status:
                      </label>
                      <select
                        value={activeStatus}
                        onChange={(e) =>
                          handleStatusChange(cluster.cluster_id, e.target.value)
                        }
                        className="field text-xs py-1.5 cursor-pointer"
                      >
                        <option value="needs_review">Needs Review (Triage pending)</option>
                        <option value="confirmed">Confirmed (Verified match)</option>
                        <option value="dismissed">Dismissed (Coincidence or false positive)</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-[11px] text-[#9aa1ad] block mb-1">
                        Analyst Audit Note:
                      </label>
                      <input
                        type="text"
                        value={activeNote}
                        onChange={(e) =>
                          handleNoteChange(cluster.cluster_id, e.target.value)
                        }
                        placeholder="Document verified indicators or reasons for decision..."
                        className="field text-xs py-1.5 font-mono-code text-[11px]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                    <div className="text-xs">
                      {isSuccess && (
                        <span className="text-[#9ed4b8] flex items-center gap-1.5 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          Review decision saved.
                        </span>
                      )}
                      {hasError && (
                        <span className="text-[#f0a3ab] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {hasError}
                        </span>
                      )}
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      loading={isSubmitting}
                      onClick={() => handleSubmit(cluster)}
                      icon={Save}
                    >
                      Save Review
                    </Button>
                  </div>
                </div>

                {/* Audit History Log */}
                {cluster.reviews_history && cluster.reviews_history.length > 0 && (
                  <div className="pt-2 border-t border-white/[0.04]">
                    <div className="text-[11px] text-[#6b7280] font-mono-code uppercase font-medium mb-1.5">
                      Audit Trail
                    </div>
                    <div className="space-y-1">
                      {cluster.reviews_history.map((rev, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 bg-white/[0.02] rounded-lg border border-white/[0.04] text-xs flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <Badge variant={rev.status} size="sm">
                              {rev.status?.replace("_", " ")}
                            </Badge>
                            <span className="text-[#eceef2] text-[12px]">
                              {rev.note || "No note recorded"}
                            </span>
                          </div>
                          <span className="text-[#6b7280] font-mono-code text-[10px] shrink-0">
                            {formatDate(rev.reviewed_at)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
