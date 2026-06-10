import type {
  AgentNeedSample,
  DiscussionUpdate,
  PlatformDistributionDatum,
  TrendDatum
} from "@/types";

export const dashboardStats = {
  collectedDiscussionsToday: 2846,
  newOpportunitiesToday: 37,
  activePlatforms: 8,
  averageOpportunityScore: 84
};

export const demandTrend: TrendDatum[] = [
  { day: "05/23", discussions: 1320, opportunities: 18, builderRuns: 42 },
  { day: "05/24", discussions: 1486, opportunities: 21, builderRuns: 56 },
  { day: "05/25", discussions: 1672, opportunities: 25, builderRuns: 63 },
  { day: "05/26", discussions: 1984, opportunities: 29, builderRuns: 81 },
  { day: "05/27", discussions: 2216, opportunities: 32, builderRuns: 96 },
  { day: "05/28", discussions: 2518, opportunities: 35, builderRuns: 118 },
  { day: "05/29", discussions: 2846, opportunities: 37, builderRuns: 142 }
];

export const platformDistribution: PlatformDistributionDatum[] = [
  { name: "Reddit", value: 28, fill: "#18181B" },
  { name: "Twitter/X", value: 21, fill: "#3F3F46" },
  { name: "小红书", value: 15, fill: "#52525B" },
  { name: "知乎", value: 12, fill: "#71717A" },
  { name: "Hacker News", value: 10, fill: "#A1A1AA" },
  { name: "Product Hunt", value: 8, fill: "#D4D4D8" },
  { name: "即刻", value: 4, fill: "#E4E4E7" },
  { name: "Bilibili", value: 2, fill: "#F4F4F5" }
];

const allAgentNeedSamples: AgentNeedSample[] = [
  {
    id: "coding-debug-copilot",
    demandTitle: "能读完整仓库上下文的 Bug 修复 Agent",
    sourcePlatform: "Hacker News",
    userQuote:
      "我不是不会写代码，而是项目报错时不知道问题出在哪，也不知道从哪里开始修。",
    category: "AI 编程 Agent",
    heatIndex: 96,
    growthTrend: 38,
    painTags: ["上下文断裂", "调试耗时", "修改范围失控"],
    targetUsers: "独立开发者、初创团队工程师、开源维护者",
    opportunityScore: 94,
    feasibilityScore: 82,
    competitionIntensity: "高",
    recommendedDirection: "RepoFix Agent｜仓库问题定位助手",
    discussionCount: 418,
    collectedAt: "10 分钟前",
    useScenario:
      "开发者把 GitHub Issue、错误日志和仓库结构交给 Agent，Agent 先定位可疑模块，再输出修复 diff 和测试建议。",
    painClusters: [
      {
        name: "跨文件上下文不足",
        summary: "现有代码助手常停留在单文件补全，无法解释业务链路和调用关系。",
        weight: 92
      },
      {
        name: "修复建议不可控",
        summary: "用户担心 AI 大面积重构，导致 review 成本比手写更高。",
        weight: 86
      },
      {
        name: "缺少验证闭环",
        summary: "AI 给出修改后，很少主动补充测试路径和回归风险。",
        weight: 80
      }
    ],
    alternatives: [
      {
        name: "Cursor / Copilot Chat",
        limitation: "适合交互式编码，但跨 Issue 的定位、验证和报告仍需人工串联。"
      },
      {
        name: "手动日志排查",
        limitation: "准确但耗时，对独立开发者尤其不友好。"
      }
    ],
    designJudgement:
      "机会值得做，但不应承诺自动修复一切。MVP 应把重点放在定位、最小 diff 和验证计划，让用户保留最终合并权。",
    mvpFeatures: [
      "仓库结构扫描与依赖图摘要",
      "错误日志到可疑文件排序",
      "最小修复 diff 生成",
      "回归测试清单与风险解释"
    ],
    builder: {
      agentName: "RepoFix Agent｜仓库问题定位助手",
      positioning: "面向独立开发者的仓库级 Bug 定位与最小修复 Agent。",
      coreFeatures: [
        "读取 Issue、日志和代码上下文",
        "生成根因假设和证据链",
        "输出可审查 diff",
        "给出测试命令和回归风险"
      ],
      userFlow: [
        "连接 GitHub 仓库",
        "粘贴 Issue 或错误日志",
        "查看根因假设排序",
        "审查 diff 与测试计划",
        "确认后创建 PR"
      ],
      mvpRoadmap: [
        "第 1 周：支持 TypeScript 项目扫描",
        "第 2 周：接入日志解析和文件排序",
        "第 3 周：生成最小 diff 与测试建议",
        "第 4 周：GitHub PR 草稿输出"
      ],
      pageStructure: [
        "问题输入页",
        "代码上下文分析页",
        "修复方案对比页",
        "测试与 PR 预览页"
      ],
      risks: [
        "错误修改可能引入新 Bug",
        "私有代码安全与权限管理要求高",
        "大型仓库上下文成本较高"
      ]
    }
  },
  {
    id: "design-review-agent",
    demandTitle: "会按设计规范做走查的 UI Review Agent",
    sourcePlatform: "小红书",
    userQuote:
      "我希望上传几张界面截图，它能告诉我哪里不符合规范，哪里影响转化，而不只是说好看不好看。",
    category: "AI 设计 Agent",
    heatIndex: 91,
    growthTrend: 31,
    painTags: ["规范走查", "设计反馈慢", "转化判断模糊"],
    targetUsers: "产品设计师、设计负责人、独立开发者",
    opportunityScore: 92,
    feasibilityScore: 78,
    competitionIntensity: "中",
    recommendedDirection: "DesignQA Agent｜界面规范审查助手",
    discussionCount: 356,
    collectedAt: "18 分钟前",
    useScenario:
      "用户上传页面截图和设计规范，Agent 标注视觉层级、可访问性、组件一致性和关键转化阻碍。",
    painClusters: [
      {
        name: "设计规范难规模化执行",
        summary: "团队规范存在，但项目节奏快时很难逐页人工检查。",
        weight: 88
      },
      {
        name: "反馈过于主观",
        summary: "设计评审经常停留在审美表达，缺少可执行证据。",
        weight: 84
      },
      {
        name: "截图到问题定位断裂",
        summary: "用户希望直接看到问题区域和修改建议。",
        weight: 82
      }
    ],
    alternatives: [
      {
        name: "人工设计评审",
        limitation: "质量高但排期慢，反馈粒度不稳定。"
      },
      {
        name: "通用多模态聊天",
        limitation: "能评论截图，但缺少规范、组件和业务目标约束。"
      }
    ],
    designJudgement:
      "适合作为设计作品集的核心 AI UX 场景。关键体验不是生成更多建议，而是把问题定位、证据和优先级讲清楚。",
    mvpFeatures: [
      "截图上传与区域标注",
      "设计规范检查清单",
      "视觉层级与可访问性评分",
      "优先级排序的修改建议"
    ],
    builder: {
      agentName: "DesignQA Agent｜界面规范审查助手",
      positioning: "面向设计师的 AI 界面质量走查与修改建议 Agent。",
      coreFeatures: [
        "截图理解与问题框选",
        "规范条款匹配",
        "可访问性与层级评分",
        "生成可执行修改清单"
      ],
      userFlow: [
        "上传界面截图",
        "选择产品类型和设计规范",
        "查看标注问题",
        "按影响度筛选建议",
        "导出评审报告"
      ],
      mvpRoadmap: [
        "支持单页截图评审",
        "内置 SaaS / 电商 / 内容产品检查模板",
        "增加团队规范上传",
        "输出 Figma 评论格式"
      ],
      pageStructure: [
        "截图上传页",
        "问题标注画布",
        "评分模型侧栏",
        "修改建议报告页"
      ],
      risks: [
        "视觉判断可能过度模板化",
        "行业规范差异大",
        "截图隐私与未发布产品泄露风险"
      ]
    }
  },
  {
    id: "resume-tailor-agent",
    demandTitle: "根据岗位 JD 自动改简历的求职 Agent",
    sourcePlatform: "知乎",
    userQuote:
      "每投一个岗位都要手动调整简历关键词，但我又怕 AI 写得太假，能不能只帮我重组真实经历？",
    category: "AI 简历求职 Agent",
    heatIndex: 89,
    growthTrend: 27,
    painTags: ["岗位匹配", "经历表达", "真实性焦虑"],
    targetUsers: "应届生、转行求职者、海外求职者",
    opportunityScore: 90,
    feasibilityScore: 86,
    competitionIntensity: "高",
    recommendedDirection: "ResumeFit Agent｜岗位简历匹配助手",
    discussionCount: 302,
    collectedAt: "25 分钟前",
    useScenario:
      "用户上传基础简历和岗位 JD，Agent 只基于真实经历重排重点、补齐量化表达，并标记不应夸大的内容。",
    painClusters: [
      {
        name: "一岗一简历成本高",
        summary: "岗位关键词不同，用户需要反复调整项目顺序和表达。",
        weight: 86
      },
      {
        name: "AI 生成可信度低",
        summary: "求职者担心 AI 编造经历，影响面试一致性。",
        weight: 90
      },
      {
        name: "缺少岗位差距分析",
        summary: "用户不知道自己和 JD 的差距在哪里。",
        weight: 78
      }
    ],
    alternatives: [
      {
        name: "简历模板工具",
        limitation: "解决排版，不解决岗位策略和真实经历重组。"
      },
      {
        name: "职业顾问",
        limitation: "效果好但价格高，反馈周期长。"
      }
    ],
    designJudgement:
      "竞争强但需求稳定。差异点应放在真实性约束、JD 匹配解释和面试追问准备，而不是普通改写。",
    mvpFeatures: [
      "JD 关键词解析",
      "真实经历证据库",
      "简历段落重组",
      "风险夸大提示"
    ],
    builder: {
      agentName: "ResumeFit Agent｜岗位简历匹配助手",
      positioning: "基于真实经历为每个岗位定制简历表达的求职 Agent。",
      coreFeatures: [
        "岗位能力拆解",
        "经历与 JD 匹配评分",
        "生成定制版简历",
        "面试追问预测"
      ],
      userFlow: [
        "上传基础简历",
        "粘贴岗位 JD",
        "确认真实经历素材",
        "生成匹配版简历",
        "查看面试准备卡"
      ],
      mvpRoadmap: [
        "简历与 JD 文本解析",
        "经历真实性检查",
        "导出 Markdown / PDF",
        "增加面试问答卡片"
      ],
      pageStructure: [
        "简历素材库",
        "岗位匹配分析",
        "定制简历编辑器",
        "面试准备页"
      ],
      risks: [
        "职业建议合规边界",
        "用户隐私数据敏感",
        "过度优化可能导致表达同质化"
      ]
    }
  },
  {
    id: "learning-roadmap-agent",
    demandTitle: "能动态调整学习路径的 AI 学习助手",
    sourcePlatform: "Bilibili",
    userQuote:
      "我看了很多 AI 课程，但不知道下一步该学什么，最好能根据我做项目时卡住的地方调整路线。",
    category: "AI 学习助手 Agent",
    heatIndex: 88,
    growthTrend: 34,
    painTags: ["学习路径混乱", "项目卡点", "反馈缺失"],
    targetUsers: "AI 学习者、转行开发者、大学生",
    opportunityScore: 89,
    feasibilityScore: 84,
    competitionIntensity: "中",
    recommendedDirection: "LearnPath Agent｜个性化学习路径助手",
    discussionCount: 286,
    collectedAt: "31 分钟前",
    useScenario:
      "学习者输入目标、时间和当前项目，Agent 生成路线，并根据每次卡点重排学习任务。",
    painClusters: [
      {
        name: "课程信息过载",
        summary: "资源很多，但用户不知道如何排序和取舍。",
        weight: 84
      },
      {
        name: "学习与项目脱节",
        summary: "学完概念后不知道如何迁移到真实项目。",
        weight: 88
      },
      {
        name: "缺少阶段反馈",
        summary: "用户需要知道自己是否真的掌握，而不是只看完视频。",
        weight: 80
      }
    ],
    alternatives: [
      {
        name: "在线课程路径",
        limitation: "路径固定，无法根据个人项目和卡点调整。"
      },
      {
        name: "通用问答助手",
        limitation: "能答疑，但缺少长期学习记忆和路线管理。"
      }
    ],
    designJudgement:
      "应避免做成另一个课程聚合器。核心价值是把学习任务绑定到项目产出，用卡点驱动下一步学习。",
    mvpFeatures: [
      "学习目标诊断",
      "项目驱动路线生成",
      "卡点记录与重排",
      "每周产出复盘"
    ],
    builder: {
      agentName: "LearnPath Agent｜个性化学习路径助手",
      positioning: "围绕真实项目动态规划学习路径的 AI 学习助手。",
      coreFeatures: [
        "目标与基础评估",
        "项目任务拆解",
        "卡点归因",
        "路线动态调整"
      ],
      userFlow: [
        "输入学习目标",
        "选择每周可投入时间",
        "绑定练手项目",
        "执行学习任务",
        "提交卡点并更新路线"
      ],
      mvpRoadmap: [
        "路线生成模板",
        "卡点分类器",
        "项目里程碑看板",
        "学习复盘报告"
      ],
      pageStructure: [
        "目标诊断页",
        "学习路线图",
        "项目任务页",
        "卡点复盘页"
      ],
      risks: [
        "学习建议过宽泛",
        "用户坚持度低",
        "资源版权和引用边界"
      ]
    }
  },
  {
    id: "content-topic-miner",
    demandTitle: "从评论和热点里挖选题的内容 Agent",
    sourcePlatform: "小红书",
    userQuote:
      "每天都在刷热点，但真正适合我账号的选题很少，我想知道哪些评论背后有持续需求。",
    category: "AI 内容选题 Agent",
    heatIndex: 87,
    growthTrend: 29,
    painTags: ["选题焦虑", "热点筛选", "账号定位"],
    targetUsers: "自媒体创作者、内容运营、知识博主",
    opportunityScore: 88,
    feasibilityScore: 88,
    competitionIntensity: "中",
    recommendedDirection: "TopicRadar Agent｜内容选题洞察助手",
    discussionCount: 274,
    collectedAt: "38 分钟前",
    useScenario:
      "创作者输入账号定位，Agent 从平台讨论中筛出适配选题，并生成角度、标题和验证信号。",
    painClusters: [
      {
        name: "热点不等于适合自己",
        summary: "创作者需要判断热点和账号定位的交集。",
        weight: 86
      },
      {
        name: "评论需求难提炼",
        summary: "评论区有真实问题，但人工整理很慢。",
        weight: 82
      },
      {
        name: "标题与角度试错成本高",
        summary: "用户希望先判断选题潜力再投入制作。",
        weight: 80
      }
    ],
    alternatives: [
      {
        name: "热点榜单",
        limitation: "只给热度，不解释和账号定位的匹配度。"
      },
      {
        name: "标题生成器",
        limitation: "解决表达，不解决选题来源和需求证据。"
      }
    ],
    designJudgement:
      "MVP 要强调需求证据而不是标题堆砌。让创作者看到为什么这个选题值得做，才能形成信任。",
    mvpFeatures: [
      "账号定位输入",
      "评论需求聚类",
      "选题潜力评分",
      "标题与内容大纲生成"
    ],
    builder: {
      agentName: "TopicRadar Agent｜内容选题洞察助手",
      positioning: "从真实讨论中发现适合账号定位的高潜力选题 Agent。",
      coreFeatures: [
        "热点与评论采集",
        "需求聚类",
        "账号匹配评分",
        "选题卡片生成"
      ],
      userFlow: [
        "输入账号定位",
        "选择内容平台",
        "查看选题排行榜",
        "展开需求证据",
        "生成标题和大纲"
      ],
      mvpRoadmap: [
        "小红书评论样本分析",
        "选题评分规则",
        "标题角度生成",
        "发布后反馈回填"
      ],
      pageStructure: [
        "账号定位页",
        "选题雷达页",
        "需求证据页",
        "内容大纲页"
      ],
      risks: [
        "平台数据采集限制",
        "热点生命周期短",
        "同质化标题风险"
      ]
    }
  },
  {
    id: "ecommerce-listing-agent",
    demandTitle: "能自动优化商品页的电商运营 Agent",
    sourcePlatform: "Twitter/X",
    userQuote:
      "我想让 AI 看店铺数据和竞品页面，告诉我主图、标题、卖点和评价区应该怎么改。",
    category: "AI 电商运营 Agent",
    heatIndex: 86,
    growthTrend: 25,
    painTags: ["转化优化", "竞品分析", "运营执行"],
    targetUsers: "跨境卖家、淘宝店主、电商运营",
    opportunityScore: 87,
    feasibilityScore: 80,
    competitionIntensity: "高",
    recommendedDirection: "ListingPilot Agent｜商品页转化优化助手",
    discussionCount: 248,
    collectedAt: "42 分钟前",
    useScenario:
      "运营上传商品链接和竞品链接，Agent 输出标题、主图卖点、详情页结构和评价区优化建议。",
    painClusters: [
      {
        name: "竞品分析分散",
        summary: "运营需要在多个页面间手动对比卖点和价格。",
        weight: 82
      },
      {
        name: "优化动作不明确",
        summary: "数据看板能发现问题，但难给出页面层修改建议。",
        weight: 86
      },
      {
        name: "缺少验证节奏",
        summary: "用户不知道改哪些内容优先级最高。",
        weight: 78
      }
    ],
    alternatives: [
      {
        name: "电商数据工具",
        limitation: "擅长监控指标，但页面策略建议弱。"
      },
      {
        name: "运营顾问",
        limitation: "经验强但成本高，难以日常高频使用。"
      }
    ],
    designJudgement:
      "机会在于把数据分析转成页面动作。MVP 不必覆盖全店铺，先聚焦单商品页转化优化。",
    mvpFeatures: [
      "商品页结构解析",
      "竞品卖点对比",
      "标题与主图建议",
      "A/B 测试任务清单"
    ],
    builder: {
      agentName: "ListingPilot Agent｜商品页转化优化助手",
      positioning: "面向中小卖家的商品页转化优化 Agent。",
      coreFeatures: [
        "竞品页面对比",
        "卖点提炼",
        "标题和详情页建议",
        "优化任务优先级"
      ],
      userFlow: [
        "输入商品链接",
        "添加竞品链接",
        "查看转化阻碍",
        "生成优化方案",
        "跟踪实验结果"
      ],
      mvpRoadmap: [
        "单链接页面解析",
        "竞品对比报告",
        "优化建议生成",
        "实验记录看板"
      ],
      pageStructure: [
        "商品诊断页",
        "竞品对比页",
        "优化建议页",
        "实验追踪页"
      ],
      risks: [
        "不同平台页面结构差异",
        "转化归因复杂",
        "价格和库存等外部因素干扰"
      ]
    }
  },
  {
    id: "data-insight-agent",
    demandTitle: "把业务数据讲成人话的数据分析 Agent",
    sourcePlatform: "Reddit",
    userQuote:
      "我会拉 SQL，但每次向团队解释为什么数据变了都很痛苦，希望 AI 能自动找异常和可能原因。",
    category: "AI 数据分析 Agent",
    heatIndex: 85,
    growthTrend: 23,
    painTags: ["异常归因", "数据解释", "汇报压力"],
    targetUsers: "产品经理、数据分析师、增长运营",
    opportunityScore: 86,
    feasibilityScore: 79,
    competitionIntensity: "中",
    recommendedDirection: "MetricBrief Agent｜数据异常解读助手",
    discussionCount: 236,
    collectedAt: "48 分钟前",
    useScenario:
      "用户连接指标表或上传 CSV，Agent 自动发现异常、生成归因假设，并输出面向团队的解释稿。",
    painClusters: [
      {
        name: "发现异常容易，解释很难",
        summary: "指标波动背后的活动、版本和用户群变化需要串联。",
        weight: 84
      },
      {
        name: "SQL 与业务语言断层",
        summary: "分析师需要把数据转成 PM 和设计师能理解的叙事。",
        weight: 82
      },
      {
        name: "汇报材料重复生产",
        summary: "周报、复盘和看板说明存在大量重复劳动。",
        weight: 78
      }
    ],
    alternatives: [
      {
        name: "BI 看板",
        limitation: "展示数据，但很少生成原因假设和行动建议。"
      },
      {
        name: "Notebook 分析",
        limitation: "灵活但门槛高，不适合非技术角色。"
      }
    ],
    designJudgement:
      "MVP 应把重点放在异常解释和汇报叙事，避免承诺全自动数据科学。透明展示假设置信度非常重要。",
    mvpFeatures: [
      "CSV / 指标表上传",
      "异常检测",
      "归因假设生成",
      "汇报摘要导出"
    ],
    builder: {
      agentName: "MetricBrief Agent｜数据异常解读助手",
      positioning: "把指标异常转化为业务解释和行动建议的数据 Agent。",
      coreFeatures: [
        "指标趋势检测",
        "异常区间标注",
        "归因假设排序",
        "团队汇报生成"
      ],
      userFlow: [
        "上传数据表",
        "选择核心指标",
        "查看异常节点",
        "审查原因假设",
        "导出汇报稿"
      ],
      mvpRoadmap: [
        "CSV 上传与字段识别",
        "趋势异常检测",
        "解释模板生成",
        "周报导出"
      ],
      pageStructure: [
        "数据上传页",
        "指标趋势页",
        "异常解释页",
        "汇报导出页"
      ],
      risks: [
        "错误归因可能误导决策",
        "企业数据权限敏感",
        "指标口径不统一"
      ]
    }
  },
  {
    id: "meeting-memory-agent",
    demandTitle: "能追踪长期决策的会议总结 Agent",
    sourcePlatform: "Product Hunt",
    userQuote:
      "会议纪要已经很多了，但我真正需要的是知道上次为什么这么决定、谁负责、现在卡在哪里。",
    category: "AI 会议总结 Agent",
    heatIndex: 84,
    growthTrend: 19,
    painTags: ["决策追踪", "上下文丢失", "行动项遗漏"],
    targetUsers: "创业团队、项目经理、远程协作团队",
    opportunityScore: 85,
    feasibilityScore: 87,
    competitionIntensity: "高",
    recommendedDirection: "DecisionTrace Agent｜会议决策记忆助手",
    discussionCount: 228,
    collectedAt: "55 分钟前",
    useScenario:
      "Agent 总结会议后，把决策、争议、负责人和后续状态写入项目记忆，并在下次会议前主动提醒。",
    painClusters: [
      {
        name: "纪要不等于项目记忆",
        summary: "用户需要跨会议追踪决策，而不是单次会议摘要。",
        weight: 86
      },
      {
        name: "行动项缺少闭环",
        summary: "负责人和截止时间常被记录但不被追踪。",
        weight: 82
      },
      {
        name: "新成员理解成本高",
        summary: "项目背景散落在多个会议文档中。",
        weight: 76
      }
    ],
    alternatives: [
      {
        name: "Zoom / 会议自带摘要",
        limitation: "单次摘要强，跨会议决策追踪弱。"
      },
      {
        name: "Notion 手动记录",
        limitation: "灵活但依赖人工维护。"
      }
    ],
    designJudgement:
      "会议总结赛道拥挤，但长期项目记忆是明确差异点。体验重点应是会前提醒和决策链路追溯。",
    mvpFeatures: [
      "会议摘要",
      "决策与行动项抽取",
      "项目记忆库",
      "下次会议提醒"
    ],
    builder: {
      agentName: "DecisionTrace Agent｜会议决策记忆助手",
      positioning: "为团队沉淀长期决策记忆的会议 Agent。",
      coreFeatures: [
        "会议转写摘要",
        "决策链路记录",
        "行动项追踪",
        "会前上下文提醒"
      ],
      userFlow: [
        "导入会议记录",
        "确认决策和行动项",
        "同步到项目记忆",
        "跟踪负责人状态",
        "生成下次会议 briefing"
      ],
      mvpRoadmap: [
        "文本纪要导入",
        "决策与行动项抽取",
        "项目记忆时间线",
        "会前提醒卡片"
      ],
      pageStructure: [
        "会议导入页",
        "摘要确认页",
        "项目记忆页",
        "行动项追踪页"
      ],
      risks: [
        "会议内容隐私敏感",
        "行动项识别需要人工确认",
        "多人协作权限复杂"
      ]
    }
  },
  {
    id: "codebase-onboarding-agent",
    demandTitle: "帮新人快速理解代码库的 Onboarding Agent",
    sourcePlatform: "Reddit",
    userQuote:
      "加入新项目最难的是不知道从哪里读代码，如果 AI 能给我一条理解路径会省很多时间。",
    category: "AI 编程 Agent",
    heatIndex: 82,
    growthTrend: 18,
    painTags: ["新人上手", "代码理解", "知识沉淀"],
    targetUsers: "新入职工程师、外包团队、开源贡献者",
    opportunityScore: 84,
    feasibilityScore: 81,
    competitionIntensity: "中",
    recommendedDirection: "RepoGuide Agent｜代码库上手助手",
    discussionCount: 211,
    collectedAt: "1 小时前",
    useScenario:
      "Agent 扫描仓库后生成模块地图、关键入口、阅读顺序和第一批适合新人的任务。",
    painClusters: [
      {
        name: "代码入口不明确",
        summary: "新成员不知道先读哪个模块。",
        weight: 82
      },
      {
        name: "文档过期",
        summary: "README 和实际代码经常不同步。",
        weight: 80
      },
      {
        name: "缺少渐进任务",
        summary: "新人需要从低风险任务开始理解系统。",
        weight: 72
      }
    ],
    alternatives: [
      {
        name: "团队 Wiki",
        limitation: "依赖维护，常常滞后于代码。"
      },
      {
        name: "导师口头讲解",
        limitation: "效果好但占用资深同学时间。"
      }
    ],
    designJudgement:
      "比自动写代码更安全，适合从开源项目和小团队切入。核心是路径规划和代码地图。",
    mvpFeatures: [
      "模块地图",
      "阅读路线",
      "关键文件解释",
      "新人任务推荐"
    ],
    builder: {
      agentName: "RepoGuide Agent｜代码库上手助手",
      positioning: "帮助新人从 0 到 1 理解代码库的导航 Agent。",
      coreFeatures: [
        "仓库结构摘要",
        "核心链路解释",
        "阅读路线生成",
        "入门任务推荐"
      ],
      userFlow: [
        "连接仓库",
        "选择角色和目标",
        "查看模块地图",
        "跟随阅读路线",
        "领取新人任务"
      ],
      mvpRoadmap: [
        "支持 GitHub 公共仓库",
        "模块依赖摘要",
        "阅读路线生成",
        "任务推荐"
      ],
      pageStructure: [
        "仓库连接页",
        "模块地图页",
        "阅读路线页",
        "任务推荐页"
      ],
      risks: [
        "大型仓库分析成本",
        "私有代码权限",
        "架构解释准确性"
      ]
    }
  },
  {
    id: "figma-handoff-agent",
    demandTitle: "自动检查设计稿交付质量的 Figma Handoff Agent",
    sourcePlatform: "即刻",
    userQuote:
      "交付前最怕漏状态、漏标注、命名混乱，如果 AI 能帮我检查一遍就好了。",
    category: "AI 设计 Agent",
    heatIndex: 81,
    growthTrend: 22,
    painTags: ["设计交付", "组件状态", "命名规范"],
    targetUsers: "UI 设计师、Design Ops、前端工程师",
    opportunityScore: 83,
    feasibilityScore: 83,
    competitionIntensity: "中",
    recommendedDirection: "HandoffQA Agent｜设计交付检查助手",
    discussionCount: 198,
    collectedAt: "1 小时前",
    useScenario:
      "Agent 读取 Figma 文件结构，检查命名、组件状态、间距、标注和开发交付清单。",
    painClusters: [
      {
        name: "交付检查重复",
        summary: "设计师每次交付都要人工检查同类问题。",
        weight: 78
      },
      {
        name: "前端理解成本高",
        summary: "命名和状态缺失导致开发反复确认。",
        weight: 82
      },
      {
        name: "Design Ops 缺自动化",
        summary: "规范执行缺少轻量工具。",
        weight: 74
      }
    ],
    alternatives: [
      {
        name: "Figma 插件",
        limitation: "多为单点检查，缺少完整交付报告。"
      },
      {
        name: "人工走查",
        limitation: "准确但耗时，且难以标准化。"
      }
    ],
    designJudgement:
      "适合做成设计师工作流中的轻量插件。MVP 可以先检查最可规则化的命名、状态和标注。",
    mvpFeatures: [
      "文件结构扫描",
      "命名规范检查",
      "组件状态缺失提醒",
      "交付报告生成"
    ],
    builder: {
      agentName: "HandoffQA Agent｜设计交付检查助手",
      positioning: "设计稿交付前的 AI 质量检查 Agent。",
      coreFeatures: [
        "Figma 节点扫描",
        "规范检查",
        "缺失状态提醒",
        "开发交付清单"
      ],
      userFlow: [
        "选择 Figma 文件",
        "选择交付规范",
        "运行检查",
        "查看问题列表",
        "导出交付报告"
      ],
      mvpRoadmap: [
        "命名规则检查",
        "组件状态检查",
        "标注完整度检查",
        "报告导出"
      ],
      pageStructure: [
        "文件连接页",
        "检查规则页",
        "问题列表页",
        "报告导出页"
      ],
      risks: [
        "Figma API 权限",
        "团队规范差异",
        "部分视觉问题难规则化"
      ]
    }
  },
  {
    id: "mock-interview-agent",
    demandTitle: "能追问项目细节的模拟面试 Agent",
    sourcePlatform: "知乎",
    userQuote:
      "普通 AI 面试太模板了，我需要它像真实面试官一样围绕我的项目继续追问。",
    category: "AI 简历求职 Agent",
    heatIndex: 80,
    growthTrend: 21,
    painTags: ["面试准备", "项目追问", "表达训练"],
    targetUsers: "校招学生、转行求职者、设计师和开发者",
    opportunityScore: 82,
    feasibilityScore: 85,
    competitionIntensity: "中",
    recommendedDirection: "InterviewDrill Agent｜项目追问面试助手",
    discussionCount: 185,
    collectedAt: "1 小时前",
    useScenario:
      "用户上传简历项目，Agent 按岗位能力模型追问，并给出回答结构和薄弱点。",
    painClusters: [
      {
        name: "面试问题太泛",
        summary: "模板问题无法暴露项目表达薄弱处。",
        weight: 80
      },
      {
        name: "缺少追问压力",
        summary: "真实面试会不断追问细节，用户难以自练。",
        weight: 82
      },
      {
        name: "反馈不够结构化",
        summary: "用户需要知道回答缺失了哪些证据。",
        weight: 74
      }
    ],
    alternatives: [
      {
        name: "题库刷题",
        limitation: "覆盖常见题，但不贴合个人项目。"
      },
      {
        name: "真人模拟面试",
        limitation: "效果好但时间和价格门槛高。"
      }
    ],
    designJudgement:
      "可以和简历定制形成产品矩阵。MVP 重点是基于用户真实项目追问，而不是做通用题库。",
    mvpFeatures: [
      "简历项目解析",
      "岗位能力模型",
      "递进式追问",
      "回答评分与建议"
    ],
    builder: {
      agentName: "InterviewDrill Agent｜项目追问面试助手",
      positioning: "围绕个人项目持续追问的 AI 模拟面试 Agent。",
      coreFeatures: [
        "项目经历解析",
        "岗位问题生成",
        "追问对话",
        "回答结构反馈"
      ],
      userFlow: [
        "上传简历",
        "选择目标岗位",
        "开始模拟面试",
        "接收追问",
        "查看复盘报告"
      ],
      mvpRoadmap: [
        "简历项目抽取",
        "岗位问题模板",
        "语音或文本追问",
        "复盘报告"
      ],
      pageStructure: [
        "简历导入页",
        "岗位设置页",
        "模拟面试页",
        "复盘报告页"
      ],
      risks: [
        "反馈准确度影响信任",
        "语音体验实现成本",
        "过度模板化降低价值"
      ]
    }
  },
  {
    id: "paper-reading-agent",
    demandTitle: "帮我读论文并转成项目思路的学习 Agent",
    sourcePlatform: "Reddit",
    userQuote:
      "论文摘要看懂了，但不知道它能做成什么产品，希望 AI 能把论文变成可实践的小项目。",
    category: "AI 学习助手 Agent",
    heatIndex: 79,
    growthTrend: 26,
    painTags: ["论文理解", "项目转化", "学习输出"],
    targetUsers: "AI 学习者、研究生、技术博主",
    opportunityScore: 81,
    feasibilityScore: 78,
    competitionIntensity: "中",
    recommendedDirection: "PaperForge Agent｜论文项目转化助手",
    discussionCount: 174,
    collectedAt: "2 小时前",
    useScenario:
      "用户上传论文，Agent 输出核心方法解释、应用场景和 3 个可做的 demo 项目。",
    painClusters: [
      {
        name: "论文到实践断层",
        summary: "用户理解概念后不知道如何动手做。",
        weight: 82
      },
      {
        name: "技术细节过载",
        summary: "论文信息密度高，学习者难以判断重点。",
        weight: 76
      },
      {
        name: "项目选题难",
        summary: "用户希望通过论文找到差异化作品集项目。",
        weight: 80
      }
    ],
    alternatives: [
      {
        name: "论文总结工具",
        limitation: "能总结内容，但不生成可落地项目路线。"
      },
      {
        name: "课程讲解",
        limitation: "理解友好，但更新慢且不个性化。"
      }
    ],
    designJudgement:
      "面向 AI 学习者很贴合 AgentScope 定位。差异点是从论文到作品集 demo 的转译能力。",
    mvpFeatures: [
      "论文结构摘要",
      "方法通俗解释",
      "应用场景发散",
      "Demo 项目路线"
    ],
    builder: {
      agentName: "PaperForge Agent｜论文项目转化助手",
      positioning: "把 AI 论文转化成可实践项目方案的学习 Agent。",
      coreFeatures: [
        "论文摘要",
        "关键方法解释",
        "应用场景生成",
        "Demo 路线规划"
      ],
      userFlow: [
        "上传论文 PDF",
        "查看核心方法",
        "选择应用方向",
        "生成项目路线",
        "导出学习笔记"
      ],
      mvpRoadmap: [
        "PDF 文本解析",
        "论文结构摘要",
        "项目方向生成",
        "Demo 任务拆解"
      ],
      pageStructure: [
        "论文上传页",
        "方法解释页",
        "项目方向页",
        "任务路线页"
      ],
      risks: [
        "论文理解准确性",
        "版权和引用规范",
        "复杂方法实现难度高"
      ]
    }
  },
  {
    id: "newsletter-agent",
    demandTitle: "帮独立开发者写产品进展 Newsletter 的 Agent",
    sourcePlatform: "Product Hunt",
    userQuote:
      "我每周都有开发进展，但不知道怎么写成用户愿意看的更新，而不是流水账。",
    category: "AI 内容选题 Agent",
    heatIndex: 78,
    growthTrend: 17,
    painTags: ["内容包装", "产品叙事", "持续更新"],
    targetUsers: "独立开发者、SaaS 创业者、开源作者",
    opportunityScore: 80,
    feasibilityScore: 89,
    competitionIntensity: "低",
    recommendedDirection: "ShipNote Agent｜产品进展写作助手",
    discussionCount: 162,
    collectedAt: "2 小时前",
    useScenario:
      "开发者输入本周 commits、用户反馈和指标变化，Agent 生成面向用户的产品更新邮件。",
    painClusters: [
      {
        name: "进展难转成用户价值",
        summary: "开发者容易写功能流水账，缺少故事感。",
        weight: 78
      },
      {
        name: "持续创作压力",
        summary: "每周更新需要固定结构和素材整理。",
        weight: 76
      },
      {
        name: "用户反馈未被利用",
        summary: "真实反馈可以成为内容钩子，但常被忽略。",
        weight: 72
      }
    ],
    alternatives: [
      {
        name: "通用写作助手",
        limitation: "能润色，但不了解产品进展和用户反馈结构。"
      },
      {
        name: "邮件营销工具",
        limitation: "负责发送和模板，不负责内容策略。"
      }
    ],
    designJudgement:
      "竞争强度低，适合独立开发者垂直场景。MVP 很轻，但需要连接真实开发进展来形成差异。",
    mvpFeatures: [
      "进展素材输入",
      "用户价值提炼",
      "邮件结构生成",
      "多语气版本"
    ],
    builder: {
      agentName: "ShipNote Agent｜产品进展写作助手",
      positioning: "把产品开发进展转成用户愿意读的 Newsletter Agent。",
      coreFeatures: [
        "开发进展整理",
        "用户价值提炼",
        "邮件草稿生成",
        "标题和摘要优化"
      ],
      userFlow: [
        "导入本周进展",
        "选择目标读者",
        "生成邮件草稿",
        "调整语气",
        "导出到邮件平台"
      ],
      mvpRoadmap: [
        "手动素材输入",
        "邮件模板生成",
        "标题 A/B 建议",
        "集成 GitHub commits"
      ],
      pageStructure: [
        "素材输入页",
        "用户价值页",
        "邮件编辑页",
        "导出预览页"
      ],
      risks: [
        "内容容易模板化",
        "导入渠道多样",
        "邮件营销合规"
      ]
    }
  },
  {
    id: "review-reply-agent",
    demandTitle: "自动回复差评并生成改进建议的电商 Agent",
    sourcePlatform: "小红书",
    userQuote:
      "差评不能只复制粘贴道歉，我想知道用户真正不满什么，以及店铺下一步该怎么改。",
    category: "AI 电商运营 Agent",
    heatIndex: 77,
    growthTrend: 15,
    painTags: ["差评处理", "用户洞察", "售后效率"],
    targetUsers: "电商客服、店铺运营、品牌私域团队",
    opportunityScore: 79,
    feasibilityScore: 90,
    competitionIntensity: "中",
    recommendedDirection: "ReviewCare Agent｜差评洞察回复助手",
    discussionCount: 154,
    collectedAt: "2 小时前",
    useScenario:
      "Agent 聚类差评原因，生成个性化回复，并把高频问题同步成商品和服务优化建议。",
    painClusters: [
      {
        name: "回复同质化",
        summary: "模板回复容易激化用户不满。",
        weight: 76
      },
      {
        name: "问题沉淀不足",
        summary: "差评中包含商品改进信息，但难被系统利用。",
        weight: 80
      },
      {
        name: "客服效率压力",
        summary: "高峰期回复量大，人工难以逐条高质量处理。",
        weight: 74
      }
    ],
    alternatives: [
      {
        name: "客服话术库",
        limitation: "能提速，但缺少上下文和问题归因。"
      },
      {
        name: "评价分析工具",
        limitation: "能统计情绪，但不生成回复和行动建议。"
      }
    ],
    designJudgement:
      "可实现性高，适合先做工具型 MVP。体验上要强调人工审核，避免不当回复造成品牌风险。",
    mvpFeatures: [
      "差评原因聚类",
      "个性化回复草稿",
      "商品改进建议",
      "人工审核发布"
    ],
    builder: {
      agentName: "ReviewCare Agent｜差评洞察回复助手",
      positioning: "把差评处理转化为用户挽回和商品优化的电商 Agent。",
      coreFeatures: [
        "评价情绪识别",
        "问题原因聚类",
        "回复草稿生成",
        "改进建议汇总"
      ],
      userFlow: [
        "导入评价列表",
        "查看问题聚类",
        "生成回复草稿",
        "人工审核",
        "沉淀改进任务"
      ],
      mvpRoadmap: [
        "CSV 评价导入",
        "问题聚类",
        "回复草稿",
        "改进清单"
      ],
      pageStructure: [
        "评价导入页",
        "差评聚类页",
        "回复审核页",
        "改进任务页"
      ],
      risks: [
        "不当回复品牌风险",
        "平台自动化限制",
        "用户隐私保护"
      ]
    }
  },
  {
    id: "dashboard-copilot",
    demandTitle: "每天主动解释看板变化的数据 Copilot",
    sourcePlatform: "Twitter/X",
    userQuote:
      "我不想每天打开十几个 dashboard，看完还要自己猜哪里异常，希望 AI 主动告诉我今天该关注什么。",
    category: "AI 数据分析 Agent",
    heatIndex: 76,
    growthTrend: 20,
    painTags: ["看板疲劳", "主动提醒", "异常解释"],
    targetUsers: "SaaS 创业者、增长负责人、产品经理",
    opportunityScore: 78,
    feasibilityScore: 76,
    competitionIntensity: "中",
    recommendedDirection: "MetricBrief Agent｜每日指标简报助手",
    discussionCount: 149,
    collectedAt: "3 小时前",
    useScenario:
      "Agent 每天读取核心指标，主动推送异常、可能原因和建议排查路径。",
    painClusters: [
      {
        name: "看板过多",
        summary: "用户需要主动浏览多个仪表盘，注意力被消耗。",
        weight: 76
      },
      {
        name: "异常不被及时发现",
        summary: "指标波动经常到复盘时才被发现。",
        weight: 78
      },
      {
        name: "提醒缺上下文",
        summary: "普通告警只说数值变化，不解释原因。",
        weight: 74
      }
    ],
    alternatives: [
      {
        name: "指标告警",
        limitation: "阈值触发粗糙，解释不足。"
      },
      {
        name: "BI 周报",
        limitation: "周期慢，不适合每日决策。"
      }
    ],
    designJudgement:
      "需要谨慎处理误报和打扰。MVP 可以从每日 digest 切入，而不是实时告警。",
    mvpFeatures: [
      "核心指标订阅",
      "每日摘要",
      "异常解释",
      "排查建议"
    ],
    builder: {
      agentName: "MetricBrief Agent｜每日指标简报助手",
      positioning: "每天主动解释关键指标变化的数据 Copilot。",
      coreFeatures: [
        "指标订阅",
        "异常检测",
        "原因假设",
        "每日简报"
      ],
      userFlow: [
        "选择核心指标",
        "设置推送时间",
        "接收每日简报",
        "展开异常解释",
        "标记是否有用"
      ],
      mvpRoadmap: [
        "手动数据源导入",
        "每日 digest",
        "异常规则",
        "反馈校准"
      ],
      pageStructure: [
        "指标配置页",
        "每日简报页",
        "异常详情页",
        "反馈设置页"
      ],
      risks: [
        "误报导致信任下降",
        "数据源集成复杂",
        "归因需要业务上下文"
      ]
    }
  },
  {
    id: "sales-call-agent",
    demandTitle: "从销售电话中提炼客户需求的会议 Agent",
    sourcePlatform: "Reddit",
    userQuote:
      "销售电话里有很多产品需求，但最后只留下 CRM 备注，产品团队根本看不到真实原话。",
    category: "AI 会议总结 Agent",
    heatIndex: 75,
    growthTrend: 18,
    painTags: ["客户原话", "需求沉淀", "销售协作"],
    targetUsers: "B2B 销售团队、产品经理、客户成功",
    opportunityScore: 77,
    feasibilityScore: 82,
    competitionIntensity: "中",
    recommendedDirection: "CallSignal Agent｜客户通话洞察助手",
    discussionCount: 138,
    collectedAt: "3 小时前",
    useScenario:
      "Agent 从销售通话中抽取客户原话、购买阻碍、竞品提及和产品需求，形成产品洞察卡片。",
    painClusters: [
      {
        name: "客户原话丢失",
        summary: "CRM 备注过短，产品无法理解真实语境。",
        weight: 78
      },
      {
        name: "销售和产品断层",
        summary: "需求在团队之间传递时失真。",
        weight: 76
      },
      {
        name: "竞品信息难沉淀",
        summary: "销售电话里提到的竞品被分散记录。",
        weight: 72
      }
    ],
    alternatives: [
      {
        name: "CRM 备注",
        limitation: "依赖人工输入，结构不稳定。"
      },
      {
        name: "通话录音库",
        limitation: "保存信息但难以检索和聚类。"
      }
    ],
    designJudgement:
      "B2B 场景付费意愿较强。MVP 应围绕销售电话到产品洞察卡片的转化，避免泛会议总结。",
    mvpFeatures: [
      "通话摘要",
      "客户原话摘录",
      "购买阻碍分类",
      "产品需求卡片"
    ],
    builder: {
      agentName: "CallSignal Agent｜客户通话洞察助手",
      positioning: "把销售通话转化为产品需求洞察的 B2B Agent。",
      coreFeatures: [
        "通话转写导入",
        "客户原话抽取",
        "竞品与阻碍识别",
        "需求卡片生成"
      ],
      userFlow: [
        "导入通话记录",
        "查看客户原话",
        "确认需求标签",
        "生成洞察卡片",
        "同步给产品团队"
      ],
      mvpRoadmap: [
        "文本转写导入",
        "客户原话抽取",
        "需求标签体系",
        "洞察卡片导出"
      ],
      pageStructure: [
        "通话导入页",
        "原话证据页",
        "需求聚类页",
        "洞察卡片页"
      ],
      risks: [
        "通话合规与授权",
        "CRM 集成复杂",
        "客户隐私保护"
      ]
    }
  },
  {
    id: "test-generation-agent",
    demandTitle: "根据用户流程自动写测试用例的编程 Agent",
    sourcePlatform: "Twitter/X",
    userQuote:
      "产品改动很快，测试用例总是落后。如果 AI 能根据页面流程自动生成 E2E case 就好了。",
    category: "AI 编程 Agent",
    heatIndex: 74,
    growthTrend: 16,
    painTags: ["测试覆盖", "E2E", "流程理解"],
    targetUsers: "前端工程师、QA、独立开发者",
    opportunityScore: 76,
    feasibilityScore: 80,
    competitionIntensity: "中",
    recommendedDirection: "FlowTest Agent｜用户流程测试助手",
    discussionCount: 126,
    collectedAt: "4 小时前",
    useScenario:
      "用户描述关键用户流程或导入页面，Agent 生成 Playwright 测试用例和覆盖风险。",
    painClusters: [
      {
        name: "测试维护滞后",
        summary: "产品快速变化导致用例经常过期。",
        weight: 76
      },
      {
        name: "流程覆盖不完整",
        summary: "团队容易只测主路径，忽略边界状态。",
        weight: 74
      },
      {
        name: "写 E2E 成本高",
        summary: "选择器、等待和断言需要经验。",
        weight: 70
      }
    ],
    alternatives: [
      {
        name: "手写 Playwright",
        limitation: "可靠但耗时，对非测试专家不友好。"
      },
      {
        name: "录制型测试工具",
        limitation: "能录路径，但维护和边界覆盖仍弱。"
      }
    ],
    designJudgement:
      "适合开发者工具场景。MVP 应聚焦流程到测试草稿，明确需要人工审查。",
    mvpFeatures: [
      "用户流程输入",
      "测试场景拆解",
      "Playwright 用例生成",
      "覆盖风险提示"
    ],
    builder: {
      agentName: "FlowTest Agent｜用户流程测试助手",
      positioning: "把产品流程转化为可审查 E2E 测试草稿的编程 Agent。",
      coreFeatures: [
        "流程解析",
        "测试场景生成",
        "Playwright 代码输出",
        "覆盖风险分析"
      ],
      userFlow: [
        "输入用户流程",
        "选择页面状态",
        "生成测试场景",
        "审查测试代码",
        "导出到项目"
      ],
      mvpRoadmap: [
        "流程文本解析",
        "测试场景模板",
        "Playwright 代码生成",
        "风险清单"
      ],
      pageStructure: [
        "流程输入页",
        "场景拆解页",
        "代码预览页",
        "覆盖报告页"
      ],
      risks: [
        "生成测试稳定性",
        "项目选择器差异",
        "边界状态需要业务确认"
      ]
    }
  },
  {
    id: "brand-visual-agent",
    demandTitle: "为小品牌生成视觉方向的设计 Agent",
    sourcePlatform: "Product Hunt",
    userQuote:
      "我不是要一张 logo，而是想知道我的品牌应该长什么样，有哪些视觉方向可以验证。",
    category: "AI 设计 Agent",
    heatIndex: 73,
    growthTrend: 14,
    painTags: ["品牌方向", "视觉探索", "低成本验证"],
    targetUsers: "独立开发者、小品牌主理人、早期创业者",
    opportunityScore: 75,
    feasibilityScore: 77,
    competitionIntensity: "高",
    recommendedDirection: "BrandVector Agent｜品牌方向探索助手",
    discussionCount: 118,
    collectedAt: "4 小时前",
    useScenario:
      "用户输入产品定位和目标人群，Agent 生成 3 套品牌视觉方向、适用场景和验证建议。",
    painClusters: [
      {
        name: "品牌定位抽象",
        summary: "用户难把产品气质转成视觉语言。",
        weight: 74
      },
      {
        name: "生成图缺策略",
        summary: "普通图像生成给结果，但不解释方向选择。",
        weight: 76
      },
      {
        name: "设计预算有限",
        summary: "早期团队需要先验证方向再投入设计。",
        weight: 70
      }
    ],
    alternatives: [
      {
        name: "Logo 生成器",
        limitation: "产出单点素材，缺少品牌系统思考。"
      },
      {
        name: "品牌设计服务",
        limitation: "质量高但成本高，不适合早期探索。"
      }
    ],
    designJudgement:
      "视觉生成竞争很强，差异应在方向策略和验证路径，而不是单纯出图。",
    mvpFeatures: [
      "品牌定位问卷",
      "视觉方向生成",
      "色彩与字体建议",
      "验证场景 mockup"
    ],
    builder: {
      agentName: "BrandVector Agent｜品牌方向探索助手",
      positioning: "帮助早期产品探索可验证品牌视觉方向的设计 Agent。",
      coreFeatures: [
        "品牌定位提问",
        "视觉方向策略",
        "基础视觉系统",
        "验证 mockup 建议"
      ],
      userFlow: [
        "填写品牌定位",
        "选择目标用户",
        "查看视觉方向",
        "比较适用场景",
        "生成验证物料"
      ],
      mvpRoadmap: [
        "定位问卷",
        "方向卡片",
        "色彩字体建议",
        "落地物料模板"
      ],
      pageStructure: [
        "定位输入页",
        "方向对比页",
        "视觉规范页",
        "物料预览页"
      ],
      risks: [
        "视觉版权风险",
        "审美偏好难统一",
        "生成结果同质化"
      ]
    }
  },
  {
    id: "portfolio-coach-agent",
    demandTitle: "帮设计师整理作品集故事线的求职 Agent",
    sourcePlatform: "小红书",
    userQuote:
      "我有项目，但不知道怎么讲成一个有策略、有过程、有结果的作品集案例。",
    category: "AI 简历求职 Agent",
    heatIndex: 72,
    growthTrend: 13,
    painTags: ["作品集叙事", "项目复盘", "求职表达"],
    targetUsers: "产品设计师、UX 研究员、转行设计师",
    opportunityScore: 74,
    feasibilityScore: 88,
    competitionIntensity: "低",
    recommendedDirection: "CaseCraft Agent｜作品集叙事助手",
    discussionCount: 112,
    collectedAt: "5 小时前",
    useScenario:
      "设计师输入项目材料，Agent 帮助梳理问题、角色、过程、决策和结果，生成作品集页面大纲。",
    painClusters: [
      {
        name: "项目价值讲不清",
        summary: "用户有执行过程，但缺少策略和结果表达。",
        weight: 78
      },
      {
        name: "材料分散",
        summary: "截图、数据、复盘和设计稿散落各处。",
        weight: 72
      },
      {
        name: "求职视角不足",
        summary: "作品集没有突出岗位需要的能力。",
        weight: 76
      }
    ],
    alternatives: [
      {
        name: "作品集模板",
        limitation: "解决结构，但不帮用户提炼项目判断。"
      },
      {
        name: "导师辅导",
        limitation: "高质量但价格和时间门槛高。"
      }
    ],
    designJudgement:
      "非常贴合本作品集项目本身。MVP 可围绕项目故事线和页面结构建议，形成清晰示范。",
    mvpFeatures: [
      "项目材料问答",
      "故事线生成",
      "能力标签映射",
      "作品集页面结构"
    ],
    builder: {
      agentName: "CaseCraft Agent｜作品集叙事助手",
      positioning: "帮助设计师把项目经历转化为高质量作品集案例的 Agent。",
      coreFeatures: [
        "项目材料梳理",
        "故事线提炼",
        "岗位能力映射",
        "页面大纲生成"
      ],
      userFlow: [
        "输入项目背景",
        "补充设计过程",
        "选择目标岗位",
        "生成案例故事线",
        "导出页面结构"
      ],
      mvpRoadmap: [
        "项目问答模板",
        "故事线框架",
        "能力标签映射",
        "页面大纲导出"
      ],
      pageStructure: [
        "项目输入页",
        "故事线编辑页",
        "能力映射页",
        "案例大纲页"
      ],
      risks: [
        "容易变成模板化写作",
        "项目真实性需要用户把关",
        "不同岗位评价标准差异"
      ]
    }
  },
  {
    id: "language-speaking-agent",
    demandTitle: "陪我练行业场景英语的学习 Agent",
    sourcePlatform: "Bilibili",
    userQuote:
      "我不想泛泛练口语，我想练产品评审、技术讨论、面试这些真实场景。",
    category: "AI 学习助手 Agent",
    heatIndex: 71,
    growthTrend: 16,
    painTags: ["场景口语", "即时反馈", "职业英语"],
    targetUsers: "产品经理、设计师、工程师、留学生",
    opportunityScore: 73,
    feasibilityScore: 86,
    competitionIntensity: "高",
    recommendedDirection: "Scenario Speaking Agent｜职业场景口语陪练助手",
    discussionCount: 108,
    collectedAt: "5 小时前",
    useScenario:
      "用户选择职业场景，Agent 扮演同事或面试官，进行多轮对话并给出表达反馈。",
    painClusters: [
      {
        name: "练习场景不真实",
        summary: "传统口语练习和工作场景脱节。",
        weight: 74
      },
      {
        name: "反馈不够具体",
        summary: "用户需要知道表达、逻辑和语气哪里可改。",
        weight: 72
      },
      {
        name: "缺少持续训练",
        summary: "用户需要按场景积累表达素材。",
        weight: 68
      }
    ],
    alternatives: [
      {
        name: "语言学习 App",
        limitation: "课程体系成熟，但职业场景深度不够。"
      },
      {
        name: "外教陪练",
        limitation: "反馈真实但成本高。"
      }
    ],
    designJudgement:
      "竞争强，但垂直职业场景仍有空间。MVP 先选择产品评审和面试两个高价值场景。",
    mvpFeatures: [
      "职业场景选择",
      "角色扮演对话",
      "表达反馈",
      "常用句库沉淀"
    ],
    builder: {
      agentName: "SceneSpeak Agent｜职业场景口语陪练助手",
      positioning: "面向职场真实场景的 AI 英语口语陪练 Agent。",
      coreFeatures: [
        "场景脚本",
        "角色扮演",
        "实时表达反馈",
        "句库复习"
      ],
      userFlow: [
        "选择职业场景",
        "设置难度",
        "开始对话",
        "查看反馈",
        "复习表达卡"
      ],
      mvpRoadmap: [
        "文本对话练习",
        "场景反馈模板",
        "表达卡片",
        "语音输入输出"
      ],
      pageStructure: [
        "场景选择页",
        "对话练习页",
        "反馈报告页",
        "表达卡片页"
      ],
      risks: [
        "语音识别成本",
        "反馈准确性",
        "用户坚持度"
      ]
    }
  },
  {
    id: "script-repurposing-agent",
    demandTitle: "把长视频拆成多平台短内容的选题 Agent",
    sourcePlatform: "Twitter/X",
    userQuote:
      "我有一小时直播回放，但不知道怎么拆成小红书、短视频和 newsletter 的不同版本。",
    category: "AI 内容选题 Agent",
    heatIndex: 70,
    growthTrend: 12,
    painTags: ["内容复用", "多平台分发", "剪辑选点"],
    targetUsers: "播客主、视频博主、知识创作者",
    opportunityScore: 72,
    feasibilityScore: 82,
    competitionIntensity: "中",
    recommendedDirection: "Content Repurpose Agent｜长内容复用助手",
    discussionCount: 101,
    collectedAt: "6 小时前",
    useScenario:
      "Agent 分析长内容，提取高信息密度片段，并按平台生成标题、脚本和发布建议。",
    painClusters: [
      {
        name: "长内容复用成本高",
        summary: "创作者有素材但缺少拆解时间。",
        weight: 72
      },
      {
        name: "不同平台表达差异",
        summary: "同一内容需要不同标题、节奏和格式。",
        weight: 70
      },
      {
        name: "高光片段难找",
        summary: "人工回看耗时，容易错过重点。",
        weight: 68
      }
    ],
    alternatives: [
      {
        name: "剪辑工具",
        limitation: "能剪片段，但不理解选题策略。"
      },
      {
        name: "文案工具",
        limitation: "能写标题，但不定位原始内容亮点。"
      }
    ],
    designJudgement:
      "适合内容生产链路，但采集和视频处理复杂。MVP 可先从文字稿导入切入。",
    mvpFeatures: [
      "长内容转写导入",
      "高光片段识别",
      "多平台选题卡",
      "标题脚本生成"
    ],
    builder: {
      agentName: "ClipSeed Agent｜长内容拆条助手",
      positioning: "把长内容拆成多平台可发布选题的内容 Agent。",
      coreFeatures: [
        "长文本结构分析",
        "高光片段识别",
        "平台化改写",
        "发布日历建议"
      ],
      userFlow: [
        "导入视频文字稿",
        "查看片段推荐",
        "选择分发平台",
        "生成标题脚本",
        "加入发布计划"
      ],
      mvpRoadmap: [
        "文字稿导入",
        "片段评分",
        "平台模板",
        "发布计划"
      ],
      pageStructure: [
        "内容导入页",
        "片段列表页",
        "平台改写页",
        "发布计划页"
      ],
      risks: [
        "视频处理成本",
        "平台规则变化",
        "内容断章取义风险"
      ]
    }
  },
  {
    id: "inventory-forecast-agent",
    demandTitle: "小店也能用的补货预测 Agent",
    sourcePlatform: "知乎",
    userQuote:
      "大品牌有系统预测库存，小店只能靠经验，爆单和压货都很痛苦。",
    category: "AI 电商运营 Agent",
    heatIndex: 69,
    growthTrend: 11,
    painTags: ["库存预测", "补货决策", "小商家"],
    targetUsers: "小型电商卖家、私域店主、线下零售店",
    opportunityScore: 71,
    feasibilityScore: 74,
    competitionIntensity: "中",
    recommendedDirection: "Lean Inventory Agent｜小店补货预测助手",
    discussionCount: 95,
    collectedAt: "6 小时前",
    useScenario:
      "用户上传销量、库存和活动计划，Agent 预测缺货风险并给出补货建议。",
    painClusters: [
      {
        name: "经验决策风险高",
        summary: "小商家缺少专业预测工具。",
        weight: 72
      },
      {
        name: "活动影响难估计",
        summary: "促销和达人带货会让销量突然波动。",
        weight: 70
      },
      {
        name: "压货成本敏感",
        summary: "现金流有限，库存错误代价高。",
        weight: 68
      }
    ],
    alternatives: [
      {
        name: "ERP 系统",
        limitation: "功能重、价格高，小店使用成本大。"
      },
      {
        name: "Excel 手工预测",
        limitation: "灵活但依赖经验，难考虑活动因素。"
      }
    ],
    designJudgement:
      "需求真实但数据质量挑战大。MVP 适合做轻量预测和风险提醒，不做复杂供应链系统。",
    mvpFeatures: [
      "销量库存导入",
      "缺货风险预测",
      "补货建议",
      "活动影响备注"
    ],
    builder: {
      agentName: "StockSense Agent｜小店补货预测助手",
      positioning: "为小商家提供轻量补货预测和库存风险提醒的 Agent。",
      coreFeatures: [
        "销量趋势分析",
        "库存风险预测",
        "补货建议",
        "活动因素记录"
      ],
      userFlow: [
        "导入销量库存",
        "填写活动计划",
        "查看风险预测",
        "确认补货建议",
        "记录实际结果"
      ],
      mvpRoadmap: [
        "CSV 数据导入",
        "基础预测模型",
        "补货建议",
        "结果回填"
      ],
      pageStructure: [
        "数据导入页",
        "风险看板页",
        "补货建议页",
        "历史复盘页"
      ],
      risks: [
        "数据不完整",
        "预测错误影响经营",
        "不同品类差异大"
      ]
    }
  },
  {
    id: "research-interview-agent",
    demandTitle: "把用户访谈自动整理成洞察的数据 Agent",
    sourcePlatform: "即刻",
    userQuote:
      "访谈录音很多，真正痛苦的是整理原话、打标签、提炼洞察和写报告。",
    category: "AI 数据分析 Agent",
    heatIndex: 68,
    growthTrend: 14,
    painTags: ["用户研究", "原话编码", "洞察提炼"],
    targetUsers: "用户研究员、产品设计师、创业团队",
    opportunityScore: 70,
    feasibilityScore: 83,
    competitionIntensity: "中",
    recommendedDirection: "Research Synthesis Agent｜访谈洞察整理助手",
    discussionCount: 88,
    collectedAt: "7 小时前",
    useScenario:
      "Agent 导入访谈记录，自动抽取用户原话、编码标签、痛点聚类和洞察报告初稿。",
    painClusters: [
      {
        name: "整理成本高",
        summary: "访谈后处理常常比访谈本身更耗时。",
        weight: 76
      },
      {
        name: "标签口径不统一",
        summary: "多人编码容易产生理解偏差。",
        weight: 68
      },
      {
        name: "洞察到行动断层",
        summary: "报告很多，但转化成产品机会困难。",
        weight: 72
      }
    ],
    alternatives: [
      {
        name: "转写工具",
        limitation: "解决文字化，不解决编码和洞察提炼。"
      },
      {
        name: "人工研究分析",
        limitation: "质量高但耗时长。"
      }
    ],
    designJudgement:
      "与 AgentScope 的需求洞察定位高度一致。MVP 应保留研究员审核，让 AI 做整理和初步聚类。",
    mvpFeatures: [
      "访谈文本导入",
      "用户原话抽取",
      "标签编码",
      "洞察报告初稿"
    ],
    builder: {
      agentName: "InsightCoder Agent｜访谈洞察整理助手",
      positioning: "帮助研究员把访谈材料转化为可追溯洞察的分析 Agent。",
      coreFeatures: [
        "访谈原话抽取",
        "标签编码",
        "痛点聚类",
        "报告初稿"
      ],
      userFlow: [
        "导入访谈材料",
        "确认标签体系",
        "查看原话编码",
        "调整聚类",
        "生成报告"
      ],
      mvpRoadmap: [
        "文本导入",
        "原话抽取",
        "标签建议",
        "报告生成"
      ],
      pageStructure: [
        "材料导入页",
        "编码工作台",
        "洞察聚类页",
        "报告编辑页"
      ],
      risks: [
        "研究结论被 AI 过度概括",
        "访谈隐私敏感",
        "标签体系需要团队校准"
      ]
    }
  },
  {
    id: "standup-agent",
    demandTitle: "自动整理每日站会风险的会议 Agent",
    sourcePlatform: "Hacker News",
    userQuote:
      "站会大家说了很多进展，但真正该关注的是哪些任务卡住、谁需要帮助。",
    category: "AI 会议总结 Agent",
    heatIndex: 67,
    growthTrend: 10,
    painTags: ["站会效率", "风险识别", "团队协作"],
    targetUsers: "敏捷团队、项目经理、远程开发团队",
    opportunityScore: 69,
    feasibilityScore: 88,
    competitionIntensity: "中",
    recommendedDirection: "Standup Risk Agent｜站会风险识别助手",
    discussionCount: 82,
    collectedAt: "7 小时前",
    useScenario:
      "Agent 读取站会文本，提炼阻塞项、依赖关系和需要 PM 介入的风险。",
    painClusters: [
      {
        name: "站会信息噪声高",
        summary: "进展很多，但真正风险不突出。",
        weight: 70
      },
      {
        name: "阻塞项追踪弱",
        summary: "卡点说完后没有进入行动列表。",
        weight: 72
      },
      {
        name: "远程团队同步难",
        summary: "异步站会更需要结构化摘要。",
        weight: 66
      }
    ],
    alternatives: [
      {
        name: "项目管理工具",
        limitation: "记录任务状态，但不理解站会语境。"
      },
      {
        name: "普通会议摘要",
        limitation: "能总结内容，但不突出风险和依赖。"
      }
    ],
    designJudgement:
      "范围清晰、实现可控，适合作为会议 Agent 的轻量垂直版本。差异点是风险识别。",
    mvpFeatures: [
      "站会摘要",
      "阻塞项识别",
      "依赖关系提取",
      "风险提醒"
    ],
    builder: {
      agentName: "StandupPulse Agent｜站会风险识别助手",
      positioning: "从每日站会中识别项目风险和协作阻塞的 Agent。",
      coreFeatures: [
        "站会记录解析",
        "阻塞项识别",
        "责任人与依赖提取",
        "风险摘要"
      ],
      userFlow: [
        "导入站会记录",
        "查看成员进展",
        "确认阻塞项",
        "生成风险摘要",
        "同步项目工具"
      ],
      mvpRoadmap: [
        "文本导入",
        "阻塞项分类",
        "风险摘要",
        "任务导出"
      ],
      pageStructure: [
        "站会导入页",
        "阻塞项列表",
        "风险摘要页",
        "同步设置页"
      ],
      risks: [
        "团队表达方式差异",
        "误判风险导致打扰",
        "项目工具集成成本"
      ]
    }
  }
];

export const agentNeeds: AgentNeedSample[] = allAgentNeedSamples.slice(0, 20);

export const realtimeDiscussions: DiscussionUpdate[] = [
  {
    id: "live-1",
    platform: "Reddit",
    content: "开发者正在讨论如何让 coding agent 读懂 monorepo 里的隐藏依赖。",
    category: "AI 编程 Agent",
    heat: 94,
    time: "刚刚"
  },
  {
    id: "live-2",
    platform: "小红书",
    content: "设计师集中吐槽 AI 只会生成图，却不能解释品牌方向是否适合业务。",
    category: "AI 设计 Agent",
    heat: 88,
    time: "3 分钟前"
  },
  {
    id: "live-3",
    platform: "知乎",
    content: "求职者希望 AI 改简历时保留真实经历，不要编造项目成果。",
    category: "AI 简历求职 Agent",
    heat: 86,
    time: "8 分钟前"
  },
  {
    id: "live-4",
    platform: "Product Hunt",
    content: "独立开发者想把用户反馈和 commits 自动转成产品更新邮件。",
    category: "AI 内容选题 Agent",
    heat: 80,
    time: "14 分钟前"
  },
  {
    id: "live-5",
    platform: "Twitter/X",
    content: "增长团队讨论每日指标 digest，希望 AI 主动解释异常而不是只发告警。",
    category: "AI 数据分析 Agent",
    heat: 78,
    time: "19 分钟前"
  }
];

export function getTopOpportunities(limit = 3) {
  return [...agentNeeds]
    .sort((a, b) => b.opportunityScore - a.opportunityScore)
    .slice(0, limit);
}

export function getOpportunityRanking(limit = 8) {
  return [...agentNeeds]
    .sort((a, b) => b.opportunityScore - a.opportunityScore)
    .slice(0, limit);
}

export function findNeed(id: string) {
  return agentNeeds.find((need) => need.id === id);
}
