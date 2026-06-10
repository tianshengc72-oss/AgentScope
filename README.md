# AgentScope

AgentScope 是一个用于腾讯产品体验设计作品集的 AI Agent 需求洞察与项目孵化平台。它帮助 AI 学习者、独立开发者、产品设计师从互联网讨论中发现高潜力 AI Agent 项目机会，并把真实需求转化为可落地的 Agent 产品方案。

第一版聚焦 4 个核心页面：

- 机会总览：首页机会雷达，展示采集讨论数、新增需求机会、Top 3 高潜方向、趋势图、来源平台分布和从信号到方案的转化流程。
- 机会详情：解释一个机会为什么值得做，包含用户原话、痛点聚类、目标用户、使用场景、评分模型、设计判断和 MVP 功能建议。
- 方案生成：把需求信号转成 Agent 项目名称、一句话定位、目标用户、核心功能、用户流程、MVP 路线、页面结构建议、风险提示和产品机会报告。
- 产品报告：面向产品设计评审、作品集展示和原型验证的最终机会验证报告，呈现从需求信号到 Agent MVP 的完整闭环。

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui 风格本地组件
- Recharts
- Supabase 数据库与 Realtime
- Next.js Route Handlers 后端接口
- GitHub Issues / Hacker News Algolia 公开数据采集
- 规则分析函数，预留 OpenAI 分析入口

## 安装

```bash
npm install
```

## 运行

```bash
npm run dev
```

默认访问：

```text
http://localhost:3000
```

## 环境变量

本地创建 `.env.local`，Vercel 部署时在 Project Settings 中配置同名变量：

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=
OPENAI_API_KEY=
```

说明：

- `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`：前端读取 Supabase 与 Realtime。
- `SUPABASE_SERVICE_ROLE_KEY`：仅用于 Route Handlers 写入数据库，只能放在本地 `.env.local` 或 Vercel Environment Variables，不能提交到 GitHub，也不能暴露到前端。
- `CRON_SECRET`：保护 `/api/cron/collect`，Vercel Cron 会用 `Authorization: Bearer ${CRON_SECRET}` 调用。
- `OPENAI_API_KEY`：可以先空着，当前默认使用规则分析。
- `.env.local`：只用于本地开发，已被 `.gitignore` 忽略。

生成 `CRON_SECRET` 时请使用高强度随机字符串，不要把它写死在代码、README 或前端请求中。

## Supabase 初始化

在 Supabase SQL Editor 中执行：

```text
supabase/schema.sql
```

该 SQL 会创建并更新：

- `raw_signals`
- `opportunities`
- `evidence`
- `generated_plans`
- `collect_runs`
- `low_confidence_signals`

## 数据采集与分析

本地开发环境可以直接访问：

```bash
curl http://localhost:3000/api/cron/collect
```

生产环境需要带上 `CRON_SECRET`：

```bash
curl https://your-domain.vercel.app/api/cron/collect \
  -H "Authorization: Bearer $CRON_SECRET"
```

每日自动更新任务会完整执行：

1. 采集 GitHub Issues
2. 采集 Hacker News
3. 清洗重复信号
4. 执行机会分析
5. 写入 `collect_runs`
6. 返回本次采集与分析统计

Cron 每次最多执行 20 个 query：GitHub Issues 10 个、Hacker News 10 个。query 会按 UTC 日期轮换，覆盖编程、设计、求职、学习、内容、电商、数据分析、办公效率、智能座舱和作品集项目方向。

线上首页的“同步最新数据”按钮调用 `POST /api/sync`。该 Route Handler 会在服务端附加 `CRON_SECRET` 后调用受保护的 Cron 接口，密钥不会发送到浏览器。

调试数据状态：

```bash
curl http://localhost:3000/api/debug/data-status
```

返回内容包括表数量、最近一次采集、最近更新时间、是否使用 Supabase、是否 fallback mock。

## 预览方法

1. 执行 `npm install` 安装依赖。
2. 配置 `.env.local`。
3. 在 Supabase SQL Editor 执行 `supabase/schema.sql`。
4. 执行 `npm run dev` 启动开发服务器。
5. 打开 `http://localhost:3000` 查看机会总览。
6. 点击首页 `同步最新数据` 触发一次采集与分析。
7. 搜索 `debug`、`design`、`resume`、`cockpit`、`portfolio` 验证机会结果。

## 构建

```bash
npm run build
npm run start
```

## 主要文件结构

```text
app/
  page.tsx                    # 机会总览首页
  opportunities/[id]/page.tsx # 机会详情页
  agent-builder/page.tsx      # 方案生成页
  report/page.tsx             # 产品机会报告页
  api/collect/                # GitHub / Hacker News 采集接口
  api/analyze/                # 规则分析接口
  api/cron/collect/           # 每日自动更新任务
  api/debug/data-status/      # 数据状态诊断
  layout.tsx                  # 全局布局
  globals.css                 # 浅色 Apple-like 视觉系统
components/
  charts/                     # Recharts 图表组件
  shell/                      # 顶部导航
  ui/                         # shadcn/ui 风格基础组件
  kpi-card.tsx                # 首页指标卡
  opportunity-card.tsx        # 高潜机会卡片
lib/
  data/opportunities.ts       # 本地 fallback mock 数据
  live/collect-config.ts      # 采集方向与关键词配置
  live/collect-utils.ts       # 采集去重与统计工具
  live/rule-analyzer.ts       # 规则机会分析
  supabase/                   # Supabase client
  utils.ts                    # className 工具函数
supabase/
  schema.sql                  # Supabase 表结构
vercel.json                   # Vercel Cron 配置
types/
  index.ts                    # 需求样本与图表类型
```

## Vercel 定时任务

`vercel.json` 已配置每天自动运行一次：

```json
{
  "crons": [
    {
      "path": "/api/cron/collect",
      "schedule": "0 1 * * *"
    }
  ]
}
```

Vercel Cron 使用 UTC 时间。`0 1 * * *` 对应北京时间 / 台湾时间每天 9:00。

## 部署到 Vercel

1. 将项目推送到 GitHub，确认 `.env.local` 没有被提交。
2. 在 Supabase SQL Editor 执行最新的 `supabase/schema.sql`。
3. 在 Supabase Dashboard 的 Database > Replication 中确认 `opportunities` 已启用 Realtime。`schema.sql` 也会尝试自动加入 publication。
4. 在 Vercel 创建项目并导入 GitHub 仓库。
5. 在 Vercel Project Settings > Environment Variables 配置：

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=
OPENAI_API_KEY=
```

6. `OPENAI_API_KEY` 可以留空；当前会使用规则分析器。
7. 部署后检查 Vercel Project > Cron Jobs，确认 `/api/cron/collect` 的计划为 `0 1 * * *`。
8. 访问线上 `/api/debug/data-status`，确认 `supabaseConnected` 为 `true`、`usingMockFallback` 为 `false`。
9. 使用带密钥的请求手动验收一次 Cron：

```bash
curl https://your-domain.vercel.app/api/cron/collect \
  -H "Authorization: Bearer $CRON_SECRET"
```

10. 回到首页，确认数据更新时间、最新需求信号、热度上升榜和搜索结果已经刷新。

如果 `/api/debug/data-status` 返回 `schemaReady: false`，说明 Supabase 仍是旧表结构。请重新在 SQL Editor 执行最新 `supabase/schema.sql`；该 SQL 使用 `add column if not exists`，可以用于已有项目升级。

注意：Vercel Cron 会以 `GET` 请求调用 `/api/cron/collect`。生产环境中该接口强制校验 `Authorization: Bearer ${CRON_SECRET}`；本地 `development` 环境允许无密钥测试。

## 部署验收清单

```bash
npm run build
curl http://localhost:3000/api/debug/data-status
curl http://localhost:3000/api/cron/collect
curl "http://localhost:3000/api/search?q=debug"
curl "http://localhost:3000/api/search?q=design"
curl "http://localhost:3000/api/search?q=resume"
curl "http://localhost:3000/api/search?q=portfolio"
```

`/api/debug/data-status` 应返回：

- Supabase 是否连接
- 是否正在使用本地 mock fallback
- 五张核心数据表数量
- 最近一次采集记录与更新时间
- 最新需求信号
- 最新机会与热度趋势
- Realtime 是否已配置

## Mock 数据说明

项目仍保留本地 mock 数据作为 fallback。Supabase 不可用或暂无数据时，前端会明确提示当前结果来自本地示例数据。

`lib/data/opportunities.ts` 内置 AI Agent 需求样本，字段包括：

- 需求标题
- 来源平台
- 用户原话
- 需求分类
- 热度指数
- 增长趋势
- 痛点标签
- 目标用户
- 机会评分
- 可实现性评分
- 竞争强度
- 推荐 Agent 项目方向

数据主题覆盖：

- AI 编程 Agent
- AI 设计 Agent
- AI 简历求职 Agent
- AI 学习助手 Agent
- AI 内容选题 Agent
- AI 电商运营 Agent
- AI 数据分析 Agent
- AI 会议总结 Agent
