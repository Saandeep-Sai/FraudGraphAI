export const API_BASE_URL = "/api/backend";

export const INDICATOR_TYPES = {
  domain: {
    label: "Domain",
    color: "#a594d6",
    bgClass: "bg-[#a594d6]/10 text-[#c4b8e8]",
    badgeClass: "bg-[#a594d6]/15 text-[#c4b8e8]",
    description: "Suspicious website, hostname, or infrastructure host",
  },
  url: {
    label: "URL",
    color: "#7cb4d8",
    bgClass: "bg-[#7cb4d8]/10 text-[#a9cde6]",
    badgeClass: "bg-[#7cb4d8]/15 text-[#a9cde6]",
    description: "Specific destination path, phishing link, or landing page",
  },
  phone: {
    label: "Phone Number",
    color: "#6fbf98",
    bgClass: "bg-[#6fbf98]/10 text-[#9ed4b8]",
    badgeClass: "bg-[#6fbf98]/15 text-[#9ed4b8]",
    description: "Calling number, SMS sender, or WhatsApp contact",
  },
  payment: {
    label: "Payment ID",
    color: "#d6a65c",
    bgClass: "bg-[#d6a65c]/10 text-[#e6c38c]",
    badgeClass: "bg-[#d6a65c]/15 text-[#e6c38c]",
    description: "UPI VPA handle, wallet address, or synthetic account token",
  },
  payment_id: {
    label: "Payment ID",
    color: "#d6a65c",
    bgClass: "bg-[#d6a65c]/10 text-[#e6c38c]",
    badgeClass: "bg-[#d6a65c]/15 text-[#e6c38c]",
    description: "UPI VPA handle, wallet address, or synthetic account token",
  },
};

export const REVIEW_STATUSES = {
  needs_review: {
    label: "Needs Review",
    badgeClass: "bg-[#d6a65c]/15 text-[#e6c38c]",
    dotClass: "bg-[#d6a65c]",
    description: "Surfaced relationship requiring analyst triage and verification",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-[#6fbf98]/15 text-[#9ed4b8]",
    dotClass: "bg-[#6fbf98]",
    description: "Analyst verified that reports share substantive infrastructure",
  },
  dismissed: {
    label: "Dismissed",
    badgeClass: "bg-white/[0.05] text-[#9aa1ad]",
    dotClass: "bg-[#6b7280]",
    description: "Reviewed and assessed as coincidence, false positive, or public utility",
  },
};

export const PRIORITY_TIERS = {
  high: {
    label: "High Priority",
    color: "#e2727f",
    badgeClass: "bg-[#e2727f]/15 text-[#f0a3ab]",
    bgMuted: "bg-[#e2727f]/5",
  },
  medium: {
    label: "Medium Priority",
    color: "#d6a65c",
    badgeClass: "bg-[#d6a65c]/15 text-[#e6c38c]",
    bgMuted: "bg-[#d6a65c]/5",
  },
  low: {
    label: "Low Priority",
    color: "#6fbf98",
    badgeClass: "bg-[#6fbf98]/15 text-[#9ed4b8]",
    bgMuted: "bg-[#6fbf98]/5",
  },
};

export const RISK_LEVELS = {
  high_risk: {
    label: "High Risk",
    color: "#e2727f",
    badgeClass: "bg-[#e2727f]/15 text-[#f0a3ab]",
    description: "Strong scam indicators detected (score ≥ 60)",
  },
  suspicious: {
    label: "Suspicious",
    color: "#d6a65c",
    badgeClass: "bg-[#d6a65c]/15 text-[#e6c38c]",
    description: "Moderate risk signals or known indicator match (score ≥ 30)",
  },
  no_strong_risk_detected: {
    label: "No Strong Risk Detected",
    color: "#6fbf98",
    badgeClass: "bg-[#6fbf98]/15 text-[#9ed4b8]",
    description: "Some minor signals but nothing definitive (score 1–29)",
  },
  insufficient_data: {
    label: "Insufficient Data",
    color: "#9aa1ad",
    badgeClass: "bg-white/[0.05] text-[#9aa1ad]",
    description: "Could not evaluate or extract sufficient text / form signals (score 0)",
  },
};

export const MODEL_STATUSES = {
  used: {
    label: "Ollama Model Reasoning",
    badgeClass: "bg-[#a594d6]/15 text-[#c4b8e8]",
    description: "Ollama model evaluated semantic page signals",
  },
  not_configured: {
    label: "Deterministic Only",
    badgeClass: "bg-white/[0.05] text-[#9aa1ad]",
    description: "Ollama not configured; assessment purely rule-based",
  },
  failed: {
    label: "Model Unavailable",
    badgeClass: "bg-[#e2727f]/15 text-[#f0a3ab]",
    description: "Ollama request failed; fell back to rule-based analysis",
  },
  not_used: {
    label: "Rule-Based Analysis",
    badgeClass: "bg-white/[0.05] text-[#9aa1ad]",
    description: "No model required for fast URL pattern triage",
  },
};
