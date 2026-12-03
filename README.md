> 🗺️ **[点击一键在线打开 WENGIS 文脉地理图谱（GitHub Pages）](https://zenzenzense520-bit.github.io/wengis/)**

# WENGIS 文脉地理信息系统（前端）

[![WENGIS CI](https://github.com/zenzenzense520-bit/wengis/actions/workflows/ci.yml/badge.svg)](https://github.com/zenzenzense520-bit/wengis/actions/workflows/ci.yml)

全国古代类 5A 级旅游景区时空可视化平台的**纯前端工程**：Vite + TypeScript（严格模式）+ OpenLayers + ECharts。
交互遵循 Apple Human Interface Guidelines 的设计思路（系统字体、语义色、毛玻璃材质、分组列表、两选项数据源分段控件、Switch 开关、浅色/深色自适应、键盘焦点环、减少动态效果支持）；地图弹窗以标题、景区信息和独立说明文字建立阅读层级。视觉采用墨绿、暖纸与金石点缀，形成面向文化地理图谱的独立识别。

## 功能一览

| 模块 | 说明 |
|---|---|
| 底图切换 | 天地图矢量 / 天地图影像 / ArcGIS 街道 / ArcGIS 地形 / OpenStreetMap |
| 点位展示 | 148 处景区，聚合显示、核密度热力图、点击弹窗 |
| 地图概览 | 实时显示筛选命中数量、公制比例尺与 WGS84 标识 |
| 省界图层 | 全国省级行政区面 |
| 朝代时间轴 | 按最早始建朝代归组，支持"累计显示" |
| 筛选 | 文化类别、省份、世界遗产、全国重点文物保护单位，实时统计数量 |
| 统计分析 | 类别 / 省份 Top12 / 朝代 / 评定年份图表，随筛选联动，点击图表可反向筛选 |
| 文献寻踪 | 本地可解释词表识别古今地名候选；展示时代/歧义提示，候选位置落图并联动省域与朝代筛选 |
| GeoServer（可选） | WMS 点/省界图层、WFS 矢量数据源切换；服务不可达时自动回退本地数据 |

## 环境要求

- Node.js ≥ 20（推荐 22 LTS 及以上；开发环境为 24.x）
- npm ≥ 10
- 现代浏览器（Chrome / Edge / Safari / Firefox 近两年版本；毛玻璃效果依赖 `backdrop-filter`，不支持时自动降级为纯色）

## 快速上手（5 步）

在工程根目录（含 `package.json` 的目录）执行，以 PowerShell 为例：

```powershell
# 1. 进入工程目录（如尚未克隆，先执行 git clone https://github.com/zenzenzense520-bit/wengis.git）
Set-Location wengis

# 2. 安装依赖（.npmrc 已指向 npmmirror 国内镜像）
npm install

# 3. 可选：复制 .env.example 为 .env.local 并填写自己的天地图 key；未配置时使用 ArcGIS 街道底图

# 4. 校验数据（可选）
npm run validate-data

# 5. 启动开发服务器
npm run dev
```

启动后访问 <http://localhost:43200>（同局域网设备可用 `http://<本机IP>:43200`）。

> 端口 43200 已在 `vite.config.ts` 中设为 `strictPort`：若端口被占用会直接报错而不是自动换端口，请先释放端口或修改配置。

## 配置

### 环境变量

| 变量 | 必填 | 说明 |
|---|---|---|
| `VITE_TIANDITU_KEY` | 否 | 天地图浏览器端 key；不配置时默认使用 ArcGIS 街道底图。可在 <https://console.tianditu.gov.cn/> 免费申请 |

- 将 `.env.example` 复制为 `.env.local` 并填写自己的 key；`.env`、`.env.local` 和本地变体均被 Git 忽略。ArcGIS 与 OpenStreetMap 底图无需 key。
- `VITE_` 前缀的变量会在**构建时**被内联进前端代码，属于公开信息而非服务端密钥；建议在天地图控制台为 key 绑定允许的域名/IP。
- 修改 `.env.local` 后需**重启** `npm run dev`；生产环境需**重新构建**。

### GeoServer 地址（可选功能）

默认指向 `http://localhost:8080/geoserver`，工作区 `wengis`，图层 `wengis:ancient_5a`（点）与 `wengis:provinces`（省界）。
如需修改，编辑 [`src/config/layers.ts`](src/config/layers.ts) 中的 `GEOSERVER_BASE_URL`、`GEOSERVER_WORKSPACE`。
本前端工程**不包含** GeoServer / PostGIS 服务端；不启用该服务时，侧栏中的 WMS 图层和 WFS 数据源不可用，其余功能均不受影响（WFS 切换失败会提示并保留本地数据）。
GeoServer 需开启 CORS 才能被浏览器跨域访问。

## 常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 启动开发服务器（热更新），端口 43200 |
| `npm run build` | 先执行 `tsc --noEmit` 类型检查，再 `vite build`，产物输出到 `dist/`（含 sourcemap） |
| `npm run preview` | 预览 `dist/` 构建产物，端口 43201（需先 `npm run build`） |
| `npm run validate-data` | 校验 `data/geojson/ancient_5a_full.geojson`；可传入路径：`npm run validate-data -- <文件路径>` |
| `npm run test:e2e` | 使用 Playwright Chromium 验证地图、地名消歧、筛选联动、分析抽屉与移动布局（首次需 `npx playwright install chromium`） |

### 文献寻踪数据口径

`src/data/historicalPlaces.ts` 是离线演示词表：使用最长词项匹配检出文本中的已知名称，展示现代城市级候选、适用时代、置信提示和校勘说明。它是可解释的词典匹配原型，**不是统计模型 NER，也不构成权威古今地名数据库**。如“西京”等多义称谓会保留多个候选；现代坐标用于浏览而非历史城垣边界。正式研究数据应为每条映射补充版本化来源、有效年代、历史几何范围与人工校核记录，再考虑接入模型或 PostGIS。

候选位置被选中后，地图会聚焦并显示独立标记；省域和可确认的朝代条件会同步进入现有筛选器。没有可靠单一朝代对应的别名仅按省域筛选，并回到全部朝代，避免把不确定年代伪装成精确结论。

GitHub Actions 在推送和 Pull Request 时运行数据校验、类型检查、生产构建与 Playwright 浏览器回归，并在失败时保留浏览器 trace；推送到 `master` 分支时自动构建并发布到 GitHub Pages（线上默认使用免 key 的 ArcGIS 街道底图，如已在仓库 Actions Variables 中配置 `VITE_TIANDITU_KEY` 则自动启用天地图）。

## 生产部署

前端是纯静态站点，构建后把 `dist/` 目录交给任意静态服务器即可。

### 1. 构建

```powershell
npm install
# 可选：创建并填写 .env.local。没有天地图 key 时会使用 ArcGIS 底图。
npm run build
```

### 2. 本地验证产物

```powershell
npm run preview     # http://localhost:43201
```

### 3. 部署到静态服务器

**Nginx 示例**（站点根目录部署）：

```nginx
server {
    listen 80;
    server_name your.domain.com;
    root  /var/www/wengis/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 带哈希的静态资源长缓存
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**IIS / Apache / OSS / Nginx 其他方案**：把 `dist/` 内全部文件上传到站点根目录即可。

- **GitHub Pages / 子路径部署**：`vite.config.ts` 已设置 `base: './'`，可直接部署在站点根目录或任意子路径（如 `https://zenzenzense520-bit.github.io/wengis/`）。

### 4. 部署注意事项

- 天地图 key 在构建时写入产物；换 key 必须重新构建。
- 若页面是 **HTTPS**，GeoServer 也必须是 HTTPS（浏览器会拦截混合内容），并在 `layers.ts` 中改为线上地址后重新构建。
- 如果 GeoServer 与前端不同域，需要 GeoServer 开启 CORS，或用 Nginx 反向代理到同域（如 `location /geoserver/ { proxy_pass http://127.0.0.1:8080/geoserver/; }`，并把 `GEOSERVER_BASE_URL` 改为 `/geoserver`）。
- `dist/` 内的 GeoJSON 数据（约 1 MB）已随构建打包为静态资源，无需额外数据库。

## 目录结构

```text
wengis-frontend/
├─ index.html                 页面骨架（顶栏 / 时间轴 / 侧栏 / 地图 / 统计抽屉 / 弹窗）
├─ package.json  tsconfig.json  vite.config.ts  .npmrc
├─ playwright.config.ts       Playwright 浏览器测试配置
├─ .env.example               环境变量模板（复制为 .env.local 后填写自己的 key）
├─ data/geojson/
│  ├─ ancient_5a_full.geojson       148 处景区点位（WGS84）
│  └─ china_provinces_wgs84.geojson 省级行政区面（WGS84）
├─ public/favicon.svg
├─ scripts/validate-data.mjs  GeoJSON 数据校验
├─ tests/atlas.spec.ts         Playwright 浏览器回归测试
├─ .github/workflows/ci.yml    GitHub Actions 持续集成
└─ src/
   ├─ main.ts                 入口：加载数据、初始化地图与各面板
   ├─ style.css               全局样式与设计令牌（CSS 变量，含深色模式）
   ├─ config/                 图层 / 底图 / 朝代配置（layers.ts、dynasty.ts）
   ├─ types/spot.ts           景区数据类型
   ├─ data/spotsRepository.ts 数据加载与校验
   ├─ data/historicalPlaces.ts 可解释古今地名演示词表
   ├─ state/filterStore.ts    筛选状态（时间轴、筛选面板、图表共用）
   ├─ map/                    MapViewer、底图、点位/省界/热力图、弹窗、GeoServer 图层
   └─ components/             Timeline、FilterPanel、ChartsPanel、PlaceResolver
```

## 交互与设计规范

界面参照 Apple 的设计原则（仅借鉴思路，未使用 Apple 的字体文件、SF Symbols 等受限资源，字体仅通过 `font-family` 调用用户系统自带字体）：

| 方面 | 实现 |
|---|---|
| 即时反馈 | 按下即响应（`:active` 缩放 0.97、100ms），而非等松开 |
| 抽屉手势 | 统计抽屉头部可向右拖动关闭：1:1 跟手、按释放速度做动量投影决定去留、向左拖有橡皮筋阻尼（[`drawerGesture.ts`](src/components/drawerGesture.ts)） |
| 空间一致 | 抽屉从右侧滑入、向右侧滑出，路径对称；弹窗以锚点为原点“物化”出现（缩放+模糊） |
| 键盘与读屏 | `Esc` 关闭抽屉；关闭后焦点回到触发按钮；`aria-expanded` / `aria-hidden` 同步；统一焦点环 |
| 材质 | 顶栏/时间轴/弹窗/抽屉使用 `backdrop-filter` 半透明材质，带顶部高光边 |
| 视觉识别 | 墨绿顶栏、暖纸色工作区与金石色细节；地图保持主视觉，浮层只呈现当前结果与坐标信息 |
| 字体排印 | 字号用 `rem`（跟随浏览器字号设置）；大标题收紧字距、小字略放松；行距随字号反向变化 |
| 色彩与对比度 | 文字对比度 ≥ 4.5:1；深色模式不用纯黑背景；语义色成套定义 |
| 辅助功能偏好 | `prefers-reduced-motion`（改为淡入淡出）、`prefers-reduced-transparency`（材质改不透明）、`prefers-contrast: more`（强化描边）、触控设备 44px 点击区 |
| 小屏布局 | 顶部时间轴可横向浏览，筛选区与地图纵向排列，地图保持确定高度以确保 OpenLayers 正常渲染 |

## UI 主题定制

所有颜色、圆角、间距、动效时长均在 [`src/style.css`](src/style.css) 顶部的 `:root` CSS 变量中定义，浅色/深色通过 `prefers-color-scheme` 自动切换。
例如修改强调色：调整 `--tint`、`--tint-pressed`、`--tint-soft`。统计图文字与坐标轴颜色会跟随这些变量。

## 常见问题

| 现象 | 处理 |
|---|---|
| `npm install` 很慢或失败 | 确认 `.npmrc` 的镜像可访问；或删除 `.npmrc` 使用官方源 |
| 启动报 `Port 43200 is already in use` | 关闭占用进程，或修改 `vite.config.ts` 与 `package.json` 里的端口 |
| 天地图底图空白 | 检查 `.env` / `.env.local` 中的 key 是否有效、是否绑定了当前域名/IP，并重启开发服务器 |
| 切换到 WFS / 勾选 WMS 无效 | GeoServer 未启动、未发布图层或未开启 CORS；侧栏会提示，数据保持为本地 GeoJSON |
| 界面无毛玻璃效果 | 浏览器不支持 `backdrop-filter`，已自动降级为纯色，不影响功能 |
| 页面提示"初始化失败" | 打开浏览器控制台查看原因，多为数据文件缺失或格式错误，运行 `npm run validate-data` 排查 |

## 数据说明

- 底图为天地图（CGCS2000，中文标注）；业务数据统一使用 WGS84。
- 共 148 处古代类 5A 景区；坐标来自 47 处权威样例与天地图地理编码（经省界校验），部分点位属于近似位置，请以官方信息为准。
- 时间轴按最早始建朝代归组。
