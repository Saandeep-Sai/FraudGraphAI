import { INDICATOR_TYPES, REVIEW_STATUSES, PRIORITY_TIERS } from "./constants";

export function formatDate(isoString) {
  if (!isoString) return "—";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toISOString().replace("T", " ").replace(/\.\d+Z$/, " UTC");
  } catch {
    return isoString;
  }
}

export function formatShortDate(isoString) {
  if (!isoString) return "—";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return isoString;
  }
}

export function truncateMiddle(str, maxLen = 32) {
  if (!str) return "";
  if (str.length <= maxLen) return str;
  const charsToShow = maxLen - 3;
  const frontChars = Math.ceil(charsToShow / 2);
  const backChars = Math.floor(charsToShow / 2);
  return str.substr(0, frontChars) + "..." + str.substr(str.length - backChars);
}

export function getIndicatorTypeInfo(type) {
  const normalized = (type || "").toLowerCase().trim();
  return (
    INDICATOR_TYPES[normalized] || {
      label: type || "Indicator",
      color: "#94A3B8",
      bgClass: "bg-white/[0.04] text-slate-300 border-white/10",
      badgeClass: "bg-white/[0.06] text-slate-300 border-white/10",
      description: "Observed scam indicator",
    }
  );
}

export function getReviewStatusInfo(status) {
  const normalized = (status || "").toLowerCase().trim();
  return (
    REVIEW_STATUSES[normalized] || {
      label: status || "Needs Review",
      badgeClass: "bg-purple-500/15 text-purple-300 border-purple-400/30",
      dotClass: "bg-purple-400",
      description: "Status pending analyst verification",
    }
  );
}

export function getPriorityTierInfo(tier) {
  const normalized = (tier || "").toLowerCase().trim();
  return (
    PRIORITY_TIERS[normalized] || {
      label: tier ? `${tier.charAt(0).toUpperCase() + tier.slice(1)} Priority` : "Unranked",
      color: "#94A3B8",
      badgeClass: "bg-white/[0.06] text-slate-300 border-white/10",
      bgMuted: "bg-white/[0.02]",
    }
  );
}
