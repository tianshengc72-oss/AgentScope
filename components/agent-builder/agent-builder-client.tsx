"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Layers3, MessageSquareQuote, RefreshCw, Route, ShieldCheck, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOpportunityDisplayName, type Opportunity } from "@/lib/data/opportunities";

const tabs = ["Agent 概念", "用户流程", "MVP 路线", "推荐页面", "风险可信度"] as const;
type BuilderTab = (typeof tabs)[number];

type AgentBuilderClientProps = {
  opportunity: Opportunity;
};

export function AgentBuilderClient({ opportunity }: AgentBuilderClientProps) {
  const [activeTab, setActiveTab] = useState<BuilderTab>("Agent 概念");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState("已生成 Agent MVP 方案");
  const [showPrototypeBrief, setShowPrototypeBrief] = useState(false);
  const displayName = getOpportunityDisplayName(opportunity);

  function regeneratePlan() {
    setIsGenerating(true);
    setGenerationStatus("正在分析用户原话、痛点标签与机会评分……");

    window.setTimeout(() => {
      setIsGenerating(false);
      setGenerationStatus("已生成 Agent MVP 方案");
    }, 1200);
  }

  return (
    <div className="relative h-full overflow-hidden bg-[#f5f5f7] p-4 pb-20 text-zinc-950 md:p-5 md:pb-20 xl:p-6 xl:pb-20">
      <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[0.35fr_0.65fr]">
        <aside className="min-h-0 overflow-hidden rounded-[32px] border border-zinc-200 bg-white p-5 shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
            <MessageSquareQuote className="h-4 w-4" />
            已选择的需求信号
          </div>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-zinc-950">
            {displayName}
          </h1>
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-zinc-600">
            {opportunity.summary}
          </p>

          <blockquote className="mt-5 rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5 text-base leading-8 text-zinc-800">
            “{opportunity.userQuote}”
          </blockquote>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <SmallInfo label="机会评分" value={`${opportunity.opportunityScore}/100`} />
            <SmallInfo label="来源平台" value={opportunity.sourcePlatforms[0]} />
            <SmallInfo label="用户角色" value={opportunity.userRole} />
            <SmallInfo label="推荐动作" value={opportunity.recommendedAction} />
          </div>

          <div className="mt-5">
            <div className="text-xs font-medium tracking-[0.16em] text-zinc-400">
              目标用户
            </div>
            <p className="mt-2 text-sm leading-7 text-zinc-700">
              {opportunity.targetUsers.join(" / ")}
            </p>
          </div>

          <div className="mt-5">
            <div className="text-xs font-medium tracking-[0.16em] text-zinc-400">
              痛点标签
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {opportunity.painTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="border-zinc-200 bg-zinc-50 text-zinc-600"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex min-h-0 flex-col overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-[0_16px_42px_rgba(24,24,27,0.06)]">
          <div className="border-b border-zinc-200 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
                  <Layers3 className="h-4 w-4" />
                  生成的 Agent 产品方案
                </div>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
                  把需求信号转化为可执行的 Agent MVP
                </h2>
                <p className="mt-2 text-sm text-zinc-500">{generationStatus}</p>
              </div>
              <Badge className="w-fit px-3.5 py-1.5">
                机会评分 {opportunity.opportunityScore}
              </Badge>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 rounded-full border border-zinc-200 bg-zinc-100/70 p-1">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 ${
                    activeTab === tab
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-950"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {activeTab === "Agent 概念" ? <ConceptTab opportunity={opportunity} /> : null}
            {activeTab === "用户流程" ? <FlowTab opportunity={opportunity} /> : null}
            {activeTab === "MVP 路线" ? <RoadmapTab opportunity={opportunity} /> : null}
            {activeTab === "推荐页面" ? <ScreensTab opportunity={opportunity} /> : null}
            {activeTab === "风险可信度" ? <TrustTab opportunity={opportunity} /> : null}
          </div>
        </main>
      </div>

      <div className="absolute bottom-0 left-0 right-0 border-t border-zinc-200 bg-white/86 px-4 py-3 backdrop-blur-xl md:px-5 xl:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-zinc-500">
            当前方案：<span className="font-medium text-zinc-950">{displayName}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={regeneratePlan}
              disabled={isGenerating}
              className="active:scale-[0.98]"
            >
              <RefreshCw className={`h-4 w-4 ${isGenerating ? "animate-spin" : ""}`} />
              {isGenerating ? "生成中" : "重新生成方案"}
            </Button>
            <Button asChild>
              <Link href={`/report?opportunity=${opportunity.id}`}>
                导出产品机会报告
                <FileText className="h-4 w-4" />
              </Link>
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

function SmallInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-[#f7f8fa] p-4">
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="mt-2 line-clamp-2 text-sm font-semibold leading-6 text-zinc-950">
        {value}
      </div>
    </div>
  );
}

function ConceptTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
      <div className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
        <div className="text-sm font-semibold text-zinc-950">Agent 项目概念</div>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          {getOpportunityDisplayName(opportunity)}
        </h3>
        <p className="mt-3 text-sm leading-7 text-zinc-700">
          {opportunity.generatedPlan.positioning}
        </p>
        <div className="mt-4 rounded-3xl border border-zinc-200 bg-white p-4">
          <div className="text-xs text-zinc-500">核心价值</div>
          <p className="mt-2 text-lg font-semibold leading-7 text-zinc-950">
            {opportunity.generatedPlan.coreValue}
          </p>
        </div>
      </div>

      <div className="rounded-[28px] border border-zinc-200 bg-white p-5">
        <div className="text-sm font-semibold text-zinc-950">核心任务</div>
        <div className="mt-4 grid gap-3">
          {opportunity.generatedPlan.coreJobs.map((job) => (
            <div key={job} className="flex gap-3 text-sm leading-7 text-zinc-700">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-zinc-500" />
              {job}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[28px] border border-zinc-200 bg-white p-5 lg:col-span-2">
        <div className="text-sm font-semibold text-zinc-950">核心功能</div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {opportunity.generatedPlan.keyFeatures.map((feature) => (
            <div
              key={feature}
              className="rounded-2xl border border-zinc-200 bg-[#f7f8fa] px-4 py-3 text-sm font-medium text-zinc-700"
            >
              {feature}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FlowTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {opportunity.generatedPlan.userFlow.map((step, index) => (
        <div
          key={`${step.title}-${index}`}
          className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-950 text-xs font-semibold text-white">
            {String(index + 1).padStart(2, "0")}
          </div>
          <h3 className="mt-5 text-xl font-semibold tracking-tight text-zinc-950">
            {step.title}
          </h3>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            {step.description}
          </p>
        </div>
      ))}
    </div>
  );
}

function RoadmapTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {opportunity.generatedPlan.roadmap.map((item) => (
        <div key={item.title} className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
          <Badge variant="secondary" className="bg-white">
            {item.phase}
          </Badge>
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

function ScreensTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {opportunity.generatedPlan.recommendedScreens.map((screen) => (
        <div key={screen.name} className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
            <Route className="h-4 w-4" />
            推荐页面
          </div>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950">
            {screen.name}
          </h3>
          <p className="mt-3 text-sm leading-7 text-zinc-600">{screen.role}</p>
          <div className="mt-4 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
            {screen.content}
          </div>
        </div>
      ))}
    </div>
  );
}

function TrustTab({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-[28px] border border-amber-200 bg-amber-50/60 p-5">
        <div className="text-sm font-semibold text-zinc-950">风险提示</div>
        <div className="mt-4 grid gap-3">
          {opportunity.generatedPlan.risks.map((risk) => (
            <div key={risk} className="text-sm leading-7 text-zinc-700">
              · {risk}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[28px] border border-zinc-200 bg-[#f7f8fa] p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
          <ShieldCheck className="h-4 w-4" />
          可信度策略
        </div>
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

function PrototypeBriefModal({
  opportunity,
  onClose
}: {
  opportunity: Opportunity;
  onClose: () => void;
}) {
  const sections = [
    ["推荐页面结构", opportunity.generatedPlan.prototypeBrief.screens],
    ["关键交互", opportunity.generatedPlan.prototypeBrief.interactions],
    ["设计注意事项", opportunity.generatedPlan.prototypeBrief.designNotes],
    ["原型优先级", opportunity.generatedPlan.prototypeBrief.priorities]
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
          {sections.map(([title, items]) => (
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
