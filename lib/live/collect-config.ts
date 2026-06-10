export type CollectSource = "github" | "hacker-news";

export type CollectTopic = {
  category: string;
  label: string;
  queries: string[];
};

export type CollectQuery = {
  categoryHint: string;
  label: string;
  query: string;
};

export const collectTopics: CollectTopic[] = [
  {
    category: "AI 编程 Agent",
    label: "编程开发",
    queries: [
      "ai coding error",
      "cursor debug",
      "claude code bug",
      "github copilot issue",
      "dependency conflict",
      "code review agent",
      "test generation ai"
    ]
  },
  {
    category: "AI 设计 Agent",
    label: "产品设计",
    queries: [
      "ui design review",
      "design system audit",
      "figma ai workflow",
      "ux feedback ai",
      "visual consistency",
      "portfolio review ai"
    ]
  },
  {
    category: "AI 求职 Agent",
    label: "求职简历",
    queries: [
      "resume ai agent",
      "job application ai",
      "interview preparation ai",
      "cover letter ai",
      "job matching ai"
    ]
  },
  {
    category: "AI 学习 Agent",
    label: "学习成长",
    queries: [
      "ai learning assistant",
      "personalized study plan",
      "tutor agent",
      "knowledge management ai"
    ]
  },
  {
    category: "AI 内容创作 Agent",
    label: "内容创作",
    queries: [
      "content idea ai",
      "video script ai",
      "social media agent",
      "newsletter ai"
    ]
  },
  {
    category: "AI 电商运营 Agent",
    label: "电商运营",
    queries: [
      "ecommerce ai agent",
      "product listing ai",
      "customer review analysis",
      "ad copy ai"
    ]
  },
  {
    category: "AI 数据分析 Agent",
    label: "数据分析",
    queries: [
      "data analysis agent",
      "spreadsheet ai",
      "dashboard insight ai",
      "sql assistant"
    ]
  },
  {
    category: "AI 会议办公 Agent",
    label: "办公效率",
    queries: [
      "meeting summary ai",
      "email assistant ai",
      "workflow automation agent",
      "document ai"
    ]
  },
  {
    category: "AI 汽车 / 智能座舱 Agent",
    label: "智能座舱",
    queries: [
      "in car ai assistant",
      "smart cockpit ai",
      "vehicle voice assistant",
      "driver assistant ux"
    ]
  },
  {
    category: "AI 作品集 / 学生项目 Agent",
    label: "作品集项目",
    queries: [
      "portfolio ai review",
      "student project ideas",
      "design portfolio feedback",
      "case study ai assistant"
    ]
  }
];

export function getBatchCollectQueries(maxQueries = 20, rotationSeed = getUtcDaySeed()) {
  const queries: CollectQuery[] = [];
  const perCategory = Math.max(1, Math.floor(maxQueries / collectTopics.length));

  for (const topic of collectTopics) {
    const start = rotationSeed % topic.queries.length;
    const rotated = [
      ...topic.queries.slice(start),
      ...topic.queries.slice(0, start)
    ];
    for (const query of rotated.slice(0, perCategory)) {
      queries.push({
        categoryHint: topic.category,
        label: topic.label,
        query
      });
    }
  }

  let cursor = perCategory;
  while (queries.length < maxQueries) {
    let added = false;
    for (const topic of collectTopics) {
      const query = topic.queries[(rotationSeed + cursor) % topic.queries.length];
      if (query && queries.length < maxQueries) {
        if (queries.some((item) => item.query === query)) continue;
        queries.push({
          categoryHint: topic.category,
          label: topic.label,
          query
        });
        added = true;
      }
    }
    if (!added) break;
    cursor += 1;
  }

  return queries.slice(0, maxQueries);
}

function getUtcDaySeed() {
  return Math.floor(Date.now() / 86_400_000);
}

export function findCollectTopicByCategory(category?: string | null) {
  if (!category) return null;
  return collectTopics.find((topic) => topic.category === category) ?? null;
}
