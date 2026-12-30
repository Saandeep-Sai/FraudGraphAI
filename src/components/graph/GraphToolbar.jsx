"use client";

import React from "react";
import {
  Search,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  EyeOff,
  Layers,
  Sparkles,
  Minimize2,
  FolderTree,
  Network,
  Columns2,
} from "lucide-react";

export function GraphToolbar({
  searchQuery,
  onSearchChange,
  selectedTypeFilter,
  onTypeFilterChange,
  selectedClusterFilter,
  onClusterFilterChange,
  showCommonIndicators,
  onToggleCommonIndicators,
  exploreMode,
  onToggleExploreMode,
  layoutMode = "scattered",
  onLayoutChange,
  onExpandAll,
  onCollapseAll,
  clusters = [],
  onZoomIn,
  onZoomOut,
  onFitView,
  onResetFilters,
}) {
  const TYPE_OPTIONS = [
    { id: "all", label: "All Types" },
    { id: "phone", label: "Phone" },
    { id: "domain", label: "Domain" },
    { id: "url", label: "URL" },
    { id: "payment", label: "Payment" },
  ];

  return (
    <div className="p-3 glass-panel border-b flex flex-wrap items-center justify-between gap-2.5 text-xs shrink-0 select-none">
      {/* Left controls: Search, Type filters & Cluster */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative w-48 sm:w-56">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9aa1ad]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search nodes & links..."
            className="field pl-8 text-xs font-mono-code py-1"
          />
        </div>

        {/* Type Filter Buttons */}
        <div className="flex items-center bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onTypeFilterChange(opt.id)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors ${
                selectedTypeFilter === opt.id
                  ? "bg-white/[0.1] text-white font-semibold"
                  : "text-[#9aa1ad] hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Cluster Filter */}
        <div className="flex items-center gap-1.5 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.06]">
          <Layers className="w-3.5 h-3.5 text-[#7cb4d8]" />
          <select
            value={selectedClusterFilter}
            onChange={(e) => onClusterFilterChange(e.target.value)}
            className="bg-transparent text-[11px] text-[#eceef2] font-mono-code focus:outline-none cursor-pointer"
          >
            <option value="all">All Clusters & Singletons</option>
            {clusters.map((c) => (
              <option key={c.cluster_id} value={c.cluster_id}>
                {c.cluster_id} ({c.priority_tier?.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right controls: Layout, Drilldown, Expand/Collapse & Zoom */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Layout Topology Selector */}
        <div className="flex items-center bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
          <button
            onClick={() => onLayoutChange?.("scattered")}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors flex items-center gap-1 ${
              layoutMode === "scattered"
                ? "bg-white/[0.1] text-white font-semibold"
                : "text-[#9aa1ad] hover:text-white"
            }`}
            title="Realistic scattered cluster network layout"
          >
            <Network className="w-3 h-3 text-[#7cb4d8]" />
            <span>Scattered</span>
          </button>
          <button
            onClick={() => onLayoutChange?.("bipartite")}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors flex items-center gap-1 ${
              layoutMode === "bipartite"
                ? "bg-white/[0.1] text-white font-semibold"
                : "text-[#9aa1ad] hover:text-white"
            }`}
            title="Structured bipartite column layout"
          >
            <Columns2 className="w-3 h-3 text-[#a594d6]" />
            <span>Columns</span>
          </button>
        </div>

        {/* Drill-down vs Overview Toggle */}
        <div className="flex items-center bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
          <button
            onClick={() => onToggleExploreMode(false)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors flex items-center gap-1 ${
              !exploreMode
                ? "bg-white/[0.1] text-white font-semibold"
                : "text-[#9aa1ad] hover:text-white"
            }`}
            title="Display entire investigation graph network"
          >
            <Layers className="w-3 h-3 text-[#7cb4d8]" />
            <span>Full Network</span>
          </button>
          <button
            onClick={() => onToggleExploreMode(true)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors flex items-center gap-1 ${
              exploreMode
                ? "bg-white/[0.1] text-white font-semibold"
                : "text-[#9aa1ad] hover:text-white"
            }`}
            title="Interactive drill-down: click any report to expand its linked entities"
          >
            <FolderTree className="w-3 h-3 text-[#6fbf98]" />
            <span>Click to Expand</span>
          </button>
        </div>

        {/* Quick Expand / Collapse All */}
        <div className="flex items-center bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
          <button
            onClick={onExpandAll}
            className="px-2 py-1 text-[11px] text-[#9aa1ad] hover:text-white rounded hover:bg-white/[0.08] transition-colors flex items-center gap-1"
            title="Expand all node cards and links"
          >
            <Sparkles className="w-3 h-3 text-[#7cb4d8]" />
            <span>Expand All</span>
          </button>
          <button
            onClick={onCollapseAll}
            className="px-2 py-1 text-[11px] text-[#9aa1ad] hover:text-white rounded hover:bg-white/[0.08] transition-colors flex items-center gap-1"
            title="Collapse all node cards"
          >
            <Minimize2 className="w-3 h-3 text-[#9aa1ad]" />
            <span>Collapse</span>
          </button>
        </div>

        {/* Toggle Common Indicators */}
        <button
          onClick={onToggleCommonIndicators}
          className={`px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1.5 transition-colors font-mono-code ${
            showCommonIndicators
              ? "bg-white/[0.06] text-white border-white/[0.12]"
              : "bg-transparent text-[#6b7280] border-white/[0.04]"
          }`}
          title="Toggle visibility of common dampened indicators"
        >
          {showCommonIndicators ? (
            <Eye className="w-3 h-3 text-[#6fbf98]" />
          ) : (
            <EyeOff className="w-3 h-3 text-[#6b7280]" />
          )}
          <span>Common</span>
        </button>

        {/* Zoom & Canvas Controls */}
        <div className="flex items-center bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
          <button
            onClick={onZoomIn}
            className="p-1.5 rounded hover:bg-white/10 text-[#9aa1ad] hover:text-white"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onZoomOut}
            className="p-1.5 rounded hover:bg-white/10 text-[#9aa1ad] hover:text-white"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onFitView}
            className="p-1.5 rounded hover:bg-white/10 text-[#9aa1ad] hover:text-white"
            title="Fit View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onResetFilters}
            className="p-1.5 rounded hover:bg-white/10 text-[#9aa1ad] hover:text-white"
            title="Reset Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
