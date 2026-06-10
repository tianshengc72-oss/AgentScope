import { createGeneratedPlanPayload } from "@/lib/live/opportunity-store";
import type { Opportunity, RecommendedAction } from "@/lib/data/opportunities";

export type RawSignalForAnalysis = {
  id: string;
  platform: string;
  source_url: string;
  source_title: string | null;
  content: string | null;
  query?: string | null;
  category_hint?: string | null;
  author_role: string | null;
  keywords: string[] | null;
  raw_score: number | null;
  collected_at: string | null;
  source_created_at?: string | null;
  content_hash?: string | null;
  created_at?: string | null;
};

type OpportunityTemplate = {
  id: string;
  agentName: string;
  chineseName: string;
  category: string;
  subCategory: string;
  targetUsers: string[];
  painTags: string[];
  keywords: string[];
  coreFeatures: string[];
  oneLiner: string;
};

type AnalysisGroup = OpportunityTemplate & {
  signals: RawSignalForAnalysis[];
};

export type LowConfidenceSignalGroup = {
  categoryHint: string;
  clusterKey: string;
  signalCount: number;
  reason: string;
  sampleSignalIds: string[];
};

const opportunityTemplates: OpportunityTemplate[] = [
  {
    id: "coding-debug-agent",
    agentName: "DebugFlow Agent",
    chineseName: "调试流程助手",
    category: "AI 编程 Agent",
    subCategory: "报错定位",
    targetUsers: ["AI 编程工具用户", "独立开发者", "初级开发者"],
    painTags: ["报错定位", "调试耗时", "上下文断裂"],
    keywords: ["debug", "error", "bug", "cursor", "claude code", "crash", "trace"],
    coreFeatures: ["日志解析", "错误类型识别", "上下文定位", "修复路径生成", "测试建议"],
    oneLiner: "帮助开发者从复杂报错中判断问题边界，并生成可执行修复路径。"
  },
  {
    id: "dependency-fix-agent",
    agentName: "DepGuard Agent",
    chineseName: "依赖冲突诊断助手",
    category: "AI 编程 Agent",
    subCategory: "依赖管理",
    targetUsers: ["前端开发者", "开源项目维护者", "独立开发者"],
    painTags: ["依赖冲突", "版本兼容", "环境配置"],
    keywords: ["dependency", "npm", "package", "version", "lock", "install"],
    coreFeatures: ["依赖树扫描", "版本冲突解释", "修复命令建议", "风险提示"],
    oneLiner: "定位包版本、运行环境和 lock 文件之间的冲突来源。"
  },
  {
    id: "code-review-agent",
    agentName: "ReviewPilot Agent",
    chineseName: "代码审查助手",
    category: "AI 编程 Agent",
    subCategory: "代码审查",
    targetUsers: ["开源维护者", "技术负责人", "AI 编程用户"],
    painTags: ["代码质量", "审查效率", "测试覆盖"],
    keywords: ["code review", "review", "copilot", "test generation", "pull request"],
    coreFeatures: ["PR 摘要", "风险点标记", "测试建议", "代码规范检查"],
    oneLiner: "把 AI 生成代码转化为可审查、可验证的修改建议。"
  },
  {
    id: "designqa-agent",
    agentName: "DesignQA Agent",
    chineseName: "界面规范审查助手",
    category: "AI 设计 Agent",
    subCategory: "界面规范",
    targetUsers: ["产品设计师", "UI 设计实习生", "设计系统维护者"],
    painTags: ["规范检查", "视觉一致性", "走查效率"],
    keywords: ["ui design review", "design system", "visual consistency", "ui", "figma"],
    coreFeatures: ["间距检查", "组件规范识别", "层级评估", "走查报告生成"],
    oneLiner: "自动检查 UI 页面中的间距、层级、色彩和组件规范问题。"
  },
  {
    id: "figma-workflow-agent",
    agentName: "FigmaFlow Agent",
    chineseName: "设计流程协作助手",
    category: "AI 设计 Agent",
    subCategory: "设计协作",
    targetUsers: ["产品设计师", "设计负责人", "跨职能团队"],
    painTags: ["设计交接", "反馈整理", "组件复用"],
    keywords: ["figma ai workflow", "ux feedback", "handoff", "prototype"],
    coreFeatures: ["反馈聚合", "交付检查", "组件引用提示", "设计改动摘要"],
    oneLiner: "把分散反馈和 Figma 工作流整理成可执行的设计任务。"
  },
  {
    id: "resume-match-agent",
    agentName: "ResumeFit Agent",
    chineseName: "岗位简历匹配助手",
    category: "AI 求职 Agent",
    subCategory: "简历匹配",
    targetUsers: ["应届生", "转行求职者", "实习申请者"],
    painTags: ["岗位匹配", "简历优化", "求职反馈"],
    keywords: ["resume", "job matching", "job application", "cv", "cover letter"],
    coreFeatures: ["JD 解析", "简历匹配评分", "经历改写建议", "投递风险提示"],
    oneLiner: "根据岗位 JD 分析简历匹配度，并生成优化建议。"
  },
  {
    id: "interview-coach-agent",
    agentName: "InterviewCoach Agent",
    chineseName: "面试准备助手",
    category: "AI 求职 Agent",
    subCategory: "面试准备",
    targetUsers: ["应届生", "社招候选人", "转岗求职者"],
    painTags: ["面试准备", "表达结构", "能力证明"],
    keywords: ["interview preparation", "interview", "career", "behavioral"],
    coreFeatures: ["岗位问题预测", "STAR 表达训练", "模拟追问", "复盘建议"],
    oneLiner: "帮助求职者把经历转化为更有说服力的面试表达。"
  },
  {
    id: "learnpath-agent",
    agentName: "LearnPath Agent",
    chineseName: "个性化学习路径助手",
    category: "AI 学习 Agent",
    subCategory: "学习规划",
    targetUsers: ["AI 学习者", "自学者", "转行学习者"],
    painTags: ["学习路径", "资料过载", "阶段目标"],
    keywords: ["learning assistant", "personalized study", "study plan", "course"],
    coreFeatures: ["目标拆解", "资源筛选", "阶段计划", "学习复盘"],
    oneLiner: "根据目标、基础和时间生成可执行的个性化学习路径。"
  },
  {
    id: "tutor-loop-agent",
    agentName: "TutorLoop Agent",
    chineseName: "学习答疑陪跑助手",
    category: "AI 学习 Agent",
    subCategory: "学习陪跑",
    targetUsers: ["学生", "自学者", "在线课程用户"],
    painTags: ["答疑延迟", "知识断点", "练习反馈"],
    keywords: ["tutor agent", "knowledge management", "homework", "study assistant"],
    coreFeatures: ["知识点诊断", "例题生成", "错题解释", "复习计划"],
    oneLiner: "围绕学习过程中的断点提供持续答疑与练习反馈。"
  },
  {
    id: "topic-radar-agent",
    agentName: "TopicRadar Agent",
    chineseName: "内容选题洞察助手",
    category: "AI 内容创作 Agent",
    subCategory: "内容选题",
    targetUsers: ["内容创作者", "自媒体运营", "品牌运营"],
    painTags: ["选题洞察", "热点判断", "内容定位"],
    keywords: ["content idea", "topic", "newsletter", "social media"],
    coreFeatures: ["热点扫描", "选题聚类", "受众判断", "标题建议"],
    oneLiner: "从讨论趋势中发现值得创作的内容选题方向。"
  },
  {
    id: "script-craft-agent",
    agentName: "ScriptCraft Agent",
    chineseName: "视频脚本生成助手",
    category: "AI 内容创作 Agent",
    subCategory: "视频脚本",
    targetUsers: ["短视频创作者", "品牌内容团队", "课程作者"],
    painTags: ["脚本结构", "表达节奏", "素材组织"],
    keywords: ["video script", "script", "creator", "social media agent"],
    coreFeatures: ["脚本大纲", "镜头结构", "口播优化", "发布检查"],
    oneLiner: "把选题转化为可拍摄、可发布的视频脚本结构。"
  },
  {
    id: "listing-ops-agent",
    agentName: "ListingOps Agent",
    chineseName: "商品详情优化助手",
    category: "AI 电商运营 Agent",
    subCategory: "商品运营",
    targetUsers: ["小店商家", "电商运营", "品牌运营"],
    painTags: ["商品描述", "转化诊断", "广告文案"],
    keywords: ["ecommerce", "product listing", "ad copy", "listing"],
    coreFeatures: ["商品文案优化", "卖点提炼", "竞品对比", "投放文案建议"],
    oneLiner: "帮助商家把商品信息转化为更清晰的详情页和投放文案。"
  },
  {
    id: "review-insight-agent",
    agentName: "ReviewInsight Agent",
    chineseName: "用户评价洞察助手",
    category: "AI 电商运营 Agent",
    subCategory: "评论分析",
    targetUsers: ["电商运营", "产品经理", "客服负责人"],
    painTags: ["评价分析", "用户抱怨", "售后归因"],
    keywords: ["customer review", "review analysis", "feedback", "rating"],
    coreFeatures: ["评论聚类", "差评归因", "卖点反馈", "客服话术建议"],
    oneLiner: "从用户评论中提炼产品问题、卖点反馈和运营动作。"
  },
  {
    id: "sheet-insight-agent",
    agentName: "SheetInsight Agent",
    chineseName: "表格分析助手",
    category: "AI 数据分析 Agent",
    subCategory: "表格洞察",
    targetUsers: ["运营人员", "产品经理", "数据分析新手"],
    painTags: ["表格理解", "指标解释", "异常发现"],
    keywords: ["spreadsheet", "data analysis", "dashboard insight", "excel"],
    coreFeatures: ["字段解释", "异常检测", "图表建议", "结论摘要"],
    oneLiner: "把复杂表格转化为可理解的数据结论和下一步问题。"
  },
  {
    id: "sql-assistant-agent",
    agentName: "QueryMate Agent",
    chineseName: "SQL 分析助手",
    category: "AI 数据分析 Agent",
    subCategory: "SQL 分析",
    targetUsers: ["产品经理", "数据分析师", "业务运营"],
    painTags: ["SQL 编写", "口径理解", "归因分析"],
    keywords: ["sql assistant", "query", "database", "analytics"],
    coreFeatures: ["自然语言转 SQL", "口径解释", "查询风险提示", "结果总结"],
    oneLiner: "把业务问题转化为可执行 SQL 和可解释的数据结论。"
  },
  {
    id: "meeting-brief-agent",
    agentName: "MeetingBrief Agent",
    chineseName: "会议总结助手",
    category: "AI 会议办公 Agent",
    subCategory: "会议纪要",
    targetUsers: ["产品经理", "项目经理", "团队负责人"],
    painTags: ["会议纪要", "行动项", "责任人"],
    keywords: ["meeting summary", "meeting", "action items", "calendar"],
    coreFeatures: ["纪要摘要", "行动项识别", "责任人匹配", "跟进提醒"],
    oneLiner: "把会议讨论转化为可追踪的行动项和责任分工。"
  },
  {
    id: "mailflow-agent",
    agentName: "MailFlow Agent",
    chineseName: "邮件处理助手",
    category: "AI 会议办公 Agent",
    subCategory: "邮件协作",
    targetUsers: ["职场人", "销售团队", "项目负责人"],
    painTags: ["邮件归类", "回复草稿", "任务提取"],
    keywords: ["email assistant", "email", "document ai", "workflow automation"],
    coreFeatures: ["邮件摘要", "回复建议", "任务提取", "跟进优先级"],
    oneLiner: "从邮件和文档中提取需要处理的任务与回复建议。"
  },
  {
    id: "cockpit-voice-agent",
    agentName: "CockpitVoice Agent",
    chineseName: "座舱语音体验助手",
    category: "AI 汽车 / 智能座舱 Agent",
    subCategory: "语音交互",
    targetUsers: ["智能座舱设计师", "车机产品经理", "新能源车主"],
    painTags: ["语音交互", "驾驶安全", "场景适配"],
    keywords: ["in car", "smart cockpit", "vehicle voice", "driver assistant"],
    coreFeatures: ["场景意图识别", "语音指令优化", "安全边界提示", "多轮对话设计"],
    oneLiner: "优化车内语音助手在驾驶场景下的理解、反馈和安全边界。"
  },
  {
    id: "driver-context-agent",
    agentName: "DriveContext Agent",
    chineseName: "驾驶场景助手",
    category: "AI 汽车 / 智能座舱 Agent",
    subCategory: "场景辅助",
    targetUsers: ["车机产品经理", "智能座舱团队", "驾驶用户"],
    painTags: ["场景理解", "提醒时机", "信息干扰"],
    keywords: ["driver assistant ux", "driving", "vehicle", "navigation"],
    coreFeatures: ["驾驶上下文识别", "提醒优先级", "低干扰交互", "场景复盘"],
    oneLiner: "根据驾驶场景判断何时提醒、提醒什么以及如何降低干扰。"
  },
  {
    id: "portfolio-feedback-agent",
    agentName: "PortfolioQA Agent",
    chineseName: "作品集反馈助手",
    category: "AI 作品集 / 学生项目 Agent",
    subCategory: "作品集走查",
    targetUsers: ["产品设计学生", "求职设计师", "转行设计师"],
    painTags: ["作品集反馈", "案例结构", "表达逻辑"],
    keywords: ["portfolio ai review", "design portfolio", "portfolio feedback"],
    coreFeatures: ["案例结构检查", "叙事逻辑反馈", "亮点提炼", "面试追问模拟"],
    oneLiner: "帮助设计求职者判断作品集案例是否清晰、可信、有差异化。"
  },
  {
    id: "case-study-agent",
    agentName: "CaseStudy Agent",
    chineseName: "项目案例生成助手",
    category: "AI 作品集 / 学生项目 Agent",
    subCategory: "学生项目",
    targetUsers: ["学生", "作品集准备者", "产品新人"],
    painTags: ["项目选题", "案例包装", "验证计划"],
    keywords: ["student project", "case study", "project ideas", "portfolio"],
    coreFeatures: ["项目方向生成", "用户问题梳理", "MVP 路线", "案例页结构"],
    oneLiner: "把学生项目想法整理成适合作品集呈现的产品案例结构。"
  }
];

function textOf(signal: RawSignalForAnalysis) {
  return [
    signal.source_title,
    signal.content,
    signal.query,
    signal.category_hint,
    ...(signal.keywords ?? [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function scoreTemplate(signal: RawSignalForAnalysis, template: OpportunityTemplate) {
  const text = textOf(signal);
  const categoryScore = signal.category_hint === template.category ? 6 : 0;
  const keywordScore = template.keywords.reduce(
    (sum, keyword) => sum + (text.includes(keyword.toLowerCase()) ? 3 : 0),
    0
  );
  const painScore = template.painTags.reduce(
    (sum, pain) => sum + (text.includes(pain.toLowerCase()) ? 2 : 0),
    0
  );
  return categoryScore + keywordScore + painScore;
}

function classifySignal(signal: RawSignalForAnalysis) {
  const categoryTemplates = opportunityTemplates.filter(
    (template) => template.category === signal.category_hint
  );
  const candidates = categoryTemplates.length ? categoryTemplates : opportunityTemplates;

  return candidates
    .map((template) => ({ template, score: scoreTemplate(signal, template) }))
    .sort((a, b) => b.score - a.score)[0].template;
}

function latestSignalAt(signals: RawSignalForAnalysis[]) {
  return signals
    .map((signal) => signal.source_created_at ?? signal.collected_at ?? signal.created_at)
    .filter(Boolean)
    .sort()
    .at(-1) ?? new Date().toISOString();
}

function scoreGroup(signals: RawSignalForAnalysis[], template: OpportunityTemplate) {
  const rawScore = signals.reduce((sum, item) => sum + (item.raw_score ?? 0), 0);
  const sourceCount = new Set(signals.map((item) => item.source_url)).size;
  const platformCount = new Set(signals.map((item) => item.platform)).size;
  const demandHeat = clamp(54 + sourceCount * 5 + platformCount * 4 + Math.log10(rawScore + 10) * 7);
  const painIntensity = clamp(
    62 +
      template.painTags.length * 3 +
      signals.filter((signal) => scoreTemplate(signal, template) >= 9).length * 3
  );
  const feasibility = clamp(72 + template.coreFeatures.length * 2 - (template.category.includes("汽车") ? 4 : 0));
  const businessValue = clamp(
    68 +
      (template.category.includes("编程") || template.category.includes("电商") || template.category.includes("求职")
        ? 8
        : 4) +
      platformCount * 2
  );
  const competitionRisk = clamp(
    48 +
      (template.category.includes("编程") || template.category.includes("内容") ? 12 : 6) +
      sourceCount
  );
  const retentionPotential = clamp(70 + sourceCount * 3 + (template.category.includes("会议") ? 5 : 0));
  const opportunityScore = clamp(
    demandHeat * 0.25 +
      painIntensity * 0.2 +
      feasibility * 0.2 +
      businessValue * 0.15 +
      (100 - competitionRisk) * 0.1 +
      retentionPotential * 0.1
  );

  return {
    sourceCount,
    evidenceCount: Math.min(8, signals.length),
    trendScore: clamp(sourceCount * 7 + platformCount * 8 + Math.log10(rawScore + 10) * 8),
    opportunityScore,
    demandHeat,
    painIntensity,
    feasibility,
    businessValue,
    competitionRisk,
    retentionPotential
  };
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function recommendedAction(score: number): RecommendedAction {
  if (score >= 84) return "优先进入 MVP 验证";
  if (score >= 74) return "值得进入原型测试";
  if (score >= 64) return "继续观察需求信号";
  return "暂不推荐投入";
}

function makeSummary(group: AnalysisGroup) {
  const platforms = Array.from(new Set(group.signals.map((signal) => signal.platform))).join("、");
  const quote =
    group.signals[0]?.source_title ?? group.signals[0]?.content ?? group.category;
  return `本轮从 ${platforms || "公开平台"} 采集到 ${group.signals.length} 条相关讨论，集中指向「${group.painTags
    .slice(0, 2)
    .join("、")}」。代表信号是“${quote.slice(0, 72)}”，适合进入 ${group.agentName} 的 MVP 验证。`;
}

export function analyzeSignalsWithRules(signals: RawSignalForAnalysis[]) {
  const groups = new Map<string, AnalysisGroup>();

  for (const signal of signals) {
    const template = classifySignal(signal);
    const group = groups.get(template.id) ?? { ...template, signals: [] };
    group.signals.push(signal);
    groups.set(template.id, group);
  }

  const lowConfidenceSignals: LowConfidenceSignalGroup[] = [];
  const qualifiedGroups = Array.from(groups.values()).filter((group) => {
    if (group.signals.length >= 3) return true;
    lowConfidenceSignals.push({
      categoryHint: group.category,
      clusterKey: group.id,
      signalCount: group.signals.length,
      reason: "证据不足 3 条，暂不生成 opportunity。",
      sampleSignalIds: group.signals.map((signal) => signal.id).slice(0, 5)
    });
    return false;
  });

  const analyzedGroups = qualifiedGroups
    .map((group) => ({ group, scores: scoreGroup(group.signals, group) }))
    .sort((a, b) => b.scores.opportunityScore - a.scores.opportunityScore)
    .slice(0, 20);

  return {
    opportunities: analyzedGroups.map(({ group, scores }) => {
      const opportunity = buildRuleOpportunity(group, scores);
      const evidenceSignals = group.signals.slice(0, 8);
      return {
        group,
        scores,
        opportunity,
        opportunityRow: {
          id: group.id,
          agent_name: group.agentName,
          chinese_name: group.chineseName,
          category: group.category,
          sub_category: group.subCategory,
          summary: makeSummary(group),
          target_users: group.targetUsers,
          pain_tags: group.painTags,
          opportunity_score: scores.opportunityScore,
          demand_heat: scores.demandHeat,
          pain_intensity: scores.painIntensity,
          feasibility: scores.feasibility,
          business_value: scores.businessValue,
          competition_risk: scores.competitionRisk,
          retention_potential: scores.retentionPotential,
          recommended_action: recommendedAction(scores.opportunityScore),
          source_count: scores.sourceCount,
          evidence_count: evidenceSignals.length,
          last_signal_at: latestSignalAt(group.signals),
          trend_score: scores.trendScore,
          updated_at: new Date().toISOString()
        },
        planRow: createGeneratedPlanPayload(opportunity),
        evidenceRows: evidenceSignals.map((signal) => ({
          opportunity_id: group.id,
          platform: signal.platform,
          source_url: signal.source_url,
          user_quote:
            signal.content?.slice(0, 420) ||
            signal.source_title ||
            "公开讨论中出现的需求信号。",
          pain_tag: group.painTags[0],
          reliability: signal.platform === "GitHub" ? 86 : 76
        }))
      };
    }),
    lowConfidenceSignals
  };
}

function buildRuleOpportunity(
  group: AnalysisGroup,
  scores: ReturnType<typeof scoreGroup>
): Opportunity {
  const summary = makeSummary(group);
  const firstSignal = group.signals[0];
  const generatedPlan: Opportunity["generatedPlan"] = {
    positioning: `面向${group.targetUsers.slice(0, 2).join("和")}的${group.agentName}。`,
    oneLiner: group.oneLiner,
    coreValue: `降低用户在「${group.painTags.slice(0, 2).join("、")}」场景中的判断和执行成本。`,
    coreJobs: [
      `帮我处理${group.painTags[0]}`,
      `帮我判断${group.painTags[1] ?? group.subCategory}的优先级`,
      "帮我生成可执行的下一步方案",
      "帮我识别方案风险和验证方式"
    ],
    keyFeatures: group.coreFeatures,
    userFlow: [
      { title: "导入信号", description: "读取来源、用户原话和关键词。" },
      { title: "识别痛点", description: "聚类高频表达并判断目标用户。" },
      { title: "生成方案", description: "输出 Agent 定位、功能和页面结构。" },
      { title: "验证风险", description: "展示证据链、置信度和下一步测试计划。" }
    ],
    roadmap: [
      {
        phase: "Phase 1",
        title: "证据与问题边界",
        goal: "验证该痛点是否来自重复真实表达。",
        features: group.coreFeatures.slice(0, 2)
      },
      {
        phase: "Phase 2",
        title: "核心流程原型",
        goal: "让目标用户判断方案是否解决关键卡点。",
        features: group.coreFeatures.slice(1, 4)
      },
      {
        phase: "Phase 3",
        title: "可信机制与持续验证",
        goal: "补齐风险提示、反馈闭环和可复用工作流。",
        features: group.coreFeatures.slice(-3)
      }
    ],
    recommendedScreens: [
      { name: "Signal Inbox", role: "展示采集信号", content: "来源、原话、关键词、时间" },
      { name: "Opportunity Detail", role: "解释机会价值", content: "证据、评分、目标用户" },
      { name: "Agent Builder", role: "生成 MVP 方案", content: "定位、流程、功能、风险" }
    ],
    risks: ["公开数据存在噪音", "规则分析可能误判语义", "真实产品仍需用户访谈验证"],
    trustStrategies: ["保留来源链接", "展示评分维度", "明确区分建议与结论"],
    prototypeBrief: {
      screens: ["信号输入", "机会详情", "方案生成", "报告面板"],
      interactions: ["查看证据", "生成方案", "展开评分依据", "导出报告"],
      designNotes: ["证据先行", "评分可解释", "关键动作保留人工确认"],
      priorities: group.coreFeatures.slice(0, 4)
    }
  };

  return {
    id: group.id,
    title: summary,
    agentName: group.agentName,
    chineseName: group.chineseName,
    category: group.category,
    subCategory: group.subCategory,
    platform: firstSignal?.platform ?? "实时采集",
    sourceType: "公开讨论",
    sourceUrl: firstSignal?.source_url ?? "https://example.com",
    sourceReliability: "中",
    userQuote: firstSignal?.content || firstSignal?.source_title || summary,
    userRole: group.targetUsers[0],
    targetUsers: group.targetUsers,
    painTags: group.painTags,
    keywords: group.painTags,
    demandHeat: scores.demandHeat,
    painIntensity: scores.painIntensity,
    feasibility: scores.feasibility,
    businessValue: scores.businessValue,
    competitionRisk: scores.competitionRisk,
    retentionPotential: scores.retentionPotential,
    opportunityScore: scores.opportunityScore,
    score: scores.opportunityScore,
    heatIndex: scores.demandHeat,
    growthTrend: scores.trendScore,
    feasibilityScore: scores.feasibility,
    competitionIntensity: scores.competitionRisk >= 78 ? "高" : scores.competitionRisk >= 62 ? "中" : "低",
    recommendedAction: recommendedAction(scores.opportunityScore),
    summary,
    designInsight: summary,
    mvpFeatures: generatedPlan.keyFeatures,
    userScenario: firstSignal?.content || summary,
    generatedPlan,
    reportContent: {
      subtitle: `从实时采集数据中识别出的 ${group.category} 机会`,
      reportType: "产品机会验证报告",
      recommendedAction: recommendedAction(scores.opportunityScore),
      coreJudgement: summary,
      scenario: firstSignal?.content || summary,
      coreConflict: `用户在「${group.painTags.join("、")}」上存在重复表达，需要可执行的 Agent 方案。`,
      validationPlan: ["访谈目标用户", "收集真实任务样本", "验证方案解释是否清晰"]
    },
    signalEvidence: {
      quotes: group.signals.slice(0, 3).map((signal) => signal.content || signal.source_title || ""),
      keywords: group.painTags,
      summary,
      discussionCount: group.signals.length
    },
    scoringModel: [
      { name: "需求热度", score: scores.demandHeat, weight: "25%", note: "由信号数量、来源数量和互动热度计算。" },
      { name: "痛点强度", score: scores.painIntensity, weight: "20%", note: "由痛点词命中和表达阻塞程度估算。" },
      { name: "可实现性", score: scores.feasibility, weight: "20%", note: "优先选择可用轻量规则或原型验证的方向。" },
      { name: "商业价值", score: scores.businessValue, weight: "15%", note: "根据工具化、工作流嵌入和付费可能性判断。" },
      { name: "竞争风险", score: scores.competitionRisk, weight: "10%", note: "风险越高，对最终机会分的贡献越低。" },
      { name: "留存潜力", score: scores.retentionPotential, weight: "10%", note: "来自任务是否重复出现和持续使用空间。" }
    ],
    sourcePlatforms: Array.from(new Set(group.signals.map((signal) => signal.platform)))
  };
}

export async function analyzeWithAI(_signals: RawSignalForAnalysis[]) {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  return null;
}
