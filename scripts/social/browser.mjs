/**
 * Tiny adapter around the local huashu-chrome MCP bridge.
 *
 * The daily poster intentionally uses the already signed-in Edge profile via
 * huashu-chrome instead of storing cookies or API keys. If the bridge is not
 * running, the huashu CLI starts it. Nothing is submitted unless the caller
 * explicitly clicks a publish button.
 */
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Resolve the pinned repo dependency, not npm's disposable npx cache: that
// cache was evicted on 2026-12-23 and made the daily task fail before logging.
export const HUASHU_HOME =
  process.env.HUASHU_CHROME_HOME ||
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'node_modules', 'huashu-chrome');

// pnpm exposes huashu-chrome as a junction; Node's createRequire must use its
// real path to see the sibling @modelcontextprotocol/sdk dependency.
const requireFromHuashu = createRequire(path.join(realpathSync(HUASHU_HOME), 'package.json'));
const { Client } = await import(pathToFileURL(requireFromHuashu.resolve('@modelcontextprotocol/sdk/client/index.js')).href);
const { StdioClientTransport } = await import(
  pathToFileURL(requireFromHuashu.resolve('@modelcontextprotocol/sdk/client/stdio.js')).href
);

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function openBrowser() {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['src/cli.js', 'mcp', '--client', 'wokwise-daily'],
    cwd: HUASHU_HOME,
    stderr: 'ignore',
  });
  const client = new Client({ name: 'wokwise-daily-poster', version: '1.0.0' });
  await client.connect(transport);

  async function call(name, args = {}) {
    const response = await client.callTool({ name, arguments: args });
    const text = (response.content ?? [])
      .filter((part) => part.type === 'text')
      .map((part) => part.text ?? '')
      .join('\n');
    if (response.isError) throw new Error(`${name} failed: ${text.slice(0, 500)}`);
    return text;
  }

  async function evaluate(tabId, expression) {
    // Always transport the result as a JSON string. Objects returned directly
    // by the bridge are pretty-printed, while this stays on one parseable line.
    const wrapped = (
      await call('eval', { tabId, expr: `JSON.stringify((${expression}))`, maxLength: 200000 })
    ).trim();
    const match = wrapped.match(/<page-content[^>]*>\s*([\s\S]*?)\s*<\/page-content>/);
    const content = (match ? match[1] : wrapped).trim();
    // The bridge occasionally appends a localized hint after the value.
    const raw = content.split(/\r?\n/)[0].trim();
    let value;
    try {
      value = JSON.parse(raw);
    } catch {
      throw new Error(`Unexpected eval response: ${raw.slice(0, 300)}`);
    }
    // The bridge may quote a string result once more (and expressions such as
    // JSON.stringify(...) return JSON inside that string). Unwrap until the
    // value is a plain string, primitive, or object.
    for (let depth = 0; depth < 4 && typeof value === 'string'; depth += 1) {
      const trimmed = value.trim();
      if (!/^(?:["[{]|-?\d|true$|false$|null$)/.test(trimmed)) break;
      try {
        value = JSON.parse(trimmed);
      } catch {
        break;
      }
    }
    return value;
  }

  async function waitUntil(tabId, predicate, label, timeoutMs = 45_000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      try {
        if (await evaluate(tabId, predicate)) return;
      } catch {
        // Navigation can briefly destroy the execution context; keep polling.
      }
      await sleep(1000);
    }
    throw new Error(`Timed out waiting for ${label}`);
  }

  async function screenshot(tabId, savePath) {
    return call('screenshot', { tabId, savePath, full: false });
  }

  async function closeTabs(tabIds) {
    for (const tabId of tabIds) {
      try {
        await call('tabs', { action: 'close', tabId });
      } catch {
        // A tab may already be gone; never let cleanup hide the real result.
      }
    }
  }

  return { call, evaluate, waitUntil, screenshot, closeTabs, close: () => client.close() };
}
