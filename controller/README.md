# VIP Lulu 周用量切换器

`vip-lulu-sync.mjs` 只消费本机 Codex app-server 的只读 `account/rateLimits/read` 响应快照；不会读取认证文件、访问网络或估算 token。

```bash
node vip-lulu-sync.mjs --snapshot /absolute/path/account-rate-limits.json
```

它只选择 `limitId == codex`（或未标识）且 `windowDurationMins == 10080` 的唯一周窗口：小于 30% 为黄色、30–69% 为紫色、70% 及以上为黑色。图集会以同目录原子替换写入原生宠物目录，并留下 `evolution-state.json`。由于已验证 Codex 会缓存原生图集，终端显示 `changed: true` 后请到 Pets 页面点一次 **Refresh**。

将 app-server 客户端的最新响应写入一个权限受限的 JSON 快照文件，再用 launchd 或你偏好的本地调度器定期运行此脚本即可；快照不应含认证信息。
