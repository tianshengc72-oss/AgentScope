import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  findCollectTopicByCategory,
  getBatchCollectQueries,
  type CollectQuery
} from "@/lib/live/collect-config";

export type RawSignalInsert = {
  platform: string;
  source_url: string;
  source_title: string;
  content: string;
  query: string;
  category_hint: string;
  author_role: string;
  language: string;
  keywords: string[];
  raw_score: number;
  collected_at: string;
  source_created_at: string | null;
  content_hash: string;
};

export type QueryCollectResult = {
  source: string;
  query: string;
  categoryHint: string;
  fetchedCount: number;
  insertedCount: number;
  duplicateCount: number;
  reason?: string;
};

export type CollectorSummary = {
  source: string;
  queriedCount: number;
  fetchedCount: number;
  insertedCount: number;
  duplicateCount: number;
  categories: string[];
  queries: QueryCollectResult[];
  reason?: string;
};

export function normalizeContent(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

export function createContentHash(parts: Array<string | null | undefined>) {
  const normalized = parts.map((part) => normalizeContent(part ?? "")).join("|");
  return createHash("sha256").update(normalized).digest("hex");
}

export function keywordsFromQuery(query: string) {
  return Array.from(
    new Set(query.split(/\s+/).map((item) => item.trim()).filter(Boolean))
  );
}

export function resolveCollectQueries({
  q,
  categoryHint,
  maxQueries
}: {
  q?: string | null;
  categoryHint?: string | null;
  maxQueries?: number;
}) {
  if (q?.trim()) {
    const topic = findCollectTopicByCategory(categoryHint);
    return [
      {
        query: q.trim(),
        categoryHint: categoryHint?.trim() || topic?.category || "未分类信号",
        label: topic?.label || "自定义搜索"
      }
    ];
  }

  return getBatchCollectQueries(maxQueries ?? 20);
}

async function insertCollectRun(
  supabase: SupabaseClient,
  source: string,
  item: CollectQuery
) {
  const { data, error } = await supabase
    .from("collect_runs")
    .insert({
      source,
      query: item.query,
      category_hint: item.categoryHint,
      status: "running",
      items_collected: 0,
      fetched_count: 0,
      inserted_count: 0,
      duplicate_count: 0,
      started_at: new Date().toISOString()
    })
    .select("id")
    .single();

  if (!error) return data?.id as string | undefined;

  const fallback = await supabase
    .from("collect_runs")
    .insert({
      source,
      status: "running",
      items_collected: 0,
      started_at: new Date().toISOString()
    })
    .select("id")
    .single();

  if (fallback.error) throw fallback.error;
  return fallback.data?.id as string | undefined;
}

async function updateCollectRun(
  supabase: SupabaseClient,
  runId: string | undefined,
  payload: Record<string, unknown>
) {
  if (!runId) return;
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

export async function persistCollectedSignals({
  supabase,
  source,
  collectQuery,
  rows
}: {
  supabase: SupabaseClient;
  source: string;
  collectQuery: CollectQuery;
  rows: RawSignalInsert[];
}): Promise<QueryCollectResult> {
  const runId = await insertCollectRun(supabase, source, collectQuery);
  const uniqueRows = Array.from(
    new Map(rows.map((row) => [row.content_hash, row])).values()
  );

  try {
    const hashes = uniqueRows.map((row) => row.content_hash).filter(Boolean);
    const hashLookup = hashes.length
      ? await supabase
          .from("raw_signals")
          .select("content_hash")
          .in("content_hash", hashes)
      : { data: [], error: null };

    const legacySchema = Boolean(hashLookup.error);
    const existingValues = new Set<string>();

    if (legacySchema) {
      const urls = uniqueRows.map((row) => row.source_url);
      const legacyLookup = urls.length
        ? await supabase.from("raw_signals").select("source_url").in("source_url", urls)
        : { data: [], error: null };
      if (legacyLookup.error) throw legacyLookup.error;
      for (const row of legacyLookup.data ?? []) {
        if (row.source_url) existingValues.add(row.source_url);
      }
    } else {
      for (const row of hashLookup.data ?? []) {
        if (row.content_hash) existingValues.add(row.content_hash);
      }
    }

    const candidateRows = legacySchema
      ? Array.from(new Map(uniqueRows.map((row) => [row.source_url, row])).values())
      : uniqueRows;
    const insertedRows = candidateRows.filter((row) =>
      legacySchema
        ? !existingValues.has(row.source_url)
        : !existingValues.has(row.content_hash)
    );
    const duplicateCount = uniqueRows.length - insertedRows.length;

    if (insertedRows.length > 0) {
      const { error: insertError } = await supabase
        .from("raw_signals")
        .insert(
          legacySchema
            ? insertedRows.map(toLegacyRawSignal)
            : insertedRows
        );
      if (insertError) throw insertError;
    }

    await updateCollectRun(supabase, runId, {
      status: "success",
      items_collected: insertedRows.length,
      fetched_count: uniqueRows.length,
      inserted_count: insertedRows.length,
      duplicate_count: duplicateCount,
      metadata: {
        reason:
          insertedRows.length === 0
            ? "本次采集未发现新增信号，可能是关键词结果已存在或公开 API 暂无新内容。"
            : undefined
      }
    });

    return {
      source,
      query: collectQuery.query,
      categoryHint: collectQuery.categoryHint,
      fetchedCount: uniqueRows.length,
      insertedCount: insertedRows.length,
      duplicateCount,
      reason:
        insertedRows.length === 0
          ? "本次采集未发现新增信号，可能是关键词结果已存在或公开 API 暂无新内容。"
          : undefined
    };
  } catch (error) {
    await updateCollectRun(supabase, runId, {
      status: "failed",
      error_message: error instanceof Error ? error.message : "Unknown collect error"
    });
    throw error;
  }
}

function toLegacyRawSignal(row: RawSignalInsert) {
  return {
    platform: row.platform,
    source_url: row.source_url,
    source_title: row.source_title,
    content: row.content,
    author_role: row.author_role,
    language: row.language,
    keywords: row.keywords,
    raw_score: row.raw_score,
    collected_at: row.collected_at
  };
}

export function summarizeCollectResults(source: string, items: QueryCollectResult[]) {
  const fetchedCount = items.reduce((sum, item) => sum + item.fetchedCount, 0);
  const insertedCount = items.reduce((sum, item) => sum + item.insertedCount, 0);
  const duplicateCount = items.reduce((sum, item) => sum + item.duplicateCount, 0);

  return {
    source,
    queriedCount: items.length,
    fetchedCount,
    insertedCount,
    duplicateCount,
    categories: Array.from(new Set(items.map((item) => item.categoryHint))),
    queries: items,
    reason:
      insertedCount === 0
        ? "本次采集未发现新增信号，可能是关键词结果已存在或公开 API 暂无新内容。"
        : undefined
  } satisfies CollectorSummary;
}
