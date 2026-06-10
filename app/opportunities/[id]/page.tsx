import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OpportunityDetailPanel } from "@/components/opportunities/opportunity-detail-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getOpportunityDisplayName,
  opportunities
} from "@/lib/data/opportunities";
import { getCachedLiveOpportunityById } from "@/lib/live/opportunity-store";

export const dynamic = "force-dynamic";

type DetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export function generateStaticParams() {
  return opportunities.map((opportunity) => ({
    id: opportunity.id
  }));
}

export async function generateMetadata({
  params
}: DetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const opportunity = await getCachedLiveOpportunityById(id);

  return {
    title: opportunity ? getOpportunityDisplayName(opportunity) : "机会详情"
  };
}

export default async function OpportunityDetailPage({ params }: DetailPageProps) {
  const { id } = await params;
  const opportunity = await getCachedLiveOpportunityById(id);

  if (!opportunity) {
    return (
      <div className="flex h-full items-center justify-center bg-[#f5f5f7] p-6">
        <div className="max-w-2xl rounded-[36px] border border-zinc-200 bg-white p-10 text-center shadow-[0_18px_46px_rgba(24,24,27,0.07)]">
          <Badge variant="secondary">未找到机会信号</Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-zinc-950">
            这个机会暂时不存在
          </h1>
          <p className="mt-4 text-base leading-7 text-[#6e6e73]">
            可能是链接已经失效，或当前 mock 数据中还没有收录该机会。
          </p>
          <Button asChild className="mt-8">
            <Link href="/">
              返回机会总览
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return <OpportunityDetailPanel opportunity={opportunity} />;
}
