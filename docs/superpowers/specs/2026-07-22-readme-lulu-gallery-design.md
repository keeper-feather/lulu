# VIP Lulu README 三形态展示设计

日期：2026-07-22  
状态：待用户书面确认

## 目标

更新仓库根目录 `README.md`，让访客打开页面后立即看见黄色、紫色、黑色 VIP5 三种 Lulu 形态，并明确理解角色原型是《洛克王国》的宠物精灵 VIP Lulu。

## 展示结构

中文标题与简介之后加入完整展示区：

1. 使用 `references/vip-lulu-three-form-strip.png` 展示三形态合照；
2. 写明“角色原型为《洛克王国》的宠物精灵 VIP Lulu，本仓库为非官方 Codex 原生宠物适配”；
3. 使用三列表格分别展示 `helper/assets/yellow.png`、`purple.png`、`black.png`；
4. 每列标注形态、周用量范围和等级：黄色 0–29%、紫色 30–69%、黑色 VIP5 70–100%。

英文说明区采用相同顺序和图片，文字明确为 “The character is VIP Lulu, a pet creature from Roco Kingdom (洛克王国). This repository is an unofficial Codex pet adaptation.”

## 图片策略

- 所有图片使用仓库相对路径，确保 GitHub 页面能够直接渲染；
- 不生成或复制新图片，复用已经确认并提交的三形态素材；
- 合照负责快速识别成长顺序，三张透明头像负责清楚查看每个形态；
- 添加简洁、可访问的中英文替代文字，不使用外部图床。

## 修改范围

只修改 `README.md` 和本规格文件，不修改图集、控制器、安装器、LaunchAgent 或已安装宠物。完成后检查相对路径、Markdown 格式和 Git 工作区，再提交并推送 `main`。

## 验收标准

- README 同时显示一张三形态合照和三张独立 Lulu 图片；
- 中文明确出现“《洛克王国》的宠物精灵 VIP Lulu”；
- 英文明确说明 VIP Lulu 来自 Roco Kingdom (洛克王国)；
- 三张独立图片与黄色、紫色、黑色 VIP5 标签对应正确；
- GitHub 使用的所有图片路径均为仓库内相对路径；
- 改动提交并推送至 `origin/main`。
