import React, { memo } from "react";
import { BaseEdge, getBezierPath, EdgeLabelRenderer } from "@xyflow/react";

function AnimatedEvidenceEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
  selected,
}) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetPosition,
    targetX,
    targetY,
    curvature: 0.35,
  });

  const isActive = selected || data?.isActive;
  const isCommon = data?.is_common;

  // Ultra-lightweight styling to prevent rendering lag
  const strokeColor = isActive
    ? "#7cb4d8"
    : isCommon
    ? "rgba(165, 148, 214, 0.35)"
    : "rgba(255, 255, 255, 0.12)";

  const strokeWidth = isActive ? 2.5 : isCommon ? 1.25 : 1.5;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray: isCommon && !isActive ? "4 4" : undefined,
        }}
        markerEnd={markerEnd}
      />

      {/* High-Performance GPU-accelerated motion dot on active links only */}
      {isActive && (
        <g className="pointer-events-none">
          <circle r="3.5" fill="#7cb4d8">
            <animateMotion
              dur="1.5s"
              repeatCount="indefinite"
              path={edgePath}
            />
          </circle>
        </g>
      )}

      {/* Floating Evidence Label on Active/Selected link */}
      {isActive && data?.reason && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: "none",
            }}
            className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-[#14171e]/95 text-[#eceef2] border border-[#7cb4d8]/40 shadow-md backdrop-blur-md whitespace-nowrap select-none"
          >
            {data.reason}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const AnimatedEvidenceEdge = memo(AnimatedEvidenceEdgeComponent);
