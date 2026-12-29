# 我们的旅途 · 双人旅行攻略手账

面向手机端与桌面端优化的多旅程旅行攻略网站（**Vite + React + TypeScript + Vanilla CSS**）。支持随时切换与新增不同城市的未来旅途，当前内置 **2027 年 1 月 1 日（周五）– 1 月 3 日（周日）合肥南出发 · 长沙元旦夫妻双人 3 天 2 晚详细攻略**。

- **在线地址**：https://iloveln-journeys.cloud.run （默认地址 `https://wuhan-newyear-trip-170015325564.asia-east1.run.app` 始终有效）

## 核心功能

- **全部旅途切换与新增（Trips Hub）**：点击顶部旅途切换按钮可浏览精选深度攻略，或新增未来城市旅途卡片（`trips` 集合按账号云端隔离保存，自动配备通用行前清单与可编辑备忘）。
- **多日详细行程**：按天切换查看时间、时长、路线串联、地铁/交通、费用参考、`必预约` 提醒与双人贴士。
- **交通住宿与预算**：包含出发地 ⇄ 目的地高铁建议与选站对比、连住 2 晚住宿推荐、可切换「舒适出行 / 品质轻奢」的双人动态预算表，以及必预约与避坑贴士。
- **美食与伴手礼**：通用 5 分类筛选（全部 / 早餐饮品 / 地道正餐 / 街头夜宵 / 伴手礼），含双人参考价、推荐时段与点单建议。
- **按旅途隔离的云端清单**：浏览免登录；勾选、新增、删除或重置时触发 **Firebase Auth（Google 登录）**，并同步至 **Firestore Enterprise**（`wuhan-trip-db`）。

## 技术栈

- **Vite 8** + **React 19** + **TypeScript** + **Vanilla CSS**
- **Firebase Auth**（Google 登录）+ **Firestore Enterprise**（`firestore.rules` 独立审计评分 `4/5`）
- **Node.js** 静态与 SPA 服务（`server.js`），部署于 **Google Cloud Run**（`asia-east1`）
- **Oxlint** + **GitHub Actions** CI

## 本地开发与验证

```bash
npm ci
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

## 目录结构

```text
.
├── .agents/environment.json      # 云端环境自动依赖安装配置
├── .github/workflows/ci.yml      # GitHub Actions CI 工作流
├── AGENTS.md                     # AI 开发约定与 GitHub API 工作流
├── public/images/changsha-hero.jpg # 长沙湘江与杜甫江阁封面插画
├── src/
│   ├── components/               # TopHeader、TripsHubView、CustomTripView、HeroBanner、ItineraryView、LogisticsView、FoodView、ChecklistView、BottomNav
│   ├── data/trips.ts             # 多旅程数据（含长沙元旦游与新旅途默认清单）
│   ├── lib/firebase.ts           # Firebase Auth 与 Firestore 初始化及错误处理
│   ├── styles/tokens.css         # 色彩、字体、间距与触控尺寸设计令牌
│   ├── types/trip.ts             # 多旅程 TypeScript 类型定义
│   ├── App.tsx                   # 旅途中心与视图状态管理
│   ├── index.css                 # 移动端优先样式表
│   └── main.tsx                  # 应用入口
├── firebase-blueprint.json       # Firestore 数据模型说明
├── firestore.rules               # 按所有者隔离并强制服务端时间戳的安全规则
└── server.js                     # Cloud Run 生产静态与 SPA 服务
```
