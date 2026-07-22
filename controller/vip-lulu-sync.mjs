#!/usr/bin/env node
/**
 * Switch the single native VIP Lulu sprite sheet from a read-only Codex
 * rate-limit snapshot.  The native pet caches this file, so a manual Pets →
 * Refresh is intentionally required after a successful stage change.
 */
import { copyFile, mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

const DEFAULT_PET_DIR = process.env.CODEX_PET_DIR || `${process.env.HOME}/.codex/pets/vip-lulu`;
const args = Object.fromEntries(process.argv.slice(2).map((value, index, list) =>
  value.startsWith('--') ? [value.slice(2), list[index + 1]?.startsWith('--') ? true : list[index + 1]] : []
).filter(([key]) => key));

function stageFor(usedPercent) {
  if (!Number.isFinite(usedPercent) || usedPercent < 0 || usedPercent > 100) throw new Error('usedPercent 必须在 0..100。');
  return usedPercent < 30 ? 'yellow' : usedPercent < 70 ? 'purple' : 'black';
}

const stageRank = { yellow: 0, purple: 1, black: 2 };

function findWeeklyBucket(snapshot) {
  const root = snapshot.rateLimits ?? snapshot;
  const buckets = Array.isArray(root) ? root : [root.primary, root.secondary, ...(root.buckets ?? []), ...(root.rateLimits ?? [])].filter(Boolean);
  const candidates = buckets.filter((item) => item.windowDurationMins === 10080 && (!item.limitId || item.limitId === 'codex'));
  if (candidates.length !== 1) throw new Error(`无法唯一识别 Codex 的周窗口（找到 ${candidates.length} 个）。`);
  return candidates[0];
}

async function readSnapshot() {
  const snapshotPath = args.snapshot || process.env.CODEX_RATE_LIMIT_SNAPSHOT_PATH;
  if (!snapshotPath) throw new Error('请提供只读 app-server 快照：--snapshot <account-rate-limits.json> 或 CODEX_RATE_LIMIT_SNAPSHOT_PATH。');
  return JSON.parse(await readFile(resolve(snapshotPath), 'utf8'));
}

async function validVariant(path) {
  const info = await stat(path);
  if (info.size < 1024) throw new Error(`图集异常：${path}`);
}

async function main() {
  const petDir = resolve(args['pet-dir'] || DEFAULT_PET_DIR);
  const snapshot = await readSnapshot();
  const weekly = findWeeklyBucket(snapshot);
  const usedPercent = Number(weekly.usedPercent);
  const stage = stageFor(usedPercent);
  const variant = join(petDir, 'variants', `${stage}.webp`);
  await validVariant(variant);

  const statePath = join(petDir, 'evolution-state.json');
  let previous = null;
  try { previous = JSON.parse(await readFile(statePath, 'utf8')); } catch { /* first run */ }
  const sameWindow = previous?.resetsAt === weekly.resetsAt;
  if (sameWindow && previous?.stage === stage && previous?.usedPercent === usedPercent) {
    console.log(JSON.stringify({ changed: false, stage, usedPercent, resetsAt: weekly.resetsAt }));
    return;
  }
  if (sameWindow && previous && stageRank[previous.stage] > stageRank[stage]) {
    throw new Error('同一周窗口内拒绝降级；保留当前形态。');
  }

  const active = join(petDir, 'spritesheet.webp');
  const temporary = join(petDir, `.spritesheet.${randomUUID()}.webp`);
  await copyFile(variant, temporary);
  await rename(temporary, active); // same-directory atomic replacement
  const state = {
    stage, usedPercent, windowDurationMins: weekly.windowDurationMins,
    resetsAt: weekly.resetsAt, updatedAt: new Date().toISOString(),
    refreshRequired: true,
    refreshMessage: 'VIP Lulu 已切换形态；请在 Codex 的 Pets 页面点击 Refresh 使原生浮窗重新加载。'
  };
  await mkdir(dirname(statePath), { recursive: true });
  await writeFile(statePath, `${JSON.stringify(state, null, 2)}\n`);
  console.log(JSON.stringify({ changed: true, ...state }));
}

main().catch((error) => { console.error(`vip-lulu-sync: ${error.message}`); process.exitCode = 1; });
