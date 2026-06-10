"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText, MessageSquareQuote, Target, Users, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getOpportunityDisplayName, type Opportunity } from "@/lib/data/opportunities";

const tabs = ["评分", "MVP", "风险"] as const;

type DetailTab = (typeof tabs)[number];

export function OpportunityDetailPanel({ opportunity }: { opportunity: Opportunity }) {
  const [activeTab, setActiveTab] = useState<DetailTab>("评分");
  const displayName = getOpportunityDisplayName(opportunity);

  return (
    <div className="h-full overflow-hidden bg-[#f5f5f7] p-4 text-zinc-950 md:p-5 xl:p-6">
      <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[0.3fr_0.4fr_0.3fr]">
        <aside className="flex min-h-0 flex-col rounded-[32px] border border-zinc-200 bg-white p-5 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
          <Button asChild variant="ghost" size="sm" className="mb-4 self-start">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              返回机会总览
            </Link>
          </Button>

          <Badge variant="secondary" className="w-fit">
            {opportunity.category}
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-zinc-950">
            {displayName}
          </h1>
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-zinc-600">
            {opportunity.summary}
          </p>

          <div className="mt-5 rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
            <div className="text-xs text-zinc-500">机会评分</div>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-6xl font-semibold tracking-tight text-zinc-950">
                {opportunity.opportunityScore}
              </span>
              <span className="pb-2 text-sm text-zinc-500">/ 100</span>
            </div>
            <Progress value={opportunity.opportunityScore} className="mt-4" />
            <div className="mt-4 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-800">
              {opportunity.recommendedAction}
            </div>
          </div>

          <div className="mt-5 grid gap-3 text-sm">
            <InfoBlock icon={Users} title="目标用户">
              {opportunity.targetUsers.join(" / ")}
            </InfoBlock>
            <InfoBlock icon={Target} title="来源平台">
              {opportunity.sourcePlatforms.join(" / ")}
            </InfoBlock>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {opportunity.painTags.slice(0, 6).map((tag) => (
              <Badge key={tag} variant="outline" className="border-zinc-200 bg-zinc-50">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="mt-auto flex flex-col gap-2 pt-5">
            <Button asChild>
              <Link href={`/agent-builder?opportunity=${opportunity.id}`}>
                生成 Agent 方案
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/report?opportunity=${opportunity.id}`}>
                导出产品机会报告
                <FileText className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </aside>

        <main className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4">
          <section className="rounded-[32px] border border-zinc-200 bg-white p-5 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
              <MessageSquareQuote className="h-4 w-4" />
              用户原话
            </div>
            <blockquote className="mt-4 rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5 text-lg leading-8 text-zinc-800">
              “{opportunity.userQuote}”
            </blockquote>
          </section>

          <section className="min-h-0 overflow-hidden rounded-[32px] border border-zinc-200 bg-white p-5 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-zinc-950">
                  需求信号证据
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  来自真实讨论的代表原话、关键词和场景总结。
                </p>
              </div>
              <Badge variant="outline" className="border-zinc-200 bg-zinc-50">
                {opportunity.signalEvidence.discussionCount} 条讨论
              </Badge>
            </div>

            <div className="mt-4 grid max-h-[calc(100%-70px)] gap-4 overflow-y-auto pr-1">
              <div className="rounded-[26px] border border-zinc-200 bg-[#f7f8fa] p-4">
                <div className="text-sm font-semibold text-zinc-950">讨论信号总结</div>
                <p className="mt-2 text-sm leading-7 text-zinc-600">
                  {opportunity.signalEvidence.summary}
                </p>
              </div>

              <div className="grid gap-3">
                {opportunity.signalEvidence.quotes.map((quote, index) => (
                  <blockquote
                    key={`${quote}-${index}`}
                    className="rounded-[24px] border border-zinc-200 bg-white p-4 text-sm leading-7 text-zinc-700"
                  >
                    <div className="mb-2 text-xs font-medium text-zinc-400">
                      代表性用户原话 0{index + 1}
                    </div>
                    “{quote}”
                  </blockquote>
                ))}
              </div>

              <div className="rounded-[26px] border border-zinc-200 bg-white p-4">
                <div className="text-sm font-semibold text-zinc-950">痛点聚类</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {opportunity.signalEvidence.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[26px] border border-zinc-200 bg-white p-4">
                <div className="text-sm font-semibold text-zinc-950">使用场景</div>
                <p className="mt-2 text-sm leading-7 text-zinc-600">
                  {opportunity.userScenario}
                </p>
              </div>
            </div>
          </section>
        </main>

        <aside className="flex min-h-0 flex-col rounded-[32px] border border-zinc-200 bg-white p-5 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
          <div className="grid grid-cols-3 gap-1 rounded-full border border-zinc-200 bg-zinc-100/70 p-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition-all duration-300 ${
                  activeTab === tab
                    ? "bg-white text-zinc-950 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-950"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-5 min-h-0 flex-1 overflow-y-auto pr-1">
            {activeTab === "评分" ? <ScoringTab opportunity={opportunity} /> : null}
            {activeTab === "MVP" ? <MvpTab opportunity={opportunity} /> : null}
            {activeTab === "风险" ? <RiskTab opportunity={opportunity} /> : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

function InfoBlock({
  icon: Icon,
  title,
  children
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
        <Icon className="h-4 w-4" />
        {title}
      </div>
      <div className="mt-2 leading-6 text-zinc-800">{children}</div>
    </div>
  );
}

function ScoringTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="space-y-3">
      <div className="rounded-[26px] border border-zinc-200 bg-[#f7f8fa] p-4 text-sm leading-7 text-zinc-600">
        机会评分 = 需求热度 25% + 痛点强度 20% + 可实现性 20% + 商业价值 15% + 竞争风险 10% + 留存潜力 10%
      </div>
      {opportunity.scoringModel.map((item) => (
        <div key={item.name} className="rounded-[24px] border border-zinc-200 bg-white p-4">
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
  );
}

function MvpTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="space-y-4">
      <div className="rounded-[26px] border border-zinc-200 bg-[#f7f8fa] p-4">
        <div className="text-sm font-semibold text-zinc-950">产品设计判断</div>
        <p className="mt-2 text-sm leading-7 text-zinc-600">
          {opportunity.designInsight}
        </p>
      </div>
      <div className="grid gap-2">
        {opportunity.mvpFeatures.map((feature) => (
          <div
            key={feature}
            className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-700"
          >
            {feature}
          </div>
        ))}
      </div>
    </div>
  );
}

function RiskTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="space-y-4">
      <div className="rounded-[26px] border border-amber-200 bg-amber-50/60 p-4">
        <div className="text-sm font-semibold text-zinc-950">风险提示</div>
        <div className="mt-3 grid gap-2">
          {opportunity.generatedPlan.risks.map((risk) => (
            <div key={risk} className="text-sm leading-6 text-zinc-700">
              · {risk}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[26px] border border-zinc-200 bg-white p-4">
        <div className="text-sm font-semibold text-zinc-950">可信度设计</div>
        <div className="mt-3 grid gap-2">
          {opportunity.generatedPlan.trustStrategies.map((strategy) => (
            <div key={strategy} className="text-sm leading-6 text-zinc-600">
              · {strategy}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
