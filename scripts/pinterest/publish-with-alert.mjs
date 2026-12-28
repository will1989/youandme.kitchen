#!/usr/bin/env node
/**
 * Windows Task Scheduler entry point for the You & Me Kitchen Pinterest publisher.
 *
 * Runs publish.mjs as a child and preserves its exit code: 0 = success / not due,
 * 2 = all recipe pins have been handled (expected, silent), anything else = failure.
 * Only an actual failure triggers the existing Gmail alert path. A mail problem
 * is written to the local log but never masks the publisher's result.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sendMail, sanitizeAlertText } from '../social/mail-alert.mjs';
import { dateKey } from './lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLISH_SCRIPT = path.join(ROOT, 'scripts', 'pinterest', 'publish.mjs');
const CHILD_TIMEOUT_MS = 20 * 60 * 1000;
const STDERR_TAIL_CHARS = 12_000;
const EXCERPT_CHARS = 6_000;

export const PINTEREST_FAILED_SUBJECT_PREFIX = 'You & Me Kitchen Pinterest scheduling FAILED';

export function classifyOutcome(outcome = {}) {
  if (outcome.code === 0 && !outcome.signal && !outcome.timedOut) return 'success';
  if (outcome.code === 2 && !outcome.signal && !outcome.timedOut) return 'queue-exhausted';
  return 'failure';
}

function spawnPublishProcess(args) {
  return new Promise((resolve) => {
    let stderr = '';
    let timedOut = false;
    let settled = false;
    let child;
    try {
      child = spawn(process.execPath, [PUBLISH_SCRIPT, ...args], {
        cwd: ROOT,
        stdio: ['ignore', 'inherit', 'pipe'],
        windowsHide: true,
      });
    } catch (error) {
      resolve({ code: null, signal: null, timedOut: false, stderr: error.stack || String(error) });
      return;
    }
    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill();
      const hardKill = setTimeout(() => child.kill('SIGKILL'), 5_000);
      hardKill.unref?.();
    }, CHILD_TIMEOUT_MS);
    timeout.unref?.();
    child.stderr?.on('data', (chunk) => {
      const text = chunk.toString();
      stderr = (stderr + text).slice(-STDERR_TAIL_CHARS);
      process.stderr.write(chunk);
    });
    child.on('error', (error) => {
      stderr = (stderr + '\n[spawn error] ' + (error.stack || error)).slice(-STDERR_TAIL_CHARS);
    });
    child.on('close', (code, signal) => {
      clearTimeout(timeout);
      if (settled) return;
      settled = true;
      resolve({ code, signal, timedOut, stderr });
    });
  });
}

function appendAlertLog(logFile, message) {
  try {
    fs.mkdirSync(path.dirname(logFile), { recursive: true });
    fs.appendFileSync(logFile, '[' + new Date().toISOString() + '] [mail-alert] ' + message + '\n');
  } catch {
    // An audit-trail write must never mask the original scheduler failure.
  }
}

function excerpt(value, limit = EXCERPT_CHARS) {
  const text = sanitizeAlertText(value).trim();
  if (text.length <= limit) return text;
  return '[...earlier output omitted...]\n' + text.slice(-limit);
}

function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return 'unknown';
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return seconds + 's';
  return Math.floor(seconds / 60) + 'm ' + (seconds % 60) + 's';
}

export function summarizePinterestState(state) {
  if (!state || typeof state !== 'object' || typeof state.pins !== 'object' || state.pins === null) {
    return '(could not read pinterest/state.json)';
  }
  const entries = Object.entries(state.pins);
  const published = entries.filter(([, entry]) => entry?.status === 'published');
  const lines = [
    'lastCompletedRunDate: ' + (state.lastCompletedRunDate ?? 'none'),
    'published pins recorded: ' + published.length,
  ];
  if (state.pending) {
    lines.push('pending pin awaiting manual review: ' + (state.pending.pinId || 'unknown') + ' (started ' + (state.pending.startedAt || 'unknown') + ')');
    lines.push('A pending pin is checked on the board, never re-clicked automatically.');
  }
  return lines.join('\n');
}

export function buildPinterestFailureEmail({
  date,
  startedAt,
  finishedAt,
  exitCode,
  signal,
  timedOut = false,
  durationMs,
  logText = '',
  logFile,
  stderr = '',
  state,
}) {
  let result;
  if (timedOut) result = 'timed out after ' + formatDuration(durationMs) + '; child was terminated';
  else if (signal) result = 'terminated by signal ' + signal;
  else if (typeof exitCode === 'number') result = 'exited with code ' + exitCode;
  else result = 'did not exit normally';
  const lines = [
    'You & Me Kitchen Pinterest recipe scheduling FAILED.',
    '',
    'Date: ' + date + ' (Asia/Shanghai)',
    'Started: ' + (startedAt instanceof Date ? startedAt.toISOString() : String(startedAt)),
    'Finished: ' + (finishedAt instanceof Date ? finishedAt.toISOString() : String(finishedAt)) + ' (' + formatDuration(durationMs) + ' elapsed)',
    'Result: ' + result,
    '',
    'State summary (pinterest/state.json)',
    '------------------------------------',
    summarizePinterestState(state),
    '',
    'Publishing log excerpt' + (logFile ? ' (' + logFile + ')' : ''),
    '---------------------',
    excerpt(logText) || '(no publishing log text was available)',
  ];
  const stderrExcerpt = excerpt(stderr);
  if (stderrExcerpt) lines.push('', 'Process stderr excerpt', '---------------------', stderrExcerpt);
  lines.push(
    '',
    'No automatic retry was attempted. Check the log and state before running again.',
    'Never re-click Publish after an uncertain result: the next run only checks the board for a pending pin, then stops so it cannot double-post.',
  );
  return { subject: PINTEREST_FAILED_SUBJECT_PREFIX + ' — ' + date, text: lines.join('\n') };
}

export async function runPinterestWithAlert({
  args = process.argv.slice(2),
  spawnPublish = () => spawnPublishProcess(args),
  deliver = sendMail,
  now = () => new Date(),
  root = ROOT,
} = {}) {
  const startedAt = now();
  let outcome;
  try {
    outcome = await spawnPublish();
  } catch (error) {
    outcome = { code: null, signal: null, timedOut: false, stderr: error.stack || String(error) };
  }
  const classification = classifyOutcome(outcome);
  if (classification === 'success') return 0;
  if (classification === 'queue-exhausted') return 2;
  const finishedAt = now();
  const date = dateKey(startedAt);
  const logFile = path.join(root, 'pinterest', 'logs', date + '.log');
  let logText = '';
  let state;
  try { logText = fs.readFileSync(logFile, 'utf8'); } catch {}
  try { state = JSON.parse(fs.readFileSync(path.join(root, 'pinterest', 'state.json'), 'utf8')); } catch {}
  const email = buildPinterestFailureEmail({
    date,
    startedAt,
    finishedAt,
    exitCode: outcome.code,
    signal: outcome.signal,
    timedOut: outcome.timedOut,
    durationMs: finishedAt.getTime() - startedAt.getTime(),
    logText,
    logFile: path.relative(root, logFile).split(path.sep).join('/'),
    stderr: outcome.stderr || '',
    state,
  });
  try {
    const info = await deliver(email);
    appendAlertLog(logFile, 'failure email sent for ' + date + ' (messageId: ' + (info?.messageId || 'accepted') + ')');
  } catch (error) {
    const safeError = sanitizeAlertText(error.stack || error.message || error).slice(0, 1_500);
    appendAlertLog(logFile, 'failure email could NOT be sent: ' + safeError);
    console.error('[mail-alert] Could not send Pinterest failure email: ' + (error.message || error));
  }
  return typeof outcome.code === 'number' && outcome.code !== 0 ? outcome.code : 1;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    process.exitCode = await runPinterestWithAlert();
  } catch (error) {
    console.error('[mail-alert] Pinterest wrapper crashed before it could report the result: ' + (error.stack || error));
    process.exitCode = 1;
  }
}
