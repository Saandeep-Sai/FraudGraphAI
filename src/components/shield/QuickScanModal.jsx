"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  AlertTriangle,
  FileText,
  Zap,
  ExternalLink,
} from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { RISK_LEVELS } from "../../lib/constants";
import { useInvestigation } from "../../context/InvestigationContext";

const PRESET_URLS = [
  { label: "Known Scam Indicator", url: "https://scam-shop.test/offer" },
  { label: "Suspicious TLD", url: "https://crypto-doubler-reward.xyz/login" },
  { label: "Raw IP Host", url: "http://192.168.1.55/secure/update" },
];

export function QuickScanModal({ open, onClose }) {
  const { performUrlScan, scanning, scanError, selectNode } = useInvestigation();
  const [url, setUrl] = useState("");
  const [localResult, setLocalResult] = useState(null);
  const [localError, setLocalError] = useState(null);

  const handleScan = async (targetUrl = url) => {
    if (!targetUrl.trim()) return;
    setLocalError(null);
    try {
      const res = await performUrlScan(targetUrl.trim());
      setLocalResult(res);
    } catch (err) {
      setLocalError(err.message || "Scan failed");
    }
  };

  const handleSelectPreset = (presetUrl) => {
    setUrl(presetUrl);
    handleScan(presetUrl);
  };

  const riskInfo = localResult
    ? RISK_LEVELS[localResult.risk_level] || RISK_LEVELS.insufficient_data
    : null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Shield URL Threat Scan"
      subtitle="Evaluates heuristic domain patterns and checks against active cluster indicators."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Input Bar */}
        <div className="space-y-2.5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#9aa1ad]" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleScan()}
                placeholder="https://suspect-domain.test/checkout..."
                className="field pl-9 font-mono-code text-xs"
              />
            </div>
            <Button
              variant="primary"
              size="md"
              loading={scanning}
              onClick={() => handleScan()}
              icon={Zap}
            >
              Scan
            </Button>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-[#6b7280] font-mono-code">Sample targets:</span>
            {PRESET_URLS.map((preset, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectPreset(preset.url)}
                className="px-2 py-0.5 rounded text-[11px] font-mono-code bg-white/[0.04] hover:bg-white/[0.08] text-[#9aa1ad] hover:text-white transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error notice */}
        {(localError || scanError) && (
          <div className="p-3 bg-[#e2727f]/10 border border-[#e2727f]/20 rounded-xl text-xs text-[#f0a3ab] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{localError || scanError}</span>
          </div>
        )}

        {/* Scan Result */}
        {localResult && riskInfo && (
          <div className="space-y-3 pt-3 border-t border-white/[0.06]">
            {/* Header Score Card */}
            <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl flex items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={localResult.risk_level} size="sm">
                    {riskInfo.label}
                  </Badge>
                  <span className="text-[11px] font-mono-code text-[#9aa1ad]">
                    Score: {localResult.score}/100
                  </span>
                </div>
                <div className="text-xs font-semibold text-white leading-tight">
                  {localResult.verdict}
                </div>
              </div>

              <div className="w-12 h-12 rounded-xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-center font-mono-code font-bold text-lg tabular-nums text-white shrink-0">
                {localResult.score}
              </div>
            </div>

            {/* Matched Indicators in Dataset */}
            {localResult.known_indicator_matches && localResult.known_indicator_matches.length > 0 && (
              <div className="p-4 bg-[#e2727f]/10 border border-[#e2727f]/20 rounded-xl space-y-2">
                <div className="text-[11px] font-mono-code font-semibold uppercase text-[#f0a3ab] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Investigation Threat Match Found ({localResult.known_indicator_matches.length})
                </div>
                <div className="space-y-1">
                  {localResult.known_indicator_matches.map((match, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-black/40 rounded-lg border border-white/[0.08] text-xs flex items-center justify-between"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono-code uppercase text-[#9aa1ad]">
                          {match.indicator_type}:
                        </span>
                        <div className="font-mono-code font-semibold text-white break-all text-[11px]">
                          {match.normalized_value}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {match.report_ids?.map((rid) => (
                          <Link
                            key={rid}
                            href="/graph"
                            onClick={() => {
                              selectNode(`report:${rid}`);
                              onClose();
                            }}
                            className="px-2 py-0.5 rounded text-[10px] font-mono-code bg-white/[0.06] hover:bg-white/[0.1] text-white flex items-center gap-1"
                          >
                            <FileText className="w-3 h-3 text-[#7cb4d8]" />
                            {rid}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detected Risk Signals */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono-code uppercase font-semibold text-[#6b7280]">
                Detected Risk Signals ({localResult.reasons?.length || 0})
              </div>
              <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                {(localResult.reasons || []).map((reason, i) => (
                  <div
                    key={i}
                    className="p-2.5 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs flex items-start gap-2.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7cb4d8] shrink-0 mt-1.5" />
                    <div className="space-y-0.5">
                      <div className="text-[12px] font-medium text-white">
                        {reason.description}
                      </div>
                      <div className="text-[10px] font-mono-code text-[#6b7280]">
                        Source: {reason.source?.replace("_", " ")}
                        {reason.evidence_refs?.length > 0 && ` · Reports: ${reason.evidence_refs.join(", ")}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
              <span className="text-[10px] font-mono-code text-[#6b7280]">
                Scan ID: {localResult.scan_id}
              </span>
              <Link href="/shield" onClick={onClose}>
                <Button variant="secondary" size="sm" icon={ExternalLink}>
                  Full Shield Workbench
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
