#!/usr/bin/env node
/**
 * You & Me Kitchen daily social scheduler.
 *
 * One run claims the next unscheduled episode in the season, renders it when
 * needed, then schedules it one day ahead in TikTok Studio and X using the
 * per-platform times in queue.json (Asia/Shanghai). State is committed after
 * each platform call, so a retry never duplicates an already scheduled post.
 *
 * Usage:
 *   node scripts/social/daily.mjs            # run one daily job
 *   node scripts/social/daily.mjs --plan     # explain what the next run would do
 *   node scripts/social/daily.mjs --force-render
 *   node scripts/social/daily.mjs --today=2026-12-18 --plan
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './browser.mjs';
import { scheduleTikTok, scheduleX } from './publishers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const queuePath = path.join(root, 'social', 'queue.json');
const statePath = path.join(root, 'social', 'state.json');
const logDir = path.join(root, 'social', 'logs');
const TIME_ZONE = 'Asia/Shanghai';

const args = process.argv.slice(2);
const planOnly = args.includes('--plan');
const forceRender = args.includes('--force-render');
const todayArg = args.find((arg) => arg.startsWith('--today='))?.slice('--today='.length);
const nowArg = args.find((arg) => arg.startsWith('--now='))?.slice('--now='.length);
const now = nowArg ? new Date(nowArg) : new Date();
if (Number.isNaN(now.getTime())) throw new Error('Invalid --now value');

function dateKey(date = now) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function addDays(key, count) {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJson(file, value) {
  const temp = `${file}.tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`);
  fs.renameSync(temp, file);
}

fs.mkdirSync(logDir, { recursive: true });
const logFile = path.join(logDir, `${dateKey()}.log`);
function log(message) {
  const line = `[${new Date().toISOString()}] ${message}`;
  console.log(line);
  fs.appendFileSync(logFile, `${line}\n`);
}

const today = todayArg || dateKey();
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error(`Invalid today: ${today}`);

const queue = readJson(queuePath, null);
if (!queue?.episodes?.length) throw new Error(`Missing or empty ${queuePath}`);
const state = readJson(statePath, {
  version: 1,
  timezone: TIME_ZONE,
  tiktokTime: '08:00',
  xTime: '04:00',
  lastCompletedRunDate: null,
  episodes: {},
});
if (!state.episodes) state.episodes = {};
const tiktokTime = queue.tiktokTime || state.tiktokTime || '08:00';
const xTime = queue.xTime || state.xTime || '04:00';

function platformDone(entry, platform) {
  return Boolean(entry?.[platform] && ['scheduled', 'published'].includes(entry[platform].status));
}
function entryDone(entry) {
  return platformDone(entry, 'tiktok') && platformDone(entry, 'x');
}

const partial = queue.episodes.find((item) => state.episodes[item.slug] && !entryDone(state.episodes[item.slug]));
const nextNew = queue.episodes.find((item) => !state.episodes[item.slug]);
const chosen = partial || nextNew;

if (!chosen) {
  log('QUEUE EXHAUSTED — all episodes in social/queue.json are scheduled. Add more episodes before the next daily run.');
  process.exitCode = 2;
} else {
  let entry = state.episodes[chosen.slug];
  if (!entry) {
    const maxExisting = Object.values(state.episodes)
      .map((item) => item.scheduledFor)
      .filter(Boolean)
      .sort()
      .at(-1);
    const earliest = addDays(today, 1);
    const scheduledFor = maxExisting && addDays(maxExisting, 1) > earliest ? addDays(maxExisting, 1) : earliest;
    entry = {
      episode: chosen.episode,
      title: chosen.title,
      scheduledFor,
      tiktok: { status: 'pending', date: scheduledFor, time: tiktokTime },
      x: { status: 'pending', date: scheduledFor, time: xTime },
    };
    state.episodes[chosen.slug] = entry;
  }

  const outputDir = path.join(root, 'social', 'out', chosen.slug);
  const finalFile = path.join(outputDir, 'final.mp4');
  const sourceFile = path.join(root, chosen.file);
  const renderer = path.join(root, 'scripts', 'social', 'render-video.mjs');
  const mustRender =
    forceRender ||
    !fs.existsSync(finalFile) ||
    fs.statSync(finalFile).size < 500_000 ||
    fs.statSync(finalFile).mtimeMs < fs.statSync(sourceFile).mtimeMs ||
    fs.statSync(finalFile).mtimeMs < fs.statSync(renderer).mtimeMs;

  log(`Next: episode ${chosen.episode} “${chosen.title}” (${chosen.slug}) → ${entry.scheduledFor}`);
  log(`Platforms: TikTok ${entry.tiktok?.status || 'pending'} @ ${tiktokTime}; X ${entry.x?.status || 'pending'} @ ${xTime}`);
  if (planOnly) {
    log(`Plan only: render=${mustRender}, video=${finalFile}`);
  } else {
    try {
      if (state.lastCompletedRunDate === today && !partial) {
        log(`Already completed a daily run for ${today}; nothing to do.`);
      } else {
        if (mustRender) {
          log(`Rendering ${sourceFile} → ${finalFile}`);
          const render = spawnSync(process.execPath, [renderer, sourceFile], {
            cwd: root,
            stdio: 'inherit',
            encoding: 'utf8',
            timeout: 15 * 60_000,
          });
          if (render.status !== 0) throw new Error(`Renderer exited with ${render.status}`);
          if (!fs.existsSync(finalFile) || fs.statSync(finalFile).size < 500_000) {
            throw new Error(`Renderer did not create a usable video: ${finalFile}`);
          }
          log(`Rendered ${finalFile} (${fs.statSync(finalFile).size} bytes)`);
        } else {
          log(`Using existing video ${finalFile}`);
        }

        writeJson(statePath, state);
        const episode = JSON.parse(fs.readFileSync(sourceFile, 'utf8'));
        if (episode.slug !== chosen.slug) throw new Error(`Queue/JSON slug mismatch: ${episode.slug} vs ${chosen.slug}`);

        // Keep every external call inside one browser session; on failure the
        // finally block closes the MCP transport but never hides the error.
        const browser = await openBrowser();
        try {
          if (!platformDone(entry, 'tiktok')) {
            try {
              const result = await scheduleTikTok(browser, {
                videoPath: finalFile,
                caption: episode.posts.tiktok,
                date: entry.tiktok.date,
                time: tiktokTime,
                log,
              });
              entry.tiktok = { status: 'scheduled', date: entry.tiktok.date, time: tiktokTime, confirmation: result?.scheduledFor || 'confirmed' };
              writeJson(statePath, state);
            } catch (error) {
              entry.tiktok = { ...entry.tiktok, status: 'failed', error: String(error.message || error).slice(0, 500) };
              writeJson(statePath, state);
              throw error;
            }
          } else {
            log('[tiktok] already scheduled; skipping');
          }
          if (!platformDone(entry, 'x')) {
            try {
              const result = await scheduleX(browser, {
                text: episode.posts.x,
                date: entry.x.date,
                time: xTime,
                log,
              });
              entry.x = { status: 'scheduled', date: entry.x.date, time: xTime, confirmation: result?.indicator || 'confirmed' };
              writeJson(statePath, state);
            } catch (error) {
              entry.x = { ...entry.x, status: 'failed', error: String(error.message || error).slice(0, 500) };
              writeJson(statePath, state);
              throw error;
            }
          } else {
            log('[x] already scheduled; skipping');
          }
        } finally {
          await browser.close();
        }
        if (!entryDone(entry)) throw new Error('Daily run ended with an incomplete episode');
        state.lastCompletedRunDate = today;
        entry.completedRunDate = today;
        writeJson(statePath, state);
        log(`DONE episode ${chosen.episode}: TikTok ${entry.tiktok.date} ${tiktokTime} GMT+8 · X ${entry.x.date} ${xTime} GMT+8`);
      }
    } catch (error) {
      log(`FAILED episode ${chosen.episode}: ${error.stack || error}`);
      process.exitCode = 1;
    }
  }
}
