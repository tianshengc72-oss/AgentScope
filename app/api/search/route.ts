import { NextResponse } from "next/server";
import { z } from "zod";
import { getLiveOpportunities } from "@/lib/live/opportunity-store";

const searchSchema = z.object({
  q: z.string().optional(),
  id: z.string().optional(),
  category: z.string().optional(),
  platform: z.string().optional(),
  minScore: z.coerce.number().optional(),
  minFeasibility: z.coerce.number().optional(),
  recommendedAction: z.string().optional(),
  limit: z.coerce.number().optional()
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = searchSchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid search params", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = await getLiveOpportunities({
    query: parsed.data.q,
    id: parsed.data.id,
    category: parsed.data.category,
    platform: parsed.data.platform,
    minScore: parsed.data.minScore,
    minFeasibility: parsed.data.minFeasibility,
    recommendedAction: parsed.data.recommendedAction,
    limit: parsed.data.limit ?? 60
  });

  return NextResponse.json(result);
}
