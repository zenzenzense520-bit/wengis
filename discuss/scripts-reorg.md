# scripts 目录重组方案（待确认）

## 背景

`scripts/` 现有 18 个文件，超过 AGENTS.md「每层文件夹 ≤ 8 个文件」的规范。按职责拆分为 3 个子目录 + 根目录保留入口编排脚本。

## 目标结构

```
scripts/
├── dev.ps1 / dev.sh          # 前端开发服务器（入口）
├── build.ps1 / build.sh      # 构建（入口）
├── setup-all.ps1             # 一键全流程编排（入口）
├── setup-db.ps1              # 建库入库编排（入口）
├── geo/                      # 数据处理与地理编码（7 个）
│   ├── geo-utils.mjs
│   ├── build-final-geojson.mjs
│   ├── build-provinces.mjs
│   ├── geocode-tianditu.mjs
│   ├── check-coords.mjs
│   ├── check-seed.mjs
│   └── validate-data.mjs
├── db/                       # SQL 生成（2 个）
│   ├── geojson2sql.mjs
│   └── provinces2sql.mjs
└── server/                   # GeoServer 生命周期与发布（3 个）
    ├── geoserver.ps1
    ├── publish-geoserver.ps1
    └── build-sld.mjs
```

各目录文件数：根 6、geo 7、db 2、server 3，均 ≤ 8。

## 引用修改清单

1. `geo/*.mjs`（7 个）：项目根回退 `'..'` → `'../..'`；同目录的 `import './geo-utils.mjs'` 不变。
2. `db/*.mjs`（2 个）：`resolve('../data')`、`resolve('../sql')` → `'../../data'`、`'../../sql'`。
3. `server/build-sld.mjs`：项目根回退 `'..'` → `'../..'`。
4. `server/publish-geoserver.ps1`：`$root` 由回退一级改为回退两级。
5. `server/geoserver.ps1`：硬编码 `D:\geoserver`、`D:\java\jdk-21`，不依赖项目根，无需改。
6. `setup-db.ps1`：`node scripts/geojson2sql.mjs` → `scripts/db/geojson2sql.mjs`；`provinces2sql` 同理。
7. `setup-all.ps1`：`publish-geoserver.ps1` 路径改为 `server/publish-geoserver.ps1`；`setup-db.ps1` 同目录不变。
8. `package.json`：`validate-data` 改为 `node scripts/geo/validate-data.mjs`。
9. `docs/`：更新文档中 `scripts/` 路径引用。

## 验证方式

- `npm run validate-data` 通过（148 要素）。
- `npm run build` 通过（tsc + vite）。
- 重新生成 SQL：`node scripts/db/geojson2sql.mjs`、`node scripts/db/provinces2sql.mjs`，确认输出与现有 SQL 一致（幂等）。
- 不实际重跑 GeoServer 发布（避免启动服务）；`server/geoserver.ps1` 仅做路径层面核对。

## 风险与回滚

- 纯文件移动 + 路径字符串修改，不改业务逻辑；所有脚本均为幂等可重跑。
- 若验证失败，可按 git 记录一次性回滚（建议单独一个 commit）。
