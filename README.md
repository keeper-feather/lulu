# VIP Lulu Pets / VIP Lulu 宠物

## 中文说明

<p align="center">
  <img src="references/vip-lulu-three-form-strip.png" alt="洛克王国宠物精灵 VIP Lulu 的黄色、紫色与黑色 VIP5 三种形态" width="480">
</p>

本项目的角色原型是**《洛克王国》的宠物精灵 VIP Lulu**。这是一个非官方的 Codex 原生宠物适配工作包，包含黄色、紫色和黑色 VIP5 三套独立的 v2 精灵图，不是运行时简单换色。

### VIP Lulu 三种形态

| 黄色 Lulu | 紫色 Lulu | 黑色 VIP5 Lulu |
| :---: | :---: | :---: |
| <img src="helper/assets/yellow.png" alt="洛克王国黄色 VIP Lulu" width="180"> | <img src="helper/assets/purple.png" alt="洛克王国紫色 VIP Lulu" width="180"> | <img src="helper/assets/black.png" alt="洛克王国黑色 VIP5 Lulu" width="180"> |
| 每周用量 0%–29% | 每周用量 30%–69% | 每周用量 70%–100% |
| 初始形态 | 进阶形态 | 最高等级 VIP5 |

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
  vip-lulu-sync.mjs        # 真实周额度读取、阶段判断与原子换图
  README.md                # 控制器使用说明

helper/
  VIPLuluAlert.m           # AppKit Lulu 气泡辅助程序
  assets/                  # 三种目标形态的透明提醒图

scripts/
  install.sh               # 安装宠物、气泡程序和 LaunchAgent
  uninstall-monitor.sh     # 仅卸载后台检测，保留宠物资产

yellow-run/ purple-run/ black-run/
  # 三套完整 hatch-pet 生成、帧提取、方向 QA 和校验产物

references/                # 用户提供的 Lulu 参考图
docs/                      # 设计规格与门禁记录
```

### 自动安装与检测

在仓库根目录执行：

```bash
./scripts/install.sh
```

安装器会安装三套图集、编译 AppKit 气泡程序，并加载用户级 LaunchAgent。后台任务每 5 分钟直接启动 Codex 桌面应用附带的 app-server，通过只读 `account/rateLimits/read` 获取真实额度；不读取认证文件、不估算 token，也不需要手工生成快照。

同一周窗口只允许黄色 → 紫色 → 黑色，周窗口 `resetsAt` 变化后才允许恢复黄色。到达 30% 或 70% 且形态实际提升时，目标图集会被原子准备好，Lulu 在屏幕右下显示约 8 秒的气泡：

> vip等级提升，请到pets升级

Codex 原生宠物会缓存精灵图，所以看到提醒后仍需到 Pets 点击一次 **Refresh**。后台读取失败会保留当前形态并写入日志，不会猜测或降级。

日志：`~/.local/share/vip-lulu/logs/sync.log` 和 `sync-error.log`。只卸载后台检测、保留宠物资产：

```bash
./scripts/uninstall-monitor.sh
```

`--snapshot` 仍保留用于离线测试：

```bash
node controller/vip-lulu-sync.mjs --snapshot /absolute/path/account-rate-limits.json
```

### 校验

三套最终图集都通过 v2 结构校验：`1536×2288`、RGBA、11 行、`spriteVersionNumber: 2`、透明背景无残留绿幕。每套 run 目录保留联系表、方向表、连续性报告、去绿报告和逐行动画预览，便于复核。

### 参考来源

- 洛克王国 VIP Lulu 资料：<https://roco.fandom.com/zh/wiki/VIP_Lulu_%E6%88%90%E9%95%BF>
- 7k7k 资料：<https://news.7k7k.com/content/20121010/532138.html>
- 具体用户参考图保存在 `references/`，不依赖临时目录。

### Git

仓库远程地址为 `git@github.com:keeper-feather/lulu.git`，主分支为 `main`。

## English README

<p align="center">
  <img src="references/vip-lulu-three-form-strip.png" alt="Yellow, purple, and black VIP5 forms of VIP Lulu from Roco Kingdom" width="480">
</p>

The character is **VIP Lulu, a pet creature from Roco Kingdom (洛克王国)**. This repository is an unofficial Codex-native pet adaptation containing three independent v2 sprite atlases—yellow, purple, and black VIP5—rather than a runtime recolor of one atlas.

### Three VIP Lulu forms

| Yellow Lulu | Purple Lulu | Black VIP5 Lulu |
| :---: | :---: | :---: |
| <img src="helper/assets/yellow.png" alt="Yellow VIP Lulu from Roco Kingdom" width="180"> | <img src="helper/assets/purple.png" alt="Purple VIP Lulu from Roco Kingdom" width="180"> | <img src="helper/assets/black.png" alt="Black VIP5 Lulu from Roco Kingdom" width="180"> |
| Weekly usage 0%–29% | Weekly usage 30%–69% | Weekly usage 70%–100% |
| Initial form | Advanced form | Highest VIP5 form |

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

`packages/vip-lulu/` is the installable package. `spritesheet.webp` is the active atlas (initially yellow), and `variants/` stores the three validated alternatives. `controller/vip-lulu-sync.mjs` reads the real weekly Codex rate limit and performs an atomic variant switch. `helper/` contains the non-activating AppKit bubble, and `scripts/` contains the installer and monitor uninstaller. The three run folders preserve generation and QA evidence.

### Automatic installation and monitoring

```bash
./scripts/install.sh
```

The installer installs all three atlases, builds the AppKit alert helper, and loads a per-user LaunchAgent. Every five minutes, the monitor starts the app-server bundled with the Codex desktop app and calls the read-only `account/rateLimits/read` method. It does not read credentials or estimate token usage.

Within one weekly window, stages only move yellow → purple → black. A new `resetsAt` window permits the reset to yellow. On an actual upgrade at 30% or 70%, Lulu displays this message for about eight seconds without stealing focus:

> vip等级提升，请到pets升级

Codex's native pet view caches sprite sheets. After a stage change, click **Refresh** once in the Pets page for the new form to appear.

Logs are stored at `~/.local/share/vip-lulu/logs/sync.log` and `sync-error.log`. Run `./scripts/uninstall-monitor.sh` to remove only the background monitor while preserving pet assets. The `--snapshot` option remains available for offline tests.

### Validation and sources

All three final atlases pass the v2 structural checks: `1536×2288`, RGBA, 11 rows, `spriteVersionNumber: 2`, and no opaque chroma-key residue. Per-form contact sheets, direction sheets, continuity reports, despill reports, and animation previews are retained in the corresponding run directory.

Sources: [VIP Lulu growth reference](https://roco.fandom.com/zh/wiki/VIP_Lulu_%E6%88%90%E9%95%BF) and [7k7k reference article](https://news.7k7k.com/content/20121010/532138.html). The user-provided image references are copied into `references/` so the project does not depend on temporary files.

### Git repository

The `main` branch is connected to `git@github.com:keeper-feather/lulu.git`.
