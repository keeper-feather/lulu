import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { findWeeklyBucket, stageFor, synchronize } from './vip-lulu-sync.mjs';

test('stage thresholds are exact', () => {
  assert.equal(stageFor(0), 'yellow');
  assert.equal(stageFor(29.99), 'yellow');
  assert.equal(stageFor(30), 'purple');
  assert.equal(stageFor(69.99), 'purple');
  assert.equal(stageFor(70), 'black');
  assert.equal(stageFor(100), 'black');
});

test('v2 keyed codex weekly bucket wins over compatibility view', () => {
  const bucket = findWeeklyBucket({
    rateLimits: { limitId: 'legacy', secondary: { windowDurationMins: 10080, usedPercent: 99 } },
    rateLimitsByLimitId: {
      codex: {
        primary: { windowDurationMins: 300, usedPercent: 12 },
        secondary: { windowDurationMins: 10080, usedPercent: 42, resetsAt: 2000 },
      },
    },
  });
  assert.equal(bucket.limitId, 'codex');
  assert.equal(bucket.usedPercent, 42);
});

async function fixture(initialState = null) {
  const root = await mkdtemp(join(tmpdir(), 'vip-lulu-sync-test-'));
  await mkdir(join(root, 'variants'), { recursive: true });
  for (const stage of ['yellow', 'purple', 'black']) {
    await writeFile(join(root, 'variants', `${stage}.webp`), Buffer.alloc(2048, stage.charCodeAt(0)));
  }
  await writeFile(join(root, 'spritesheet.webp'), Buffer.alloc(2048, 0));
  if (initialState) {
    await writeFile(join(root, 'evolution-state.json'), `${JSON.stringify(initialState)}\n`);
  }
  return root;
}

async function writeSnapshot(root, usedPercent, resetsAt) {
  const path = join(root, `snapshot-${usedPercent}.json`);
  const payload = {
    rateLimitsByLimitId: {
      codex: { secondary: { windowDurationMins: 10080, usedPercent, resetsAt } },
    },
  };
  await writeFile(path, `${JSON.stringify(payload)}\n`);
  return path;
}

const silentLogger = { log() {}, error() {} };

test('same weekly window upgrades but refuses downgrade', async () => {
  const petDir = await fixture({ stage: 'yellow', usedPercent: 20, resetsAt: 5000, refreshRequired: false });
  const purpleSnapshot = await writeSnapshot(petDir, 30, 5000);
  const upgraded = await synchronize({
    args: { snapshot: purpleSnapshot, 'pet-dir': petDir, 'no-alert': true },
    logger: silentLogger,
  });
  assert.equal(upgraded.changed, true);
  assert.equal(upgraded.stage, 'purple');

  const yellowSnapshot = await writeSnapshot(petDir, 5, 5000);
  const blocked = await synchronize({
    args: { snapshot: yellowSnapshot, 'pet-dir': petDir, 'no-alert': true },
    logger: silentLogger,
  });
  assert.equal(blocked.changed, false);
  assert.equal(blocked.stage, 'purple');
  assert.equal(blocked.downgradeBlocked, true);
});

test('new weekly window may reset to yellow', async () => {
  const petDir = await fixture({ stage: 'black', usedPercent: 80, resetsAt: 5000, refreshRequired: false });
  const snapshot = await writeSnapshot(petDir, 4, 9000);
  const result = await synchronize({
    args: { snapshot, 'pet-dir': petDir, 'no-alert': true },
    logger: silentLogger,
  });
  const state = JSON.parse(await readFile(join(petDir, 'evolution-state.json'), 'utf8'));
  assert.equal(result.changed, true);
  assert.equal(result.stage, 'yellow');
  assert.equal(state.resetsAt, 9000);
});
