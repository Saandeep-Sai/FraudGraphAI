"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Boxes,
  Users,
  Tag
} from "lucide-react";
import { Badge } from "../ui/Badge";
import { getPriorityTierInfo } from "../../lib/formatters";

export function ClusterList({
  clusters = [],
  selectedClusterId,
  onSelectCluster
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [reviewFilter, setReviewFilter] = useState("all");
  const [sortBy, setSortBy] = useState("score_desc");

  const filteredClusters = useMemo(() => {
    return clusters
      .filter((c) => {
        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchId = (c.cluster_id || "").toLowerCase().includes(q);
          const matchLabel = (c.label || "").toLowerCase().includes(q);
          const matchFactors = (c.score_factors || []).some((f) =>
            typeof f === "string" ? f.toLowerCase().includes(q) : false
          );
          if (!matchId && !matchLabel && !matchFactors) return false;
        }

        // Tier filter
        if (tierFilter !== "all" && c.priority_tier !== tierFilter) {
          return false;
        }

        // Review filter
        if (reviewFilter !== "all" && c.review_status !== reviewFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "score_desc") return (b.priority_score || 0) - (a.priority_score || 0);
        if (sortBy === "score_asc") return (a.priority_score || 0) - (b.priority_score || 0);
        if (sortBy === "reports_desc") return (b.report_count || 0) - (a.report_count || 0);
        if (sortBy === "indicators_desc") return (b.indicator_count || 0) - (a.indicator_count || 0);
        return 0;
      });
  }, [clusters, searchQuery, tierFilter, reviewFilter, sortBy]);

  return (
    <div className="flex flex-col h-full glass-panel border-r select-none">
      {/* Header & Filter Controls */}
      <div className="p-4 border-b border-white/[0.06] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-white uppercase tracking-wide flex items-center gap-1.5">
            <Boxes className="w-4 h-4 text-[#7cb4d8]" />
            Clusters
          </div>
          <span className="text-[11px] font-mono-code text-[#6b7280] tabular-nums">
            {filteredClusters.length} of {clusters.length}
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9aa1ad]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter clusters..."
            className="field pl-8 text-xs font-mono-code"
          />
        </div>

        {/* Quick Filter Selectors */}
        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-code">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="field py-1 px-2 text-xs"
          >
            <option value="all">All Tiers</option>
            <option value="high">High Tier</option>
            <option value="medium">Medium Tier</option>
            <option value="low">Low Tier</option>
          </select>

          <select
            value={reviewFilter}
            onChange={(e) => setReviewFilter(e.target.value)}
            className="field py-1 px-2 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="needs_review">Needs Review</option>
            <option value="confirmed">Confirmed</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>
      </div>

      {/* Cluster List Items */}
      <div className="flex-1 overflow-y-auto divide-y divide-white/[0.04]">
        {filteredClusters.length === 0 ? (
          <div className="p-6 text-center text-[#9aa1ad] space-y-1">
            <p className="text-xs font-semibold text-white">No Clusters Found</p>
            <p className="text-[11px] text-[#6b7280]">Adjust filters or import another dataset.</p>
          </div>
        ) : (
          filteredClusters.map((cluster) => {
            const isSelected = selectedClusterId === cluster.cluster_id;
            const tierConfig = getPriorityTierInfo(cluster.priority_tier);

            return (
              <div
                key={cluster.cluster_id}
                onClick={() => onSelectCluster(cluster.cluster_id)}
                className={`p-3.5 cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-white/[0.08]"
                    : "hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[12px] font-semibold text-white">
                    {cluster.cluster_id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={cluster.priority_tier} size="sm">
                      {tierConfig.label.replace(" Priority", "")}
                    </Badge>
                    <span className="font-mono-code text-xs font-semibold tabular-nums text-white">
                      {cluster.priority_score}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-[#9aa1ad] line-clamp-1 mt-1 leading-snug">
                  {cluster.label}
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono-code text-[#6b7280] mt-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1 text-[#eceef2]">
                      <Users className="w-3 h-3 text-[#7cb4d8]" />
                      {cluster.report_count} rep
                    </span>
                    <span className="flex items-center gap-1 text-[#eceef2]">
                      <Tag className="w-3 h-3 text-[#6fbf98]" />
                      {cluster.indicator_count} ind
                    </span>
                  </div>
                  <Badge variant={cluster.review_status} size="sm">
                    {cluster.review_status?.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
