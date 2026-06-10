import { unstable_cache } from "next/cache";
import {
  filterOpportunities,
  getDefaultOpportunity,
  getOpportunityById,
  matchesOpportunityQuery,
  type Opportunity,
  type OpportunityFilters,
  type OpportunityRoadmapItem,
  type OpportunityScreen,
  type OpportunityStep
} from "@/lib/data/opportunities";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type DbOpportunity = {
  id: string;
  agent_name: string;
  chinese_name: string;
  category: string;
  sub_category: string | null;
  summary: string | null;
  target_users: string[] | null;
  pain_tags: string[] | null;
  opportunity_score: number | null;
  demand_heat: number | null;
  pain_intensity: number | null;
  feasibility: number | null;
  business_value: number | null;
  competition_risk: number | null;
  retention_potential: number | null;
  recommended_action: string | null;
  source_count?: number | null;
  evidence_count?: number | null;
  last_signal_at?: string | null;
  trend_score?: number | null;
  updated_at?: string | null;
  created_at?: string | null;
};

type DbEvidence = {
  id: string;
  opportunity_id: string;
  platform: string | null;
  source_url: string | null;
  user_quote: string | null;
  pain_tag: string | null;
  reliability: number | null;
  created_at?: string | null;
};

type DbGeneratedPlan = {
  id: string;
  opportunity_id: string;
  positioning: string | null;
  core_features: string[] | null;
  user_flow: string[] | null;
  mvp_roadmap: unknown;
  recommended_screens: unknown;
  risk_notes: string[] | null;
  created_at?: string | null;
};

export type LiveSearchParams = OpportunityFilters & {
  query?: string | null;
  id?: string | null;
  limit?: number;
};

export type LiveSearchResult = {
  results: Opportunity[];
  count: number;
  source: "supabase" | "mock";
  recommendedDirections: string[];
};

function clampScore(value: number | null | undefined, fallback: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function logOpportunityLookup({
  id,
  supabaseFound,
  source,
  agentName,
  chineseName,
  error
}: {
  id?: string | null;
  supabaseFound: boolean;
  source: "supabase" | "mock" | "default" | "missing";
  agentName?: string | null;
  chineseName?: string | null;
  error?: string | null;
}) {
  if (process.env.NODE_ENV !== "development") return;

  console.log("[AgentScope opportunity lookup]", {
    id: id ?? null,
    supabaseFound,
    source,
    agent_name: agentName ?? null,
    chinese_name: chineseName ?? null,
    error: error ?? null
  });
}

function competitionIntensity(score: number): Opportunity["competitionIntensity"] {
  if (score >= 78) return "高";
  if (score >= 62) return "中";
  return "低";
}

function toRoadmap(value: unknown, fallback: OpportunityRoadmapItem[]) {
  if (Array.isArray(value) && value.length > 0) {
    return value as OpportunityRoadmapItem[];
  }
  return fallback;
}

function toScreens(value: unknown, fallback: OpportunityScreen[]) {
  if (Array.isArray(value) && value.length > 0) {
    return value as OpportunityScreen[];
  }
  return fallback;
}

export function createGeneratedPlanPayload(opportunity: Opportunity) {
  return {
    opportunity_id: opportunity.id,
    positioning: opportunity.generatedPlan.positioning,
    core_features: opportunity.generatedPlan.keyFeatures,
    user_flow: opportunity.generatedPlan.userFlow.map(
      (step) => `${step.title}：${step.description}`
    ),
    mvp_roadmap: opportunity.generatedPlan.roadmap,
    recommended_screens: opportunity.generatedPlan.recommendedScreens,
    risk_notes: opportunity.generatedPlan.risks
  };
}

function makeGenericPlan(
  row: DbOpportunity,
  evidenceRows: DbEvidence[],
  plan?: DbGeneratedPlan | null
): Opportunity["generatedPlan"] {
  const targetUsers = row.target_users?.length ? row.target_users : ["产品设计师", "独立开发者"];
  const painTags = row.pain_tags?.length ? row.pain_tags : ["需求判断", "机会验证"];
  const coreFeatures = plan?.core_features?.length
    ? plan.core_features
    : ["信号聚合", "痛点聚类", "机会评分", "方案生成", "风险提示", "验证计划"];
  const userFlow: OpportunityStep[] = plan?.user_flow?.length
    ? plan.user_flow.map((item, index) => {
        const [title, description] = item.split("：");
        return {
          title: title || `步骤 ${index + 1}`,
          description: description || item
        };
      })
    : [
        { title: "导入需求信号", description: "读取用户原话、平台来源和讨论上下文。" },
        { title: "AI 解析上下文", description: "识别痛点标签、目标用户和需求强度。" },
        { title: "输出机会假设", description: "形成可解释的机会方向和评分依据。" },
        { title: "生成 MVP 方案", description: "输出功能建议、页面结构和验证路线。" },
        { title: "标注风险边界", description: "提示隐私、准确性和落地风险。" },
        { title: "进入原型验证", description: "准备访谈、可用性测试和指标观察。" }
      ];
  const roadmap: OpportunityRoadmapItem[] = [
    {
      phase: "Phase 1",
      title: "信号解析与问题边界",
      goal: `先验证「${painTags[0]}」是否是高频真实需求。`,
      features: coreFeatures.slice(0, 3)
    },
    {
      phase: "Phase 2",
      title: "方案生成与原型测试",
      goal: "把机会假设转化为可点击、可解释的 MVP 原型。",
      features: coreFeatures.slice(2, 5)
    },
    {
      phase: "Phase 3",
      title: "可信机制与持续验证",
      goal: "补齐风险提示、证据链和用户反馈闭环。",
      features: coreFeatures.slice(-3)
    }
  ];
  const screens: OpportunityScreen[] = [
    {
      name: "Signal Input｜信号输入",
      role: "承接来源平台和用户原话。",
      content: "原话、来源、痛点标签、可信度"
    },
    {
      name: "Opportunity Detail｜机会详情",
      role: "解释为什么这个机会值得做。",
      content: "证据、评分、目标用户、设计判断"
    },
    {
      name: "Agent Builder｜方案生成",
      role: "把需求转化为 Agent MVP。",
      content: "定位、核心功能、流程、路线"
    },
    {
      name: "Report｜机会报告",
      role: "用于评审和下一步验证。",
      content: "核心判断、风险、验证计划"
    }
  ];

  return {
    positioning:
      plan?.positioning ??
      `面向${targetUsers.slice(0, 2).join("和")}的${row.agent_name} Agent。`,
    oneLiner: row.summary ?? "基于真实讨论信号生成可验证的 Agent 产品机会。",
    coreValue: `降低用户在「${painTags.slice(0, 2).join("、")}」场景中的判断成本。`,
    coreJobs: [
      "理解真实用户表达背后的任务",
      "判断痛点强度和机会优先级",
      "生成可执行的 MVP 方案",
      "提示关键风险和验证路径"
    ],
    keyFeatures: coreFeatures,
    userFlow,
    roadmap: toRoadmap(plan?.mvp_roadmap, roadmap),
    recommendedScreens: toScreens(plan?.recommended_screens, screens),
    risks: plan?.risk_notes?.length
      ? plan.risk_notes
      : ["数据来源可能存在偏差", "AI 分析结果需要人工确认", "用户隐私和来源授权需要明确"],
    trustStrategies: [
      "保留原始来源链接和用户原话",
      "展示评分维度和权重",
      "明确区分 AI 建议与人工决策",
      "允许用户回看证据链并修改判断"
    ],
    prototypeBrief: {
      screens: ["信号输入", "机会详情", "方案生成", "机会报告"],
      interactions: ["按来源筛选证据", "点击生成方案", "展开评分依据", "导出验证报告"],
      designNotes: ["证据优先于结论", "避免把 AI 建议包装成确定答案", "关键操作保留人工确认"],
      priorities: coreFeatures.slice(0, 4)
    }
  };
}

function hydrateOpportunity(
  row: DbOpportunity,
  evidenceRows: DbEvidence[] = [],
  plan?: DbGeneratedPlan | null
): Opportunity {
  const mock = getOpportunityById(row.id);
  if (mock) {
    return {
      ...mock,
      title: row.summary ?? mock.title,
      agentName: row.agent_name ?? mock.agentName,
      chineseName: row.chinese_name ?? mock.chineseName,
      category: row.category ?? mock.category,
      subCategory: row.sub_category ?? mock.subCategory,
      summary: row.summary ?? mock.summary,
      targetUsers: row.target_users?.length ? row.target_users : mock.targetUsers,
      painTags: row.pain_tags?.length ? row.pain_tags : mock.painTags,
      opportunityScore: clampScore(row.opportunity_score, mock.opportunityScore),
      score: clampScore(row.opportunity_score, mock.opportunityScore),
      demandHeat: clampScore(row.demand_heat, mock.demandHeat),
      heatIndex: clampScore(row.demand_heat, mock.heatIndex),
      painIntensity: clampScore(row.pain_intensity, mock.painIntensity),
      feasibility: clampScore(row.feasibility, mock.feasibility),
      feasibilityScore: clampScore(row.feasibility, mock.feasibilityScore),
      businessValue: clampScore(row.business_value, mock.businessValue),
      competitionRisk: clampScore(row.competition_risk, mock.competitionRisk),
      retentionPotential: clampScore(row.retention_potential, mock.retentionPotential),
      recommendedAction:
        (row.recommended_action as Opportunity["recommendedAction"]) ??
        mock.recommendedAction,
      sourcePlatforms: evidenceRows.length
        ? Array.from(new Set(evidenceRows.map((item) => item.platform).filter(Boolean))) as string[]
        : mock.sourcePlatforms,
      signalEvidence: evidenceRows.length
        ? {
            quotes: evidenceRows
              .map((item) => item.user_quote)
              .filter(Boolean)
              .slice(0, 3) as string[],
            keywords: Array.from(
              new Set([
                ...(row.pain_tags ?? []),
                ...evidenceRows.map((item) => item.pain_tag).filter(Boolean)
              ])
            ) as string[],
            summary: row.summary ?? mock.signalEvidence.summary,
            discussionCount: evidenceRows.length
          }
        : mock.signalEvidence,
      generatedPlan: plan
        ? makeGenericPlan(row, evidenceRows, plan)
        : mock.generatedPlan,
      reportContent: {
        ...mock.reportContent,
        recommendedAction:
          (row.recommended_action as Opportunity["recommendedAction"]) ??
          mock.reportContent.recommendedAction,
        subtitle: `从真实采集信号中识别出的 ${row.category} 机会`,
        coreJudgement: row.summary ?? mock.reportContent.coreJudgement,
        scenario: evidenceRows[0]?.user_quote ?? mock.reportContent.scenario
      },
      competitionIntensity: competitionIntensity(clampScore(row.competition_risk, mock.competitionRisk)),
      sourceCount: row.source_count ?? evidenceRows.length,
      evidenceCount: row.evidence_count ?? evidenceRows.length,
      lastSignalAt: row.last_signal_at ?? row.updated_at ?? row.created_at ?? null,
      trendScore: clampScore(row.trend_score, mock.growthTrend)
    };
  }

  const score = clampScore(row.opportunity_score, 78);
  const demandHeat = clampScore(row.demand_heat, score);
  const painIntensity = clampScore(row.pain_intensity, score);
  const feasibility = clampScore(row.feasibility, 76);
  const businessValue = clampScore(row.business_value, 76);
  const competitionRisk = clampScore(row.competition_risk, 62);
  const retentionPotential = clampScore(row.retention_potential, 76);
  const targetUsers = row.target_users?.length ? row.target_users : ["AI 产品探索者"];
  const painTags = row.pain_tags?.length ? row.pain_tags : ["需求洞察"];
  const sourcePlatforms = Array.from(
    new Set(evidenceRows.map((item) => item.platform).filter(Boolean))
  ) as string[];
  const generatedPlan = makeGenericPlan(row, evidenceRows, plan);

  return {
    id: row.id,
    title: row.summary ?? row.agent_name,
    agentName: row.agent_name,
    chineseName: row.chinese_name,
    category: row.category,
    subCategory: row.sub_category ?? "自动分析",
    platform: sourcePlatforms[0] ?? "Supabase",
    sourceType: "实时采集信号",
    sourceUrl: evidenceRows[0]?.source_url ?? `https://example.com/opportunities/${row.id}`,
    sourceReliability: "中",
    userQuote: evidenceRows[0]?.user_quote ?? row.summary ?? "用户在公开讨论中表达了类似需求。",
    userRole: targetUsers[0],
    targetUsers,
    painTags,
    keywords: Array.from(new Set([...painTags, row.category, row.sub_category ?? ""])).filter(Boolean),
    demandHeat,
    painIntensity,
    feasibility,
    businessValue,
    competitionRisk,
    retentionPotential,
    opportunityScore: score,
    score,
    heatIndex: demandHeat,
    growthTrend: Math.max(10, Math.round((demandHeat + painIntensity) / 5 - 20)),
    feasibilityScore: feasibility,
    competitionIntensity: competitionIntensity(competitionRisk),
    recommendedAction:
      (row.recommended_action as Opportunity["recommendedAction"]) ??
      "值得进入原型测试",
    summary: row.summary ?? "基于实时采集数据生成的 Agent 机会。",
    designInsight:
      row.summary ??
      "第一版应优先证明需求真实性和可解释判断链路，再进入更复杂的自动化能力。",
    mvpFeatures: generatedPlan.keyFeatures,
    userScenario: evidenceRows[0]?.user_quote ?? row.summary ?? "用户在真实任务中遇到重复出现的痛点。",
    generatedPlan,
    reportContent: {
      subtitle: `从真实采集信号中识别出的 ${row.category} 机会`,
      reportType: "产品机会验证报告",
      recommendedAction:
        (row.recommended_action as Opportunity["recommendedAction"]) ??
        "值得进入原型测试",
      coreJudgement:
        row.summary ??
        "该机会来自公开讨论中的重复需求信号，适合进入轻量原型验证。",
      scenario: evidenceRows[0]?.user_quote ?? row.summary ?? "用户在真实任务中遇到可复用的 Agent 机会。",
      coreConflict: `用户在「${painTags.slice(0, 2).join("、")}」上存在明确卡点，但缺少可执行判断路径。`,
      validationPlan: [
        `访谈 5 位${targetUsers[0]}`,
        "收集 20 条真实任务样本",
        "验证用户是否理解 AI 生成结果的依据",
        "测试原型是否缩短判断时间",
        "评估用户是否愿意重复使用该 Agent"
      ]
    },
    signalEvidence: {
      quotes: evidenceRows
        .map((item) => item.user_quote)
        .filter(Boolean)
        .slice(0, 3) as string[],
      keywords: Array.from(new Set(painTags)),
      summary: row.summary ?? "实时采集信号显示该方向存在重复讨论。",
      discussionCount: evidenceRows.length
    },
    scoringModel: [
      { name: "需求热度", score: demandHeat, weight: "25%", note: "来自实时采集平台的讨论频次和互动热度。" },
      { name: "痛点强度", score: painIntensity, weight: "20%", note: "用户表达中包含明确卡点和任务阻塞。" },
      { name: "可实现性", score: feasibility, weight: "20%", note: "可先用规则分析和轻量 Agent 工作流验证。" },
      { name: "商业价值", score: businessValue, weight: "15%", note: "具备工具化、服务化或工作流嵌入空间。" },
      { name: "竞争风险", score: competitionRisk, weight: "10%", note: "需通过垂直场景和证据链形成差异。" },
      { name: "留存潜力", score: retentionPotential, weight: "10%", note: "任务具备重复使用和持续优化空间。" }
    ],
    sourcePlatforms,
    sourceCount: row.source_count ?? sourcePlatforms.length,
    evidenceCount: row.evidence_count ?? evidenceRows.length,
    lastSignalAt: row.last_signal_at ?? row.updated_at ?? row.created_at ?? null,
    trendScore: clampScore(row.trend_score, Math.max(10, Math.round((demandHeat + painIntensity) / 5 - 20)))
  };
}

function applyFiltersToHydrated(
  items: Opportunity[],
  params: LiveSearchParams
) {
  return items
    .filter((item) => !params.id || item.id === params.id)
    .filter((item) => matchesOpportunityQuery(item, params.query))
    .filter((item) => !params.category || item.category === params.category)
    .filter((item) => !params.platform || item.sourcePlatforms.includes(params.platform))
    .filter((item) => !params.minScore || item.opportunityScore >= params.minScore)
    .filter((item) => !params.minFeasibility || item.feasibility >= params.minFeasibility)
    .filter(
      (item) =>
        !params.recommendedAction ||
        item.recommendedAction === params.recommendedAction
    )
    .sort((a, b) => b.opportunityScore - a.opportunityScore);
}

export async function getLiveOpportunities(
  params: LiveSearchParams = {}
): Promise<LiveSearchResult> {
  const limit = params.limit ?? 60;
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    const results = filterOpportunities(params.query, params).slice(0, limit);
    return {
      results,
      count: results.length,
      source: "mock",
      recommendedDirections: getRecommendedDirections(results)
    };
  }

  const rowsLookup = await Promise.race([
    supabase
      .from("opportunities")
      .select("*")
      .order("opportunity_score", { ascending: false })
      .limit(200),
    new Promise<"timeout">((resolve) =>
      setTimeout(() => resolve("timeout"), 1200)
    )
  ]);

  if (rowsLookup === "timeout") {
    const results = filterOpportunities(params.query, params).slice(0, limit);
    return {
      results,
      count: results.length,
      source: "mock",
      recommendedDirections: getRecommendedDirections(results)
    };
  }

  const { data: rows, error } = rowsLookup;

  if (error || !rows) {
    const results = filterOpportunities(params.query, params).slice(0, limit);
    return {
      results,
      count: results.length,
      source: "mock",
      recommendedDirections: getRecommendedDirections(results)
    };
  }

  const ids = rows.map((row) => row.id);
  const relatedLookup = await Promise.race([
    Promise.all([
      ids.length
        ? supabase.from("evidence").select("*").in("opportunity_id", ids)
        : Promise.resolve({ data: [] }),
      ids.length
        ? supabase.from("generated_plans").select("*").in("opportunity_id", ids)
        : Promise.resolve({ data: [] })
    ]),
    new Promise<"timeout">((resolve) =>
      setTimeout(() => resolve("timeout"), 1200)
    )
  ]);
  const [{ data: evidenceRows }, { data: planRows }] =
    relatedLookup === "timeout"
      ? [{ data: [] }, { data: [] }]
      : relatedLookup;

  const evidenceByOpportunity = new Map<string, DbEvidence[]>();
  for (const item of (evidenceRows ?? []) as DbEvidence[]) {
    const current = evidenceByOpportunity.get(item.opportunity_id) ?? [];
    current.push(item);
    evidenceByOpportunity.set(item.opportunity_id, current);
  }

  const planByOpportunity = new Map<string, DbGeneratedPlan>();
  for (const item of (planRows ?? []) as DbGeneratedPlan[]) {
    planByOpportunity.set(item.opportunity_id, item);
  }

  const hydrated = (rows as DbOpportunity[]).map((row) =>
    hydrateOpportunity(
      row,
      evidenceByOpportunity.get(row.id) ?? [],
      planByOpportunity.get(row.id)
    )
  );
  const results = applyFiltersToHydrated(hydrated, params).slice(0, limit);

  return {
    results,
    count: results.length,
    source: "supabase",
    recommendedDirections: getRecommendedDirections(results)
  };
}

export async function getLiveOpportunityById(
  id?: string | null,
  options: { ensurePlan?: boolean } = {}
) {
  if (!id) {
    const fallback = getDefaultOpportunity();
    logOpportunityLookup({
      id,
      supabaseFound: false,
      source: "default",
      agentName: fallback.agentName,
      chineseName: fallback.chineseName
    });
    return fallback;
  }

  const mockFallback = getOpportunityById(id);
  const supabase = createServerSupabaseClient();
  if (!supabase) {
    const fallback = mockFallback ?? getDefaultOpportunity();
    logOpportunityLookup({
      id,
      supabaseFound: false,
      source: "mock",
      agentName: fallback.agentName,
      chineseName: fallback.chineseName
    });
    return fallback;
  }

  const lookup = Promise.all([
    supabase.from("opportunities").select("*").eq("id", id).maybeSingle(),
    supabase.from("evidence").select("*").eq("opportunity_id", id),
    supabase.from("generated_plans").select("*").eq("opportunity_id", id).maybeSingle()
  ]);
  const timedLookup = await Promise.race([
    lookup,
    new Promise<"timeout">((resolve) =>
      setTimeout(() => resolve("timeout"), mockFallback ? 850 : 5000)
    )
  ]);

  if (timedLookup === "timeout") {
    logOpportunityLookup({
      id,
      supabaseFound: false,
      source: mockFallback ? "mock" : "missing",
      agentName: mockFallback?.agentName,
      chineseName: mockFallback?.chineseName,
      error: "Supabase lookup timed out"
    });
    return mockFallback ?? null;
  }

  const [
    { data: row, error },
    { data: evidenceRows },
    { data: planRow }
  ] = timedLookup;

  if (error || !row) {
    logOpportunityLookup({
      id,
      supabaseFound: false,
      source: mockFallback ? "mock" : "missing",
      agentName: mockFallback?.agentName,
      chineseName: mockFallback?.chineseName,
      error: error?.message
    });
    return mockFallback ?? null;
  }

  const hydrated = hydrateOpportunity(
    row as DbOpportunity,
    (evidenceRows ?? []) as DbEvidence[],
    planRow as DbGeneratedPlan | null
  );

  logOpportunityLookup({
    id,
    supabaseFound: true,
    source: "supabase",
    agentName: (row as DbOpportunity).agent_name,
    chineseName: (row as DbOpportunity).chinese_name
  });

  if (options.ensurePlan && !planRow) {
    await supabase
      .from("generated_plans")
      .upsert(createGeneratedPlanPayload(hydrated), {
        onConflict: "opportunity_id"
      });
  }

  return hydrated;
}

export const getCachedLiveOpportunityById = unstable_cache(
  async (id: string) => getLiveOpportunityById(id),
  ["agentscope-live-opportunity"],
  {
    revalidate: 60,
    tags: ["opportunities"]
  }
);

function getRecommendedDirections(items: Opportunity[]) {
  return Array.from(new Set(items.slice(0, 5).map((item) => item.category)));
}
