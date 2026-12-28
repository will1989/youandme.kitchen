#!/usr/bin/env node
/**
 * Windows Task Scheduler entry point for the You & Me Kitchen daily social scheduler.
 *
 * It runs the unchanged daily.mjs as a child, keeps its normal output and exit code,
 * and emails zfw1989@gmail.com only when the run fails. Exit code 2 is daily.mjs's
 * expected 'queue exhausted' result and is not a failure. A mail problem is logged
 * but never masks the scheduler's own result and never causes a retry.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildDailyFailureEmail, sanitizeAlertText, sendMail } from './mail-alert.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DAILY_SCRIPT = path.join(ROOT, 'scripts', 'social', 'daily.mjs');
const CHILD_TIMEOUT_MS = 25 * 60 * 1000;
const STDERR_TAIL_CHARS = 12_000;

export function shanghaiDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** 0 = success; 2 = queued season finished (expected, no email); everything else is a failure. */
export function classifyOutcome(outcome = {}) {
  if (outcome.code === 0 && !outcome.signal && !outcome.timedOut) return 'success';
  if (outcome.code === 2 && !outcome.timedOut) return 'queue-exhausted';
  return 'failure';
}

function spawnDailyProcess(args) {
  return new Promise((resolve) => {
    let stderr = '';
    let timedOut = false;
    let settled = false;
    let child;
    try {
      child = spawn(process.execPath, [DAILY_SCRIPT, ...args], {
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
      stderr = `${stderr}${text}`.slice(-STDERR_TAIL_CHARS);
      process.stderr.write(chunk);
    });
    child.on('error', (error) => {
      stderr = `${stderr}\n[spawn error] ${error.stack || error}`.slice(-STDERR_TAIL_CHARS);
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
    fs.appendFileSync(logFile, `[${new Date().toISOString()}] [mail-alert] ${message}\n`);
  } catch {
    // An audit-trail write must never mask the original scheduler failure.
  }
}

export async function runDailyWithAlert({
  args = process.argv.slice(2),
  spawnDaily = () => spawnDailyProcess(args),
  deliver = sendMail,
  now = () => new Date(),
  root = ROOT,
} = {}) {
  const startedAt = now();
  let outcome;
  try {
    outcome = await spawnDaily();
  } catch (error) {
    outcome = { code: null, signal: null, timedOut: false, stderr: error.stack || String(error) };
  }
  const classification = classifyOutcome(outcome);
  if (classification === 'success') return 0;
  if (classification === 'queue-exhausted') return 2;

  const finishedAt = now();
  const date = shanghaiDateKey(startedAt);
  const logFile = path.join(root, 'social', 'logs', `${date}.log`);
  let logText = '';
  let state;
  try {
    logText = fs.readFileSync(logFile, 'utf8');
  } catch {
    // A launch failure can happen before daily.mjs creates its log; stderr and exit code still go out.
  }
  try {
    state = JSON.parse(fs.readFileSync(path.join(root, 'social', 'state.json'), 'utf8'));
  } catch {
    state = null;
  }

  const email = buildDailyFailureEmail({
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
    appendAlertLog(logFile, `failure email sent for ${date} (messageId: ${info?.messageId || 'accepted'})`);
  } catch (error) {
    const safeError = sanitizeAlertText(error.stack || error.message || error).slice(0, 1_500);
    appendAlertLog(logFile, `failure email could NOT be sent: ${safeError}`);
    console.error(`[mail-alert] Could not send failure email: ${error.message || error}`);
  }
  return typeof outcome.code === 'number' && outcome.code !== 0 ? outcome.code : 1;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    process.exitCode = await runDailyWithAlert();
  } catch (error) {
    console.error(`[mail-alert] Wrapper crashed before it could report the scheduler result: ${error.stack || error}`);
    process.exitCode = 1;
  }
}
