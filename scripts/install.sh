#!/bin/zsh
set -euo pipefail

PROJECT_ROOT="${0:A:h:h}"
INSTALL_ROOT="${VIP_LULU_INSTALL_ROOT:-$HOME/.local/share/vip-lulu}"
PET_DIR="${CODEX_PET_DIR:-$HOME/.codex/pets/vip-lulu}"
LAUNCH_AGENT="$HOME/Library/LaunchAgents/com.keeper.vip-lulu-evolution.plist"
LABEL="com.keeper.vip-lulu-evolution"
CODEX_BIN="${CODEX_APP_SERVER_BIN:-/Applications/ChatGPT.app/Contents/Resources/codex}"
NODE_BIN="${VIP_LULU_NODE_BIN:-$(command -v node)}"
CLANG_BIN="${VIP_LULU_CLANG_BIN:-$(xcrun --find clang)}"
MACOS_SDK="${VIP_LULU_MACOS_SDK:-$(xcrun --sdk macosx --show-sdk-path)}"

if [[ -z "$NODE_BIN" || ! -x "$NODE_BIN" ]]; then
  print -u2 "找不到 Node.js；请设置 VIP_LULU_NODE_BIN。"
  exit 1
fi
if [[ ! -x "$CODEX_BIN" ]]; then
  print -u2 "找不到 Codex app-server：$CODEX_BIN"
  exit 1
fi

mkdir -p "$INSTALL_ROOT/bin" "$INSTALL_ROOT/controller" "$INSTALL_ROOT/logs"
mkdir -p "$PET_DIR/variants" "$PET_DIR/helpers" "$PET_DIR/alerts"
mkdir -p "${LAUNCH_AGENT:h}"

CLANG_MODULE_CACHE_PATH="$INSTALL_ROOT/clang-module-cache" \
"$CLANG_BIN" -isysroot "$MACOS_SDK" -fobjc-arc "$PROJECT_ROOT/helper/VIPLuluAlert.m" \
  -framework AppKit -framework QuartzCore \
  -o "$INSTALL_ROOT/bin/vip-lulu-alert"
chmod 755 "$INSTALL_ROOT/bin/vip-lulu-alert"
install -m 755 "$PROJECT_ROOT/controller/vip-lulu-sync.mjs" "$INSTALL_ROOT/controller/vip-lulu-sync.mjs"
install -m 644 "$PROJECT_ROOT/packages/vip-lulu/pet.json" "$PET_DIR/pet.json"
install -m 644 "$PROJECT_ROOT/packages/vip-lulu/variants/yellow.webp" "$PET_DIR/variants/yellow.webp"
install -m 644 "$PROJECT_ROOT/packages/vip-lulu/variants/purple.webp" "$PET_DIR/variants/purple.webp"
install -m 644 "$PROJECT_ROOT/packages/vip-lulu/variants/black.webp" "$PET_DIR/variants/black.webp"
install -m 644 "$PROJECT_ROOT/helper/assets/yellow.png" "$PET_DIR/alerts/yellow.png"
install -m 644 "$PROJECT_ROOT/helper/assets/purple.png" "$PET_DIR/alerts/purple.png"
install -m 644 "$PROJECT_ROOT/helper/assets/black.png" "$PET_DIR/alerts/black.png"
install -m 755 "$INSTALL_ROOT/bin/vip-lulu-alert" "$PET_DIR/helpers/vip-lulu-alert"

if [[ ! -f "$PET_DIR/evolution-state.json" ]]; then
  install -m 600 "$PROJECT_ROOT/packages/vip-lulu/evolution-state.json" "$PET_DIR/evolution-state.json"
fi
CURRENT_STAGE="$($NODE_BIN -e 'const fs=require("fs"); try { const s=JSON.parse(fs.readFileSync(process.argv[1],"utf8")).stage; process.stdout.write(["yellow","purple","black"].includes(s)?s:"yellow") } catch { process.stdout.write("yellow") }' "$PET_DIR/evolution-state.json")"
install -m 644 "$PET_DIR/variants/$CURRENT_STAGE.webp" "$PET_DIR/spritesheet.webp"

plutil -create xml1 "$LAUNCH_AGENT"
plutil -insert Label -string "$LABEL" "$LAUNCH_AGENT"
plutil -insert ProgramArguments -array "$LAUNCH_AGENT"
plutil -insert ProgramArguments.0 -string "$NODE_BIN" "$LAUNCH_AGENT"
plutil -insert ProgramArguments.1 -string "$INSTALL_ROOT/controller/vip-lulu-sync.mjs" "$LAUNCH_AGENT"
plutil -insert ProgramArguments.2 -string "--pet-dir" "$LAUNCH_AGENT"
plutil -insert ProgramArguments.3 -string "$PET_DIR" "$LAUNCH_AGENT"
plutil -insert ProgramArguments.4 -string "--codex-bin" "$LAUNCH_AGENT"
plutil -insert ProgramArguments.5 -string "$CODEX_BIN" "$LAUNCH_AGENT"
plutil -insert RunAtLoad -bool YES "$LAUNCH_AGENT"
plutil -insert StartInterval -integer 300 "$LAUNCH_AGENT"
plutil -insert ProcessType -string Background "$LAUNCH_AGENT"
plutil -insert StandardOutPath -string "$INSTALL_ROOT/logs/sync.log" "$LAUNCH_AGENT"
plutil -insert StandardErrorPath -string "$INSTALL_ROOT/logs/sync-error.log" "$LAUNCH_AGENT"
plutil -insert EnvironmentVariables -dictionary "$LAUNCH_AGENT"
plutil -insert EnvironmentVariables.HOME -string "$HOME" "$LAUNCH_AGENT"
plutil -insert EnvironmentVariables.PATH -string "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin" "$LAUNCH_AGENT"
chmod 644 "$LAUNCH_AGENT"

launchctl bootout "gui/$UID/$LABEL" >/dev/null 2>&1 || true
launchctl bootstrap "gui/$UID" "$LAUNCH_AGENT"
launchctl kickstart -k "gui/$UID/$LABEL"

"$NODE_BIN" "$INSTALL_ROOT/controller/vip-lulu-sync.mjs" \
  --pet-dir "$PET_DIR" \
  --codex-bin "$CODEX_BIN"

print "VIP Lulu 已安装，后台每 5 分钟自动检测一次。"
print "日志：$INSTALL_ROOT/logs/sync.log"
print "如图集发生切换，请按 Lulu 提示到 pets 点击 Refresh。"
