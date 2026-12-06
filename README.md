# 星空图鉴 · Luma Atlas

一个以星空为主题的交互式图鉴，使用 Vue 3、TypeScript 和 Vite 构建。页面通过星图、故事和观星路线介绍 30 组星座与星群，视觉和交互参考 Vani 主站。

## 功能

- **星空首页**：以星表绘制上海南向星空背景，并展示艺术化的星座连线和闪烁星点。点击星座或星点可进入对应介绍；星图支持鼠标和触屏拖动，并带有透视和滚动联动效果。
- **星座图鉴**：按星座或亮星名称搜索、筛选；滚动阅读时星图跟随当前介绍。选择恒星可查看简介、视星等、光谱类型和 J2000 坐标。
- **亮星与四季**：从亮星、探索方式和四季星空进入相关星座。
- **观星指南**：提供北斗指北、寻找猎户和夏季大三角三条路线；切换标签或步骤会更新示意星图，也可复制路线。
- **其他交互**：包含问答、移动端导航、星轨分隔和返回顶部。页面会响应系统的“减少动态效果”设置。

星座图鉴按打开页面时的上海地点和时间计算近似位置，位置不会持续更新；视差、拖动、首页星座连线及银河柔光属于艺术展示。星等和坐标为近似数据，实际可见情况还取决于地平线、日照和天气。北斗七星属于大熊座，是星群而非独立星座。

## 开发与构建

环境要求：Node.js 20.19+ 或 22.12+，以及 pnpm。

```bash
pnpm install
pnpm dev       # 开发服务，默认 http://localhost:8800
pnpm build     # 先运行 Vue 类型检查，再构建到 dist/
pnpm preview   # 预览已有构建产物，默认 http://localhost:8900
```

该项目是单页应用，当前没有配置前端路由。`/` 及开发服务器支持的 `/sky` 等地址会加载同一页面；生产环境使用这些路径时，需要由静态服务器将不存在的页面路径回退到 `index.html`。`pnpm preview` 用于本地预览构建产物。

## GitHub Pages 部署

推送到 `main` 后，[GitHub Actions 工作流](.github/workflows/deploy.yml)会检查星图投影、构建并部署到 [GitHub Pages](https://wkylin.github.io/luma-atlas/)，也可以在 Actions 页面手动运行。仓库的 **Settings → Pages → Build and deployment → Source** 需要设为 **GitHub Actions**。构建使用 `/luma-atlas/` 作为资源路径，本地开发仍使用 `/`。

## 代码结构

```text
src/
├── main.ts、App.vue             # 应用入口
├── assets/fonts/                  # 字体文件
└── atlas/                         # 图鉴功能
    ├── pages/SkyPage.vue          # 页面协调与跨区块导航
    ├── layouts/AtlasLayout.vue    # 公共背景和导航布局
    ├── components/                # 星图、背景、图标与区块组合组件
    ├── sections/                  # 页面导航、介绍、指南、问答等区块
    ├── data/                      # 星座故事、恒星目录和星图数据
    ├── engine/                    # 星空配置、投影、绘制和透视计算
    ├── styles/atlas.css           # 页面公共样式
    └── assets/milky-way-atlas.webp # 原背景图，现不用于页面渲染
public/
├── catalogue/hyg-v40-bright.json  # HYG 亮星背景星表子集
├── sky-atlas-icon.svg             # 浏览器标签图标
└── licenses/                      # 字体许可证
```

`pages/SkyPage.vue` 协调跨区块导航；`sections/ConstellationDirectory.vue` 管理搜索、筛选和星图选中状态。指南、问答、导航等局部状态由各自区块管理。项目中使用 `@/` 引用 `src/`。组件内样式与 `src/atlas/styles/atlas.css` 共同控制当前页面外观。

## 内容与素材维护

- 修改星座中文介绍、寻找方法和亮星线索：`src/atlas/data/constellationStories.ts`。
- 修改星座包含的恒星与连线：`src/atlas/data/starChart.ts`；恒星基础数据位于 `src/atlas/data/skyCatalogue.ts`。
- 修改恒星介绍：`src/atlas/data/starStories.ts`。没有单独介绍的恒星使用通用说明和目录数据。
- 修改观星路线及步骤：`src/atlas/sections/ObservingGuide.vue`；对应示意星图的数据位于 `src/atlas/components/GuideChart.vue`，调整路线时需同步检查两处。
- 修改背景星空的观测地点：`src/atlas/engine/observedChart.ts`；修改南向背景相机：`src/atlas/engine/observedBackground.ts`。两处星图使用同一个页面观测时刻。

原银河背景图 `src/atlas/assets/milky-way-atlas.webp` 已不用于页面渲染。背景 Canvas 使用 HYG 星表绘制星点；银河柔光按原 WebP 的构图绘制，是与观测方位无关的艺术示意。

### 星图的科学数据与展示方式

星座图鉴按打开页面时的上海地点和时间计算近似投影；视差、自由拖动和银河柔光为艺术展示，可通过「归位星图」返回计算基准。地平线以下及白天情况会在图鉴中提示。逐条星表比对、变星与多星标识来源、许可证及精度限制见 [恒星数据与投影说明](docs/star-data-and-projection.md) 和 [逐条核验表](docs/data/star-catalogue-audit.csv)。
