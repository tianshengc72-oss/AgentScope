import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

async function countTable(supabase: SupabaseClient, table: string) {
  const { count } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });
  return count ?? 0;
}

export async function GET() {
  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      supabaseConnected: false,
      usingMockFallback: true,
      fallbackMock: true,
      realtimeEnabled: false,
      schemaReady: false,
      schemaError: "Supabase server env is not configured",
      message: "当前为本地示例数据，尚未连接实时数据源。",
      counts: {
        rawSignals: 0,
        opportunities: 0,
        evidence: 0,
        generatedPlans: 0,
        collectRuns: 0
      },
      latestCollectRun: null,
      lastCollectRun: null,
      latestAnalyzeRun: null,
      latestUpdateAt: null,
      lastUpdatedAt: null,
      nextScheduledUpdateAt: getNextScheduledUpdateAt(),
      recentRawSignals: [],
      latestSignals: [],
      recentOpportunities: [],
      latestOpportunities: []
    });
  }

  const [
    rawSignals,
    opportunities,
    evidence,
    generatedPlans,
    collectRuns,
    latestCronRun,
    latestCollectRunFallback,
    latestAnalyzeRun,
    recentRawSignalsResult,
    recentOpportunitiesResult,
    schemaCheck
  ] = await Promise.all([
    countTable(supabase, "raw_signals"),
    countTable(supabase, "opportunities"),
    countTable(supabase, "evidence"),
    countTable(supabase, "generated_plans"),
    countTable(supabase, "collect_runs"),
    supabase
      .from("collect_runs")
      .select("*")
      .eq("source", "cron")
      .order("finished_at", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("collect_runs")
      .select("*")
      .neq("source", "analyze")
      .order("finished_at", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("collect_runs")
      .select("*")
      .eq("source", "analyze")
      .order("finished_at", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("raw_signals")
      .select("id,platform,source_url,source_title,query,category_hint,keywords,raw_score,collected_at,source_created_at,created_at")
      .order("source_created_at", { ascending: false, nullsFirst: false })
      .limit(10),
    supabase
      .from("opportunities")
      .select("id,agent_name,chinese_name,category,opportunity_score,source_count,evidence_count,trend_score,last_signal_at,updated_at")
      .order("trend_score", { ascending: false, nullsFirst: false })
      .order("last_signal_at", { ascending: false, nullsFirst: false })
      .limit(10),
    supabase
      .from("raw_signals")
      .select("content_hash,query,category_hint,source_created_at")
      .limit(1)
  ]);

  const latestCollectRun = latestCronRun.data
    ? latestCronRun
    : latestCollectRunFallback;

  const recentRawSignals = recentRawSignalsResult.error
    ? await supabase
        .from("raw_signals")
        .select("id,platform,source_title,raw_score,collected_at,created_at")
        .order("created_at", { ascending: false })
        .limit(10)
    : recentRawSignalsResult;
  const recentOpportunities = recentOpportunitiesResult.error
    ? await supabase
        .from("opportunities")
        .select("id,agent_name,chinese_name,category,opportunity_score,updated_at")
        .order("updated_at", { ascending: false })
        .limit(10)
    : recentOpportunitiesResult;

  const fallbackMock = opportunities === 0;
  const schemaReady = !schemaCheck.error;

  return NextResponse.json({
    supabaseConnected: true,
    usingMockFallback: fallbackMock,
    fallbackMock,
    realtimeEnabled: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ),
    schemaReady,
    schemaError: schemaCheck.error?.message ?? null,
    message: fallbackMock
      ? "当前为本地示例数据，尚未连接实时数据源。"
      : !schemaReady
        ? "Supabase 已连接，但实时采集表结构需要升级，请执行最新 supabase/schema.sql。"
      : "当前数据来自 Supabase 实时数据表。",
    counts: {
      rawSignals,
      opportunities,
      evidence,
      generatedPlans,
      collectRuns
    },
    latestCollectRun: latestCollectRun.data ?? null,
    lastCollectRun: latestCollectRun.data ?? null,
    latestAnalyzeRun: latestAnalyzeRun.data ?? null,
    latestUpdateAt:
      latestCollectRun.data?.finished_at ??
      latestAnalyzeRun.data?.finished_at ??
      null,
    lastUpdatedAt:
      latestCollectRun.data?.finished_at ??
      latestAnalyzeRun.data?.finished_at ??
      null,
    nextScheduledUpdateAt: getNextScheduledUpdateAt(),
    recentRawSignals: recentRawSignals.data ?? [],
    latestSignals: recentRawSignals.data ?? [],
    recentOpportunities: recentOpportunities.data ?? [],
    latestOpportunities: recentOpportunities.data ?? []
  });
}

function getNextScheduledUpdateAt() {
  const now = new Date();
  const next = new Date(now);
  next.setUTCHours(1, 0, 0, 0);
  if (next <= now) {
    next.setUTCDate(next.getUTCDate() + 1);
  }
  return next.toISOString();
}
