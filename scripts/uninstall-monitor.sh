#!/bin/zsh
set -euo pipefail

LABEL="com.keeper.vip-lulu-evolution"
LAUNCH_AGENT="$HOME/Library/LaunchAgents/$LABEL.plist"

launchctl bootout "gui/$UID/$LABEL" >/dev/null 2>&1 || true
rm -f "$LAUNCH_AGENT"
print "VIP Lulu 后台检测已卸载；宠物图集和三种形态资产均已保留。"
