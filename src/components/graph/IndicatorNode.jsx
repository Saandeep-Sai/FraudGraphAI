import React, { memo, useState } from "react";
import { Handle, Position } from "@xyflow/react";
import {
  Phone,
  Globe,
  Link as LinkIcon,
  CreditCard,
  AlertCircle,
  Users,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react";
import { getIndicatorTypeInfo } from "../../lib/formatters";

const TYPE_ICONS = {
  phone: Phone,
  domain: Globe,
  url: LinkIcon,
  payment: CreditCard,
};

function IndicatorNodeComponent({ data, selected }) {
  const isDimmed = data.isDimmed;
  const isHighlighted = data.isHighlighted;
  const isExpanded = data.isExpanded || selected;

  const [copied, setCopied] = useState(false);

  const indType = (data.indicator_type || "domain").toLowerCase();
  const typeConfig = getIndicatorTypeInfo(indType);
  const IconComponent = TYPE_ICONS[indType] || Globe;
  const reportCount = data.source_report_ids?.length || 1;

  const handleToggle = (e) => {
    e.stopPropagation();
    data.onToggleExpand?.(data.id);
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    const val = data.normalized_value || data.label;
    if (val) {
      navigator.clipboard?.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={`relative w-[270px] rounded-2xl bg-[#14171e]/90 backdrop-blur-2xl border text-xs shadow-xl select-none cursor-grab active:cursor-grabbing transition-all duration-300 ease-out ${
        isExpanded
          ? "border-[#6fbf98] ring-1 ring-[#6fbf98]/40 shadow-[0_8px_32px_-8px_rgba(111,191,152,0.25)] bg-[#181d27]"
          : "border-white/[0.08] hover:border-white/[0.2] hover:bg-[#181d27]/80"
      } ${
        isHighlighted ? "border-[#6fbf98]/80 scale-[1.01]" : ""
      } ${isDimmed ? "opacity-20 scale-95" : "opacity-100"}`}
    >
      {/* Pinned Left Handle */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: 24 }}
        className="w-2.5 h-2.5 !bg-[#6fbf98] !border-2 !border-[#14171e] transition-transform hover:scale-125"
      />

      {/* Header Bar */}
      <div
        onClick={handleToggle}
        className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.06] bg-white/[0.02] rounded-t-2xl cursor-grab active:cursor-grabbing hover:bg-white/[0.04] transition-colors"
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
            style={{
              backgroundColor: `${typeConfig.color}20`,
              color: typeConfig.color,
            }}
          >
            <IconComponent className="w-3.5 h-3.5" />
          </div>
          <div>
            <span
              className="text-[11px] font-semibold uppercase tracking-wide font-mono-code block leading-tight"
              style={{ color: typeConfig.color }}
            >
              {typeConfig.label}
            </span>
            {data.cluster_id && (
              <span className="text-[10px] text-[#9aa1ad] font-mono-code leading-none">
                {data.cluster_id.replace(/^cluster[_-]/, "Cluster-")}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-white/[0.06] text-[#eceef2] border border-white/[0.06]">
            {reportCount} {reportCount === 1 ? "report" : "reports"}
          </span>
          <button
            type="button"
            className="nodrag text-[#9aa1ad] hover:text-white p-0.5 rounded transition-transform duration-200 cursor-pointer"
            title={isExpanded ? "Collapse Node" : "Expand Node"}
          >
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#6fbf98]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-3.5 space-y-2.5">
        {/* Canonical normalized value */}
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/[0.04]">
          <span
            className="font-mono-code text-[12px] font-semibold text-white truncate"
            title={data.normalized_value || data.label}
          >
            {data.normalized_value || data.label}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="nodrag text-[#9aa1ad] hover:text-white p-1 rounded hover:bg-white/10 shrink-0 transition-colors cursor-pointer"
            title="Copy indicator value"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#6fbf98]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Common Indicator Notice */}
        {data.is_common && (
          <div className="flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-lg bg-[#a594d6]/10 text-[#c4b8e8] font-mono-code border border-[#a594d6]/20">
            <AlertCircle className="w-3 h-3 text-[#a594d6] shrink-0" />
            <span>Common Infrastructure · Excluded from Clustering</span>
          </div>
        )}

        {/* Collapsed Footer preview */}
        {!isExpanded && !data.is_common && (
          <div className="flex items-center justify-between text-[11px] text-[#6b7280] pt-1">
            <span className="font-mono-code text-[10px]">
              Active linking entity
            </span>
            <span className="text-[10px] text-[#6fbf98] font-sans font-medium">
              Click to expand →
            </span>
          </div>
        )}

        {/* Expanded Details Pane with Fluid Motion */}
        {isExpanded && (
          <div className="space-y-2.5 pt-2 border-t border-white/[0.06] animate-fade-up">
            {/* Raw Observed Variations */}
            {data.original_values && data.original_values.length > 0 && (
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-mono-code text-[#6b7280] tracking-wide block">
                  Observed Raw Variations
                </span>
                <div className="flex flex-wrap gap-1">
                  {data.original_values.map((val, i) => (
                    <span
                      key={i}
                      className="font-mono-code text-[10px] px-2 py-0.5 rounded bg-white/[0.04] text-[#eceef2] border border-white/[0.04]"
                    >
                      {val}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Linked Reports List */}
            {data.source_report_ids && data.source_report_ids.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[9px] uppercase font-mono-code text-[#6b7280] tracking-wide block">
                  Connected Scam Reports ({data.source_report_ids.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {data.source_report_ids.map((repId) => (
                    <span
                      key={repId}
                      className="inline-flex items-center gap-1 font-mono-code text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-[#7cb4d8] border border-white/[0.06] cursor-pointer transition-colors"
                    >
                      <FileText className="w-3 h-3" />
                      <span>{repId}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Action Footer */}
            <div className="flex items-center justify-between pt-1 text-[11px] font-mono-code">
              <span className="text-[10px] text-[#6b7280]">
                {data.is_common ? "Dampened Entity" : "Active Syndicate Link"}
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
        className="w-2.5 h-2.5 !bg-[#6fbf98] !border-2 !border-[#14171e] transition-transform hover:scale-125"
      />
    </div>
  );
}

export const IndicatorNode = memo(IndicatorNodeComponent);
