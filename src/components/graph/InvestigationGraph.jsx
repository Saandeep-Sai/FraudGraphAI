"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import { ReportNode } from "./ReportNode";
import { IndicatorNode } from "./IndicatorNode";
import { AnimatedEvidenceEdge } from "./AnimatedEvidenceEdge";
import { GraphToolbar } from "./GraphToolbar";
import { GraphLegend } from "./GraphLegend";
import { EvidencePanel } from "./EvidencePanel";
import { transformToFlowElements } from "./graphAdapter";
import { useInvestigation } from "../../context/InvestigationContext";

const nodeTypes = {
  reportNode: ReportNode,
  indicatorNode: IndicatorNode,
};

const edgeTypes = {
  evidenceEdge: AnimatedEvidenceEdge,
};

function GraphCanvas() {
  const {
    graphData,
    clusters,
    selectedNodeId,
    selectedEdgeId,
    selectedClusterId,
    selectNode,
    selectEdge,
    selectCluster,
    clearSelection,
  } = useInvestigation();

  const reactFlowInstance = useReactFlow();

  // Local filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [clusterFilter, setClusterFilter] = useState("all");
  const [showCommon, setShowCommon] = useState(true);

  // Layout mode: 'scattered' (realistic organic clusters) vs 'bipartite' (columns)
  const [layoutMode, setLayoutMode] = useState("scattered");

  // Expand / Drill-down state
  const [exploreMode, setExploreMode] = useState(false);
  const [expandedNodeIds, setExpandedNodeIds] = useState(new Set());

  // Interactive movable nodes & edges state with drag-position memory
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const userNodePositions = useRef(new Map());

  // Handle live node dragging with position preservation
  const handleNodesChange = useCallback(
    (changes) => {
      changes.forEach((change) => {
        if (change.type === "position" && change.position) {
          userNodePositions.current.set(change.id, change.position);
        }
      });
      onNodesChange(changes);
    },
    [onNodesChange]
  );

  // Save final position on drag release
  const onNodeDragStop = useCallback((_, node) => {
    if (node?.position) {
      userNodePositions.current.set(node.id, node.position);
    }
  }, []);

  // Toggle individual node expansion with fluid animation
  const handleToggleExpand = useCallback(
    (nodeId) => {
      setExpandedNodeIds((prev) => {
        const next = new Set(prev);
        if (next.has(nodeId)) {
          next.delete(nodeId);
        } else {
          next.add(nodeId);
        }
        return next;
      });
    },
    []
  );

  // Expand all nodes
  const handleExpandAll = useCallback(() => {
    if (graphData?.nodes) {
      setExpandedNodeIds(new Set(graphData.nodes.map((n) => n.id)));
    }
  }, [graphData]);

  // Collapse all nodes
  const handleCollapseAll = useCallback(() => {
    setExpandedNodeIds(new Set());
  }, []);

  // Handle layout switch with smooth frame re-centering and clear custom drag offsets
  const handleLayoutChange = useCallback(
    (mode) => {
      userNodePositions.current.clear();
      setLayoutMode(mode);
      setTimeout(() => {
        reactFlowInstance.fitView?.({ padding: 0.25, duration: 600 });
      }, 50);
    },
    [reactFlowInstance]
  );

  // Transform raw data into Flow elements with dynamic coordinates & animated links
  const { nodes: computedNodes, edges: computedEdges } = useMemo(() => {
    return transformToFlowElements(graphData, {
      searchQuery,
      typeFilter,
      clusterFilter,
      showCommon,
      layoutMode,
      selectedNodeId,
      expandedNodeIds,
      exploreMode,
      onToggleExpand: handleToggleExpand,
    });
  }, [
    graphData,
    searchQuery,
    typeFilter,
    clusterFilter,
    showCommon,
    layoutMode,
    selectedNodeId,
    expandedNodeIds,
    exploreMode,
    handleToggleExpand,
  ]);

  // Sync computed nodes with state while respecting user's custom dragged positions
  useEffect(() => {
    const mergedNodes = computedNodes.map((n) => {
      const savedPos = userNodePositions.current.get(n.id);
      if (savedPos) {
        return {
          ...n,
          position: savedPos,
        };
      }
      return n;
    });
    setNodes(mergedNodes);
  }, [computedNodes, setNodes]);

  // Sync computed edges with state
  useEffect(() => {
    setEdges(computedEdges);
  }, [computedEdges, setEdges]);

  // Handle node selection + smooth camera focus motion
  const onNodeClick = useCallback(
    (_, node) => {
      selectNode(node.id);
      // Automatically expand clicked node
      setExpandedNodeIds((prev) => {
        const next = new Set(prev);
        next.add(node.id);
        return next;
      });

      // Smooth camera pan to current position of clicked node
      const currentPos = userNodePositions.current.get(node.id) || node.position;
      if (currentPos && reactFlowInstance?.setCenter) {
        reactFlowInstance.setCenter(
          currentPos.x + 135,
          currentPos.y + 60,
          { duration: 500, zoom: 0.95 }
        );
      }
    },
    [selectNode, reactFlowInstance]
  );

  const onEdgeClick = useCallback(
    (_, edge) => {
      selectEdge(edge.id);
    },
    [selectEdge]
  );

  const onPaneClick = useCallback(() => {
    clearSelection();
  }, [clearSelection]);

  // Toolbar actions
  const handleZoomIn = () => reactFlowInstance.zoomIn?.({ duration: 250 });
  const handleZoomOut = () => reactFlowInstance.zoomOut?.({ duration: 250 });
  const handleFitView = () => reactFlowInstance.fitView?.({ padding: 0.22, duration: 500 });

  const handleResetFilters = () => {
    userNodePositions.current.clear();
    setSearchQuery("");
    setTypeFilter("all");
    setClusterFilter("all");
    setShowCommon(true);
    setExploreMode(false);
    setLayoutMode("scattered");
    setExpandedNodeIds(new Set());
    reactFlowInstance.fitView?.({ padding: 0.22, duration: 500 });
  };

  // Find active selected items for evidence panel
  const selectedNodeObject = useMemo(() => {
    if (!selectedNodeId) return null;
    return nodes.find((n) => n.id === selectedNodeId) || computedNodes.find((n) => n.id === selectedNodeId) || null;
  }, [selectedNodeId, nodes, computedNodes]);

  const selectedEdgeObject = useMemo(() => {
    if (!selectedEdgeId) return null;
    return edges.find((e) => e.id === selectedEdgeId) || computedEdges.find((e) => e.id === selectedEdgeId) || null;
  }, [selectedEdgeId, edges, computedEdges]);

  const selectedClusterObject = useMemo(() => {
    if (selectedNodeId || selectedEdgeId) return null;
    if (!selectedClusterId) return null;
    return clusters.find((c) => c.cluster_id === selectedClusterId) || null;
  }, [selectedClusterId, selectedNodeId, selectedEdgeId, clusters]);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Top Controls Toolbar */}
      <GraphToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTypeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        selectedClusterFilter={clusterFilter}
        onClusterFilterChange={setClusterFilter}
        showCommonIndicators={showCommon}
        onToggleCommonIndicators={() => setShowCommon(!showCommon)}
        exploreMode={exploreMode}
        onToggleExploreMode={setExploreMode}
        layoutMode={layoutMode}
        onLayoutChange={handleLayoutChange}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        clusters={clusters}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitView={handleFitView}
        onResetFilters={handleResetFilters}
      />

      {/* Main Canvas & Evidence Inspector Split */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Canvas Area */}
        <div className="flex-1 h-full w-full relative">
          {nodes.length === 0 && computedNodes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[#9aa1ad]">
              <p className="text-sm font-semibold text-white">
                No Graph Elements Match Current Filters
              </p>
              <p className="text-xs mt-1 text-[#6b7280]">
                Try resetting indicator filters, clearing search, or expanding clusters.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-3 px-3 py-1.5 bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/[0.1] text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Reset Graph Filters
              </button>
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onNodesChange={handleNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeDragStop={onNodeDragStop}
              onNodeClick={onNodeClick}
              onEdgeClick={onEdgeClick}
              onPaneClick={onPaneClick}
              nodesDraggable={true}
              nodesConnectable={false}
              elementsSelectable={true}
              fitView
              minZoom={0.15}
              maxZoom={2.5}
              onlyRenderVisibleElements={true}
              elevateNodesOnSelect={true}
              defaultEdgeOptions={{ type: "evidenceEdge" }}
            >
              <Background color="rgba(255, 255, 255, 0.05)" gap={24} size={1} />
              <Controls position="top-right" showInteractive={false} />
              <MiniMap
                position="bottom-right"
                nodeColor={(node) => {
                  if (node.type === "reportNode") return "#7cb4d8";
                  const indType = node.data?.indicator_type;
                  if (indType === "phone") return "#6fbf98";
                  if (indType === "domain") return "#a594d6";
                  if (indType === "url") return "#7cb4d8";
                  if (indType === "payment") return "#d6a65c";
                  return "#9aa1ad";
                }}
                maskColor="rgba(11, 13, 18, 0.85)"
              />
            </ReactFlow>
          )}

          {/* Floating Legend */}
          <GraphLegend />
        </div>

        {/* Right Docked Evidence Inspector */}
        <aside className="w-80 md:w-96 glass-panel border-l flex flex-col h-full shrink-0 z-20 overflow-hidden">
          <EvidencePanel
            key={selectedClusterObject?.cluster_id || selectedNodeId || "panel"}
            selectedNode={selectedNodeObject}
            selectedEdge={selectedEdgeObject}
            selectedCluster={selectedClusterObject}
            onClose={clearSelection}
            onSelectNode={selectNode}
            onSelectCluster={selectCluster}
          />
        </aside>
      </div>
    </div>
  );
}

export function InvestigationGraph() {
  return (
    <ReactFlowProvider>
      <GraphCanvas />
    </ReactFlowProvider>
  );
}
