"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, ChartNoAxesCombined, Flame, Loader2, Radio, RefreshCw, Search, Sparkles, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  categoryDirections,
  getCategoryDirectionLabel,
  getOpportunityDisplayName,
  getTopOpportunities,
  opportunities,
  opportunityPlatformDistribution,
  opportunityStats,
  opportunityTrend,
  type Opportunity
} from "@/lib/data/opportunities";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const topOpportunity = getTopOpportunities(1)[0];

type SearchResponse = {
  results?: Opportunity[];
  count?: number;
  source?: "supabase" | "mock";
};

type DataStatus = {
  supabaseConnected: boolean;
  fallbackMock: boolean;
  usingMockFallback?: boolean;
  realtimeEnabled?: boolean;
  schemaReady?: boolean;
  schemaError?: string | null;
  message: string;
  counts: {
    rawSignals: number;
    opportunities: number;
    evidence: number;
    generatedPlans: number;
    collectRuns: number;
  };
  latestCollectRun: {
    status?: string;
    source?: string;
    finished_at?: string | null;
    started_at?: string | null;
    fetched_count?: number | null;
    inserted_count?: number | null;
    duplicate_count?: number | null;
    generated_count?: number | null;
    updated_count?: number | null;
    error_message?: string | null;
  } | null;
  latestAnalyzeRun: {
    generated_count?: number | null;
    updated_count?: number | null;
    finished_at?: string | null;
  } | null;
  latestUpdateAt?: string | null;
  nextScheduledUpdateAt?: string | null;
  recentRawSignals: Array<{
    id: string;
    platform: string;
    source_title: string | null;
    source_url?: string | null;
    keywords?: string[] | null;
    query?: string | null;
    category_hint?: string | null;
    raw_score?: number | null;
    collected_at?: string | null;
    source_created_at?: string | null;
    created_at?: string | null;
  }>;
  recentOpportunities: Array<{
    id: string;
    agent_name: string;
    chinese_name: string;
    category: string;
    opportunity_score: number | null;
    source_count?: number | null;
    evidence_count?: number | null;
    trend_score?: number | null;
    last_signal_at?: string | null;
    updated_at?: string | null;
  }>;
};

export function DashboardWorkbench() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [results, setResults] = useState<Opportunity[]>(() =>
    getTopOpportunities(8, opportunities)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState("");
  const [syncSummary, setSyncSummary] = useState("");
  const [realtimeHint, setRealtimeHint] = useState("");
  const [realtimeConnection, setRealtimeConnection] = useState("未连接");
  const [dataStatus, setDataStatus] = useState<DataStatus | null>(null);
  const [dataSource, setDataSource] = useState<"supabase" | "mock" | "unknown">(
    "unknown"
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOpportunities();
    }, 180);

    return () => window.clearTimeout(timer);
  }, [category, query]);

  useEffect(() => {
    void loadDataStatus();
  }, []);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel("dashboard-opportunities")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "opportunities" },
        () => {
          setRealtimeHint("发现新的机会信号，已更新列表");
          void loadOpportunities();
          void loadDataStatus();
        }
      )
      .subscribe((status) => {
        setRealtimeConnection(status === "SUBSCRIBED" ? "已连接" : status);
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  async function loadOpportunities() {
    setIsLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category) params.set("category", category);
    if (!query.trim() && !category) params.set("minScore", "80");
    params.set("limit", "8");

    try {
      const response = await fetch(`/api/search?${params.toString()}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(2500)
      });
      const data = (await response.json()) as SearchResponse;
      setResults(data.results?.length ? data.results : []);
      setDataSource(data.source ?? "unknown");
    } catch {
      const fallback = getTopOpportunities(8, opportunities);
      setResults(fallback);
      setDataSource("mock");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadDataStatus() {
    try {
      const response = await fetch("/api/debug/data-status", {
        cache: "no-store",
        signal: AbortSignal.timeout(15000)
      });
      const data = (await response.json()) as DataStatus;
      setDataStatus(data);
    } catch {
      setDataStatus(null);
    }
  }

  async function syncLatestData() {
    setSyncSummary("");
    setSyncStatus("正在采集 GitHub 数据...");
    let progressTimer: number | undefined;
    try {
      const progress = [
        "正在采集 GitHub 数据...",
        "正在采集 Hacker News 数据...",
        "正在清洗重复信号...",
        "正在分析机会..."
      ];
      let index = 0;
      progressTimer = window.setInterval(() => {
        index = Math.min(index + 1, progress.length - 1);
        setSyncStatus(progress[index]);
      }, 900);

      const response = await fetch("/api/sync", {
        method: "POST",
        cache: "no-store"
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(
          payload.errorMessage ?? payload.error ?? "每日更新任务执行失败"
        );
      }

      await loadOpportunities();
      await loadDataStatus();

      setSyncStatus("更新完成");
      setSyncSummary(
        `新增 ${Number(payload.github?.insertedCount ?? 0) + Number(payload.hackerNews?.insertedCount ?? 0)} 条信号，重复 ${Number(payload.github?.duplicateCount ?? 0) + Number(payload.hackerNews?.duplicateCount ?? 0)} 条，生成 ${payload.analysis?.generatedOpportunities ?? 0} 个机会，更新 ${payload.analysis?.updatedOpportunities ?? 0} 个机会。`
      );
      window.setTimeout(() => setSyncStatus(""), 2400);
    } catch (error) {
      setSyncStatus(
        error instanceof Error
          ? `同步失败：${error.message}`
          : "同步失败：请检查 Supabase 环境变量或公开 API 状态"
      );
    } finally {
      if (progressTimer) window.clearInterval(progressTimer);
    }
  }

  async function resetAndCollect() {
    const confirmed = window.confirm(
      "确认清空测试数据并重新采集？这会删除当前 Supabase 测试表里的 signals、opportunities、evidence 和 plans。"
    );
    if (!confirmed) return;
    setSyncStatus("正在清空测试数据并重新采集...");
    setSyncSummary("");
    try {
      const response = await fetch("/api/debug/reset-and-collect", {
        method: "POST",
        cache: "no-store"
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "重采集失败");
      await loadOpportunities();
      await loadDataStatus();
      setSyncStatus("重采集完成");
      setSyncSummary(
        `新增 ${Number(payload.hackerNews?.insertedCount ?? 0) + Number(payload.github?.insertedCount ?? 0)} 条信号，生成 ${payload.analyze?.opportunitiesGenerated ?? 0} 个机会。`
      );
      window.setTimeout(() => setSyncStatus(""), 2400);
    } catch (error) {
      setSyncStatus(error instanceof Error ? `重采集失败：${error.message}` : "重采集失败");
    }
  }

  const liveTopOpportunity = results[0] ?? topOpportunity;
  const isSyncing = syncStatus.startsWith("正在");
  const metrics = [
    {
      label: "采集讨论数",
      value: (dataStatus?.counts.rawSignals ?? opportunityStats.collectedDiscussionsToday).toLocaleString(),
      detail: dataStatus?.supabaseConnected ? "Supabase 信号" : "今日同步",
      icon: Radio
    },
    {
      label: "发现机会数",
      value: String(dataStatus?.counts.opportunities ?? opportunityStats.newOpportunitiesToday),
      detail: dataStatus?.fallbackMock ? "本地数据集" : "实时机会",
      icon: Sparkles
    },
    {
      label: "最高评分",
      value: String(liveTopOpportunity.opportunityScore),
      detail: liveTopOpportunity.agentName,
      icon: Zap
    },
    {
      label: "同步来源",
      value: String(opportunityStats.syncedSourcesToday),
      detail: "跨社区",
      icon: ChartNoAxesCombined
    }
  ];

  return (
    <div className="h-full overflow-hidden bg-[#f5f5f7] p-3 text-zinc-950 md:p-4 xl:p-5">
      <div className="grid h-full min-h-0 gap-3 xl:grid-cols-[0.44fr_0.56fr]">
        <section className="grid min-h-0 grid-rows-[auto_142px_auto_auto] gap-3">
          <div className="rounded-[28px] border border-zinc-200 bg-white p-5 shadow-[0_16px_42px_rgba(24,24,27,0.06)] xl:p-6">
            <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-500">
              AgentScope｜AI Opportunity Lab
            </div>
            <h1 className="mt-4 text-[2.1rem] font-semibold leading-[1.04] tracking-tight text-zinc-950 xl:text-[2.75rem]">
              AI Agent 机会洞察平台
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#6e6e73] xl:text-base">
              从用户原话、痛点标签和平台讨论中定位高潜力 Agent 方向。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href={`/opportunities/${liveTopOpportunity.id}`}>
                  查看最高机会
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={`/agent-builder?opportunity=${liveTopOpportunity.id}`}>
                  打开方案生成器
                </Link>
              </Button>
            </div>
          </div>

          <div className="min-h-0 overflow-hidden rounded-[28px] border border-zinc-200 bg-white p-3 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                  方向快捷入口
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  点击后右侧即时更新机会列表。
                </p>
              </div>
              {category ? (
                <button
                  type="button"
                  onClick={() => setCategory("")}
                  className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-500 hover:bg-white hover:text-zinc-950"
                >
                  清除
                </button>
              ) : null}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              {categoryDirections.map((item) => {
                const active = category === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => setCategory(item.category)}
                    className={`rounded-xl border px-2.5 py-1 text-left text-xs font-medium transition-all duration-300 active:scale-[0.98] ${
                      active
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-[#f7f8fa] text-zinc-700 hover:border-zinc-300 hover:bg-white"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <DataStatusPanel
            status={dataStatus}
            dataSource={dataSource}
            syncStatus={syncStatus}
            syncSummary={syncSummary}
            realtimeConnection={realtimeConnection}
            onRefresh={loadDataStatus}
            onResetAndCollect={resetAndCollect}
          />

          <div className="grid grid-cols-4 gap-3">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="flex min-w-0 items-center rounded-[22px] border border-zinc-200 bg-white p-3 shadow-[0_12px_30px_rgba(24,24,27,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-zinc-500">{metric.label}</div>
                      <div className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
                        {metric.value}
                      </div>
                      <div className="mt-1 line-clamp-1 text-xs text-zinc-400">
                        {metric.detail}
                      </div>
                    </div>
                    <div className="hidden h-7 w-7 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 2xl:flex">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="grid min-h-0 grid-rows-[minmax(0,1fr)_156px] gap-3">
          <div className="flex min-h-0 flex-col rounded-[28px] border border-zinc-200 bg-white p-4 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">
                  搜索与机会定位
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  {category
                    ? `已筛选「${getCategoryDirectionLabel(category)}」方向，共 ${results.length} 个机会。`
                    : `默认展示高评分 Top Opportunities，共 ${results.length} 个。`}
                </p>
              </div>
              <div className="flex w-full flex-col gap-2 lg:max-w-md">
                <label className="flex min-h-11 w-full items-center gap-3 rounded-full border border-zinc-200 bg-[#f7f8fa] px-4 text-sm text-zinc-500 transition-all duration-300 focus-within:border-zinc-300 focus-within:bg-white">
                  <Search className="h-4 w-4 shrink-0" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                    placeholder="搜索调试、简历、设计、汽车、电商"
                  />
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={syncLatestData}
                  disabled={isSyncing}
                  className="self-end"
                >
                  {syncStatus && syncStatus !== "更新完成" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  {syncStatus || "同步最新数据"}
                </Button>
                {syncSummary ? (
                  <div className="text-right text-xs leading-5 text-zinc-500">
                    {syncSummary}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {realtimeHint ? (
                <Badge variant="secondary" className="bg-zinc-100">
                  {realtimeHint}
                </Badge>
              ) : null}
              {dataSource === "mock" ? (
                <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
                  当前搜索结果来自本地 mock
                </Badge>
              ) : null}
              {category ? (
                <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
                  当前筛选：{getCategoryDirectionLabel(category)}
                </Badge>
              ) : null}
              {query ? (
                <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
                  关键词：{query}
                </Badge>
              ) : null}
              {category || query ? (
                <button
                  type="button"
                  onClick={() => {
                    setCategory("");
                    setQuery("");
                  }}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-50 hover:text-zinc-950"
                >
                  清除筛选
                </button>
              ) : null}
            </div>

            <div className="mt-3 grid min-h-0 flex-1 content-start gap-3 overflow-y-auto pr-1">
              {results.length > 0 ? (
                results.map((opportunity) => (
                  <article
                    key={opportunity.id}
                    className="rounded-[22px] border border-zinc-200 bg-[#f8f8f9] p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-white"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <Link
                        href={`/opportunities/${opportunity.id}`}
                        className="min-w-0 flex-1"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary" className="bg-white">
                            {opportunity.category}
                          </Badge>
                          <span className="text-xs text-zinc-400">
                            {opportunity.sourcePlatforms.slice(0, 2).join(" / ")}
                          </span>
                        </div>
                        <h3 className="mt-2 line-clamp-1 text-lg font-semibold tracking-tight text-zinc-950">
                          {getOpportunityDisplayName(opportunity)}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-sm leading-6 text-zinc-600">
                          {opportunity.summary}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {opportunity.painTags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-500"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-zinc-400">
                          <span>来源 {opportunity.sourceCount ?? opportunity.sourcePlatforms.length}</span>
                          <span>证据 {opportunity.evidenceCount ?? opportunity.signalEvidence.discussionCount}</span>
                          <span>
                            最近 {formatTime(opportunity.lastSignalAt)}
                          </span>
                        </div>
                      </Link>
                      <div className="flex shrink-0 flex-col items-end gap-3">
                        <div className="rounded-full bg-zinc-950 px-3 py-1 text-sm font-semibold text-white">
                          {opportunity.opportunityScore}
                        </div>
                        <div className="flex gap-2">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/opportunities/${opportunity.id}`}>详情</Link>
                          </Button>
                          <Button asChild size="sm">
                            <Link href={`/agent-builder?opportunity=${opportunity.id}`}>
                              方案
                            </Link>
                          </Button>
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/opportunities/${opportunity.id}`}>证据</Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-8 text-center">
                  <div className="text-xl font-semibold text-zinc-950">
                    没有找到相关机会信号
                  </div>
                  <p className="mt-3 text-sm text-zinc-500">
                    可以尝试搜索：调试、简历、设计、学习、汽车、电商。
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="grid min-h-0 grid-rows-[minmax(0,1fr)] gap-3 overflow-hidden lg:grid-cols-[1fr_1fr_0.82fr]">
            <LatestSignalsMini signals={dataStatus?.recentRawSignals ?? []} />
            <HotRisingMini opportunities={dataStatus?.recentOpportunities ?? []} />
            <WorkflowMini />
          </div>
        </section>
      </div>
    </div>
  );
}

function DataStatusPanel({
  status,
  dataSource,
  syncStatus,
  syncSummary,
  realtimeConnection,
  onRefresh,
  onResetAndCollect
}: {
  status: DataStatus | null;
  dataSource: "supabase" | "mock" | "unknown";
  syncStatus: string;
  syncSummary: string;
  realtimeConnection: string;
  onRefresh: () => void;
  onResetAndCollect: () => void;
}) {
  const latest = status?.latestCollectRun;
  const analyze = status?.latestAnalyzeRun;

  return (
    <div className="flex overflow-hidden rounded-[24px] border border-zinc-200 bg-white p-3 shadow-[0_12px_30px_rgba(24,24,27,0.05)]">
      <div className="flex w-full flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-zinc-950">数据更新状态</div>
          <p className="mt-0.5 line-clamp-1 text-[11px] leading-4 text-zinc-500">
            {status?.message ?? "正在读取数据状态..."}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-500 hover:bg-white hover:text-zinc-950"
        >
          刷新
        </button>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-xs text-zinc-500">
        <StatusItem label="最近自动更新" value={formatTime(status?.latestUpdateAt ?? latest?.finished_at ?? analyze?.finished_at)} />
        <StatusItem label="数据源" value={status?.supabaseConnected ? "Supabase" : "Mock"} />
        <StatusItem label="本次新增" value={String(latest?.inserted_count ?? 0)} />
        <StatusItem label="重复信号" value={String(latest?.duplicate_count ?? 0)} />
        <StatusItem label="生成机会" value={String(analyze?.generated_count ?? latest?.generated_count ?? 0)} />
        <StatusItem label="更新机会" value={String(analyze?.updated_count ?? latest?.updated_count ?? 0)} />
        <StatusItem label="Realtime" value={status?.realtimeEnabled ? realtimeConnection : "未启用"} />
        <StatusItem label="采集 Schema" value={status?.schemaReady === false ? "需要升级" : "已就绪"} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
          GitHub / Hacker News
        </Badge>
        <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
          下次 {formatTime(status?.nextScheduledUpdateAt)}
        </Badge>
        <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
          {latest?.status === "success" ? "采集成功" : latest?.status ?? "暂无采集"}
        </Badge>
        {dataSource === "mock" || status?.fallbackMock ? (
          <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
            fallback mock
          </Badge>
        ) : null}
        {process.env.NODE_ENV === "development" ? (
          <button
            type="button"
            onClick={onResetAndCollect}
            className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-50 hover:text-zinc-950"
          >
            清空测试数据并重新采集
          </button>
        ) : null}
      </div>
      {syncStatus || syncSummary ? (
        <div className="mt-2 line-clamp-2 rounded-xl border border-zinc-200 bg-[#f7f8fa] px-2.5 py-1.5 text-[11px] leading-4 text-zinc-500">
          {syncStatus ? <div>{syncStatus}</div> : null}
          {syncSummary ? <div>{syncSummary}</div> : null}
        </div>
      ) : null}
      {latest?.status === "failed" && latest.error_message ? (
        <div className="mt-2 line-clamp-2 rounded-xl border border-zinc-200 bg-[#f7f8fa] px-2.5 py-1.5 text-[11px] leading-4 text-zinc-500">
          最近一次采集失败：{latest.error_message}
        </div>
      ) : null}
      </div>
    </div>
  );
}

function StatusItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-[#f7f8fa] px-2.5 py-1.5">
      <div className="text-[10px] text-zinc-400">{label}</div>
      <div className="truncate text-[11px] font-medium text-zinc-800">{value}</div>
    </div>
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

function LatestSignalsMini({
  signals
}: {
  signals: NonNullable<DataStatus["recentRawSignals"]>;
}) {
  return (
    <div className="h-full min-h-0 overflow-hidden rounded-[24px] border border-zinc-200 bg-white p-2.5 shadow-[0_12px_30px_rgba(24,24,27,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-zinc-950">最新需求信号</div>
        <span className="text-[11px] text-zinc-400">raw_signals</span>
      </div>
      <div className="mt-2 space-y-1.5">
        {signals.length ? (
          signals.slice(0, 2).map((signal) => (
            <a
              key={signal.id}
              href={signal.source_url ?? undefined}
              target={signal.source_url ? "_blank" : undefined}
              rel={signal.source_url ? "noreferrer" : undefined}
              className="block rounded-xl border border-zinc-200 bg-[#f7f8fa] px-2.5 py-1.5 transition-colors hover:bg-white"
            >
              <div className="line-clamp-1 text-xs font-medium text-zinc-800">
                {signal.source_title ?? "未命名需求信号"}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                <span className="line-clamp-1">
                  {signal.platform}
                  {signal.keywords?.length ? ` · ${signal.keywords.slice(0, 2).join(" / ")}` : ""}
                </span>
                <span>{formatTime(signal.source_created_at ?? signal.collected_at ?? signal.created_at)}</span>
              </div>
            </a>
          ))
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-[#f7f8fa] px-3 py-5 text-xs text-zinc-400">
            暂无最新采集信号
          </div>
        )}
      </div>
    </div>
  );
}

function HotRisingMini({
  opportunities
}: {
  opportunities: NonNullable<DataStatus["recentOpportunities"]>;
}) {
  return (
    <div className="h-full min-h-0 overflow-hidden rounded-[24px] border border-zinc-200 bg-white p-2.5 shadow-[0_12px_30px_rgba(24,24,27,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-zinc-950">热度上升榜</div>
        <span className="text-[11px] text-zinc-400">trend_score</span>
      </div>
      <div className="mt-2 space-y-1.5">
        {opportunities.length ? (
          opportunities.slice(0, 2).map((item) => (
            <Link
              key={item.id}
              href={`/opportunities/${item.id}`}
              className="block rounded-xl border border-zinc-200 bg-[#f7f8fa] px-2.5 py-1.5 transition-colors hover:bg-white"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="line-clamp-1 text-xs font-medium text-zinc-800">
                  {item.agent_name}｜{item.chinese_name}
                </div>
                <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-white">
                  {item.trend_score ?? item.opportunity_score ?? 0}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                <span>来源 {item.source_count ?? 0} / 证据 {item.evidence_count ?? 0}</span>
                <span>{formatTime(item.last_signal_at ?? item.updated_at)}</span>
              </div>
            </Link>
          ))
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-[#f7f8fa] px-3 py-5 text-xs text-zinc-400">
            暂无热度上升机会
          </div>
        )}
      </div>
    </div>
  );
}

function MiniTrend() {
  const max = Math.max(...opportunityTrend.map((item) => item.discussions));
  return (
    <div className="h-full min-h-0 overflow-hidden rounded-[24px] border border-zinc-200 bg-white p-2.5 shadow-[0_12px_30px_rgba(24,24,27,0.05)]">
      <div className="text-sm font-semibold text-zinc-950">需求趋势概览</div>
      <div className="mt-4 flex h-20 items-end gap-2">
        {opportunityTrend.map((item) => (
          <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
            <div
              className="w-full rounded-full bg-zinc-900"
              style={{ height: `${Math.max(18, (item.discussions / max) * 78)}px` }}
            />
            <span className="text-[10px] text-zinc-400">{item.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SourceMix() {
  return (
    <div className="rounded-[28px] border border-zinc-200 bg-white p-4 shadow-[0_12px_30px_rgba(24,24,27,0.05)]">
      <div className="text-sm font-semibold text-zinc-950">来源平台分布</div>
      <div className="mt-3 space-y-2">
        {opportunityPlatformDistribution.slice(0, 5).map((item) => (
          <div key={item.name}>
            <div className="mb-1 flex justify-between text-xs text-zinc-500">
              <span>{item.name}</span>
              <span>{item.value}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-zinc-900"
                style={{ width: `${item.value * 3.2}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WorkflowMini() {
  const items = [
    ["01", "捕捉信号"],
    ["02", "评估优先级"],
    ["03", "生成 MVP"]
  ];
  return (
    <div className="rounded-[28px] border border-zinc-200 bg-white p-4 shadow-[0_12px_30px_rgba(24,24,27,0.05)]">
      <div className="text-sm font-semibold text-zinc-950">从信号到方案</div>
      <div className="mt-1.5 grid gap-1">
        {items.map(([index, title]) => (
          <div
            key={index}
            className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-[#f7f8fa] px-2 py-1"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 text-[10px] font-semibold text-white">
              {index}
            </div>
            <span className="text-xs font-medium text-zinc-700">{title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
