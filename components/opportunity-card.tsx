import Link from "next/link";
import { ArrowRight, Flame, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Progress } from "@/components/ui/progress";
import type { AgentNeedSample } from "@/types";

export function OpportunityCard({ need }: { need: AgentNeedSample }) {
  return (
    <GlassCard className="group flex h-full flex-col overflow-hidden p-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="secondary">{need.category}</Badge>
          <div className="flex items-center gap-1 text-sm text-zinc-500">
            <Flame className="h-4 w-4" />
            {need.heatIndex}
          </div>
        </div>
        <h3 className="text-lg font-semibold leading-snug text-foreground">
          {need.demandTitle}
        </h3>
      </div>
      <div className="flex-1 space-y-4 py-5">
        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
          {need.userQuote}
        </p>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">机会评分</span>
            <span className="font-medium text-zinc-950">{need.opportunityScore}</span>
          </div>
          <Progress value={need.opportunityScore} />
        </div>
        <div className="flex flex-wrap gap-2">
          {need.painTags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          {need.recommendedDirection}
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href={`/opportunities/${need.id}`}>
            查看
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </GlassCard>
  );
}
