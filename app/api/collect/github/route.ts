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

type GitHubIssue = {
  html_url: string;
  title: string;
  body: string | null;
  comments: number;
  created_at: string;
  updated_at?: string;
  user?: {
    login?: string;
  };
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
      const githubQuery = `${collectQuery.query} in:title,body type:issue`;
      const url = `https://api.github.com/search/issues?q=${encodeURIComponent(
        githubQuery
      )}&per_page=${perQuery}&sort=updated&order=desc`;
      const response = await fetch(url, {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "AgentScope-MVP"
        },
        next: { revalidate: 0 }
      });

      if (!response.ok) {
        const remaining = response.headers.get("x-ratelimit-remaining");
        if (response.status === 403 || response.status === 429) {
          throw new Error(
            `GitHub API 限流：HTTP ${response.status}，remaining=${remaining ?? "unknown"}`
          );
        }
        throw new Error(`GitHub Search API failed: ${response.status}`);
      }

      const payload = (await response.json()) as { items?: GitHubIssue[] };
      const collectedAt = new Date().toISOString();
      const rows = (payload.items ?? [])
        .map((issue) => {
          const content = [issue.title, issue.body]
            .filter(Boolean)
            .join("\n\n")
            .slice(0, 5000);

          return {
            platform: "GitHub",
            source_url: issue.html_url,
            source_title: issue.title,
            content,
            query: collectQuery.query,
            category_hint: collectQuery.categoryHint,
            author_role: issue.user?.login
              ? `GitHub user: ${issue.user.login}`
              : "GitHub user",
            language: "unknown",
            keywords: keywordsFromQuery(collectQuery.query),
            raw_score: issue.comments ?? 0,
            collected_at: collectedAt,
            source_created_at: issue.created_at ?? null,
            content_hash: createContentHash([
              "GitHub",
              issue.html_url,
              issue.title,
              content
            ])
          };
        })
        .filter((row) => row.source_url && row.content);

      results.push(
        await persistCollectedSignals({
          supabase,
          source: "GitHub",
          collectQuery,
          rows
        })
      );
    }

    return NextResponse.json(summarizeCollectResults("github", results));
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
