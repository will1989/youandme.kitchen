#!/usr/bin/env node
/**
 * Gmail delivery for the You & Me Kitchen daily social scheduler's failure alerts.
 *
 * The app password never lives in this repository. scripts/social/setup-mail-alert.ps1
 * stores it DPAPI-encrypted under the existing %LOCALAPPDATA%\Wokwise\mail-alert.json location for the
 * current Windows user. The scheduler wrapper loads it only after a real failure;
 * a missing or broken mail configuration can never stop the daily job from running.
 *
 * CLI: node scripts/social/mail-alert.mjs --test
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const FAILED_SUBJECT_PREFIX = 'You & Me Kitchen daily scheduling FAILED';
const MAX_EXCERPT_CHARS = 6000;
const COMPLETE_STATUSES = new Set(['scheduled', 'published']);

export function mailAlertConfigPath(env = process.env) {
  if (env.WOKWISE_MAIL_ALERT_CONFIG) return env.WOKWISE_MAIL_ALERT_CONFIG;
  const localAppData = env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  return path.join(localAppData, 'Wokwise', 'mail-alert.json');
}

/** Drop terminal control codes and obvious credential values before putting output in email. */
export function sanitizeAlertText(value) {
  return String(value ?? '')
    .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\b(authorization|proxy-authorization|cookie|set-cookie)\b\s*[:=][^\n]*/gi, '$1: [redacted]')
    .replace(/\b(password|passwd|app password|token|api[_-]?key|secret)\b\s*[:=]\s*[^\s,;]+/gi, '$1: [redacted]')
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [redacted]');
}

function boundedExcerpt(value, limit = MAX_EXCERPT_CHARS) {
  const text = sanitizeAlertText(value).trim();
  if (text.length <= limit) return text;
  return `[...earlier output omitted...]\n${text.slice(-limit)}`;
}

function formatShanghaiTimestamp(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'unknown';
  const shifted = new Date(date.getTime() + 8 * 60 * 60 * 1000).toISOString();
  return `${shifted.slice(0, 10)} ${shifted.slice(11, 19)} +08:00`;
}

function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return 'unknown';
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  return `${Math.floor(totalSeconds / 60)}m ${totalSeconds % 60}s`;
}

/** Show only the episode(s) a human needs to inspect, not the whole state ledger. */
export function summarizeStateForAlert(state) {
  if (!state || typeof state !== 'object' || typeof state.episodes !== 'object' || state.episodes === null) {
    return '(could not read social/state.json)';
  }
  const entries = Object.entries(state.episodes);
  const incomplete = entries.filter(([, entry]) =>
    ['tiktok', 'x'].some((platform) => !COMPLETE_STATUSES.has(entry?.[platform]?.status)),
  );
  const lines = [`lastCompletedRunDate: ${state.lastCompletedRunDate ?? 'none'}`];
  lines.push(`scheduled episodes recorded: ${entries.length - incomplete.length} of ${entries.length}`);
  if (incomplete.length === 0) {
    lines.push('No incomplete episode is recorded in state.');
    return lines.join('\n');
  }
  for (const [slug, entry] of incomplete.slice(0, 5)) {
    const platforms = ['tiktok', 'x']
      .map((platform) => {
        const status = entry?.[platform]?.status ?? 'missing';
        const error = status === 'failed' && entry?.[platform]?.error
          ? ` (${boundedExcerpt(entry[platform].error, 160)})`
          : '';
        return `${platform}=${status}${error}`;
      })
      .join('; ');
    lines.push(`${slug} (episode ${entry?.episode ?? '?'}, ${entry?.scheduledFor ?? 'unscheduled'}): ${platforms}`);
  }
  if (incomplete.length > 5) lines.push(`...and ${incomplete.length - 5} more incomplete episode(s)`);
  return lines.join('\n');
}

export function buildDailyFailureEmail({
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
  if (timedOut) result = `timed out after ${formatDuration(durationMs)}; child was terminated`;
  else if (signal) result = `terminated by signal ${signal}`;
  else if (typeof exitCode === 'number') result = `exited with code ${exitCode}`;
  else result = 'did not exit normally';

  const lines = [
    'You & Me Kitchen daily social scheduling FAILED.',
    '',
    `Date: ${date} (Asia/Shanghai)`,
    `Started: ${formatShanghaiTimestamp(startedAt)}`,
    `Finished: ${formatShanghaiTimestamp(finishedAt)} (${formatDuration(durationMs)} elapsed)`,
    `Result: ${result}`,
    '',
    'State summary (social/state.json)',
    '---------------------------------',
    summarizeStateForAlert(state),
    '',
    `Daily log excerpt${logFile ? ` (${logFile})` : ''}`,
    '-----------------',
    boundedExcerpt(logText) || '(no daily log text was available)',
  ];
  const stderrExcerpt = boundedExcerpt(stderr);
  if (stderrExcerpt) {
    lines.push('', 'Process stderr excerpt', '---------------------', stderrExcerpt);
  }
  lines.push(
    '',
    'No automatic retry was attempted. Check the log and state before running the scheduler again.',
    'Never rebook a platform whose state is already "scheduled" — retry only the failed side.',
  );
  return { subject: `${FAILED_SUBJECT_PREFIX} — ${date}`, text: lines.join('\n') };
}

export function buildTestEmail(now = new Date()) {
  const date = formatShanghaiTimestamp(now).slice(0, 10);
  return {
    subject: `You & Me Kitchen daily scheduling alert test — ${date}`,
    text: [
      'This is a test of the You & Me Kitchen daily social scheduler failure-alert email path.',
      '',
      `Sent: ${formatShanghaiTimestamp(now)}`,
      'If you received this, Gmail delivery from this Windows account works.',
      'No social scheduling action was taken and no failure occurred.',
    ].join('\n'),
  };
}

export function readMailAlertConfig(configPath = mailAlertConfigPath()) {
  if (!fs.existsSync(configPath)) {
    throw new Error(`Mail alert is not configured at ${configPath}. Run pnpm run social:setup-alert first.`);
  }
  let config;
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`Mail alert config could not be read at ${configPath}: ${error.message}`);
  }
  if (
    config?.version !== 1 ||
    typeof config.account !== 'string' ||
    typeof config.recipient !== 'string' ||
    typeof config.passwordDpapi !== 'string'
  ) {
    throw new Error(`Mail alert config at ${configPath} is incomplete. Run pnpm run social:setup-alert again.`);
  }
  return config;
}

/** Decrypt the app password for the current Windows user. It is never written to logs. */
export function decryptMailAlertPassword(config) {
  if (process.platform !== 'win32') throw new Error('Windows DPAPI is required to decrypt the Gmail app password.');
  const script = [
    'Add-Type -AssemblyName System.Security',
    '$in = [Console]::In.ReadToEnd().Trim()',
    '$raw = [Convert]::FromBase64String($in)',
    '$plain = [Text.Encoding]::UTF8.GetString([Security.Cryptography.ProtectedData]::Unprotect($raw, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser))',
    '[Console]::Out.Write($plain)',
  ].join('; ');
  const powershell = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const result = spawnSync(powershell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', script], {
    input: config.passwordDpapi,
    encoding: 'utf8',
    windowsHide: true,
    timeout: 30_000,
  });
  if (result.error || result.status !== 0 || !result.stdout) {
    throw new Error('Could not decrypt the Gmail app password with Windows DPAPI. Run pnpm run social:setup-alert again.');
  }
  return result.stdout.trim();
}

/** Send plain-text mail through Gmail SMTP using the locally stored app password. */
export async function sendMail({ subject, text, configPath = mailAlertConfigPath(), transportFactory }) {
  const config = readMailAlertConfig(configPath);
  const password = decryptMailAlertPassword(config);
  let transport;
  if (transportFactory) {
    transport = transportFactory({ user: config.account, pass: password });
  } else {
    const nodemailer = (await import('nodemailer')).default;
    transport = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: config.account, pass: password },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 30_000,
    });
  }
  try {
    const info = await transport.sendMail({
      from: { name: 'You & Me Kitchen daily scheduler', address: config.account },
      to: config.recipient,
      subject,
      text,
    });
    return { accepted: info.accepted?.length ?? 0, messageId: info.messageId || '', recipient: config.recipient };
  } finally {
    transport.close();
  }
}

async function main() {
  if (process.argv[2] !== '--test') {
    console.error('Usage: node scripts/social/mail-alert.mjs --test');
    process.exitCode = 2;
    return;
  }
  try {
    readMailAlertConfig();
    const { subject, text } = buildTestEmail(new Date());
    const result = await sendMail({ subject, text });
    console.log(`Test email accepted by Gmail for ${result.recipient} (messageId: ${result.messageId || 'none'}).`);
  } catch (error) {
    console.error(`Mail alert test failed: ${error.message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) await main();
