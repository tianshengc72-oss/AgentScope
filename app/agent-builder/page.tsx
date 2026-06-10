import { AgentBuilderClient } from "@/components/agent-builder/agent-builder-client";
import { defaultOpportunityId, getDefaultOpportunity } from "@/lib/data/opportunities";
import { getCachedLiveOpportunityById } from "@/lib/live/opportunity-store";

export const metadata = {
  title: "方案生成"
};

type AgentBuilderPageProps = {
  searchParams?: Promise<{
    opportunity?: string;
  }>;
};

export default async function AgentBuilderPage({
  searchParams
}: AgentBuilderPageProps) {
  const resolvedSearchParams = await searchParams;
  const opportunity = await getCachedLiveOpportunityById(
    resolvedSearchParams?.opportunity ?? defaultOpportunityId
  );

  return <AgentBuilderClient opportunity={opportunity ?? getDefaultOpportunity()} />;
}
