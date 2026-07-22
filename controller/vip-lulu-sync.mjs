#!/usr/bin/env node
/**
 * Keep the native VIP Lulu sprite sheet aligned with the real Codex weekly
 * rate-limit bucket. The native pet caches this file, so a manual Pets →
 * Refresh remains necessary after a stage change.
 */
import {
  access,
  copyFile,
  mkdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_PET_DIR = process.env.CODEX_PET_DIR || `${process.env.HOME}/.codex/pets/vip-lulu`;
const ALERT_MESSAGE = 'vip等级提升，请到pets升级';
const WEEKLY_WINDOW_MINUTES = 10080;
const stageRank = { yellow: 0, purple: 1, black: 2 };

export function parseArgs(values) {
  const parsed = {};
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (!value.startsWith('--')) continue;
    const key = value.slice(2);
    const next = values[index + 1];
    if (next && !next.startsWith('--')) {
      parsed[key] = next;
      index += 1;
    } else {
      parsed[key] = true;
    }
  }
  return parsed;
}

export function stageFor(usedPercent) {
  if (!Number.isFinite(usedPercent) || usedPercent < 0 || usedPercent > 100) {
    throw new Error('usedPercent 必须在 0..100。');
  }
  return usedPercent < 30 ? 'yellow' : usedPercent < 70 ? 'purple' : 'black';
}

function windowsFromSnapshot(rateLimitSnapshot, inheritedLimitId = null) {
  if (!rateLimitSnapshot || typeof rateLimitSnapshot !== 'object') return [];
  const limitId = rateLimitSnapshot.limitId ?? inheritedLimitId;
  const windows = [];
  if ('usedPercent' in rateLimitSnapshot) windows.push({ ...rateLimitSnapshot, limitId });
  for (const key of ['primary', 'secondary']) {
    if (rateLimitSnapshot[key]) windows.push({ ...rateLimitSnapshot[key], limitId });
  }
  for (const key of ['buckets', 'rateLimits']) {
    if (Array.isArray(rateLimitSnapshot[key])) {
      windows.push(...rateLimitSnapshot[key].map((item) => ({ ...item, limitId: item.limitId ?? limitId })));
    }
  }
  return windows;
}

export function findWeeklyBucket(input) {
  const response = input?.result ?? input;
  const mappedCodex = response?.rateLimitsByLimitId?.codex;
  let windows;

  // The keyed v2 view is authoritative and avoids double-counting the same
  // data also exposed through the backward-compatible `rateLimits` field.
  if (mappedCodex) {
    windows = windowsFromSnapshot(mappedCodex, 'codex');
  } else if (Array.isArray(response?.rateLimits)) {
    windows = response.rateLimits.flatMap((item) => windowsFromSnapshot(item, item?.limitId));
  } else if (response?.rateLimits) {
    windows = windowsFromSnapshot(response.rateLimits, response.rateLimits.limitId);
  } else {
    windows = windowsFromSnapshot(response, response?.limitId);
  }

  const candidates = windows.filter((item) =>
    item.windowDurationMins === WEEKLY_WINDOW_MINUTES &&
    (!item.limitId || item.limitId === 'codex')
  );
  if (candidates.length !== 1) {
    throw new Error(`无法唯一识别 Codex 的周窗口（找到 ${candidates.length} 个）。`);
  }
  return candidates[0];
}

async function executable(path) {
  try {
    await access(path, fsConstants.X_OK);
    return true;
  } catch {
    return false;
  }
}

export async function findCodexBinary(explicitPath) {
  const candidates = [
    explicitPath,
    process.env.CODEX_APP_SERVER_BIN,
    '/Applications/ChatGPT.app/Contents/Resources/codex',
    '/Applications/Codex.app/Contents/Resources/codex',
  ].filter(Boolean).map((item) => resolve(item));
  for (const candidate of candidates) {
    if (await executable(candidate)) return candidate;
  }
  throw new Error('找不到 Codex 桌面应用附带的可执行文件；可用 --codex-bin 指定路径。');
}

export async function readRateLimitsFromAppServer({ codexBin, timeoutMs = 12000 } = {}) {
  const binary = await findCodexBinary(codexBin);
  const child = spawn(binary, ['app-server', '--stdio'], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: process.env,
  });
  const lines = createInterface({ input: child.stdout });
  const pending = new Map();
  let stderr = '';
  let exited = false;

  child.stderr.on('data', (chunk) => {
    stderr = `${stderr}${chunk}`.slice(-8000);
  });
  child.once('exit', (code, signal) => {
    exited = true;
    const detail = stderr.trim() || `code=${code}, signal=${signal}`;
    for (const { reject, timer } of pending.values()) {
      clearTimeout(timer);
      reject(new Error(`Codex app-server 提前退出：${detail}`));
    }
    pending.clear();
  });
  lines.on('line', (line) => {
    let message;
    try { message = JSON.parse(line); } catch { return; }
    const waiter = pending.get(String(message.id));
    if (!waiter) return;
    pending.delete(String(message.id));
    clearTimeout(waiter.timer);
    if (message.error) waiter.reject(new Error(message.error.message || JSON.stringify(message.error)));
    else waiter.resolve(message.result);
  });

  const request = (id, method, params) => new Promise((resolveRequest, rejectRequest) => {
    if (exited) {
      rejectRequest(new Error('Codex app-server 已退出。'));
      return;
    }
    const timer = setTimeout(() => {
      pending.delete(String(id));
      rejectRequest(new Error(`Codex app-server 请求超时：${method}`));
    }, timeoutMs);
    pending.set(String(id), { resolve: resolveRequest, reject: rejectRequest, timer });
    child.stdin.write(`${JSON.stringify({ id, method, params })}\n`);
  });

  try {
    await request(1, 'initialize', {
      clientInfo: {
        name: 'vip-lulu-evolution-monitor',
        title: 'VIP Lulu Evolution Monitor',
        version: '1.0.0',
      },
      capabilities: { experimentalApi: true },
    });
    child.stdin.write(`${JSON.stringify({ method: 'initialized' })}\n`);
    return await request(2, 'account/rateLimits/read', null);
  } finally {
    lines.close();
    if (!exited) child.kill('SIGTERM');
  }
}

async function readSnapshot(args) {
  const snapshotPath = args.snapshot || process.env.CODEX_RATE_LIMIT_SNAPSHOT_PATH;
  if (snapshotPath) return JSON.parse(await readFile(resolve(snapshotPath), 'utf8'));
  return readRateLimitsFromAppServer({ codexBin: args['codex-bin'] });
}

async function validVariant(path) {
  const info = await stat(path);
  if (!info.isFile() || info.size < 1024) throw new Error(`图集异常：${path}`);
}

async function readPreviousState(statePath) {
  try {
    const state = JSON.parse(await readFile(statePath, 'utf8'));
    return stageRank[state.stage] === undefined ? null : state;
  } catch {
    return null;
  }
}

async function atomicJsonWrite(path, value) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = join(dirname(path), `.${randomUUID()}.${path.split('/').pop()}`);
  try {
    await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
    await rename(temporary, path);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
}

async function atomicVariantSwitch(variant, active) {
  const temporary = join(dirname(active), `.spritesheet.${randomUUID()}.webp`);
  try {
    await copyFile(variant, temporary);
    await rename(temporary, active);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
}

async function showEvolutionAlert({ petDir, stage, alertBin }) {
  const binary = resolve(alertBin || join(petDir, 'helpers', 'vip-lulu-alert'));
  const image = join(petDir, 'alerts', `${stage}.png`);
  if (!(await executable(binary))) throw new Error(`提醒程序不可执行：${binary}`);
  await access(image, fsConstants.R_OK);
  const helper = spawn(binary, ['--image', image, '--message', ALERT_MESSAGE], {
    detached: true,
    stdio: 'ignore',
  });
  helper.unref();
}

export async function synchronize({ args = parseArgs(process.argv.slice(2)), logger = console } = {}) {
  const petDir = resolve(args['pet-dir'] || DEFAULT_PET_DIR);
  const snapshot = await readSnapshot(args);
  const weekly = findWeeklyBucket(snapshot);
  const usedPercent = Number(weekly.usedPercent);
  const desiredStage = stageFor(usedPercent);
  const statePath = join(petDir, 'evolution-state.json');
  const previous = await readPreviousState(statePath);
  const sameWindow = previous && previous.resetsAt === weekly.resetsAt;

  let stage = desiredStage;
  let downgradeBlocked = false;
  if (sameWindow && stageRank[previous.stage] > stageRank[desiredStage]) {
    stage = previous.stage;
    downgradeBlocked = true;
  }

  const stageChanged = previous?.stage !== stage;
  const isUpgrade = Boolean(previous && stageRank[stage] > stageRank[previous.stage]);
  if (stageChanged) {
    const variant = join(petDir, 'variants', `${stage}.webp`);
    await validVariant(variant);
    await atomicVariantSwitch(variant, join(petDir, 'spritesheet.webp'));
  }

  const now = new Date().toISOString();
  const state = {
    stage,
    usedPercent,
    windowDurationMins: weekly.windowDurationMins,
    resetsAt: weekly.resetsAt ?? null,
    updatedAt: stageChanged ? now : (previous?.updatedAt ?? now),
    lastCheckedAt: now,
    refreshRequired: stageChanged ? true : Boolean(previous?.refreshRequired),
    refreshMessage: stageChanged ? ALERT_MESSAGE : (previous?.refreshMessage ?? null),
  };
  await atomicJsonWrite(statePath, state);

  let alertShown = false;
  let alertError = null;
  if (stageChanged && isUpgrade && !args['no-alert']) {
    try {
      await showEvolutionAlert({ petDir, stage, alertBin: args['alert-bin'] });
      alertShown = true;
    } catch (error) {
      alertError = error.message;
      logger.error(`vip-lulu-sync: 图集已切换，但提醒显示失败：${error.message}`);
    }
  }

  const result = {
    changed: stageChanged,
    stage,
    desiredStage,
    usedPercent,
    resetsAt: weekly.resetsAt ?? null,
    downgradeBlocked,
    alertShown,
    alertError,
    refreshRequired: state.refreshRequired,
  };
  logger.log(JSON.stringify(result));
  return result;
}

export async function main() {
  await synchronize();
}

const isEntrypoint = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((error) => {
    console.error(`vip-lulu-sync: ${error.message}`);
    process.exitCode = 1;
  });
}
