import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createContentHash,
  keywordsFromQuery,
  persistCollectedSignals,
  resolveCollectQueries,
  summarizeCollectResults
} from "@/lib/live/collect-utils";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const querySchema = z.object({
  q: z.string().optional(),
  categoryHint: z.string().optional(),
  maxQueries: z.coerce.number().min(1).max(20).optional(),
  perQuery: z.coerce.number().min(1).max(20).optional()
});

type HnHit = {
  objectID: string;
  title?: string;
  story_title?: string;
  url?: string;
  story_url?: string;
  story_text?: string;
  comment_text?: string;
  points?: number;
  created_at?: string;
  author?: string;
};

export async function GET(request: Request) {
  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase server env is not configured" },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const collectQueries = resolveCollectQueries({
      q: parsed.data.q,
      categoryHint: parsed.data.categoryHint,
      maxQueries: parsed.data.maxQueries ?? 20
    });
    const perQuery = parsed.data.perQuery ?? 8;
    const results = [];

    for (const collectQuery of collectQueries) {
      const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(
        collectQuery.query
      )}&tags=story&hitsPerPage=${perQuery}`;
      const response = await fetch(url, { next: { revalidate: 0 } });

      if (!response.ok) {
        throw new Error(`Hacker News API failed: ${response.status}`);
      }

      const payload = (await response.json()) as { hits?: HnHit[] };
      const collectedAt = new Date().toISOString();
      const rows = (payload.hits ?? [])
        .map((hit) => {
          const title =
            hit.title ?? hit.story_title ?? "Untitled Hacker News signal";
          const sourceUrl =
            hit.url ??
            hit.story_url ??
            `https://news.ycombinator.com/item?id=${hit.objectID}`;
          const content = [title, hit.story_text, hit.comment_text]
            .filter(Boolean)
            .join("\n\n")
            .slice(0, 5000);

          return {
            platform: "Hacker News",
            source_url: sourceUrl,
            source_title: title,
            content,
            query: collectQuery.query,
            category_hint: collectQuery.categoryHint,
            author_role: hit.author ? `HN user: ${hit.author}` : "Hacker News user",
            language: "en",
            keywords: keywordsFromQuery(collectQuery.query),
            raw_score: hit.points ?? 0,
            collected_at: collectedAt,
            source_created_at: hit.created_at ?? null,
            content_hash: createContentHash([
              "Hacker News",
              sourceUrl,
              title,
              content
            ])
          };
        })
        .filter((row) => row.source_url && row.content);

      results.push(
        await persistCollectedSignals({
          supabase,
          source: "Hacker News",
          collectQuery,
          rows
        })
      );
    }

    return NextResponse.json(summarizeCollectResults("hacker-news", results));
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Collect failed";
}
