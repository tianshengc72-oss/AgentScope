import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type CollectorStats = {
  queriedCount: number;
  fetchedCount: number;
  insertedCount: number;
  duplicateCount: number;
  queries?: Array<{ query?: string; categoryHint?: string }>;
  errorMessage?: string | null;
};

type AnalysisStats = {
  rawSignalsAnalyzed: number;
  generatedOpportunities: number;
  updatedOpportunities: number;
  generatedEvidence: number;
  generatedPlans: number;
};

type CronResponse = {
  status: "success" | "failed";
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  github: CollectorStats;
  hackerNews: CollectorStats;
  analysis: AnalysisStats;
  errorMessage: string | null;
};

const emptyCollector = (): CollectorStats => ({
  queriedCount: 0,
  fetchedCount: 0,
  insertedCount: 0,
  duplicateCount: 0,
  queries: [],
  errorMessage: null
});

const emptyAnalysis = (): AnalysisStats => ({
  rawSignalsAnalyzed: 0,
  generatedOpportunities: 0,
  updatedOpportunities: 0,
  generatedEvidence: 0,
  generatedPlans: 0
});

export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json(
      { status: "failed", errorMessage: "Cron secret 不正确" },
      { status: 401 }
    );
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { status: "failed", errorMessage: "Supabase 未配置" },
      { status: 503 }
    );
  }

  const startedAt = new Date().toISOString();
  const startedMs = Date.now();
  const response: CronResponse = {
    status: "success",
    startedAt,
    finishedAt: startedAt,
    durationMs: 0,
    github: emptyCollector(),
    hackerNews: emptyCollector(),
    analysis: emptyAnalysis(),
    errorMessage: null
  };

  const runId = await startRun(supabase, startedAt);

  try {
    const origin = new URL(request.url).origin;
    const [githubResult, hackerNewsResult] = await Promise.allSettled([
      fetchJson(`${origin}/api/collect/github?maxQueries=10&perQuery=8`),
      fetchJson(`${origin}/api/collect/hacker-news?maxQueries=10&perQuery=8`)
    ]);

    response.github =
      githubResult.status === "fulfilled"
        ? normalizeCollector(githubResult.value)
        : failedCollector(githubResult.reason);
    response.hackerNews =
      hackerNewsResult.status === "fulfilled"
        ? normalizeCollector(hackerNewsResult.value)
        : failedCollector(hackerNewsResult.reason);

    const analyzeResult = await fetchJson(`${origin}/api/analyze`, {
      method: "POST"
    });
    response.analysis = normalizeAnalysis(analyzeResult);
    const collectorWarnings = [
      response.github.errorMessage,
      response.hackerNews.errorMessage
    ].filter(Boolean);
    response.errorMessage = collectorWarnings.length
      ? `部分数据源采集失败：${collectorWarnings.join("；")}`
      : null;
    response.finishedAt = new Date().toISOString();
    response.durationMs = Date.now() - startedMs;

    await finishRun(supabase, runId, response);
    return NextResponse.json(response);
  } catch (error) {
    response.status = "failed";
    response.errorMessage = getErrorMessage(error);
    response.finishedAt = new Date().toISOString();
    response.durationMs = Date.now() - startedMs;

    await finishRun(supabase, runId, response);
    return NextResponse.json(response, { status: 500 });
  }
}

function failedCollector(error: unknown): CollectorStats {
  return {
    ...emptyCollector(),
    errorMessage: getErrorMessage(error)
  };
}

async function startRun(
  supabase: NonNullable<ReturnType<typeof createServerSupabaseClient>>,
  startedAt: string
) {
  const run = await supabase
    .from("collect_runs")
    .insert({
      source: "cron",
      status: "running",
      started_at: startedAt,
      metadata: {
        scope: "daily multi-category collect + analyze",
        maxQueries: 20
      }
    })
    .select("id")
    .single();

  if (!run.error) return run.data?.id as string | undefined;

  const fallback = await supabase
    .from("collect_runs")
    .insert({
      source: "cron",
      status: "running",
      items_collected: 0,
      started_at: startedAt
    })
    .select("id")
    .single();

  return fallback.data?.id as string | undefined;
}

async function fetchJson(url: string, init?: RequestInit) {
  const request = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(50_000)
  });
  const payload = await request.json().catch(() => ({}));
  if (!request.ok) {
    throw new Error(payload.errorMessage ?? payload.error ?? `网络错误：HTTP ${request.status}`);
  }
  return payload;
}

function normalizeCollector(payload: Record<string, unknown>): CollectorStats {
  return {
    queriedCount: Number(payload.queriedCount ?? 0),
    fetchedCount: Number(payload.fetchedCount ?? 0),
    insertedCount: Number(payload.insertedCount ?? 0),
    duplicateCount: Number(payload.duplicateCount ?? 0),
    queries: Array.isArray(payload.queries)
      ? (payload.queries as Array<{ query?: string; categoryHint?: string }>)
      : [],
    errorMessage: null
  };
}

function normalizeAnalysis(payload: Record<string, unknown>): AnalysisStats {
  return {
    rawSignalsAnalyzed: Number(payload.rawSignalsAnalyzed ?? payload.analyzedSignals ?? 0),
    generatedOpportunities: Number(payload.opportunitiesGenerated ?? 0),
    updatedOpportunities: Number(payload.opportunitiesUpdated ?? 0),
    generatedEvidence: Number(payload.generatedEvidence ?? payload.evidenceUpserted ?? 0),
    generatedPlans: Number(payload.generatedPlans ?? 0)
  };
}

async function finishRun(
  supabase: NonNullable<ReturnType<typeof createServerSupabaseClient>>,
  runId: string | undefined,
  result: CronResponse
) {
  if (!runId) return;
  const update = await supabase
    .from("collect_runs")
    .update({
      status: result.status,
      items_collected: result.github.insertedCount + result.hackerNews.insertedCount,
      fetched_count: result.github.fetchedCount + result.hackerNews.fetchedCount,
      inserted_count: result.github.insertedCount + result.hackerNews.insertedCount,
      duplicate_count: result.github.duplicateCount + result.hackerNews.duplicateCount,
      generated_count: result.analysis.generatedOpportunities,
      updated_count: result.analysis.updatedOpportunities,
      finished_at: result.finishedAt,
      error_message: result.errorMessage,
      metadata: {
        durationMs: result.durationMs,
        github: result.github,
        hackerNews: result.hackerNews,
        analysis: result.analysis,
        noNewData:
          result.github.insertedCount + result.hackerNews.insertedCount === 0
            ? "没有新增数据"
            : null
      }
    })
    .eq("id", runId);

  if (update.error) {
    await supabase
      .from("collect_runs")
      .update({
        status: result.status,
        items_collected: result.github.insertedCount + result.hackerNews.insertedCount,
        finished_at: result.finishedAt,
        error_message: result.errorMessage
      })
      .eq("id", runId);
  }
}

function isAuthorizedCronRequest(request: Request) {
  if (process.env.NODE_ENV === "development") return true;
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "每日自动更新失败";
}
