"use client";

import React from "react";
import { InvestigationProvider } from "../../context/InvestigationContext";
import { AppShell } from "./AppShell";

export function ClientLayout({ children }) {
  return (
    <InvestigationProvider>
      <AppShell>{children}</AppShell>
    </InvestigationProvider>
  );
}
