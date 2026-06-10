"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Bot, Command, FileText, LayoutDashboard, Radar, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalSearchOverlay } from "@/components/search/global-search-overlay";
import { filterOpportunities } from "@/lib/data/opportunities";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "机会总览", icon: LayoutDashboard },
  { href: "/opportunities/repofix-agent", label: "机会详情", icon: Radar },
  { href: "/agent-builder?opportunity=repofix-agent", label: "方案生成", icon: Bot },
  { href: "/report?opportunity=repofix-agent", label: "产品报告", icon: FileText }
];

export function TopNav() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [showNotificationHint, setShowNotificationHint] = useState(false);

  const suggestions = useMemo(() => {
    if (!query.trim() || overlayOpen) return [];
    return filterOpportunities(query).slice(0, 4);
  }, [overlayOpen, query]);

  function openSearch() {
    setOverlayOpen(true);
  }

  return (
    <>
      <header className="sticky top-0 z-50 h-14 border-b border-zinc-200/80 bg-white/78 backdrop-blur-xl">
        <div className="grid h-14 w-full grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 md:px-10 xl:px-[72px]">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white shadow-[0_8px_20px_rgba(24,24,27,0.12)]">
              <Command className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight text-zinc-950">
                AgentScope
              </div>
              <div className="hidden text-xs text-muted-foreground sm:block">
                AI Opportunity Lab
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-0.5 rounded-full border border-zinc-200/80 bg-zinc-100/60 p-0.5 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const itemPath = item.href.split("?")[0];
              const isActive =
                itemPath === "/"
                  ? pathname === "/"
                  : pathname.startsWith(itemPath) ||
                    (itemPath.includes("/opportunities/") &&
                      pathname.startsWith("/opportunities/"));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  className={cn(
                    "flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-transparent px-3 text-xs font-medium text-zinc-500 transition-all duration-300 hover:bg-white/90 hover:text-zinc-950",
                    isActive &&
                      "border-zinc-200/80 bg-white/95 text-zinc-950 shadow-sm"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="relative flex min-w-0 justify-end gap-3">
            <label className="relative flex min-h-9 w-full max-w-[280px] items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-100/70 px-3.5 text-xs text-zinc-500 transition-all duration-300 focus-within:border-zinc-300 focus-within:bg-white xl:max-w-[340px]">
              <Search className="h-3.5 w-3.5 shrink-0" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    openSearch();
                  }
                }}
                className="min-w-0 flex-1 bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400"
                placeholder="搜索 Agent 方向、用户原话、痛点标签"
              />
              <button
                type="button"
                onClick={openSearch}
                className="hidden rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition hover:text-zinc-950 lg:inline-flex"
              >
                Enter 搜索
              </button>
            </label>

            {suggestions.length > 0 ? (
              <div className="absolute right-12 top-11 z-20 hidden w-[340px] overflow-hidden rounded-[24px] border border-zinc-200 bg-white shadow-[0_18px_46px_rgba(24,24,27,0.12)] lg:block">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setQuery(item.agentName);
                      setOverlayOpen(true);
                    }}
                    className="block w-full border-b border-zinc-100 px-4 py-3 text-left last:border-b-0 hover:bg-zinc-50"
                  >
                    <div className="text-sm font-medium text-zinc-950">
                      {item.agentName}｜{item.chineseName}
                    </div>
                    <div className="mt-1 text-xs text-zinc-500">
                      {item.category} · 评分 {item.opportunityScore}
                    </div>
                  </button>
                ))}
              </div>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-full"
              aria-label="Notifications"
              onClick={() => setShowNotificationHint((current) => !current)}
            >
              <Bell className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {showNotificationHint ? (
          <div className="absolute right-5 top-[3.75rem] rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-600 shadow-[0_14px_34px_rgba(24,24,27,0.10)] md:right-10 xl:right-[72px]">
            暂无新的机会提醒
          </div>
        ) : null}
      </header>

      <GlobalSearchOverlay
        open={overlayOpen}
        query={query}
        onQueryChange={setQuery}
        onClose={() => setOverlayOpen(false)}
      />
    </>
  );
}
