"use client";

import React, { useMemo } from "react";
import { ClusterList } from "./ClusterList";
import { ClusterDetail } from "./ClusterDetail";
import { useInvestigation } from "../../context/InvestigationContext";

export function ClustersView() {
  const { clusters, selectedClusterId, selectCluster } = useInvestigation();

  const selectedCluster = useMemo(() => {
    return (
      clusters.find((c) => c.cluster_id === selectedClusterId) ||
      clusters[0] ||
      null
    );
  }, [clusters, selectedClusterId]);

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Left Cluster Master List */}
      <div className="w-80 md:w-96 shrink-0 h-full">
        <ClusterList
          clusters={clusters}
          selectedClusterId={selectedCluster?.cluster_id}
          onSelectCluster={selectCluster}
        />
      </div>

      {/* Right Cluster Detail View */}
      <div className="flex-1 h-full min-w-0 overflow-hidden">
        <ClusterDetail key={selectedCluster?.cluster_id || "none"} cluster={selectedCluster} />
      </div>
    </div>
  );
}
