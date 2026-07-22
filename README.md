# VIP Lulu Pets / VIP Lulu 宠物

## 中文说明

这是洛克王国 VIP Lulu 的 Codex 原生宠物完整工作包。项目包含黄色、紫色和黑色 VIP5 三套独立的 v2 精灵图，不是运行时简单换色。

### 形态规则

| 每周使用量 | 形态 | 特效 |
| --- | --- | --- |
| 0%–29% | 黄色 Lulu | 金黄色、高透明观感的旋风魔法 |
| 30%–69% | 紫色 Lulu | 紫色/淡紫色波浪水花魔法 |
| 70%–100% | 黑色 VIP5 Lulu | 淡蓝为主、黑色点缀的灵活火焰；常驻蓝白渐变圆形光晕 |

每种图集均为 Codex v2 格式：`1536×2288`、`192×208` 单元格、8 列 × 11 行。前三个形态使用同一身份 `vip-lulu`，避免宠物选择器出现三个重复宠物。

### 动作约定

- `running-right` 和 `running-left` 都是展开翅膀飞行，不是地面走路。
- 黄色、紫色、黑色的飞行展开幅度依次增大；黑色保持原始 Lulu 圆润侧羽结构。
- 主动魔法只出现在 `waving`、`jumping`、`running`。
- 黑色 VIP5 的蓝白紧凑光晕常驻；方向观察帧不追加火焰。

### 目录

```text
packages/vip-lulu/
  pet.json                 # 当前原生宠物元数据
  spritesheet.webp         # 当前活动图集，初始为黄色
  variants/yellow.webp     # 0–29%
  variants/purple.webp     # 30–69%
  variants/black.webp      # 70%+
  evolution-state.json     # 最近一次切换状态

controller/
  vip-lulu-sync.mjs        # 周用量阶段判断与原子换图
  README.md                # 控制器使用说明

yellow-run/ purple-run/ black-run/
  # 三套完整 hatch-pet 生成、帧提取、方向 QA 和校验产物

references/                # 用户提供的 Lulu 参考图
docs/                      # 设计规格与门禁记录
```

### 周用量切换器

切换器只读取本机 Codex app-server 的只读 `account/rateLimits/read` 响应快照，不读取认证文件、不访问外网、不自行估算 token：

```bash
node controller/vip-lulu-sync.mjs \
  --snapshot /absolute/path/account-rate-limits.json
```

快照必须包含唯一的 `windowDurationMins: 10080` 周窗口和 `usedPercent`。切换器会校验目标图集、同目录原子替换 `spritesheet.webp`，并写入 `evolution-state.json`。由于 Codex 原生宠物会缓存图集，切换后请在 Pets 页面点击一次 **Refresh**。

### 校验

三套最终图集都通过 v2 结构校验：`1536×2288`、RGBA、11 行、`spriteVersionNumber: 2`、透明背景无残留绿幕。每套 run 目录保留联系表、方向表、连续性报告、去绿报告和逐行动画预览，便于复核。

### 参考来源

- 洛克王国 VIP Lulu 资料：<https://roco.fandom.com/zh/wiki/VIP_Lulu_%E6%88%90%E9%95%BF>
- 7k7k 资料：<https://news.7k7k.com/content/20121010/532138.html>
- 具体用户参考图保存在 `references/`，不依赖临时目录。

### Git

本目录已执行 `git init`。当前只初始化仓库，没有自动提交；你可以在检查文件后自行执行：

```bash
git add .
git commit -m "Add VIP Lulu pet package"
```

## English README

This is the complete Codex-native pet workspace for Rock Kingdom VIP Lulu. It contains three independent v2 sprite atlases—yellow, purple, and black VIP5—rather than a runtime recolor of one atlas.

### Evolution thresholds

| Weekly usage | Form | Effect |
| --- | --- | --- |
| 0%–29% | Yellow Lulu | Airy, high-transparency golden whirlwind magic |
| 30%–69% | Purple Lulu | Purple/lavender wave-and-splash magic |
| 70%–100% | Black VIP5 Lulu | Flexible pale-blue/black magic flames plus a permanent compact blue-white radial aura |

All three forms use the same pet identity, `vip-lulu`. Each atlas follows the Codex v2 contract: `1536×2288`, `192×208` cells, 8 columns × 11 rows, with 9 standard animation rows and 16 look-direction cells.

### Motion rules

- `running-right` and `running-left` are wing-spread flight loops, not walking loops.
- Flight wing amplitude increases from yellow to purple to black while preserving Lulu's rounded side-wing anatomy.
- Active magic appears only in `waving`, `jumping`, and `running`.
- The black VIP5 blue-white aura is persistent; directional look cells do not add flames.

### Layout

`packages/vip-lulu/` is the installable package. `spritesheet.webp` is the active atlas (initially yellow), and `variants/` stores the three validated alternatives. `controller/vip-lulu-sync.mjs` evaluates a weekly rate-limit snapshot and performs an atomic variant switch. The `yellow-run`, `purple-run`, and `black-run` folders preserve the full generation and QA evidence. `references/` contains project-local copies of the supplied Lulu references.

### Usage controller

```bash
node controller/vip-lulu-sync.mjs \
  --snapshot /absolute/path/account-rate-limits.json
```

The adapter consumes only a read-only local `account/rateLimits/read` snapshot. It does not read credentials, access the network, or estimate tokens. The snapshot must expose one `windowDurationMins: 10080` weekly bucket and a `usedPercent`. The controller validates the target atlas, atomically replaces `spritesheet.webp`, and writes `evolution-state.json`.

Codex's native pet view caches sprite sheets. After a stage change, click **Refresh** once in the Pets page for the new form to appear.

### Validation and sources

All three final atlases pass the v2 structural checks: `1536×2288`, RGBA, 11 rows, `spriteVersionNumber: 2`, and no opaque chroma-key residue. Per-form contact sheets, direction sheets, continuity reports, despill reports, and animation previews are retained in the corresponding run directory.

Sources: [VIP Lulu growth reference](https://roco.fandom.com/zh/wiki/VIP_Lulu_%E6%88%90%E9%95%BF) and [7k7k reference article](https://news.7k7k.com/content/20121010/532138.html). The user-provided image references are copied into `references/` so the project does not depend on temporary files.

### Git repository

`git init` has been run in this directory. No commit was created automatically:

```bash
git add .
git commit -m "Add VIP Lulu pet package"
```
