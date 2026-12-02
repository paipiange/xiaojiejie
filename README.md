# 全球小姐姐 · Global Sisters (`xiaojiejie`)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Deploy to GitHub Pages](https://github.com/paipiange/xiaojiejie/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/paipiange/xiaojiejie/actions/workflows/deploy-pages.yml)

**在线体验**：https://paipiange.github.io/xiaojiejie/

极简纯白风格的全球 X 创作者画廊与十连抽前端应用（React 19 + Vite 6 + TypeScript + Tailwind CSS v4）。

默认展示韩国小姐姐，内置覆盖 **31 个国家与地区（每个国家均 ≥ 100 位）**、共 **4,559 位活跃女性创作者**与精选男性创作者索引；支持 **5 国语言切换**（中文 / English / 한국어 / 日本語 / Tiếng Việt）、国家/地区筛选、男女频道切换、多种排序与带 3D 翻牌动画的单抽 / 十连抽；点击任意卡片直接跳转对应 X 主页。

## 核心特性

- **大道至简 · 纯白视觉**：零干扰纯白界面，无后台面板与冗余弹窗，打开即逛。
- **五语实时切换**：默认中文，顶栏一键切换英文、韩语、日语、越南语，涵盖全部国家名、筛选控件与十连抽弹窗。
- **31 国全员 100+ 覆盖**：默认展示韩国小姐姐（235 位），日本（312 位）、越南（140 位）、香港（130 位）、新加坡（125 位）及欧美拉美等 31 个国家/地区全部超过 100 位。
- **白底十连抽动画**：基于当前筛选奖池执行无放回随机抽取（Fisher-Yates），包含光束蓄力、头像轮播、错峰 3D 翻牌与 SSR / SR / R 稀有度边框光效。
- **点击直达 X**：首页与十连抽卡片均为直链，点击直接在新标签页打开 X 主页。
- **纯静态零后端**：无需数据库或服务端，支持一键部署至 GitHub Pages、Cloudflare Pages、Vercel 或 Netlify。

## 快速开始

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 运行逻辑与数据合规单元测试
npm run test:logic

# 生产构建
npm run build
```

## 自定义数据与扩充榜单

数据位于 `public/data/women.json` 与 `public/data/men.json`，你可以自由编辑或使用内置脚本基于公开接口扩充：

```bash
# 手动按地区追加并实时验真 X 账号
node scripts/import-handles.mjs --region kr handle1 handle2

# 通过 Wikidata SPARQL 批量发现并验真各国家/地区公开账号
npm run sync:countries

# 重建首屏分片 head.json 与统计索引 meta.json
npm run sync:data
```

## 部署

直接连接任意静态托管平台即可：

- **Build command**: `npm run build`
- **Output directory**: `dist`

## 数据与免责声明

- 本项目仅收录社交网络公开资料索引，点击外链将直接跳转至 X 原平台。
- 如任意创作者希望从收录列表中移除其公开信息，请提交 Issue，我们将第一时间处理。

## License

[MIT](./LICENSE)
