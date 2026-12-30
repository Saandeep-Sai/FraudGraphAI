import React from "react";
import { AlertCircle } from "lucide-react";

export function GraphLegend() {
  return (
    <div className="absolute bottom-4 left-4 z-10 p-3.5 glass-card rounded-xl text-[11px] font-mono-code space-y-2 select-none pointer-events-auto">
      <div className="text-[10px] uppercase font-semibold tracking-wide text-[#9aa1ad] border-b border-white/[0.06] pb-1">
        Bipartite Graph Legend
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[#eceef2]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-sm bg-[#7cb4d8] shrink-0" />
          <span>Report Node</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-sm bg-[#6fbf98] shrink-0" />
          <span>Phone Indicator</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-sm bg-[#a594d6] shrink-0" />
          <span>Domain / URL</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-sm bg-[#d6a65c] shrink-0" />
          <span>Payment Entity</span>
        </div>
      </div>
      <div className="pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-[#6b7280]">
        <div className="flex items-center gap-2">
          <span className="w-3 h-0.5 bg-white/40" />
          <span>Observed Edge</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#c4b8e8]">
          <AlertCircle className="w-3 h-3" />
          <span>Common (Dampened)</span>
        </div>
      </div>
      <div className="text-[9px] text-[#7cb4d8]/80 font-sans tracking-wide pt-0.5">
        ✦ Drag any node to reposition freely · Click to focus & expand
      </div>
    </div>
  );
}
