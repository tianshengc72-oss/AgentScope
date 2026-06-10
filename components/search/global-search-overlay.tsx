"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getOpportunityDisplayName,
  getTopOpportunities,
  opportunities,
  type Opportunity
} from "@/lib/data/opportunities";

type GlobalSearchOverlayProps = {
  open: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  onClose: () => void;
};

export function GlobalSearchOverlay({
  open,
  query,
  onQueryChange,
  onClose
}: GlobalSearchOverlayProps) {
  const [results, setResults] = useState<Opportunity[]>(() =>
    getTopOpportunities(8, opportunities)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [source, setSource] = useState<"supabase" | "mock" | "unknown">("unknown");

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (!query.trim()) params.set("minScore", "80");
    params.set("limit", "8");

    const timer = window.setTimeout(() => {
      setIsLoading(true);
      fetch(`/api/search?${params.toString()}`, {
        cache: "no-store",
        signal: controller.signal
      })
        .then((response) => response.json())
        .then((data: { results?: Opportunity[]; source?: "supabase" | "mock" }) => {
          setResults(data.results ?? []);
          setSource(data.source ?? "unknown");
        })
        .catch((error) => {
          if (error?.name !== "AbortError") {
            setResults(getTopOpportunities(8, opportunities));
            setSource("mock");
          }
        })
        .finally(() => setIsLoading(false));
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-zinc-950/18 p-4 backdrop-blur-sm">
      <button
        type="button"
        aria-label="关闭搜索"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onClose}
      />

      <div className="relative mx-auto mt-16 flex max-h-[78vh] w-full max-w-4xl flex-col overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-[0_32px_90px_rgba(24,24,27,0.18)]">
        <div className="flex items-center gap-3 border-b border-zinc-200 bg-white px-5 py-4">
          <Search className="h-5 w-5 text-zinc-400" />
          <input
            autoFocus
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base text-zinc-950 outline-none placeholder:text-zinc-400"
            placeholder="搜索 Agent 方向、用户原话、痛点标签"
          />
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin text-zinc-400" /> : null}
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onQueryChange("")}
            >
              清空
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center justify-between border-b border-zinc-100 bg-[#f7f8fa] px-5 py-3 text-sm text-zinc-500">
          <span>
            匹配到 <span className="font-semibold text-zinc-950">{results.length}</span>{" "}
            个机会
            {query.trim() ? `｜关键词「${query.trim()}」` : "｜默认展示高评分机会"}
          </span>
          <span className="hidden text-xs text-zinc-400 sm:inline">Esc 关闭</span>
        </div>
        {source === "mock" ? (
          <div className="border-b border-zinc-100 bg-zinc-50 px-5 py-2 text-xs text-zinc-500">
            当前搜索结果来自本地 mock。Supabase 不可用或暂无匹配数据时才会回退。
          </div>
        ) : null}

        <div className="overflow-y-auto p-4">
          {results.length > 0 ? (
            <div className="grid gap-3">
              {results.map((opportunity) => (
                <SearchResultCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  onClose={onClose}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-8 text-center">
              <div className="text-xl font-semibold tracking-tight text-zinc-950">
                没有找到相关机会信号
              </div>
              <p className="mt-3 text-sm leading-7 text-zinc-500">
                可以尝试搜索：调试、简历、设计、学习、汽车、电商。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchResultCard({
  opportunity,
  onClose
}: {
  opportunity: Opportunity;
  onClose: () => void;
}) {
  return (
    <article className="rounded-[26px] border border-zinc-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-[#fbfbfc] hover:shadow-[0_14px_34px_rgba(24,24,27,0.08)]">
      <Link
        href={`/opportunities/${opportunity.id}`}
        onClick={onClose}
        className="block"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{opportunity.category}</Badge>
              <span className="text-xs text-zinc-400">
                {opportunity.sourcePlatforms.slice(0, 2).join(" / ")}
              </span>
              <span className="text-xs text-zinc-400">ID：{opportunity.id}</span>
            </div>
            <h3 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
              {getOpportunityDisplayName(opportunity)}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600">
              {opportunity.summary}
            </p>
          </div>
          <div className="shrink-0 rounded-full bg-zinc-950 px-3 py-1 text-sm font-semibold text-white">
            机会评分 {opportunity.opportunityScore}
          </div>
        </div>
      </Link>

      <div className="mt-3 flex flex-wrap gap-2">
        {opportunity.painTags.slice(0, 3).map((tag) => (
          <Badge
            key={tag}
            variant="outline"
            className="border-zinc-200 bg-zinc-50 text-zinc-600"
          >
            {tag}
          </Badge>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-400">
        <span>来源数 {opportunity.sourceCount ?? opportunity.sourcePlatforms.length}</span>
        <span>证据数 {opportunity.evidenceCount ?? opportunity.signalEvidence.discussionCount}</span>
        <span>最近信号 {formatTime(opportunity.lastSignalAt)}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={`/opportunities/${opportunity.id}`} onClick={onClose}>
            查看详情
          </Link>
        </Button>
        <Button asChild size="sm">
          <Link
            href={`/agent-builder?opportunity=${opportunity.id}`}
            onClick={onClose}
          >
            生成方案
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/opportunities/${opportunity.id}`} onClick={onClose}>
            查看证据
          </Link>
        </Button>
      </div>
    </article>
  );
}

function formatTime(value?: string | null) {
  if (!value) return "暂无";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "暂无";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}
