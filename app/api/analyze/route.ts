import { NextResponse } from "next/server";
import {
  analyzeSignalsWithRules,
  analyzeWithAI,
  type RawSignalForAnalysis
} from "@/lib/live/rule-analyzer";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

async function runAnalyze() {
  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return {
      status: 503,
      body: { error: "Supabase server env is not configured" }
    };
  }

  const run = await supabase
    .from("collect_runs")
    .insert({
      source: "analyze",
      status: "running",
      started_at: new Date().toISOString(),
      metadata: { analyzer: process.env.OPENAI_API_KEY ? "openai-ready" : "rules" }
    })
    .select("id")
    .single();
  const legacyRun = run.error
    ? await supabase
        .from("collect_runs")
        .insert({
          source: "analyze",
          status: "running",
          items_collected: 0,
          started_at: new Date().toISOString()
        })
        .select("id")
        .single()
    : null;
  const runId = run.data?.id ?? legacyRun?.data?.id;

  try {
    const { data: signals, error } = await supabase
      .from("raw_signals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(600);

    if (error) throw error;

    const rawSignals = (signals ?? []) as RawSignalForAnalysis[];
    if (rawSignals.length === 0) {
      await finishAnalyzeRun(supabase, runId, {
        status: "success",
        generated_count: 0,
        updated_count: 0,
        metadata: { analyzedSignals: 0, lowConfidenceSignals: 0 }
      });
      return {
        status: 200,
        body: {
          analyzedSignals: 0,
          rawSignalsAnalyzed: 0,
          opportunitiesGenerated: 0,
          opportunitiesUpdated: 0,
          evidenceUpserted: 0,
          generatedEvidence: 0,
          generatedPlans: 0,
          lowConfidenceSignals: 0,
          message: "No raw signals to analyze"
        }
      };
    }

    const aiResult = await analyzeWithAI(rawSignals);
    const analyzedResult = aiResult ?? analyzeSignalsWithRules(rawSignals);
    const analyzedGroups = analyzedResult.opportunities;
    const lowConfidenceSignals = analyzedResult.lowConfidenceSignals;

    if (analyzedGroups.length === 0) {
      await writeLowConfidenceSignals(supabase, lowConfidenceSignals);
      await finishAnalyzeRun(supabase, runId, {
        status: "success",
        generated_count: 0,
        updated_count: 0,
        metadata: {
          analyzedSignals: rawSignals.length,
          lowConfidenceSignals: lowConfidenceSignals.length,
          reason: "analyze 没有生成机会：所有聚类证据都不足 3 条。"
        }
      });
      return {
        status: 200,
        body: {
          analyzedSignals: rawSignals.length,
          rawSignalsAnalyzed: rawSignals.length,
          opportunitiesGenerated: 0,
          opportunitiesUpdated: 0,
          evidenceUpserted: 0,
          generatedEvidence: 0,
          generatedPlans: 0,
          lowConfidenceSignals: lowConfidenceSignals.length,
          message: "analyze 没有生成机会：所有聚类证据都不足 3 条。"
        }
      };
    }

    const opportunityRows = analyzedGroups.map((item) => item.opportunityRow);
    const planRows = analyzedGroups.map((item) => item.planRow);
    const evidenceRows = analyzedGroups.flatMap((item) => item.evidenceRows);
    const ids = opportunityRows.map((item) => item.id);

    const { data: existingRows } = await supabase
      .from("opportunities")
      .select("id")
      .in("id", ids);
    const existingIds = new Set((existingRows ?? []).map((item: { id: string }) => item.id));
    const updatedCount = ids.filter((id) => existingIds.has(id)).length;
    const generatedCount = ids.length - updatedCount;

    let opportunityWrite = await supabase
      .from("opportunities")
      .upsert(opportunityRows, { onConflict: "id" });
    if (opportunityWrite.error && isSchemaCompatibilityError(opportunityWrite.error.message)) {
      opportunityWrite = await supabase
        .from("opportunities")
        .upsert(opportunityRows.map(toLegacyOpportunityRow), { onConflict: "id" });
    }
    if (opportunityWrite.error) throw opportunityWrite.error;

    let evidenceWrite = evidenceRows.length
      ? await supabase.from("evidence").upsert(evidenceRows, {
          onConflict: "opportunity_id,source_url,user_quote",
          ignoreDuplicates: true
        })
      : { error: null };
    if (evidenceWrite.error && evidenceRows.length) {
      await supabase.from("evidence").delete().in("opportunity_id", ids);
      evidenceWrite = await supabase.from("evidence").insert(evidenceRows);
    }
    if (evidenceWrite.error) throw evidenceWrite.error;

    let planWrite = await supabase
      .from("generated_plans")
      .upsert(planRows, { onConflict: "opportunity_id" });
    if (planWrite.error) {
      await supabase.from("generated_plans").delete().in("opportunity_id", ids);
      planWrite = await supabase.from("generated_plans").insert(planRows);
    }
    if (planWrite.error) throw planWrite.error;

    await writeLowConfidenceSignals(supabase, lowConfidenceSignals);
    await finishAnalyzeRun(supabase, runId, {
      status: "success",
      generated_count: generatedCount,
      updated_count: updatedCount,
      items_collected: rawSignals.length,
      metadata: {
        analyzedSignals: rawSignals.length,
        evidenceUpserted: evidenceRows.length,
        lowConfidenceSignals: lowConfidenceSignals.length,
        analyzer: aiResult ? "openai" : "rules"
      }
    });

    return {
      status: 200,
      body: {
        analyzedSignals: rawSignals.length,
        rawSignalsAnalyzed: rawSignals.length,
        opportunitiesGenerated: generatedCount,
        opportunitiesUpdated: updatedCount,
        opportunitiesUpserted: opportunityRows.length,
        evidenceUpserted: evidenceRows.length,
        generatedEvidence: evidenceRows.length,
        generatedPlans: planRows.length,
        lowConfidenceSignals: lowConfidenceSignals.length,
        analyzer: aiResult ? "openai" : "rules"
      }
    };
  } catch (error) {
    await finishAnalyzeRun(supabase, runId, {
      status: "failed",
      error_message: error instanceof Error ? error.message : "Unknown analyze error"
    });
    return {
      status: 500,
      body: { error: getErrorMessage(error) }
    };
  }
}

function isSchemaCompatibilityError(message: string) {
  return message.includes("schema cache") || message.includes("column ");
}

function toLegacyOpportunityRow(row: Record<string, unknown>) {
  const {
    source_count: _sourceCount,
    evidence_count: _evidenceCount,
    last_signal_at: _lastSignalAt,
    trend_score: _trendScore,
    ...legacyRow
  } = row;
  return legacyRow;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    if (
      error.message.includes("schema cache") ||
      error.message.includes("column ")
    ) {
      return `Supabase 表结构需要升级：请在 SQL Editor 执行最新 supabase/schema.sql。${error.message}`;
    }
    return error.message;
  }
  if (
    typeof error === "object" &&
    error &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Analyze failed";
}

async function finishAnalyzeRun(
  supabase: ReturnType<typeof createServerSupabaseClient>,
  runId: string | undefined,
  payload: Record<string, unknown>
) {
  if (!supabase || !runId) return;
  const result = await supabase
    .from("collect_runs")
    .update({
      ...payload,
      finished_at: new Date().toISOString()
    })
    .eq("id", runId);
  if (result.error) {
    await supabase
      .from("collect_runs")
      .update({
        status: payload.status,
        items_collected: payload.items_collected ?? 0,
        error_message: payload.error_message ?? null,
        finished_at: new Date().toISOString()
      })
      .eq("id", runId);
  }
}

async function writeLowConfidenceSignals(
  supabase: ReturnType<typeof createServerSupabaseClient>,
  groups: Array<{
    categoryHint: string;
    clusterKey: string;
    signalCount: number;
    reason: string;
    sampleSignalIds: string[];
  }>
) {
  if (!supabase || groups.length === 0) return;
  await supabase.from("low_confidence_signals").insert(
    groups.slice(0, 30).map((group) => ({
      category_hint: group.categoryHint,
      cluster_key: group.clusterKey,
      signal_count: group.signalCount,
      reason: group.reason,
      sample_signal_ids: group.sampleSignalIds
    }))
  );
}

export async function GET() {
  const result = await runAnalyze();
  return NextResponse.json(result.body, { status: result.status });
}

export async function POST() {
  const result = await runAnalyze();
  return NextResponse.json(result.body, { status: result.status });
}
