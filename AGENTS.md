# AGENTS.md

本项目是「武汉元旦游」移动端友好 Web 应用的初始骨架。所有后续 AI 辅助开发与协作请遵循以下约定。

## 技术栈

- **构建工具**：Vite 8
- **前端框架**：React 19 + TypeScript 7（`strict`、`verbatimModuleSyntax`、`erasableSyntaxOnly`）
- **样式方案**：原生 Vanilla CSS + 设计令牌（`src/styles/tokens.css`），未引入 TailwindCSS
- **代码检查**：Oxlint（`npm run lint`）

## 目录结构

- `index.html`：中文页面元信息、移动端视口（含 `viewport-fit=cover`）与字体引入
- `public/images/`：静态图片资源（当前包含 `changsha-hero.jpg`）
- `src/styles/tokens.css`：颜色、字体、间距、圆角、阴影与触控尺寸设计令牌
- `src/index.css`：基础重置、响应式布局及组件样式
- `src/types/trip.ts`：多旅程、行程、美食、清单等 TypeScript 类型定义
- `src/data/trips.ts`：内置精选攻略数据（当前为合肥南往返长沙 2027 元旦夫妻 3 天 2 晚）及新建旅途通用默认清单
- `src/components/`：页面模块组件（`TopHeader`、`TripsHubView`、`CustomTripView`、`HeroBanner`、`ItineraryView`、`LogisticsView`、`FoodView`、`ChecklistView`、`BottomNav`）
- `src/lib/firebase.ts`：Firebase Auth（Google 登录）与 Firestore Enterprise 初始化及错误处理
- `server.js` / `.gcloudignore`：Cloud Run 生产静态与 SPA 回退服务及打包忽略配置
- `firebase-blueprint.json` / `firestore.rules`：多旅程（`trips`、`checklistItems`）数据模型与按所有者隔离的安全规则
- `.agents/environment.json`：云端环境自动安装配置（`npm ci`）
- `.github/workflows/ci.yml`：CI 检查流程（`lint`、`tsc --noEmit`、`build`）

## 移动端优先规范

- 必须良好适配 `390px` 宽度的手机视口，禁止出现横向溢出。
- 按钮、标签页、输入框、复选框行等可交互区域保持至少 `44px` 点击高度。
- 移动端底部固定导航栏必须保留 `env(safe-area-inset-bottom)` 安全区留白，且主体内容与页脚需预留相应底部间距。
- 视觉风格保持温润明亮的江城日光配色（暖白底色、黄鹤楼朱砂红主色、长江青副色、银杏暖金点缀），避免堆砌无意义的深色霓虹特效或多余嵌套卡片。
- 类型导入必须使用 `import type { ... }`，以符合 `verbatimModuleSyntax: true`。

## 本地验证命令

```bash
npm ci
npm run lint
npx tsc --noEmit
npm run build
```

## GitHub API 协作规范

- 本仓库后续所有 GitHub 操作（查询、创建 Pull Request、评论、审查、Issue、Actions 等）统一通过 GitHub CLI / REST API（`gh` / `gh api`）完成，避免直接推送到 `main`。
- 推荐工作流：从 `main` 创建功能分支 → 提交并推送分支 → 通过 `gh api -X POST repos/wxychenjian/wuhan-newyear-trip/pulls` 创建 PR → 等待 CI 通过后审查合并。
- 若使用 `git push`，请与 `gh` 命令分开执行；涉及写操作前确认变更内容清晰可回溯。
