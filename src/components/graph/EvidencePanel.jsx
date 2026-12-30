"use client";

import React, { useState } from "react";
import {
  FileText,
  Globe,
  Layers,
  ShieldCheck,
  Check,
  Copy,
  Info,
  AlertTriangle,
  ArrowRight,
  GitBranch,
  X,
} from "lucide-react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { formatDate, getIndicatorTypeInfo, getPriorityTierInfo } from "../../lib/formatters";
import { useInvestigation } from "../../context/InvestigationContext";

export function EvidencePanel({
  selectedNode,
  selectedEdge,
  selectedCluster,
  onClose,
  onSelectNode,
  onSelectCluster,
}) {
  const { handleReviewSubmit } = useInvestigation();
  const [copiedText, setCopiedText] = useState(null);

  // Review form local state
  const [reviewStatus, setReviewStatus] = useState(
    selectedCluster?.review_status || "needs_review"
  );
  const [reviewNote, setReviewNote] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState(null);

  const copyToClipboard = (text) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleSaveReview = async () => {
    if (!selectedCluster) return;
    setSavingReview(true);
    setReviewSuccess(false);
    setReviewError(null);
    try {
      await handleReviewSubmit({
        target_type: "cluster",
        target_id: selectedCluster.cluster_id,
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

  // Case 1: Nothing selected
  if (!selectedNode && !selectedEdge && !selectedCluster) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[#9aa1ad] space-y-3">
        <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#7cb4d8]">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-white">Evidence Inspector</h4>
          <p className="text-xs max-w-xs leading-relaxed text-[#9aa1ad]">
            Select any report node, indicator, relationship, or cluster to inspect its provenance and evidence links.
          </p>
        </div>
        <div className="text-[11px] font-mono-code px-3 py-1 rounded bg-white/[0.04] text-[#eceef2]">
          Click canvas element to inspect
        </div>
      </div>
    );
  }

  // Case 2: Edge Selected
  if (selectedEdge) {
    const edgeData = selectedEdge.data || selectedEdge;
    return (
      <div className="h-full flex flex-col overflow-y-auto p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-[#7cb4d8]" />
              <h3 className="text-xs font-semibold text-white uppercase tracking-wide">
                Relationship Evidence
              </h3>
            </div>
            <p className="text-[11px] text-[#9aa1ad] mt-0.5">
              Observed connection between report and indicator
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded text-[#9aa1ad] hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Relationship Summary Card */}
        <div className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-2">
          <div className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
            Connection Reason
          </div>
          <div className="text-xs text-white leading-relaxed">
            {edgeData.reason || "Report contains this normalized indicator."}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[10px] px-2 py-0.5 rounded bg-white/[0.04] text-[#eceef2] font-mono-code">
              Type: {edgeData.relationship_type || "contains_indicator"}
            </span>
            {edgeData.is_common && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#a594d6]/10 text-[#c4b8e8] font-mono-code">
                Common Link
              </span>
            )}
          </div>
        </div>

        {/* Connected Endpoints */}
        <div className="space-y-1.5">
          <div className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
            Connected Endpoints
          </div>
          <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#9aa1ad]">Source Report:</span>
              <span className="font-mono-code font-semibold text-[#a9cde6]">
                {selectedEdge.source?.replace("report:", "")}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <span className="text-[#9aa1ad]">Target Entity:</span>
              <span className="font-mono-code text-[11px] text-[#9ed4b8] truncate max-w-[180px]" title={selectedEdge.target}>
                {selectedEdge.target?.replace(/^indicator:[^:]+:/, "")}
              </span>
            </div>
          </div>
        </div>

        {/* Evidence References */}
        <div className="space-y-1.5">
          <div className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
            Evidence References ({edgeData.evidence_refs?.length || 0})
          </div>
          <div className="space-y-1">
            {(edgeData.evidence_refs || []).length > 0 ? (
              (edgeData.evidence_refs || []).map((ref, idx) => {
                const isObj = typeof ref === "object" && ref !== null;
                const displayText = isObj
                  ? `${ref.report_id || "Report"}: "${ref.original_value || ref.normalized_value}" (${ref.source_ref || ref.source_level || "observed"})`
                  : String(ref);

                return (
                  <div
                    key={idx}
                    className="p-2.5 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs font-mono-code flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-white truncate text-[11px]">{displayText}</div>
                      {isObj && ref.reported_at && (
                        <div className="text-[10px] text-[#6b7280]">{formatDate(ref.reported_at)}</div>
                      )}
                    </div>
                    <button
                      onClick={() => copyToClipboard(displayText)}
                      className="text-[#6b7280] hover:text-white p-1 rounded hover:bg-white/10 shrink-0"
                      title="Copy reference"
                    >
                      {copiedText === displayText ? (
                        <Check className="w-3.5 h-3.5 text-[#9ed4b8]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="p-3 bg-white/[0.02] rounded-lg text-xs text-[#6b7280] font-mono-code">
                No explicit evidence reference recorded.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Node Selected - Report
  if (selectedNode && selectedNode.data?.type === "report") {
    const report = selectedNode.data;
    return (
      <div className="h-full flex flex-col overflow-y-auto p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#7cb4d8]" />
              <h3 className="text-xs font-semibold text-white uppercase tracking-wide">
                Report Inspection
              </h3>
            </div>
            <div className="text-sm font-semibold text-white mt-1">
              {report.report_id || report.label}
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded text-[#9aa1ad] hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Summary Card */}
        <div className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-2">
          <div className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
            Incident Summary
          </div>
          <p className="text-xs text-white leading-relaxed">
            {report.summary || "No narrative summary provided."}
          </p>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.04] text-xs font-mono-code text-[#9aa1ad]">
            <div>
              <span className="text-[#6b7280]">Source:</span>{" "}
              <strong className="text-white">{report.source_ref || "Unknown"}</strong>
            </div>
            <div>
              <span className="text-[#6b7280]">Date:</span>{" "}
              <strong className="text-white">{report.reported_at ? formatDate(report.reported_at) : "—"}</strong>
            </div>
          </div>
        </div>

        {/* Member Cluster */}
        {report.cluster_id && (
          <div className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
                Cluster Campaign
              </span>
              <button
                onClick={() => onSelectCluster?.(report.cluster_id)}
                className="text-xs text-[#7cb4d8] hover:underline font-mono-code flex items-center gap-1"
              >
                Inspect <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="font-mono-code text-xs text-white font-semibold">
              {report.cluster_id}
            </div>
          </div>
        )}

        {/* Indicators List */}
        <div className="space-y-1.5">
          <div className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
            Observed Indicators ({report.indicators?.length || report.indicator_count || 0})
          </div>
          <div className="space-y-1">
            {(report.indicators || []).map((ind, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-lg text-xs flex items-center justify-between"
              >
                <div className="space-y-0.5 min-w-0">
                  <Badge variant={ind.indicator_type || "default"} size="sm">
                    {ind.indicator_type}
                  </Badge>
                  <div className="font-mono-code font-semibold text-white text-[11px] pt-1 truncate">
                    {ind.normalized_value || ind.original_value}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Case 4: Node Selected - Indicator
  if (selectedNode && selectedNode.data?.type === "indicator") {
    const ind = selectedNode.data;
    const typeConfig = getIndicatorTypeInfo(ind.indicator_type);
    return (
      <div className="h-full flex flex-col overflow-y-auto p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#7cb4d8]" />
              <h3 className="text-xs font-semibold text-white uppercase tracking-wide">
                Indicator Analysis
              </h3>
            </div>
            <div className="text-sm font-semibold text-white mt-1 font-mono-code break-all">
              {ind.normalized_value || ind.label}
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded text-[#9aa1ad] hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Type & Status */}
        <div className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
              Classification
            </span>
            <Badge variant={ind.indicator_type} size="sm">
              {typeConfig.label}
            </Badge>
          </div>
          <div className="text-xs text-[#9aa1ad]">
            {ind.is_common ? (
              <span className="text-[#c4b8e8] flex items-center gap-1 font-mono-code">
                <AlertTriangle className="w-3.5 h-3.5 text-[#a594d6]" />
                Dampened (Excluded from automatic clustering)
              </span>
            ) : (
              <span className="text-[#9ed4b8] font-mono-code">
                Active linking indicator across reports
              </span>
            )}
          </div>
        </div>

        {/* Linked Reports */}
        <div className="space-y-1.5">
          <div className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
            Linked Reports ({ind.source_report_ids?.length || 1})
          </div>
          <div className="space-y-1">
            {(ind.source_report_ids || []).map((repId) => (
              <div
                key={repId}
                onClick={() => onSelectNode?.(`report:${repId}`)}
                className="p-2.5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] rounded-lg text-xs cursor-pointer transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#7cb4d8]" />
                  <span className="font-mono-code font-semibold text-[#a9cde6]">
                    {repId}
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#6b7280]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Case 5: Cluster Selected
  if (selectedCluster) {
    const tierConfig = getPriorityTierInfo(selectedCluster.priority_tier);

    return (
      <div className="h-full flex flex-col overflow-y-auto p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#7cb4d8]" />
              <h3 className="text-xs font-semibold text-[#7cb4d8] uppercase tracking-wide font-mono-code">
                Cluster Triage
              </h3>
            </div>
            <div className="text-sm font-semibold text-white mt-1 leading-snug">
              {selectedCluster.label || selectedCluster.cluster_id}
            </div>
            <div className="text-[11px] font-mono-code text-[#6b7280]">
              {selectedCluster.cluster_id}
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded text-[#9aa1ad] hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Priority Score & Tier */}
        <div className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
              Priority Score
            </span>
            <Badge variant={selectedCluster.priority_tier} size="sm">
              {tierConfig.label}
            </Badge>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-code tabular-nums text-white">
              {selectedCluster.priority_score}
            </span>
            <span className="text-xs text-[#6b7280]">/ 100</span>
          </div>
        </div>

        {/* Analyst Review Section */}
        <div className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#9aa1ad] uppercase tracking-wide font-mono-code">
              Analyst Review Decision
            </span>
            <Badge variant={selectedCluster.review_status} size="sm">
              {selectedCluster.review_status?.replace("_", " ")}
            </Badge>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <label className="text-[11px] text-[#9aa1ad] block mb-1">
                Status:
              </label>
              <select
                value={reviewStatus}
                onChange={(e) => setReviewStatus(e.target.value)}
                className="field text-xs py-1.5 cursor-pointer"
              >
                <option value="needs_review">Needs Review</option>
                <option value="confirmed">Confirmed</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-[#9aa1ad] block mb-1">
                Audit Note:
              </label>
              <textarea
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Document verification findings..."
                className="field text-xs p-2 resize-none font-mono-code text-[11px]"
              />
            </div>

            {reviewSuccess && (
              <div className="p-2 rounded bg-[#6fbf98]/10 border border-[#6fbf98]/20 text-xs text-[#9ed4b8] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                Review decision saved.
              </div>
            )}

            {reviewError && (
              <div className="p-2 rounded bg-[#e2727f]/10 border border-[#e2727f]/20 text-xs text-[#f0a3ab]">
                {reviewError}
              </div>
            )}

            <Button
              variant="primary"
              size="sm"
              loading={savingReview}
              onClick={handleSaveReview}
              className="w-full"
              icon={ShieldCheck}
            >
              Submit Decision
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
