# 武汉元旦游 · 2027 跨年行程规划

这是一个面向手机端与桌面端优化的 **武汉元旦游** 初始网站项目骨架，采用 **Vite + React + TypeScript + Vanilla CSS** 构建，结构清晰、轻量快速，便于后续持续通过 AI 迭代具体需求。

> 当前状态：**初始骨架已完成**（包含三日参考行程、过早/美食筛选与本地持久化行前清单）。具体的出行天数、同行人偏好、预算、酒店/交通预订及地图功能可在此基础上继续扩展。

## 页面与功能概览

- **行程草案**：按天切换（Day 1 – Day 3）查看武昌、东湖、汉口参考时间线与贴士。
- **过早与美食**：支持按「全部 / 过早 / 正餐 / 小吃夜市」筛选武汉特色美食。
- **行前准备清单**：支持勾选进度统计、新增自定义事项及删除，自动保存在浏览器 `localStorage`。
- **响应式导航**：手机端提供底部固定标签栏（支持安全区适配），桌面端自动切换为顶部导航栏。

## 技术栈

- **Vite 8** + **React 19** + **TypeScript**
- **Vanilla CSS** 设计令牌（无重型 UI 库依赖，AI 辅助修改门槛低）
- **Oxlint** 代码检查
- **GitHub Actions** 自动执行 `lint`、`tsc --noEmit` 与 `build`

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
│   ├── components/              # 顶部栏、封面、行程、美食、清单与底部导航
│   ├── data/tripData.ts         # 结构化初始数据（便于后续快速编辑）
│   ├── styles/tokens.css        # 色彩、字体、间距与触控尺寸设计令牌
│   ├── types/trip.ts            # TypeScript 类型定义
│   ├── App.tsx                  # 主视图切换与页面装配
│   ├── index.css                # 移动端优先样式表
│   └── main.tsx                 # 应用入口
└── package.json
```

## GitHub 协作工作流

仓库所有 GitHub 操作均通过 GitHub CLI / REST API（`gh` / `gh api`）完成，采用 **功能分支 + Pull Request** 模式迭代，详情见 [AGENTS.md](./AGENTS.md)。
