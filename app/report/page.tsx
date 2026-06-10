import { ProductReportClient } from "@/components/report/product-report-client";
import { defaultOpportunityId, getDefaultOpportunity } from "@/lib/data/opportunities";
import { getCachedLiveOpportunityById } from "@/lib/live/opportunity-store";

export const metadata = {
  title: "产品机会报告"
};

type ProductReportPageProps = {
  searchParams?: Promise<{
    opportunity?: string;
  }>;
};

export default async function ProductReportPage({
  searchParams
}: ProductReportPageProps) {
  const resolvedSearchParams = await searchParams;
  const opportunity = await getCachedLiveOpportunityById(
    resolvedSearchParams?.opportunity ?? defaultOpportunityId
  );

  return <ProductReportClient opportunity={opportunity ?? getDefaultOpportunity()} />;
}
