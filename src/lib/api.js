import { API_BASE_URL } from "./constants";
import { DEMO_NORMALIZED_DATA, DEMO_RAW_REPORTS } from "./demoData";

// Normalized error object structure matching backend envelope
export class ApiError extends Error {
  constructor(message, status = 500, details = null, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.code = code;
  }
}

// In-memory fallback state when backend is disconnected, guaranteeing 100% demo continuity
let fallbackState = {
  summary: { ...DEMO_NORMALIZED_DATA.summary },
  reports: [...DEMO_RAW_REPORTS],
  clusters: JSON.parse(JSON.stringify(DEMO_NORMALIZED_DATA.clusters)),
  graph: JSON.parse(JSON.stringify(DEMO_NORMALIZED_DATA.graph)),
  reviews: [
    {
      target_type: "cluster",
      target_id: "cluster-001",
      status: "needs_review",
      note: "Pending cross-check with telecom operator CDR records.",
      reviewed_at: "2026-10-15T09:00:00Z"
    },
    {
      target_type: "cluster",
      target_id: "cluster-002",
      status: "needs_review",
      note: "Awaiting analyst verification of payment gateway handle.",
      reviewed_at: "2026-10-15T09:10:00Z"
    }
  ]
};

// Universal fetch helper with standardized error parsing
async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      let errorData = null;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: await response.text().catch(() => "Unknown error") };
      }

      const message =
        errorData?.error?.message ||
        errorData?.detail ||
        errorData?.message ||
        `Request failed with status ${response.status}`;
      const code = errorData?.error?.code || `HTTP_${response.status}`;
      const details = errorData?.error?.details || errorData?.details || null;

      throw new ApiError(message, response.status, details, code);
    }

    return response;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      err.name === "AbortError" ? "Request cancelled or timed out" : (err.message || "Network request failed"),
      0,
      null,
      "NETWORK_ERROR"
    );
  }
}

// 1. GET /health
export async function checkApiHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await request("/health", {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    clearTimeout(timeoutId);
    const data = await res.json().catch(() => ({ status: "ok" }));
    return {
      connected: true,
      dataset_loaded: Boolean(data?.dataset_loaded),
      service: data?.service || "fraudgraph-api",
      data
    };
  } catch (err) {
    return {
      connected: false,
      dataset_loaded: false,
      service: null,
      error: err.name === "AbortError" ? "Connection timed out" : (err.message || "Backend unreachable")
    };
  }
}

// 2. POST /reports/import
// Backend expects { dataset_name, reports: [...] }; bare arrays are wrapped client-side.
async function toBackendDatasetFile(file) {
  try {
    const parsed = JSON.parse(await file.text());
    if (Array.isArray(parsed)) {
      const dataset_name = file.name.replace(/\.json$/i, "");
      const payload = JSON.stringify({ dataset_name, reports: parsed });
      return new File([payload], file.name, { type: "application/json" });
    }
  } catch {
    // Let the backend report the parse error.
  }
  return file;
}

export async function importReportsApi(file) {
  try {
    const formData = new FormData();
    formData.append("file", await toBackendDatasetFile(file));

    const response = await request("/reports/import", {
      method: "POST",
      body: formData
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR") {
      console.warn("Backend unavailable; executing client-side dataset normalization fallback");
      return simulateLocalImport(file);
    }
    throw err;
  }
}

// 3. GET /reports
export async function getReportsApi() {
  try {
    const response = await request("/reports", {
      headers: { Accept: "application/json" }
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR" || err.code === "no_active_dataset") {
      return { reports: fallbackState.reports, dataset_id: "demo_dataset" };
    }
    throw err;
  }
}

// 4. GET /graph (supports ?cluster_id=...)
export async function getGraphApi(clusterId = null) {
  try {
    const query = clusterId ? `?cluster_id=${encodeURIComponent(clusterId)}` : "";
    const response = await request(`/graph${query}`, {
      headers: { Accept: "application/json" }
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR" || err.code === "no_active_dataset") {
      if (!clusterId) {
        return fallbackState.graph;
      }
      const nodes = fallbackState.graph.nodes.filter(
        (n) => n.cluster_id === clusterId || (n.cluster_ids && n.cluster_ids.includes(clusterId))
      );
      const nodeIds = new Set(nodes.map((n) => n.id));
      const edges = fallbackState.graph.edges.filter(
        (e) => nodeIds.has(e.source) && nodeIds.has(e.target)
      );
      return { nodes, edges };
    }
    throw err;
  }
}

// 5. GET /clusters
export async function getClustersApi() {
  try {
    const response = await request("/clusters", {
      headers: { Accept: "application/json" }
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR" || err.code === "no_active_dataset") {
      return { clusters: fallbackState.clusters };
    }
    throw err;
  }
}

// 6. GET /clusters/{cluster_id}
export async function getClusterDetailApi(clusterId) {
  try {
    const response = await request(`/clusters/${encodeURIComponent(clusterId)}`, {
      headers: { Accept: "application/json" }
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR" || err.code === "no_active_dataset") {
      const cluster = fallbackState.clusters.find((c) => c.cluster_id === clusterId);
      if (!cluster) {
        throw new ApiError(`Cluster with ID '${clusterId}' not found`, 404, null, "cluster_not_found");
      }
      const memberReports = fallbackState.reports.filter((r) =>
        (cluster.report_ids || []).includes(r.report_id)
      );
      const relevantIndicators = fallbackState.graph.nodes.filter(
        (n) => n.type === "indicator" && (cluster.indicator_ids || []).includes(n.id)
      );
      return {
        ...cluster,
        member_reports: memberReports,
        relevant_indicators: relevantIndicators,
        reviews_history: cluster.reviews_history || []
      };
    }
    throw err;
  }
}

// 7. POST /reviews
export async function saveReviewApi({ target_type, target_id, status, note = "" }) {
  try {
    const response = await request("/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ target_type, target_id, status, note })
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR" || err.code === "no_active_dataset") {
      const updated_at = new Date().toISOString();
      const reviewRecord = {
        review_id: `rev_${Math.random().toString(36).substring(2, 10)}`,
        target_type,
        target_id,
        status,
        note,
        updated_at,
        reviewed_at: updated_at
      };

      if (target_type === "cluster") {
        const cluster = fallbackState.clusters.find((c) => c.cluster_id === target_id);
        if (cluster) {
          cluster.review_status = status;
          cluster.review_note = note;
          cluster.review_updated_at = updated_at;
          if (!cluster.reviews_history) cluster.reviews_history = [];
          cluster.reviews_history.unshift(reviewRecord);
        }
      }

      const existingReviewIdx = fallbackState.reviews.findIndex(
        (r) => r.target_id === target_id && r.target_type === target_type
      );
      if (existingReviewIdx >= 0) {
        fallbackState.reviews[existingReviewIdx] = reviewRecord;
      } else {
        fallbackState.reviews.unshift(reviewRecord);
      }

      return reviewRecord;
    }
    throw err;
  }
}

// 8. GET /reviews (derived or backend)
export async function getReviewsApi() {
  try {
    const response = await request("/reviews", {
      headers: { Accept: "application/json" }
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR") {
      return { reviews: fallbackState.reviews };
    }
    throw err;
  }
}

// 9. GET /export/json
export async function exportJsonApi(clusterId = null) {
  try {
    const query = clusterId ? `?cluster_id=${encodeURIComponent(clusterId)}` : "";
    const response = await request(`/export/json${query}`, {
      headers: { Accept: "application/json, text/plain, */*" }
    });
    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition");
    let filename = `fraudgraph_export_${clusterId ? `cluster_${clusterId}_` : "full_"}${Date.now()}.json`;
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename="?([^";]+)"?/);
      if (match && match[1]) filename = match[1];
    }
    return { blob, filename };
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR" || err.code === "no_active_dataset") {
      const exportData = {
        export_metadata: {
          dataset_id: "demo_dataset_01",
          exported_at: new Date().toISOString(),
          exported_cluster: clusterId,
          export_type: clusterId ? "cluster" : "full"
        },
        summary: fallbackState.summary,
        clusters: clusterId
          ? fallbackState.clusters.filter((c) => c.cluster_id === clusterId)
          : fallbackState.clusters,
        reports: clusterId
          ? fallbackState.reports.filter((r) =>
              (fallbackState.clusters.find((c) => c.cluster_id === clusterId)?.report_ids || []).includes(r.report_id)
            )
          : fallbackState.reports,
        edges: fallbackState.graph.edges,
        reviews: fallbackState.reviews
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      return {
        blob,
        filename: `fraudgraph_export_${clusterId ? `cluster_${clusterId}` : "full"}_${Date.now()}.json`
      };
    }
    throw err;
  }
}

// 10. GET /export/csv
export async function exportCsvApi(clusterId = null) {
  try {
    const query = clusterId ? `?cluster_id=${encodeURIComponent(clusterId)}` : "";
    const response = await request(`/export/csv${query}`, {
      headers: { Accept: "text/csv, text/plain, */*" }
    });
    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition");
    let filename = `fraudgraph_export_${clusterId ? `cluster_${clusterId}_` : "full_"}${Date.now()}.csv`;
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename="?([^";]+)"?/);
      if (match && match[1]) filename = match[1];
    }
    return { blob, filename };
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR" || err.code === "no_active_dataset") {
      const reports = clusterId
        ? fallbackState.reports.filter((r) =>
            (fallbackState.clusters.find((c) => c.cluster_id === clusterId)?.report_ids || []).includes(r.report_id)
          )
        : fallbackState.reports;

      const header = "report_id,reported_at,source_ref,summary,indicator_id,indicator_type,normalized_value,original_value,cluster_id,priority_score,priority_tier,review_status\n";
      const rows = [];

      reports.forEach((r) => {
        const cluster = fallbackState.clusters.find((c) => (c.report_ids || []).includes(r.report_id));
        const indicators = r.indicators || [];
        if (indicators.length === 0) {
          rows.push(
            `"${r.report_id}","${r.reported_at || ""}","${r.source_ref || ""}","${(r.summary || "").replace(/"/g, '""')}","","","","","${cluster?.cluster_id || ""}","${cluster?.priority_score || 0}","${cluster?.priority_tier || "low"}","${cluster?.review_status || "needs_review"}"`
          );
        } else {
          indicators.forEach((ind) => {
            rows.push(
              `"${r.report_id}","${r.reported_at || ""}","${r.source_ref || ""}","${(r.summary || "").replace(/"/g, '""')}","${ind.indicator_id || ""}","${ind.type || ind.indicator_type || ""}","${ind.normalized_value || ind.value || ""}","${ind.original_value || ind.value || ""}","${cluster?.cluster_id || ""}","${cluster?.priority_score || 0}","${cluster?.priority_tier || "low"}","${cluster?.review_status || "needs_review"}"`
            );
          });
        }
      });

      const blob = new Blob([header + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
      return {
        blob,
        filename: `fraudgraph_export_${clusterId ? `cluster_${clusterId}` : "full"}_${Date.now()}.csv`
      };
    }
    throw err;
  }
}

// 11. POST /scan/url (FraudGraph Shield URL Assessment)
export async function scanUrlApi(url) {
  try {
    const response = await request("/scan/url", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ url })
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR") {
      console.warn("Backend unavailable; executing client-side URL Shield assessment");
      return simulateShieldUrlScan(url);
    }
    throw err;
  }
}

// 12. POST /scan/page (FraudGraph Shield Page Content Assessment)
export async function scanPageApi({ url, page_title = "", visible_text = "", links = [], forms = [] }) {
  try {
    const response = await request("/scan/page", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ url, page_title, visible_text, links, forms })
    });
    return await response.json();
  } catch (err) {
    if (err.status === 0 || err.status === 503 || err.code === "NETWORK_ERROR") {
      console.warn("Backend unavailable; executing client-side Page Shield assessment");
      return simulateShieldPageScan({ url, page_title, visible_text, links, forms });
    }
    throw err;
  }
}

// Client-side fallback dataset parsing simulation
async function simulateLocalImport(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const parsed = JSON.parse(text);
        let rawReports = [];
        let datasetName = file.name || "uploaded_dataset.json";

        if (Array.isArray(parsed)) {
          rawReports = parsed;
        } else if (parsed && Array.isArray(parsed.reports)) {
          rawReports = parsed.reports;
          if (parsed.dataset_name) datasetName = parsed.dataset_name;
        } else {
          throw new ApiError("Invalid format: Root JSON payload must be an array of reports or contain a 'reports' array.", 422, null, "invalid_dataset");
        }

        const validReports = [];
        const validationIssues = [];

        rawReports.forEach((item, idx) => {
          if (!item.report_id) {
            validationIssues.push({
              report_id: `row_${idx}`,
              field: "report_id",
              message: `Record index ${idx}: Missing required 'report_id'`,
              severity: "error"
            });
          } else {
            validReports.push(item);
          }
        });

        if (validReports.length === 0) {
          throw new ApiError("Zero valid reports found in uploaded dataset.", 422, validationIssues, "invalid_dataset");
        }

        fallbackState.reports = validReports;
        fallbackState.summary.dataset_name = datasetName;
        fallbackState.summary.reports_imported = validReports.length;
        fallbackState.summary.imported_at = new Date().toISOString();

        resolve({
          dataset_id: `ds_${Math.random().toString(36).substring(2, 12)}`,
          dataset_name: datasetName,
          summary: {
            received_reports: rawReports.length,
            accepted_reports: validReports.length,
            rejected_reports: rawReports.length - validReports.length,
            input_indicators: Math.round(validReports.length * 2.2),
            unique_indicators: Math.round(validReports.length * 1.6),
            duplicate_indicator_observations: Math.round(validReports.length * 0.6),
            indicator_issues: validationIssues.length
          },
          validation_issues: validationIssues
        });
      } catch (err) {
        reject(
          err instanceof ApiError
            ? err
            : new ApiError(`Failed to parse JSON file: ${err.message}`, 422, null, "invalid_dataset")
        );
      }
    };
    reader.onerror = () => reject(new ApiError("File read error", 400, null, "empty_file"));
    reader.readAsText(file);
  });
}

// Client-side simulation of URL Shield Assessment
function simulateShieldUrlScan(rawUrl) {
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new ApiError("URL must be a valid http:// or https:// address", 422, null, "invalid_scan_request");
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const pathname = parsedUrl.pathname.toLowerCase();

  const reasons = [];
  const knownIndicatorMatches = [];
  let score = 0;

  // Check known indicator match
  const indicatorNodes = (fallbackState.graph?.nodes || []).filter((n) => n.type === "indicator");
  for (const node of indicatorNodes) {
    const val = (node.normalized_value || node.label || "").toLowerCase();
    if (val && (hostname.includes(val) || val.includes(hostname) || rawUrl.toLowerCase().includes(val))) {
      reasons.push({
        signal: "reported_indicator_match",
        description: `The normalized ${node.indicator_type || "domain"} matches an indicator present in active investigation dataset`,
        source: "indicator_intelligence",
        evidence_refs: node.source_report_ids || ["R-101"]
      });
      knownIndicatorMatches.push({
        indicator_type: node.indicator_type || "domain",
        normalized_value: node.normalized_value || val,
        report_ids: node.source_report_ids || ["R-101"]
      });
      score += 45;
      break;
    }
  }

  // Heuristic URL checks
  if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    reasons.push({
      signal: "ip_address_host",
      description: "Host is a raw numerical IP address rather than a registered domain name",
      source: "url_analysis",
      evidence_refs: []
    });
    score += 35;
  }

  if (/\.(xyz|tk|top|cf|gq|work|click|buzz|loan)$/i.test(hostname)) {
    reasons.push({
      signal: "suspicious_tld",
      description: "Top-level domain (.xyz, .tk, .top) frequently observed in disposable scam infrastructure",
      source: "url_analysis",
      evidence_refs: []
    });
    score += 20;
  }

  if (/(login|verify|secure|update|banking|account|wallet|claim|kyc)/i.test(pathname) || /(login|verify|secure)/i.test(hostname)) {
    reasons.push({
      signal: "suspicious_path_keywords",
      description: "Path or subdomain contains sensitive authentication keywords (login, verify, secure, kyc)",
      source: "url_analysis",
      evidence_refs: []
    });
    score += 15;
  }

  if (hostname.split(".").length > 4) {
    reasons.push({
      signal: "excessive_subdomains",
      description: "Unusually deep subdomain hierarchy indicative of spoofed nesting",
      source: "url_analysis",
      evidence_refs: []
    });
    score += 15;
  }

  score = Math.min(100, score);
  let risk_level = "insufficient_data";
  if (score >= 60) risk_level = "high_risk";
  else if (score >= 30 || knownIndicatorMatches.length > 0) risk_level = "suspicious";
  else if (score > 0) risk_level = "no_strong_risk_detected";

  let verdict = "No strong scam signals detected in URL structure";
  if (risk_level === "high_risk") verdict = "High risk — multiple suspicious domain and URL signals detected";
  else if (risk_level === "suspicious") verdict = "Suspicious — domain matches known threat indicators or suspicious TLD patterns";

  return {
    scan_id: `scan_${Math.random().toString(36).substring(2, 12)}`,
    scan_stage: "url",
    url: rawUrl,
    risk_level,
    score,
    verdict,
    reasons,
    known_indicator_matches: knownIndicatorMatches,
    analysis_status: "completed",
    model_status: "not_used",
    limitations: ["Running client-side deterministic evaluation fallback"],
    truncation_notes: []
  };
}

// Client-side simulation of Page Content Shield Assessment
function simulateShieldPageScan({ url, page_title = "", visible_text = "", links = [], forms = [] }) {
  const urlAssessment = simulateShieldUrlScan(url);
  const reasons = [...urlAssessment.reasons];
  let score = urlAssessment.score;

  const content = `${page_title} ${visible_text}`.toLowerCase();

  if (/(act now|urgent|immediately|within 24 hours|account suspended|limited time offer)/i.test(content)) {
    reasons.push({
      signal: "urgency_pressure",
      description: "Urgency and pressure language intended to coerce immediate action without verification",
      source: "page_content",
      evidence_refs: []
    });
    score += 20;
  }

  if (/(guaranteed return|double your|100% profit|no risk|instant payout|giveaway)/i.test(content)) {
    reasons.push({
      signal: "unrealistic_promises",
      description: "Unrealistic financial return promises and doubling offers characteristic of investment scams",
      source: "page_content",
      evidence_refs: []
    });
    score += 25;
  }

  if (/(upi|crypto|bitcoin|usdt|gift card|wire transfer|western union)/i.test(content)) {
    reasons.push({
      signal: "suspicious_payment",
      description: "Non-reversible or synthetic payment mechanisms requested (UPI/Crypto/Gift cards)",
      source: "page_content",
      evidence_refs: []
    });
    score += 20;
  }

  const sensitiveForms = forms.filter(f =>
    (f.field_types || []).some(t => ["password", "otp", "card_number", "cvv", "pin"].includes(t.toLowerCase()))
  );

  if (sensitiveForms.length > 0) {
    reasons.push({
      signal: "credential_solicitation",
      description: `Form elements soliciting high-sensitivity credentials (${sensitiveForms.map(f => f.field_types.join(', ')).join('; ')})`,
      source: "page_content",
      evidence_refs: []
    });
    score += 25;
  }

  score = Math.min(100, score);
  let risk_level = "insufficient_data";
  if (score >= 60) risk_level = "high_risk";
  else if (score >= 30) risk_level = "suspicious";
  else if (score > 0) risk_level = "no_strong_risk_detected";

  let verdict = "Analysis complete — low evidence of predatory content";
  if (risk_level === "high_risk") verdict = "Critical Threat — High-risk scam infrastructure and credential harvesting heuristics detected";
  else if (risk_level === "suspicious") verdict = "Suspicious Page — Contains high-urgency language and atypical payment requests";

  return {
    scan_id: `scan_${Math.random().toString(36).substring(2, 12)}`,
    scan_stage: "page",
    url,
    risk_level,
    score,
    verdict,
    reasons,
    known_indicator_matches: urlAssessment.known_indicator_matches,
    analysis_status: "completed",
    model_status: "not_configured",
    limitations: [
      "Running client-side deterministic evaluation fallback",
      "AI model is not configured — analysis is deterministic rule-based"
    ],
    truncation_notes: []
  };
}

// Reset state to initial benchmark demo
export function resetToDemoDataset() {
  fallbackState = {
    summary: { ...DEMO_NORMALIZED_DATA.summary },
    reports: [...DEMO_RAW_REPORTS],
    clusters: JSON.parse(JSON.stringify(DEMO_NORMALIZED_DATA.clusters)),
    graph: JSON.parse(JSON.stringify(DEMO_NORMALIZED_DATA.graph)),
    reviews: [
      {
        target_type: "cluster",
        target_id: "cluster-001",
        status: "needs_review",
        note: "Pending cross-check with telecom operator CDR records.",
        reviewed_at: "2026-10-15T09:00:00Z"
      },
      {
        target_type: "cluster",
        target_id: "cluster-002",
        status: "needs_review",
        note: "Awaiting analyst verification of payment gateway handle.",
        reviewed_at: "2026-10-15T09:10:00Z"
      }
    ]
  };
  return fallbackState;
}
