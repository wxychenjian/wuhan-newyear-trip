# 合肥出发 · 武汉元旦游（2027 夫妻双人攻略）

这是一个面向手机端与桌面端优化的 **武汉元旦 3 天 2 晚夫妻双人游** 攻略网站，基于 **Vite + React + TypeScript + Vanilla CSS** 构建。行程围绕 **2027 年 1 月 1 日（周五）上午从合肥南乘高铁出发、1 月 3 日（周日）傍晚返程** 定制。

## 页面与功能概览

- **三日详细行程**：按天切换（Day 1 – Day 3）查看时间、时长、路线串联、地铁/轮渡交通、费用参考、`必预约` 提醒与双人贴士，整体动线顺路不折返。
- **交通住宿与预算**：包含合肥南 ⇄ 武汉高铁建议时段与汉口站/武汉站对比、推荐连住 2 晚的住宿区域、可切换「舒适出行 / 品质轻奢」的双人动态预算表，以及省博 17:18 抢票、轮渡错峰、冬日穿衣等避坑贴士。
- **过早、湖北菜与伴手礼**：10 项精选推荐，支持按「全部 / 过早 / 湖北正餐 / 夜宵小吃 / 伴手礼」筛选，含双人参考价、推荐时段与点单分食建议。
- **双人行前与预约清单**：默认涵盖高铁、住宿、省博/晴川阁预约、冬日保暖与随身必备；浏览免登录，勾选或新增/删除事项时支持通过 Google 账号登录并同步到云端（含进度统计与重置默认）。
- **响应式导航**：手机端提供底部固定 4 标签栏（支持安全区适配），桌面端自动切换为顶部导航栏。

## 技术栈

- **Vite 8** + **React 19** + **TypeScript**
- **Vanilla CSS** 设计令牌
- **Firebase Auth**（Google 登录）+ **Firestore Enterprise**（`wuhan-trip-db`，安全规则审计通过 `4/5`）
- **Node.js** 静态与 SPA 服务（`server.js`），部署于 **Google Cloud Run**（`asia-east1`）
- **Oxlint** 代码检查
- **GitHub Actions** 自动执行 `lint`、类型检查与构建

## 本地开发与验证

```bash
# 安装依赖
npm ci

# 启动本地开发服务器
npm run dev

# 代码检查、类型检查与生产构建
npm run lint
npx tsc --noEmit
npm run build
```

## 目录结构

```text
.
├── .agents/environment.json     # 云端环境自动依赖安装配置
├── .github/workflows/ci.yml     # GitHub Actions CI 工作流
├── AGENTS.md                    # AI 开发约定与 GitHub API 工作流
├── public/images/wuhan-hero.jpg # 首页黄鹤楼与长江大桥封面插画
├── src/
│   ├── components/              # TopHeader、HeroBanner、ItineraryView、LogisticsView、FoodView、ChecklistView、BottomNav
│   ├── data/tripData.ts         # 合肥出发双人 3 天 2 晚完整攻略数据
│   ├── styles/tokens.css        # 色彩、字体、间距与触控尺寸设计令牌
│   ├── types/trip.ts            # TypeScript 类型定义
│   ├── App.tsx                  # 四视图切换与页面装配
│   ├── index.css                # 移动端优先样式表
│   └── main.tsx                 # 应用入口
└── package.json
```

## GitHub 协作工作流

仓库所有 GitHub 操作均通过 GitHub CLI / REST API（`gh` / `gh api`）完成，采用 **功能分支 + Pull Request** 模式迭代，详情见 [AGENTS.md](./AGENTS.md)。
