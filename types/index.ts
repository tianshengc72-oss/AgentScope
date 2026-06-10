export type DemandCategory =
  | "AI 编程 Agent"
  | "AI 设计 Agent"
  | "AI 简历求职 Agent"
  | "AI 学习助手 Agent"
  | "AI 内容选题 Agent"
  | "AI 电商运营 Agent"
  | "AI 数据分析 Agent"
  | "AI 会议总结 Agent";

export type SourcePlatform =
  | "Reddit"
  | "Product Hunt"
  | "Hacker News"
  | "小红书"
  | "知乎"
  | "即刻"
  | "Bilibili"
  | "Twitter/X";

export type CompetitionIntensity = "低" | "中" | "高";

export type AgentNeedSample = {
  id: string;
  demandTitle: string;
  sourcePlatform: SourcePlatform;
  userQuote: string;
  category: DemandCategory;
  heatIndex: number;
  growthTrend: number;
  painTags: string[];
  targetUsers: string;
  opportunityScore: number;
  feasibilityScore: number;
  competitionIntensity: CompetitionIntensity;
  recommendedDirection: string;
  discussionCount: number;
  collectedAt: string;
  useScenario: string;
  painClusters: {
    name: string;
    summary: string;
    weight: number;
  }[];
  alternatives: {
    name: string;
    limitation: string;
  }[];
  designJudgement: string;
  mvpFeatures: string[];
  builder: {
    agentName: string;
    positioning: string;
    coreFeatures: string[];
    userFlow: string[];
    mvpRoadmap: string[];
    pageStructure: string[];
    risks: string[];
  };
};

export type TrendDatum = {
  day: string;
  discussions: number;
  opportunities: number;
  builderRuns: number;
};

export type PlatformDistributionDatum = {
  name: SourcePlatform;
  value: number;
  fill: string;
};

export type DiscussionUpdate = {
  id: string;
  platform: SourcePlatform;
  content: string;
  category: DemandCategory;
  heat: number;
  time: string;
};
