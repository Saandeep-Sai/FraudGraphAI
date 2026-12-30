import React, { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import {
  FileText,
  Clock,
  ChevronDown,
  ChevronUp,
  Layers,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";
import { formatShortDate } from "../../lib/formatters";

function ReportNodeComponent({ data, selected }) {
  const isDimmed = data.isDimmed;
  const isHighlighted = data.isHighlighted;
  const isExpanded = data.isExpanded || selected;

  const handleToggle = (e) => {
    e.stopPropagation();
    data.onToggleExpand?.(data.id);
  };

  const indicatorCount =
    data.indicator_count ?? data.indicators?.length ?? data.connectedCount ?? 0;

  return (
    <div
      className={`relative w-[270px] rounded-2xl bg-[#14171e]/90 backdrop-blur-2xl border text-xs shadow-xl select-none cursor-grab active:cursor-grabbing transition-all duration-300 ease-out ${
        isExpanded
          ? "border-[#7cb4d8] ring-1 ring-[#7cb4d8]/40 shadow-[0_8px_32px_-8px_rgba(124,180,216,0.25)] bg-[#181d27]"
          : "border-white/[0.08] hover:border-white/[0.2] hover:bg-[#181d27]/80"
      } ${
        isHighlighted ? "border-[#7cb4d8]/80 scale-[1.01]" : ""
      } ${isDimmed ? "opacity-20 scale-95" : "opacity-100"}`}
    >
      {/* Pinned Left Handle */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: 24 }}
        className="w-2.5 h-2.5 !bg-[#7cb4d8] !border-2 !border-[#14171e] transition-transform hover:scale-125"
      />

      {/* Header Bar */}
      <div
        onClick={handleToggle}
        className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.06] bg-white/[0.02] rounded-t-2xl cursor-grab active:cursor-grabbing hover:bg-white/[0.04] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-[#7cb4d8]/15 border border-[#7cb4d8]/30 flex items-center justify-center text-[#7cb4d8] shrink-0">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-white font-mono-code text-[12px] truncate">
              {data.report_id || data.label}
            </div>
            {data.cluster_id && (
              <div className="text-[10px] text-[#9aa1ad] font-mono-code leading-none mt-0.5">
                {data.cluster_id.replace(/^cluster[_-]/, "Cluster-")}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-white/[0.06] text-[#eceef2] border border-white/[0.06]">
            {indicatorCount} {indicatorCount === 1 ? "link" : "links"}
          </span>
          <button
            type="button"
            className="nodrag text-[#9aa1ad] hover:text-white p-0.5 rounded transition-transform duration-200 cursor-pointer"
            title={isExpanded ? "Collapse Node" : "Expand Node"}
          >
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#7cb4d8]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-3.5 space-y-2.5">
        {/* Summary text */}
        <p
          className={`text-[12px] text-[#eceef2] leading-relaxed transition-all duration-300 ${
            isExpanded ? "line-clamp-none" : "line-clamp-2 text-[#9aa1ad]"
          }`}
        >
          {data.summary || "No incident narrative recorded."}
        </p>

        {/* Collapsed Footer preview */}
        {!isExpanded && (
          <div className="flex items-center justify-between text-[11px] text-[#6b7280] pt-2 border-t border-white/[0.04] font-mono-code">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#6b7280]" />
              <span>{data.reported_at ? formatShortDate(data.reported_at) : "—"}</span>
            </div>
            <span className="text-[10px] text-[#7cb4d8] font-sans font-medium">
              Click to expand →
            </span>
          </div>
        )}

        {/* Expanded Details Pane with Fluid Motion */}
        {isExpanded && (
          <div className="space-y-2.5 pt-2 border-t border-white/[0.06] animate-fade-up">
            {/* Metadata Tags */}
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono-code">
              <div className="p-2 bg-white/[0.02] border border-white/[0.04] rounded-lg">
                <span className="text-[#6b7280] block text-[9px] uppercase">Source Reference</span>
                <span className="text-white truncate block mt-0.5 font-medium">
                  {data.source_ref || "Unknown"}
                </span>
              </div>
              <div className="p-2 bg-white/[0.02] border border-white/[0.04] rounded-lg">
                <span className="text-[#6b7280] block text-[9px] uppercase">Incident Date</span>
                <span className="text-white truncate block mt-0.5 font-medium">
                  {data.reported_at ? formatShortDate(data.reported_at) : "—"}
                </span>
              </div>
            </div>

            {/* Connected Indicators Chips if available */}
            {data.connectedIndicators && data.connectedIndicators.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[10px] font-mono-code text-[#6b7280] uppercase tracking-wide flex items-center justify-between">
                  <span>Linked Entities ({data.connectedIndicators.length})</span>
                  <span className="text-[#7cb4d8]">Active Flow</span>
                </div>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                  {data.connectedIndicators.map((ind, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 text-[10px] font-mono-code px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[#eceef2]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7cb4d8]" />
                      <span className="truncate max-w-[140px]">
                        {ind.normalized_value || ind.label || ind.id}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Action Buttons */}
            <div className="flex items-center justify-between pt-1 text-[11px] font-mono-code">
              <span className="text-[10px] text-[#6b7280]">
                Connected to {indicatorCount} entities
              </span>
              <button
                type="button"
                onClick={handleToggle}
                className="nodrag text-[11px] text-[#9aa1ad] hover:text-white px-2 py-1 rounded bg-white/[0.04] hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                Collapse
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pinned Right Handle */}
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: 24 }}
        className="w-2.5 h-2.5 !bg-[#7cb4d8] !border-2 !border-[#14171e] transition-transform hover:scale-125"
      />
    </div>
  );
}

export const ReportNode = memo(ReportNodeComponent);
