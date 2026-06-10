"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getOpportunityDisplayName, type Opportunity } from "@/lib/data/opportunities";

const sections = [
  "核心判断",
  "需求证据",
  "目标用户",
  "评分模型",
  "产品方案",
  "MVP 路线",
  "风险设计",
  "验证计划"
] as const;

type ReportSection = (typeof sections)[number];

type ProductReportClientProps = {
  opportunity: Opportunity;
};

export function ProductReportClient({ opportunity }: ProductReportClientProps) {
  const [activeSection, setActiveSection] = useState<ReportSection>("核心判断");
  const [showPrototypeBrief, setShowPrototypeBrief] = useState(false);
  const displayName = getOpportunityDisplayName(opportunity);

  const sectionContent = useMemo(() => {
    switch (activeSection) {
      case "核心判断":
        return <CoreJudgement opportunity={opportunity} />;
      case "需求证据":
        return <SignalEvidence opportunity={opportunity} />;
      case "目标用户":
        return <TargetUser opportunity={opportunity} />;
      case "评分模型":
        return <ScoringModel opportunity={opportunity} />;
      case "产品方案":
        return <ProductPlan opportunity={opportunity} />;
      case "MVP 路线":
        return <MvpRoadmap opportunity={opportunity} />;
      case "风险设计":
        return <RiskDesign opportunity={opportunity} />;
      case "验证计划":
        return <ValidationPlan opportunity={opportunity} />;
      default:
        return null;
    }
  }, [activeSection, opportunity]);

  return (
    <div className="relative h-full overflow-hidden bg-[#f5f5f7] p-4 pb-20 text-zinc-950 md:p-5 md:pb-20 xl:p-6 xl:pb-20">
      <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col rounded-[32px] border border-zinc-200 bg-white p-5 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
          <Badge variant="secondary" className="w-fit">
            产品机会报告
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-zinc-950">
            {displayName}
          </h1>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            {opportunity.reportContent.subtitle}
          </p>

          <div className="mt-5 rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
            <div className="text-xs text-zinc-500">机会评分</div>
            <div className="mt-2 text-5xl font-semibold tracking-tight text-zinc-950">
              {opportunity.opportunityScore}
            </div>
            <Progress value={opportunity.opportunityScore} className="mt-4" />
            <div className="mt-4 text-sm font-medium text-zinc-800">
              {opportunity.recommendedAction}
            </div>
          </div>

          <nav className="mt-5 grid gap-2 overflow-y-auto pr-1">
            {sections.map((section) => (
              <button
                key={section}
                type="button"
                onClick={() => setActiveSection(section)}
                className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all duration-300 ${
                  activeSection === section
                    ? "border-zinc-950 bg-zinc-950 text-white"
                    : "border-zinc-200 bg-[#f7f8fa] text-zinc-600 hover:border-zinc-300 hover:bg-white hover:text-zinc-950"
                }`}
              >
                {section}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-h-0 overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
          <div className="flex items-start justify-between gap-4 border-b border-zinc-200 p-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
                <FileText className="h-4 w-4" />
                {opportunity.reportContent.reportType}
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
                {activeSection}
              </h2>
            </div>
            <Badge className="px-3.5 py-1.5">报告面板</Badge>
          </div>

          <div className="h-[calc(100%-94px)] overflow-y-auto p-5">
            {sectionContent}
          </div>
        </main>
      </div>

      <div className="absolute bottom-0 left-0 right-0 border-t border-zinc-200 bg-white/86 px-4 py-3 backdrop-blur-xl md:px-5 xl:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-zinc-500">
            当前报告：<span className="font-medium text-zinc-950">{displayName}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/agent-builder?opportunity=${opportunity.id}`}>
                <ArrowLeft className="h-4 w-4" />
                返回方案生成
              </Link>
            </Button>
            <Button type="button" onClick={() => window.print()}>
              <Download className="h-4 w-4" />
              导出 PDF 报告
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPrototypeBrief(true)}
            >
              生成原型设计简报
            </Button>
          </div>
        </div>
      </div>

      {showPrototypeBrief ? (
        <PrototypeBriefModal
          opportunity={opportunity}
          onClose={() => setShowPrototypeBrief(false)}
        />
      ) : null}
    </div>
  );
}

function CoreJudgement({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="space-y-5">
      <div className="rounded-[32px] border border-zinc-200 bg-[#f7f8fa] p-7">
        <div className="text-sm font-medium text-zinc-500">核心判断</div>
        <blockquote className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-zinc-950 xl:text-4xl">
          {opportunity.reportContent.coreJudgement}
        </blockquote>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          ["机会方向", opportunity.category],
          ["推荐动作", opportunity.recommendedAction],
          ["来源平台", opportunity.sourcePlatforms.slice(0, 3).join(" / ")]
        ].map(([label, value]) => (
          <InfoCard key={label} label={label} value={value} />
        ))}
      </div>
    </div>
  );
}

function SignalEvidence({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
      <div className="space-y-3">
        {opportunity.signalEvidence.quotes.map((quote, index) => (
          <blockquote
            key={`${quote}-${index}`}
            className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5 text-sm leading-7 text-zinc-700"
          >
            <div className="mb-2 text-xs font-medium text-zinc-400">
              代表性用户原话 0{index + 1}
            </div>
            “{quote}”
          </blockquote>
        ))}
      </div>
      <div className="space-y-4">
        <div className="rounded-[28px] border border-zinc-200 bg-white p-5">
          <div className="text-sm font-semibold text-zinc-950">高频关键词</div>
          <div className="mt-4 flex flex-wrap gap-2">
            {opportunity.signalEvidence.keywords.map((keyword) => (
              <Badge key={keyword} variant="outline" className="border-zinc-200 bg-zinc-50">
                {keyword}
              </Badge>
            ))}
          </div>
        </div>
        <div className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
          <div className="text-sm font-semibold text-zinc-950">讨论信号总结</div>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            {opportunity.signalEvidence.summary}
          </p>
        </div>
      </div>
    </div>
  );
}

function TargetUser({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-[30px] border border-zinc-200 bg-[#f7f8fa] p-6">
        <div className="text-sm font-semibold text-zinc-950">目标用户</div>
        <div className="mt-4 grid gap-3">
          {opportunity.targetUsers.map((user) => (
            <div key={user} className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-700">
              {user}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[30px] border border-zinc-200 bg-white p-6">
        <div className="text-sm font-semibold text-zinc-950">典型场景</div>
        <p className="mt-4 text-base leading-8 text-zinc-700">
          {opportunity.reportContent.scenario}
        </p>
        <div className="mt-5 rounded-3xl border border-zinc-200 bg-[#f7f8fa] p-5">
          <div className="text-sm font-semibold text-zinc-950">核心矛盾</div>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            {opportunity.reportContent.coreConflict}
          </p>
        </div>
      </div>
    </div>
  );
}

function ScoringModel({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <div className="grid gap-3 md:grid-cols-2">
        {opportunity.scoringModel.map((item) => (
          <div key={item.name} className="rounded-[26px] border border-zinc-200 bg-white p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-zinc-950">
                {item.name} · {item.weight}
              </span>
              <span className="font-semibold text-zinc-950">{item.score}</span>
            </div>
            <Progress value={item.score} />
            <p className="mt-2 text-xs leading-6 text-zinc-500">{item.note}</p>
          </div>
        ))}
      </div>
      <div className="rounded-[30px] border border-zinc-200 bg-[#f7f8fa] p-6">
        <div className="text-sm text-zinc-500">总分</div>
        <div className="mt-3 text-7xl font-semibold tracking-tight text-zinc-950">
          {opportunity.opportunityScore}
        </div>
        <p className="mt-4 text-sm leading-7 text-zinc-600">
          机会评分 = 需求热度 25% + 痛点强度 20% + 可实现性 20% + 商业价值 15% + 竞争风险 10% + 留存潜力 10%。
        </p>
      </div>
    </div>
  );
}

function ProductPlan({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
      <div className="rounded-[30px] border border-zinc-200 bg-[#f7f8fa] p-6">
        <div className="text-sm font-semibold text-zinc-950">产品定位</div>
        <p className="mt-4 text-lg font-semibold leading-8 text-zinc-950">
          {opportunity.generatedPlan.positioning}
        </p>
        <div className="mt-5 rounded-3xl border border-zinc-200 bg-white p-5">
          <div className="text-sm text-zinc-500">核心价值</div>
          <p className="mt-2 text-base leading-7 text-zinc-800">
            {opportunity.generatedPlan.coreValue}
          </p>
        </div>
      </div>
      <div className="rounded-[30px] border border-zinc-200 bg-white p-6">
        <div className="text-sm font-semibold text-zinc-950">核心功能</div>
        <div className="mt-4 grid gap-3">
          {opportunity.generatedPlan.keyFeatures.map((feature) => (
            <div key={feature} className="rounded-2xl border border-zinc-200 bg-[#f7f8fa] px-4 py-3 text-sm font-medium text-zinc-700">
              {feature}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MvpRoadmap({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {opportunity.generatedPlan.roadmap.map((item) => (
        <div key={item.title} className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
          <Badge variant="secondary" className="bg-white">{item.phase}</Badge>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950">
            {item.title}
          </h3>
          <p className="mt-3 text-sm leading-7 text-zinc-600">{item.goal}</p>
          <div className="mt-4 grid gap-2">
            {item.features.map((feature) => (
              <div key={feature} className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                {feature}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RiskDesign({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-[30px] border border-amber-200 bg-amber-50/70 p-6">
        <div className="text-sm font-semibold text-zinc-950">风险</div>
        <div className="mt-4 grid gap-3">
          {opportunity.generatedPlan.risks.map((risk) => (
            <div key={risk} className="text-sm leading-7 text-zinc-700">
              · {risk}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[30px] border border-zinc-200 bg-white p-6">
        <div className="text-sm font-semibold text-zinc-950">设计策略</div>
        <div className="mt-4 grid gap-3">
          {opportunity.generatedPlan.trustStrategies.map((strategy) => (
            <div key={strategy} className="text-sm leading-7 text-zinc-700">
              · {strategy}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ValidationPlan({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="rounded-[30px] border border-zinc-200 bg-[#f7f8fa] p-6">
      <div className="text-sm font-semibold text-zinc-950">下一步验证计划</div>
      <div className="mt-5 grid gap-3">
        {opportunity.reportContent.validationPlan.map((item, index) => (
          <div key={item} className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 text-xs font-semibold text-white">
              {String(index + 1).padStart(2, "0")}
            </div>
            <span className="text-sm leading-6 text-zinc-700">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[26px] border border-zinc-200 bg-white p-5">
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="mt-2 text-base font-semibold leading-7 text-zinc-950">
        {value}
      </div>
    </div>
  );
}

function PrototypeBriefModal({
  opportunity,
  onClose
}: {
  opportunity: Opportunity;
  onClose: () => void;
}) {
  const brief = opportunity.generatedPlan.prototypeBrief;
  const groups = [
    ["推荐页面结构", brief.screens],
    ["关键交互", brief.interactions],
    ["设计注意事项", brief.designNotes],
    ["原型优先级", brief.priorities]
  ];

  return (
    <div className="fixed inset-0 z-[70] bg-zinc-950/18 p-4 backdrop-blur-sm">
      <button
        type="button"
        aria-label="关闭原型设计简报"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onClose}
      />
      <div className="relative mx-auto mt-16 max-h-[76vh] max-w-4xl overflow-y-auto rounded-[32px] border border-zinc-200 bg-white p-6 shadow-[0_32px_90px_rgba(24,24,27,0.18)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-zinc-500">原型设计简报</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
              {getOpportunityDisplayName(opportunity)}
            </h2>
          </div>
          <Button variant="outline" size="icon" className="rounded-full" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {groups.map(([title, items]) => (
            <div key={title as string} className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
              <div className="text-sm font-semibold text-zinc-950">{title}</div>
              <div className="mt-4 grid gap-2">
                {(items as string[]).map((item) => (
                  <div key={item} className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
