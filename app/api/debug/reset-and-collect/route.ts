import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "This endpoint is only available in development." },
      { status: 403 }
    );
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase server env is not configured" },
      { status: 503 }
    );
  }

  try {
    await supabase.from("generated_plans").delete().not("id", "is", null);
    await supabase.from("evidence").delete().not("id", "is", null);
    await supabase.from("opportunities").delete().not("id", "is", null);
    await supabase.from("low_confidence_signals").delete().not("id", "is", null);
    await supabase.from("raw_signals").delete().not("id", "is", null);
    await supabase.from("collect_runs").delete().not("id", "is", null);

    const origin = new URL(request.url).origin;
    const hn = await fetch(
      `${origin}/api/collect/hacker-news?maxQueries=10&perQuery=8`,
      { cache: "no-store" }
    );
    const hackerNews = await hn.json().catch(() => ({}));
    if (!hn.ok) throw new Error("Hacker News collector failed");

    const gh = await fetch(`${origin}/api/collect/github?maxQueries=10&perQuery=8`, {
      cache: "no-store"
    });
    const github = await gh.json().catch(() => ({}));
    if (!gh.ok) throw new Error("GitHub collector failed");

    const analyzeResponse = await fetch(`${origin}/api/analyze`, {
      method: "POST",
      cache: "no-store"
    });
    const analyze = await analyzeResponse.json().catch(() => ({}));
    if (!analyzeResponse.ok) throw new Error("Analyze failed");

    return NextResponse.json({
      status: "success",
      hackerNews,
      github,
      analyze
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Reset collect failed" },
      { status: 500 }
    );
  }
}
