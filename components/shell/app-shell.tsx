"use client";

import { TopNav } from "@/components/layout/top-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen w-full overflow-hidden bg-[#f5f5f7] text-foreground">
      <TopNav />
      <main className="h-[calc(100vh-3.5rem)] w-full overflow-hidden">
        {children}
      </main>
    </div>
  );
}
