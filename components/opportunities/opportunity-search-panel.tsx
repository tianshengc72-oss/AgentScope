"use client";

import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  allPlatforms,
  allRecommendedActions,
  allTargetUsers,
  categoryDirections,
  filterOpportunities,
  getCategoryDirectionLabel,
  getOpportunityDisplayName,
  getTopOpportunities,
  type Opportunity,
  type OpportunityFilters
} from "@/lib/data/opportunities";

const pagePadding = "px-6 sm:px-10 lg:px-16 xl:px-[72px]";

type OpportunitySearchPanelProps = {
  initialQuery?: string;
  opportunities: Opportunity[];
};

export function OpportunitySearchPanel({
  initialQuery = "",
  opportunities
}: OpportunitySearchPanelProps) {
  const router = useRouter();
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("");
  const [targetUser, setTargetUser] = useState("");
  const [platform, setPlatform] = useState("");
  const [minScore, setMinScore] = useState("");
  const [minFeasibility, setMinFeasibility] = useState("");
  const [recommendedAction, setRecommendedAction] = useState("");

  const filters: OpportunityFilters = useMemo(
    () => ({
      category: category || undefined,
      targetUser: targetUser || undefined,
      platform: platform || undefined,
      minScore: minScore ? Number(minScore) : undefined,
      minFeasibility: minFeasibility ? Number(minFeasibility) : undefined,
      recommendedAction: recommendedAction || undefined
    }),
    [category, minFeasibility, minScore, platform, recommendedAction, targetUser]
  );

  const filteredResults = useMemo(
    () => filterOpportunities(query, filters),
    [filters, query]
  );

  const hasActiveFilter =
    Boolean(query.trim()) ||
    Boolean(category) ||
    Boolean(targetUser) ||
    Boolean(platform) ||
    Boolean(minScore) ||
    Boolean(minFeasibility) ||
    Boolean(recommendedAction);

  const results = hasActiveFilter
    ? filteredResults
    : getTopOpportunities(6, opportunities);

  const activeFilterLabels = [
    category && getCategoryDirectionLabel(category),
    targetUser,
    platform,
    minScore && `机会评分 ${minScore}+`,
    minFeasibility && `可实现性 ${minFeasibility}+`,
    recommendedAction,
    query.trim() && `关键词「${query.trim()}」`
  ].filter(Boolean);

  function scrollToResults() {
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  }

  function handleDirectionClick(nextCategory: string) {
    setCategory(nextCategory);
    scrollToResults();
  }

  function handleSearchChange(value: string) {
    setQuery(value);
  }

  function clearFilters() {
    setQuery("");
    setCategory("");
    setTargetUser("");
    setPlatform("");
    setMinScore("");
    setMinFeasibility("");
    setRecommendedAction("");
    router.replace("/", { scroll: false });
  }

  return (
    <section className={`w-full py-12 ${pagePadding}`}>
      <div className="rounded-[40px] border border-zinc-200 bg-white p-6 shadow-[0_18px_46px_rgba(24,24,27,0.06)] md:p-8 xl:p-10">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="text-sm font-semibold tracking-[0.18em] text-zinc-400">
              方向定位
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 md:text-5xl">
              你想找什么方向的 Agent 机会？
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[#6e6e73]">
              选择一个方向，AgentScope 会基于统一机会数据集筛选对应的高潜力 Agent 机会。
            </p>
          </div>

          <label className="flex min-h-12 w-full items-center gap-3 rounded-full border border-zinc-200 bg-[#f5f5f7] px-5 text-sm text-zinc-500 transition-all duration-300 focus-within:border-zinc-300 focus-within:bg-white xl:max-w-md">
            <Search className="h-4 w-4 shrink-0" />
            <input
              value={query}
              onChange={(event) => handleSearchChange(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
              placeholder="搜索 Agent 名称、用户原话、痛点标签、平台来源"
            />
          </label>
        </div>

        <div className="mt-8 flex flex-wrap gap-2.5">
          {categoryDirections.map((item) => {
            const isActive = category === item.category;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => handleDirectionClick(item.category)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 active:scale-[0.98] ${
                  isActive
                    ? "border-zinc-950 bg-zinc-950 text-white"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {category ? (
          <div className="mt-6 rounded-[28px] border border-zinc-200 bg-[#f5f5f7] px-5 py-4 text-sm leading-7 text-zinc-700">
            已为你筛选出{" "}
            <span className="font-semibold text-zinc-950">{filteredResults.length}</span>{" "}
            个「{getCategoryDirectionLabel(category)}」方向的 Agent 机会。
          </div>
        ) : null}
      </div>

      <div ref={resultsRef} id="opportunity-results" className="scroll-mt-24 pt-10">
        <div className="rounded-[40px] border border-zinc-200 bg-white p-6 shadow-[0_18px_46px_rgba(24,24,27,0.06)] md:p-8 xl:p-10">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold tracking-[0.18em] text-zinc-400">
                <SlidersHorizontal className="h-4 w-4" />
                搜索与机会定位
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 md:text-5xl">
                {hasActiveFilter ? `找到 ${results.length} 个相关机会` : "默认展示 Top 6 高评分机会"}
              </h2>
              <p className="mt-4 max-w-3xl text-base leading-7 text-[#6e6e73]">
                支持按 Agent 名称、中文说明、分类、痛点标签、目标用户、平台来源和使用场景快速定位。
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              disabled={!hasActiveFilter}
              className="self-start xl:self-auto"
            >
              <RotateCcw className="h-4 w-4" />
              清除筛选
            </Button>
          </div>

          <div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <SelectFilter label="方向分类" value={category} onChange={setCategory}>
              <option value="">全部方向</option>
              {categoryDirections.map((item) => (
                <option key={item.category} value={item.category}>
                  {item.label}
                </option>
              ))}
            </SelectFilter>

            <SelectFilter label="目标用户" value={targetUser} onChange={setTargetUser}>
              <option value="">全部用户</option>
              {allTargetUsers.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </SelectFilter>

            <SelectFilter label="来源平台" value={platform} onChange={setPlatform}>
              <option value="">全部平台</option>
              {allPlatforms.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectFilter>

            <SelectFilter label="机会评分" value={minScore} onChange={setMinScore}>
              <option value="">全部评分</option>
              <option value="90">90+</option>
              <option value="80">80+</option>
              <option value="70">70+</option>
            </SelectFilter>

            <SelectFilter label="推荐动作" value={recommendedAction} onChange={setRecommendedAction}>
              <option value="">全部动作</option>
              {allRecommendedActions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </SelectFilter>
          </div>

          <div className="mt-3 max-w-xs">
            <SelectFilter label="可实现性" value={minFeasibility} onChange={setMinFeasibility}>
              <option value="">全部可实现性</option>
              <option value="85">85+</option>
              <option value="75">75+</option>
              <option value="65">65+</option>
            </SelectFilter>
          </div>

          {activeFilterLabels.length > 0 ? (
            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-zinc-500">
              <span>当前筛选：</span>
              {activeFilterLabels.map((item) => (
                <Badge key={String(item)} variant="outline" className="border-zinc-200 bg-zinc-50">
                  {item}
                </Badge>
              ))}
            </div>
          ) : null}

          {results.length > 0 ? (
            <div className="mt-8 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
              {results.map((opportunity) => (
                <article
                  key={opportunity.id}
                  className="group flex min-h-[360px] flex-col rounded-[32px] border border-zinc-200 bg-[#f8f8f9] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:bg-white hover:shadow-[0_20px_54px_rgba(24,24,27,0.08)] active:translate-y-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Badge variant="secondary" className="bg-white">
                        {opportunity.category}
                      </Badge>
                      <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-zinc-950">
                        {getOpportunityDisplayName(opportunity)}
                      </h3>
                    </div>
                    <div className="rounded-full bg-zinc-950 px-3 py-1 text-sm font-semibold text-white">
                      {opportunity.opportunityScore}
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-7 text-zinc-600">
                    {opportunity.summary}
                  </p>

                  <blockquote className="mt-4 line-clamp-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm leading-6 text-zinc-700">
                    “{opportunity.userQuote}”
                  </blockquote>

                  <div className="mt-4 space-y-2 text-sm text-zinc-500">
                    <div>目标用户：{opportunity.targetUsers.slice(0, 2).join(" / ")}</div>
                    <div>来源平台：{opportunity.sourcePlatforms.slice(0, 2).join(" / ")}</div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {opportunity.painTags.slice(0, 3).map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="border-zinc-200 bg-white text-zinc-600"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-auto pt-6">
                    <div className="mb-4 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-700">
                      推荐动作：{opportunity.recommendedAction}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild variant="outline" className="flex-1">
                        <Link href={`/opportunities/${opportunity.id}`}>
                          查看机会详情
                        </Link>
                      </Button>
                      <Button asChild className="flex-1">
                        <Link href={`/agent-builder?opportunity=${opportunity.id}`}>
                          生成 Agent 方案
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[32px] border border-zinc-200 bg-[#f5f5f7] p-10 text-center">
              <div className="text-2xl font-semibold tracking-tight text-zinc-950">
                没有找到相关机会信号
              </div>
              <p className="mt-3 text-base text-[#6e6e73]">
                可以尝试搜索：调试、简历、设计、学习、汽车、电商。
              </p>
              <Button type="button" variant="outline" onClick={clearFilters} className="mt-6">
                清除筛选
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

type SelectFilterProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
};

function SelectFilter({ label, value, onChange, children }: SelectFilterProps) {
  return (
    <label className="block rounded-[22px] border border-zinc-200 bg-[#f5f5f7] px-4 py-3">
      <span className="block text-xs text-zinc-500">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full bg-transparent text-sm font-medium text-zinc-900 outline-none"
      >
        {children}
      </select>
    </label>
  );
}
