# VIP Lulu 自动周用量切换器

`vip-lulu-sync.mjs` 默认直接启动 Codex 桌面应用附带的 app-server，完成标准初始化握手后调用只读方法 `account/rateLimits/read`。它优先读取 `rateLimitsByLimitId.codex`，并选择唯一的 `windowDurationMins == 10080` 周窗口。

阶段为：`0–29%` 黄色、`30–69%` 紫色、`70–100%` 黑色 VIP5。同一 `resetsAt` 周窗口内只允许升级；读取失败或字段异常时不写图集、不降级。周窗口变化后才允许恢复黄色。

## 直接运行

```bash
node vip-lulu-sync.mjs
```

可选参数：

- `--pet-dir /path`：覆盖 `~/.codex/pets/vip-lulu`；
- `--codex-bin /path`：覆盖桌面 Codex 二进制路径；
- `--no-alert`：切换图集但不显示气泡，适合测试；
- `--snapshot /path.json`：跳过 app-server，读取离线测试快照。

到达升级阈值并发生实际形态变化时，控制器调用 `helpers/vip-lulu-alert`，显示目标形态 Lulu 和固定文案：

> vip等级提升，请到pets升级

辅助窗口不抢焦点，约 8 秒后淡出。气泡启动失败不会回滚已经完成的图集切换，但错误会写入标准错误日志。

原生 Pets 会缓存 `spritesheet.webp`。后台脚本只会原子准备目标图集，不会修改 Codex 私有数据库、注入进程或模拟点击；看到气泡后请到 Pets 点击一次 **Refresh**。

## 测试

```bash
node --test vip-lulu-sync.test.mjs
```

完整安装、LaunchAgent 和日志说明见仓库根目录 README。
