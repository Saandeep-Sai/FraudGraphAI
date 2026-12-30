// Graph Adapter: Normalizes raw backend graph response into React Flow nodes and edges
// Implements clean organic cluster constellation topology (scattered, zero collisions, zero lag)

// Deterministic hash functions for stable organic scattering (zero layout thrashing)
function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function pseudoFloat(str, salt = 0) {
  const h = hashStr(`${str}:${salt}`);
  return (h % 10000) / 10000;
}

// 1. Clean Organic Constellation Layout (Scattered islands, zero collision, realistic intelligence map)
function computeCleanOrganicLayout(nodes, edges) {
  const indicatorDegree = new Map();
  edges.forEach((e) => {
    indicatorDegree.set(e.target, (indicatorDegree.get(e.target) || 0) + 1);
  });

  const clusterNodeMap = new Map();
  const unclustered = { reports: [], indicators: [] };

  nodes.forEach((n) => {
    const cid = n.cluster_id;
    if (cid && cid !== "unclustered" && cid !== "none") {
      if (!clusterNodeMap.has(cid)) {
        clusterNodeMap.set(cid, { reports: [], indicators: [] });
      }
      const group = clusterNodeMap.get(cid);
      if (n.type === "report") group.reports.push(n);
      else group.indicators.push(n);
    } else {
      if (n.type === "report") unclustered.reports.push(n);
      else unclustered.indicators.push(n);
    }
  });

  const positions = new Map();

  // Dynamic Archipelago columns: tracks bottom Y coordinate in each column to prevent vertical overlap
  const colHeights = [90, 130];
  const colX = [80, 1520];
  const ISLAND_GAP_Y = 240;

  let clusterIndex = 0;
  clusterNodeMap.forEach((group) => {
    const { reports, indicators } = group;
    const localPositions = new Map();

    // Partition indicators into core shared hubs vs satellite endpoints
    const hubs = indicators.filter(
      (ind) => (indicatorDegree.get(ind.id) || 1) > 1 || ind.is_common
    );
    const satellites = indicators.filter((ind) => !hubs.includes(ind));

    // 1. Reports: Organic wave curve & deterministic depth scatter
    reports.forEach((rep, i) => {
      const jitterX = (pseudoFloat(rep.id, 1) - 0.5) * 40;
      const staggerX = (i % 2 === 0 ? 0 : 40);
      const jitterY = (pseudoFloat(rep.id, 2) - 0.5) * 25;
      localPositions.set(rep.id, {
        x: 40 + staggerX + jitterX,
        y: 50 + i * 145 + jitterY,
      });
    });

    // 2. Hubs: Central nexus lane with organic offsets
    hubs.forEach((hub, i) => {
      const jitterX = (pseudoFloat(hub.id, 3) - 0.5) * 35;
      const jitterY = (pseudoFloat(hub.id, 4) - 0.5) * 25;
      localPositions.set(hub.id, {
        x: 410 + jitterX,
        y: 50 + i * 145 + jitterY,
      });
    });

    // 3. Satellites: Dynamic outer fanout with multi-tier stagger
    satellites.forEach((sat, i) => {
      const jitterX = (pseudoFloat(sat.id, 5) - 0.5) * 45;
      const staggerX = (i % 2 === 0 ? 0 : 40);
      const jitterY = (pseudoFloat(sat.id, 6) - 0.5) * 20;
      localPositions.set(sat.id, {
        x: 770 + staggerX + jitterX,
        y: 50 + i * 135 + jitterY,
      });
    });

    const clusterNodes = [...reports, ...indicators];

    // Measure bounding box of this cluster island
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    clusterNodes.forEach((n) => {
      const p = localPositions.get(n.id);
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const clusterHeight = maxY - minY + 120;

    // Pick column with lower height for balanced archipelago packing
    const col = colHeights[0] <= colHeights[1] ? 0 : 1;
    const originX = colX[col] + (clusterIndex % 2) * 35;
    const originY = colHeights[col];

    clusterNodes.forEach((n) => {
      const p = localPositions.get(n.id);
      positions.set(n.id, {
        x: Math.round(originX + (p.x - minX)),
        y: Math.round(originY + (p.y - minY)),
      });
    });

    colHeights[col] += clusterHeight + ISLAND_GAP_Y;
    clusterIndex++;
  });

  // Position Unclustered Singletons & Common Entities in their own clean peripheral sector
  const maxClusterHeight = Math.max(...colHeights);
  const singletonOriginX = 80;
  const singletonOriginY = maxClusterHeight + 60;

  unclustered.reports.forEach((rep, i) => {
    const jitterX = (pseudoFloat(rep.id, 7) - 0.5) * 35;
    const staggerX = (i % 2 === 0 ? 0 : 35);
    positions.set(rep.id, {
      x: Math.round(singletonOriginX + staggerX + jitterX),
      y: Math.round(singletonOriginY + i * 140),
    });
  });

  unclustered.indicators.forEach((ind, i) => {
    const jitterX = (pseudoFloat(ind.id, 8) - 0.5) * 35;
    const staggerX = (i % 2 === 0 ? 0 : 35);
    positions.set(ind.id, {
      x: Math.round(singletonOriginX + 410 + staggerX + jitterX),
      y: Math.round(singletonOriginY + i * 135),
    });
  });

  return positions;
}

// 2. Bipartite 2-Column Layout (alternative structured flow)
function computeBipartiteLayout(nodes) {
  const LEFT_COL_X = 80;
  const RIGHT_COL_X = 560;

  const positions = new Map();
  let repY = 60;
  let indY = 60;

  nodes.forEach((node) => {
    if (node.type === "report") {
      positions.set(node.id, { x: LEFT_COL_X, y: repY });
      repY += 135;
    } else {
      positions.set(node.id, { x: RIGHT_COL_X, y: indY });
      indY += 125;
    }
  });

  return positions;
}

export function transformToFlowElements(rawGraph, options = {}) {
  const {
    searchQuery = "",
    typeFilter = "all",
    clusterFilter = "all",
    showCommon = true,
    layoutMode = "scattered", // 'scattered' (default) | 'bipartite'
    selectedNodeId = null,
    expandedNodeIds = new Set(),
    exploreMode = false,
    onToggleExpand = () => {},
  } = options;

  if (!rawGraph || !rawGraph.nodes) {
    return { nodes: [], edges: [] };
  }

  const query = searchQuery.trim().toLowerCase();

  // 1. Build adjacency maps
  const reportToIndicators = new Map();
  const indicatorToReports = new Map();
  const nodeById = new Map();

  rawGraph.nodes.forEach((n) => nodeById.set(n.id, n));

  (rawGraph.edges || []).forEach((e) => {
    if (!reportToIndicators.has(e.source)) {
      reportToIndicators.set(e.source, new Set());
    }
    reportToIndicators.get(e.source).add(e.target);

    if (!indicatorToReports.has(e.target)) {
      indicatorToReports.set(e.target, new Set());
    }
    indicatorToReports.get(e.target).add(e.source);
  });

  // Determine connected neighbors of selected node for zero-lag instant highlighting
  const directlyConnectedNodeIds = new Set();
  if (selectedNodeId) {
    directlyConnectedNodeIds.add(selectedNodeId);
    if (reportToIndicators.has(selectedNodeId)) {
      reportToIndicators.get(selectedNodeId).forEach((id) => directlyConnectedNodeIds.add(id));
    }
    if (indicatorToReports.has(selectedNodeId)) {
      indicatorToReports.get(selectedNodeId).forEach((id) => directlyConnectedNodeIds.add(id));
    }
  }

  // 2. Filter nodes based on user criteria
  const filteredRawNodes = rawGraph.nodes.filter((node) => {
    if (node.is_common && !showCommon) return false;

    if (typeFilter !== "all" && node.type === "indicator") {
      const indType = (node.indicator_type || "").toLowerCase();
      if (indType !== typeFilter) return false;
    }

    if (clusterFilter !== "all") {
      if (node.cluster_id !== clusterFilter) return false;
    }

    // In explore/drilldown mode, indicators reveal only when connected parent report is expanded
    if (exploreMode && node.type === "indicator") {
      const parentReports = indicatorToReports.get(node.id) || new Set();
      const hasExpandedParent = Array.from(parentReports).some((repId) =>
        expandedNodeIds.has(repId)
      );
      if (!hasExpandedParent && !expandedNodeIds.has(node.id)) {
        return false;
      }
    }

    return true;
  });

  const visibleNodeIds = new Set(filteredRawNodes.map((n) => n.id));

  // 3. Filter edges based on visible nodes
  const filteredRawEdges = (rawGraph.edges || []).filter((edge) => {
    if (!visibleNodeIds.has(edge.source) || !visibleNodeIds.has(edge.target)) {
      return false;
    }
    if (edge.is_common && !showCommon) {
      return false;
    }
    return true;
  });

  // 4. Compute clean, collision-free organic coordinates (stable across clicks)
  const nodePositions =
    layoutMode === "bipartite"
      ? computeBipartiteLayout(filteredRawNodes)
      : computeCleanOrganicLayout(filteredRawNodes, filteredRawEdges);

  // 5. Build Flow Nodes
  const flowNodes = filteredRawNodes.map((node) => {
    const isExpanded = expandedNodeIds.has(node.id) || selectedNodeId === node.id;
    const isSearchMatch = query
      ? (node.report_id || node.normalized_value || node.summary || "")
          .toLowerCase()
          .includes(query)
      : false;

    const isConnectedToSelected = directlyConnectedNodeIds.has(node.id);
    const hasSelection = Boolean(selectedNodeId);

    const linkedIndIds = Array.from(reportToIndicators.get(node.id) || []);
    const linkedReportIds = Array.from(indicatorToReports.get(node.id) || []);

    const connectedIndicators = linkedIndIds
      .map((id) => nodeById.get(id))
      .filter(Boolean);

    const pos = nodePositions.get(node.id) || { x: 100, y: 100 };

    return {
      id: node.id,
      type: node.type === "report" ? "reportNode" : "indicatorNode",
      position: pos,
      data: {
        ...node,
        isExpanded,
        connectedIndicators,
        connectedReports: linkedReportIds,
        connectedCount:
          node.type === "report" ? linkedIndIds.length : linkedReportIds.length,
        onToggleExpand,
        isHighlighted: query ? isSearchMatch : isConnectedToSelected,
        isDimmed: hasSelection ? !isConnectedToSelected : query ? !isSearchMatch : false,
      },
    };
  });

  // 6. Build Flow Edges with Curved Bezier paths
  const flowEdges = filteredRawEdges.map((edge) => {
    const isEdgeActive =
      selectedNodeId &&
      (edge.source === selectedNodeId || edge.target === selectedNodeId);

    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: "evidenceEdge",
      data: {
        ...edge,
        isActive: isEdgeActive,
      },
    };
  });

  return { nodes: flowNodes, edges: flowEdges };
}
