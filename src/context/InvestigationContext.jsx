"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  checkApiHealth,
  getReportsApi,
  getClustersApi,
  getGraphApi,
  getReviewsApi,
  importReportsApi,
  saveReviewApi,
  scanUrlApi,
  scanPageApi,
  resetToDemoDataset
} from "../lib/api";
import { DEMO_NORMALIZED_DATA, DEMO_RAW_REPORTS } from "../lib/demoData";
import { normalizeClusters, normalizeGraph, normalizeReports } from "../lib/normalize";

const InvestigationContext = createContext(null);

export function InvestigationProvider({ children }) {
  const [apiStatus, setApiStatus] = useState({
    connected: false,
    dataset_loaded: false,
    service: null,
    checking: true,
    error: null,
    lastChecked: null,
  });

  const [summary, setSummary] = useState(DEMO_NORMALIZED_DATA.summary);
  const [clusters, setClusters] = useState(DEMO_NORMALIZED_DATA.clusters);
  const [reports, setReports] = useState(DEMO_RAW_REPORTS);
  const [graphData, setGraphData] = useState(DEMO_NORMALIZED_DATA.graph);
  const [reviews, setReviews] = useState([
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
  ]);

  const [selectedClusterId, setSelectedClusterId] = useState("cluster-001");
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [quickScanModalOpen, setQuickScanModalOpen] = useState(false);

  // FraudGraph Shield active scan state
  const [activeScanResult, setActiveScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState(null);

  // Check backend health
  const refreshHealth = useCallback(async () => {
    const result = await checkApiHealth();
    setApiStatus({
      connected: result.connected,
      dataset_loaded: result.dataset_loaded,
      service: result.service,
      checking: false,
      error: result.error || null,
      lastChecked: new Date().toLocaleTimeString(),
    });
    return result;
  }, []);

  // Fetch all core investigation resources
  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [reportsRes, clustersRes, graphRes, reviewsRes] = await Promise.allSettled([
        getReportsApi(),
        getClustersApi(),
        getGraphApi(),
        getReviewsApi(),
      ]);

      const rawClusters = clustersRes.status === "fulfilled" ? (clustersRes.value?.clusters || []) : [];
      const fetchedClusters = normalizeClusters(rawClusters);
      const fetchedReports = normalizeReports(
        reportsRes.status === "fulfilled" ? (reportsRes.value?.reports || []) : [],
        fetchedClusters
      );
      const fetchedGraph = normalizeGraph(
        graphRes.status === "fulfilled" ? graphRes.value : null,
        fetchedClusters
      );
      const fetchedReviews = reviewsRes.status === "fulfilled" ? (reviewsRes.value?.reviews || []) : [];

      if (fetchedReports.length > 0) setReports(fetchedReports);
      if (fetchedClusters.length > 0) {
        setClusters(fetchedClusters);
        setSelectedClusterId((current) =>
          fetchedClusters.some((c) => c.cluster_id === current)
            ? current
            : fetchedClusters[0]?.cluster_id || null
        );
      }
      if (fetchedGraph.nodes.length > 0) setGraphData(fetchedGraph);
      if (fetchedReviews.length > 0) setReviews(fetchedReviews);

      const uniqueIndicators = fetchedGraph.nodes.filter((n) => n.type === "indicator");
      const commonExcluded = uniqueIndicators.filter((i) => i.is_common).length;
      const needsReviewCount = fetchedClusters.filter((c) => c.review_status === "needs_review").length;
      const reportsMeta = reportsRes.status === "fulfilled" ? reportsRes.value : {};

      setSummary((prev) => ({
        ...prev,
        dataset_name: reportsMeta?.dataset_name || prev.dataset_name,
        imported_at: reportsMeta?.imported_at || prev.imported_at,
        reports_imported: fetchedReports.length || prev.reports_imported,
        indicators_normalized: uniqueIndicators.length || prev.indicators_normalized,
        common_indicators_excluded: commonExcluded,
        clusters_discovered: fetchedClusters.length || prev.clusters_discovered,
        findings_needing_review: needsReviewCount,
      }));
    } catch (err) {
      console.error("Error loading investigation resources:", err);
      setError(err.message || "Failed to load investigation data");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial health check & data bootstrap (runs once)
  useEffect(() => {
    let active = true;
    checkApiHealth().then((health) => {
      if (!active) return;
      setApiStatus({
        connected: health.connected,
        dataset_loaded: health.dataset_loaded,
        service: health.service,
        checking: false,
        error: health.error || null,
        lastChecked: new Date().toLocaleTimeString(),
      });
      loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  // Import dataset handler
  const handleImport = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const result = await importReportsApi(file);
      await refreshHealth();
      await loadData();
      return result;
    } catch (err) {
      setError(err.message || "Import failed");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // One-click demo dataset reset
  const handleLoadDemo = () => {
    resetToDemoDataset();
    setSummary({ ...DEMO_NORMALIZED_DATA.summary });
    setReports([...DEMO_RAW_REPORTS]);
    setClusters(JSON.parse(JSON.stringify(DEMO_NORMALIZED_DATA.clusters)));
    setGraphData(JSON.parse(JSON.stringify(DEMO_NORMALIZED_DATA.graph)));
    setSelectedClusterId("cluster-001");
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };

  // Review submission handler (POST /reviews)
  const handleReviewSubmit = async ({ target_type, target_id, status, note }) => {
    const response = await saveReviewApi({ target_type, target_id, status, note });

    // Update clusters local state
    if (target_type === "cluster") {
      setClusters((prev) =>
        prev.map((c) =>
          c.cluster_id === target_id
            ? {
                ...c,
                review_status: status,
                review_note: note,
                review_updated_at: response.updated_at || new Date().toISOString(),
                reviews_history: [
                  {
                    status,
                    note,
                    reviewed_at: response.updated_at || response.reviewed_at || new Date().toISOString(),
                  },
                  ...(c.reviews_history || []),
                ],
              }
            : c
        )
      );
    }

    // Update reviews collection
    setReviews((prev) => {
      const idx = prev.findIndex((r) => r.target_id === target_id && r.target_type === target_type);
      const updated = {
        review_id: response.review_id || `rev_${Date.now()}`,
        target_type,
        target_id,
        status,
        note,
        reviewed_at: response.updated_at || response.reviewed_at || new Date().toISOString(),
        updated_at: response.updated_at || new Date().toISOString(),
      };
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [updated, ...prev];
    });

    return response;
  };

  // FraudGraph Shield URL Scan dispatcher
  const performUrlScan = async (url) => {
    setScanning(true);
    setScanError(null);
    try {
      const result = await scanUrlApi(url);
      setActiveScanResult(result);
      return result;
    } catch (err) {
      setScanError(err.message || "URL scan failed");
      throw err;
    } finally {
      setScanning(false);
    }
  };

  // FraudGraph Shield Deep Page Scan dispatcher
  const performPageScan = async (payload) => {
    setScanning(true);
    setScanError(null);
    try {
      const result = await scanPageApi(payload);
      setActiveScanResult(result);
      return result;
    } catch (err) {
      setScanError(err.message || "Page scan failed");
      throw err;
    } finally {
      setScanning(false);
    }
  };

  // Selection helpers
  const selectNode = (nodeId) => {
    setSelectedNodeId(nodeId);
    setSelectedEdgeId(null);
  };

  const selectEdge = (edgeId) => {
    setSelectedEdgeId(edgeId);
    setSelectedNodeId(null);
  };

  const selectCluster = (clusterId) => {
    setSelectedClusterId(clusterId);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };

  const clearSelection = () => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };

  const value = {
    apiStatus,
    refreshHealth,
    summary,
    clusters,
    reports,
    graphData,
    reviews,
    selectedClusterId,
    selectedNodeId,
    selectedEdgeId,
    loading,
    error,
    importModalOpen,
    setImportModalOpen,
    quickScanModalOpen,
    setQuickScanModalOpen,
    activeScanResult,
    setActiveScanResult,
    scanning,
    scanError,
    performUrlScan,
    performPageScan,
    selectNode,
    selectEdge,
    selectCluster,
    clearSelection,
    handleImport,
    handleLoadDemo,
    handleReviewSubmit,
    refreshAll: loadData,
  };

  return (
    <InvestigationContext.Provider value={value}>
      {children}
    </InvestigationContext.Provider>
  );
}

export function useInvestigation() {
  const context = useContext(InvestigationContext);
  if (!context) {
    throw new Error("useInvestigation must be used within an InvestigationProvider");
  }
  return context;
}
