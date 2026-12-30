// Adapts live backend payloads to the shape the UI components expect.
// Backend clusters carry no label / review history, graph nodes and reports
// carry no cluster_id, and payment indicators use "payment_id".

const TYPE_ALIASES = {
  payment_id: "payment",
  payment_identifier: "payment",
  phone_number: "phone",
};

export function normalizeIndicatorType(type) {
  const t = (type || "").toLowerCase();
  return TYPE_ALIASES[t] || t;
}

function shortId(id) {
  return (id || "").replace(/^cluster[_-]/, "").slice(0, 6).toUpperCase();
}

export function normalizeClusters(clusters = []) {
  return clusters.map((c, index) => {
    const history =
      c.reviews_history ||
      (c.review_updated_at
        ? [{ status: c.review_status, note: c.review_note, reviewed_at: c.review_updated_at }]
        : []);
    return {
      ...c,
      label:
        c.label ||
        `Campaign ${index + 1} · ${c.report_count} reports, ${c.indicator_count} shared indicators`,
      short_id: c.short_id || shortId(c.cluster_id),
      reviews_history: history,
    };
  });
}

function buildMembership(clusters) {
  const reportToCluster = new Map();
  const indicatorToCluster = new Map();
  clusters.forEach((c) => {
    (c.report_ids || []).forEach((rid) => reportToCluster.set(rid, c.cluster_id));
    (c.indicator_ids || []).forEach((iid) => indicatorToCluster.set(iid, c.cluster_id));
  });
  return { reportToCluster, indicatorToCluster };
}

export function normalizeGraph(graph, clusters = []) {
  if (!graph?.nodes) return { nodes: [], edges: [] };
  const { reportToCluster, indicatorToCluster } = buildMembership(clusters);
  const commonIds = new Set();

  const nodes = graph.nodes.map((n) => {
    if (n.type === "report") {
      return { ...n, cluster_id: n.cluster_id ?? reportToCluster.get(n.report_id) ?? null };
    }
    if (n.is_common) commonIds.add(n.id);
    return {
      ...n,
      indicator_type: normalizeIndicatorType(n.indicator_type),
      cluster_id: n.cluster_id ?? indicatorToCluster.get(n.id) ?? null,
    };
  });

  const edges = (graph.edges || []).map((e) => ({
    ...e,
    is_common: e.is_common ?? commonIds.has(e.target),
    source_report_ids: e.source_report_ids || e.report_ids,
  }));

  return { ...graph, nodes, edges };
}

export function normalizeReports(reports = [], clusters = []) {
  const { reportToCluster } = buildMembership(clusters);
  return reports.map((r) => ({
    ...r,
    cluster_id: r.cluster_id ?? reportToCluster.get(r.report_id) ?? null,
    indicators: (r.indicators || []).map((i) => ({
      ...i,
      indicator_type: normalizeIndicatorType(i.indicator_type || i.type),
    })),
  }));
}
