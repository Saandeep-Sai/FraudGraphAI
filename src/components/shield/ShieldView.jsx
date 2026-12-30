"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Globe,
  FileCode2,
  AlertTriangle,
  Zap,
  ArrowRight,
  FileText,
  Sparkles,
} from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { RISK_LEVELS, MODEL_STATUSES } from "../../lib/constants";
import { useInvestigation } from "../../context/InvestigationContext";

const SAMPLE_URL_PRESETS = [
  {
    name: "Dataset Match (Scam Shop)",
    url: "https://scam-shop.test/offer",
    desc: "Domain listed in active investigation report R-101",
  },
  {
    name: "Suspicious TLD + Doubler",
    url: "https://crypto-doubler-guaranteed.xyz/invest",
    desc: "High-risk .xyz TLD with predatory financial promises",
  },
  {
    name: "Raw IP Host + Login",
    url: "http://192.168.1.100/secure-login/verify",
    desc: "Numerical IP host attempting credential harvesting",
  },
  {
    name: "Clean Authority URL",
    url: "https://example.com",
    desc: "Standard benign domain without threat markers",
  },
];

const SAMPLE_PAGE_PRESETS = [
  {
    name: "Crypto Doubler Campaign",
    url: "https://invest-now-guaranteed.test/double-btc",
    page_title: "Double Your Bitcoin Today — Guaranteed 300% Returns",
    visible_text:
      "Act now! Limited time opportunity. Guaranteed 300% returns within 24 hours. Send crypto or UPI payment immediately to secure allocation before account deadline expires.",
    links: [
      { text: "Invest Now", url: "https://invest-now-guaranteed.test/pay" },
      { text: "Terms", url: "https://invest-now-guaranteed.test/terms" },
    ],
    forms: [
      {
        action_url: "https://invest-now-guaranteed.test/submit",
        method: "POST",
        field_types: ["email", "password", "card_number", "cvv"],
      },
    ],
  },
  {
    name: "Bank Impersonation KYC",
    url: "https://bank-kyc-update-portal.top/verify",
    page_title: "Urgent Security Verification Notice",
    visible_text:
      "Your banking profile has been temporarily restricted due to missing KYC documents. Update immediately within 12 hours or your account will be permanently suspended.",
    links: [
      { text: "Resolve Restriction", url: "https://bank-kyc-update-portal.top/auth" },
    ],
    forms: [
      {
        action_url: "https://bank-kyc-update-portal.top/auth",
        method: "POST",
        field_types: ["account_number", "password", "otp", "pin"],
      },
    ],
  },
];

export function ShieldView() {
  const {
    performUrlScan,
    performPageScan,
    activeScanResult,
    scanning,
    scanError,
    selectNode,
  } = useInvestigation();

  const [activeTab, setActiveTab] = useState("url"); // 'url' | 'page'

  // URL Scan Form
  const [urlInput, setUrlInput] = useState("https://scam-shop.test/offer");

  // Page Scan Form
  const [pageUrl, setPageUrl] = useState(SAMPLE_PAGE_PRESETS[0].url);
  const [pageTitle, setPageTitle] = useState(SAMPLE_PAGE_PRESETS[0].page_title);
  const [visibleText, setVisibleText] = useState(SAMPLE_PAGE_PRESETS[0].visible_text);
  const [linksText, setLinksText] = useState(
    JSON.stringify(SAMPLE_PAGE_PRESETS[0].links, null, 2)
  );
  const [formsText, setFormsText] = useState(
    JSON.stringify(SAMPLE_PAGE_PRESETS[0].forms, null, 2)
  );

  const [localError, setLocalError] = useState(null);

  const handleUrlSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!urlInput.trim()) return;
    setLocalError(null);
    try {
      await performUrlScan(urlInput.trim());
    } catch (err) {
      setLocalError(err.message || "Failed to execute URL scan");
    }
  };

  const handlePageSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!pageUrl.trim()) return;
    setLocalError(null);

    let parsedLinks = [];
    let parsedForms = [];

    try {
      if (linksText.trim()) parsedLinks = JSON.parse(linksText);
    } catch {
      setLocalError("Invalid JSON in Links field");
      return;
    }

    try {
      if (formsText.trim()) parsedForms = JSON.parse(formsText);
    } catch {
      setLocalError("Invalid JSON in Forms field");
      return;
    }

    try {
      await performPageScan({
        url: pageUrl.trim(),
        page_title: pageTitle.trim(),
        visible_text: visibleText.trim(),
        links: parsedLinks,
        forms: parsedForms,
      });
    } catch (err) {
      setLocalError(err.message || "Failed to execute Page scan");
    }
  };

  const loadUrlPreset = (preset) => {
    setUrlInput(preset.url);
    performUrlScan(preset.url);
  };

  const loadPagePreset = (preset) => {
    setPageUrl(preset.url);
    setPageTitle(preset.page_title);
    setVisibleText(preset.visible_text);
    setLinksText(JSON.stringify(preset.links, null, 2));
    setFormsText(JSON.stringify(preset.forms, null, 2));
  };

  const riskInfo = activeScanResult
    ? RISK_LEVELS[activeScanResult.risk_level] || RISK_LEVELS.insufficient_data
    : null;

  const modelInfo = activeScanResult
    ? MODEL_STATUSES[activeScanResult.model_status] || MODEL_STATUSES.not_used
    : null;

  // Group reasons by source
  const groupedReasons = (activeScanResult?.reasons || []).reduce((acc, reason) => {
    const src = reason.source || "other";
    if (!acc[src]) acc[src] = [];
    acc[src].push(reason);
    return acc;
  }, {});

  return (
    <div className="h-full overflow-y-auto p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-white">
              Shield Threat Scanner
            </h2>
            <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-white/[0.05] text-[#9aa1ad]">
              Heuristic + Model Analysis
            </span>
          </div>
          <p className="text-[13px] text-[#9aa1ad] max-w-2xl leading-relaxed">
            Audit URLs and web content against active scam cluster intelligence and domain risk patterns.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1 p-1 bg-white/[0.04] border border-white/[0.06] rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab("url")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === "url"
                ? "bg-white/[0.1] text-white font-semibold"
                : "text-[#9aa1ad] hover:text-white"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            URL Fast Scan
          </button>
          <button
            onClick={() => setActiveTab("page")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === "page"
                ? "bg-[#a594d6]/20 border border-[#a594d6]/40 text-white font-semibold shadow-sm"
                : "text-[#9aa1ad] hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#a594d6]" />
            Deep Content Scan (AI Model)
          </button>
        </div>
      </div>

      {/* Main Grid: Input on Left, Results on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inspection Controls */}
        <div className="lg:col-span-5 space-y-4">
          {activeTab === "url" ? (
            /* URL Scan Form */
            <div className="glass-card p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#7cb4d8]" />
                  Target URL
                </span>
                <span className="text-[11px] font-mono-code text-[#6b7280]">
                  POST /scan/url
                </span>
              </div>

              <form onSubmit={handleUrlSubmit} className="space-y-3">
                <div>
                  <label className="text-[12px] text-[#9aa1ad] block mb-1">
                    Destination URL (http:// or https://)
                  </label>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://suspect-domain.test/path"
                    className="field font-mono-code text-xs"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={scanning}
                  className="w-full"
                  icon={Zap}
                >
                  Analyze Target URL
                </Button>
              </form>

              {/* URL Sample Presets */}
              <div className="space-y-2 pt-3 border-t border-white/[0.06]">
                <span className="text-[11px] font-medium text-[#9aa1ad] uppercase tracking-wide block">
                  Sample Scenarios
                </span>
                <div className="space-y-1.5">
                  {SAMPLE_URL_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => loadUrlPreset(p)}
                      className="w-full p-3 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] rounded-xl text-left transition-colors flex items-center justify-between group"
                    >
                      <div className="space-y-0.5 min-w-0 pr-2">
                        <div className="text-xs font-semibold text-white group-hover:text-[#a9cde6] truncate">
                          {p.name}
                        </div>
                        <div className="text-[11px] font-mono-code text-[#6b7280] truncate">
                          {p.url}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#6b7280] group-hover:text-white shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Deep Page Content Scan Form */
            <div className="glass-card p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-1.5">
                  <FileCode2 className="w-4 h-4 text-[#7cb4d8]" />
                  Page Payload
                </span>
                <span className="text-[11px] font-mono-code text-[#6b7280]">
                  POST /scan/page
                </span>
              </div>

              <div className="flex gap-1.5 flex-wrap">
                <span className="text-[11px] text-[#6b7280] font-mono-code">Presets:</span>
                {SAMPLE_PAGE_PRESETS.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => loadPagePreset(p)}
                    className="px-2 py-0.5 rounded text-[11px] font-mono-code bg-white/[0.04] hover:bg-white/[0.08] text-[#9aa1ad] hover:text-white"
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <form onSubmit={handlePageSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="text-[11px] text-[#9aa1ad] block mb-1">Target URL</label>
                  <input
                    type="url"
                    value={pageUrl}
                    onChange={(e) => setPageUrl(e.target.value)}
                    className="field font-mono-code text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[#9aa1ad] block mb-1">Page HTML Title</label>
                  <input
                    type="text"
                    value={pageTitle}
                    onChange={(e) => setPageTitle(e.target.value)}
                    placeholder="e.g. Double Your Bitcoin Today"
                    className="field text-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[#9aa1ad] block mb-1">Visible Text Content</label>
                  <textarea
                    rows={4}
                    value={visibleText}
                    onChange={(e) => setVisibleText(e.target.value)}
                    placeholder="Extracted body text..."
                    className="field text-xs resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-[#9aa1ad] block mb-1 font-mono-code">
                      Forms Meta (JSON)
                    </label>
                    <textarea
                      rows={3}
                      value={formsText}
                      onChange={(e) => setFormsText(e.target.value)}
                      className="field font-mono-code text-[11px] resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#9aa1ad] block mb-1 font-mono-code">
                      Links Meta (JSON)
                    </label>
                    <textarea
                      rows={3}
                      value={linksText}
                      onChange={(e) => setLinksText(e.target.value)}
                      className="field font-mono-code text-[11px] resize-none"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={scanning}
                  className="w-full"
                  icon={Sparkles}
                >
                  Execute Content Audit
                </Button>
              </form>
            </div>
          )}

          {/* Errors */}
          {(localError || scanError) && (
            <div className="p-3.5 bg-[#e2727f]/10 border border-[#e2727f]/20 rounded-xl text-xs text-[#f0a3ab] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{localError || scanError}</span>
            </div>
          )}
        </div>

        {/* Right Column: Scan Results Output */}
        <div className="lg:col-span-7 space-y-4">
          {activeScanResult ? (
            <div className="space-y-4">
              {/* Verdict Header Card */}
              <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={activeScanResult.risk_level} size="sm">
                        {riskInfo?.label || activeScanResult.risk_level}
                      </Badge>
                      <span className="text-xs px-2 py-0.5 rounded bg-white/[0.04] text-[#9aa1ad] font-mono-code">
                        Stage: {activeScanResult.scan_stage?.toUpperCase()}
                      </span>
                      {activeScanResult.model_status === "used" ? (
                        <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#a594d6]/20 border border-[#a594d6]/40 text-[#c4b8e8] font-mono-code font-medium flex items-center gap-1.5 shadow-sm">
                          <Sparkles className="w-3 h-3 text-[#a594d6]" />
                          Ollama Gemma 4 Active
                        </span>
                      ) : activeScanResult.model_status === "not_configured" ? (
                        <span className="text-xs px-2 py-0.5 rounded bg-white/[0.04] text-[#9aa1ad] font-mono-code">
                          Deterministic Only (No Ollama Key)
                        </span>
                      ) : activeScanResult.model_status === "failed" ? (
                        <span className="text-xs px-2 py-0.5 rounded bg-[#e2727f]/15 text-[#f0a3ab] font-mono-code">
                          Model Call Failed
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded bg-white/[0.04] text-[#9aa1ad] font-mono-code">
                          Rule-Based Heuristics
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-white leading-snug">
                      {activeScanResult.verdict}
                    </h3>
                    <div className="text-[11px] font-mono-code text-[#6b7280] break-all">
                      {activeScanResult.url}
                    </div>
                  </div>

                  {/* Score Box */}
                  <div className="w-16 h-16 rounded-xl border border-white/[0.08] bg-white/[0.02] flex flex-col items-center justify-center font-mono-code shrink-0">
                    <span className="text-2xl font-bold tabular-nums text-white">
                      {activeScanResult.score}
                    </span>
                    <span className="text-[10px] text-[#6b7280] uppercase">
                      / 100
                    </span>
                  </div>
                </div>

                {/* Limitations */}
                {activeScanResult.limitations && activeScanResult.limitations.length > 0 && (
                  <div className="p-3 bg-white/[0.02] rounded-xl border border-white/[0.06] text-[11px] text-[#9aa1ad] space-y-1">
                    <span className="font-mono-code uppercase font-semibold text-[#6b7280]">
                      Assessment Notes:
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 text-[#9aa1ad]">
                      {activeScanResult.limitations.map((lim, idx) => (
                        <li key={idx}>{lim}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Matched Investigation Indicators */}
              {activeScanResult.known_indicator_matches &&
                activeScanResult.known_indicator_matches.length > 0 && (
                  <div className="p-6 bg-[#e2727f]/10 border border-[#e2727f]/20 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#f0a3ab] flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Investigation Threat Matches ({activeScanResult.known_indicator_matches.length})
                      </span>
                    </div>

                    <div className="space-y-2">
                      {activeScanResult.known_indicator_matches.map((match, i) => (
                        <div
                          key={i}
                          className="p-3 bg-black/40 rounded-xl border border-white/[0.08] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-mono-code uppercase text-[#9aa1ad]">
                              {match.indicator_type}:
                            </span>
                            <div className="font-mono-code font-bold text-white break-all">
                              {match.normalized_value}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {match.report_ids?.map((rid) => (
                              <Link
                                key={rid}
                                href="/graph"
                                onClick={() => selectNode(`report:${rid}`)}
                                className="px-2 py-0.5 rounded text-[11px] font-mono-code bg-white/[0.06] hover:bg-white/[0.1] text-white flex items-center gap-1"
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

              {/* Detected Heuristics / Signals */}
              <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-white uppercase tracking-wide">
                    Signal Breakdown ({activeScanResult.reasons?.length || 0})
                  </div>
                  <span className="text-[11px] font-mono-code text-[#9aa1ad]">
                    Risk Score: {activeScanResult.score}/100
                  </span>
                </div>

                <div className="space-y-3">
                  {Object.entries(groupedReasons).map(([src, reasons]) => {
                    const isModel = src === "model_analysis";
                    return (
                      <div key={src} className="space-y-1.5">
                        <div
                          className={`text-[11px] font-mono-code uppercase tracking-wide font-medium flex items-center gap-1.5 ${
                            isModel ? "text-[#c4b8e8]" : "text-[#6b7280]"
                          }`}
                        >
                          {isModel && <Sparkles className="w-3 h-3 text-[#a594d6]" />}
                          Source: {isModel ? "AI Model Reasoning (Ollama Gemma 4)" : src.replace("_", " ")} ({reasons.length})
                        </div>
                        <div className="space-y-1.5">
                          {reasons.map((r, idx) => (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl text-xs space-y-1 border ${
                                isModel
                                  ? "bg-[#a594d6]/[0.06] border-[#a594d6]/30 shadow-sm"
                                  : "bg-white/[0.02] border-white/[0.06]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-white flex items-center gap-2">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                      isModel ? "bg-[#a594d6]" : "bg-[#7cb4d8]"
                                    }`}
                                  />
                                  {r.signal ? r.signal.replace(/_/g, " ").toUpperCase() : r.description}
                                </span>
                              {r.severity && (
                                <span className="text-[10px] font-mono-code uppercase px-1.5 py-0.2 rounded bg-white/[0.06] text-[#9aa1ad]">
                                  {r.severity}
                                </span>
                              )}
                            </div>
                            <div className="text-[12px] text-[#eceef2] pl-3.5">
                              {r.description}
                            </div>
                            {r.evidence_refs && r.evidence_refs.length > 0 && (
                              <div className="text-[11px] font-mono-code text-[#6b7280] pl-3.5">
                                Referenced Reports: {r.evidence_refs.join(", ")}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>
            </div>
          ) : (
            /* Empty State */
            <div className="glass-card p-12 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#9aa1ad]">
                <ShieldAlert className="w-6 h-6 text-[#7cb4d8]" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-white">No Active Scan</h4>
                <p className="text-xs max-w-sm text-[#9aa1ad]">
                  Enter a suspicious URL or page content on the left, or choose a benchmark scenario to run a live threat evaluation.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
