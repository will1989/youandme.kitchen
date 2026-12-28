#!/usr/bin/env node
/**
 * You & Me Kitchen social film renderer.
 *
 *   node scripts/social/render-video.mjs social/episodes/001-tomato-egg.json
 *   node scripts/social/render-video.mjs social/episodes/001-tomato-egg.json --stills
 *   node scripts/social/render-video.mjs social/episodes/001-tomato-egg.json --fps 24 --out social/out/test
 *
 * Everything happens locally: Windows SAPI narration -> trimmed/normalised WAVs -> timeline ->
 * deterministic Chromium frames -> ffmpeg H.264/AAC MP4. No API keys, no network, no paid services.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..', '..');
const VIDEO_CSS = path.join(ROOT, 'social', 'video.css');
const VIDEO_RUNTIME = path.join(ROOT, 'social', 'video-runtime.js');
const TTS_SCRIPT = path.join(ROOT, 'scripts', 'social', 'tts.ps1');
const WINGET_LINKS = 'C:\\Users\\wzf\\AppData\\Local\\Microsoft\\WinGet\\Links';
const FFMPEG = process.env.FFMPEG_PATH || (fs.existsSync(path.join(WINGET_LINKS, 'ffmpeg.exe')) ? path.join(WINGET_LINKS, 'ffmpeg.exe') : 'ffmpeg');
const FFPROBE = process.env.FFPROBE_PATH || (fs.existsSync(path.join(WINGET_LINKS, 'ffprobe.exe')) ? path.join(WINGET_LINKS, 'ffprobe.exe') : 'ffprobe');

const BRAND_SVG = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#AA402A"/><path d="M52 30 37 37" fill="none" stroke="#FFF8EE" stroke-width="4" stroke-linecap="round"/><path d="M10 31c1 13 9 21 21 21 12 0 20-8 21-21Z" fill="#FFF8EE"/><ellipse cx="31" cy="31" rx="21" ry="5" fill="#F3D483"/><path d="M21 22c-4-5 3-7 0-12M32 19c-4-5 3-7 0-12M43 22c-4-5 3-7 0-12" fill="none" stroke="#FFF8EE" stroke-width="2.6" stroke-linecap="round"/></svg>';

function usage() {
  return [
    'Usage: node scripts/social/render-video.mjs <episode.json> [options]',
    '',
    'Options:',
    '  --stills        render one visual still per scene instead of the full video',
    '  --fps <n>       override episode fps (default 30)',
    '  --out <dir>     override output directory (default social/out/<slug>)',
    '  --help          show this help',
  ].join('\n');
}

function parseArgs(argv) {
  const opts = { stills: false, fps: null, out: null, help: false, episode: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--stills') opts.stills = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--fps') opts.fps = Number(argv[++i]);
    else if (a === '--out') opts.out = argv[++i];
    else if (a.startsWith('-')) throw new Error(`Unknown option: ${a}`);
    else if (!opts.episode) opts.episode = a;
    else throw new Error(`Unexpected argument: ${a}`);
  }
  if (opts.fps != null && (!Number.isFinite(opts.fps) || opts.fps < 1 || opts.fps > 60)) throw new Error('--fps must be between 1 and 60');
  return opts;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function formatNumber(n) {
  return Number(n).toFixed(2);
}

function srtTime(seconds) {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(r).padStart(3, '0')}`;
}

function runFfmpeg(args, label) {
  const result = spawnSync(FFMPEG, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
  if (result.error || result.status !== 0) {
    throw new Error(`${label} failed: ${result.error?.message || result.stderr?.slice(-3000) || `exit ${result.status}`}`);
  }
  return result;
}

function probeDuration(file) {
  const result = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file], { encoding: 'utf8', windowsHide: true });
  if (result.error || result.status !== 0) throw new Error(`ffprobe failed for ${file}: ${result.error?.message || result.stderr}`);
  const duration = Number.parseFloat(result.stdout.trim());
  if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Could not read audio duration from ${file}: ${result.stdout}`);
  return duration;
}

function probeStreams(file) {
  const result = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'stream=index,codec_name,codec_type,width,height,r_frame_rate,sample_rate,channels:format=duration,size', '-of', 'json', file], { encoding: 'utf8', windowsHide: true });
  if (result.error || result.status !== 0) throw new Error(`ffprobe failed for ${file}: ${result.error?.message || result.stderr}`);
  return JSON.parse(result.stdout);
}

function writeJson(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n');
}

function validateEpisode(episode, episodePath) {
  if (!episode || typeof episode !== 'object') throw new Error('Episode must be a JSON object');
  if (!episode.slug || !/^[a-z0-9-]+$/.test(episode.slug)) throw new Error('Episode.slug must be kebab-case');
  if (!Array.isArray(episode.scenes) || episode.scenes.length < 2) throw new Error('Episode needs at least 2 scenes');
  const ids = new Set();
  for (const [index, scene] of episode.scenes.entries()) {
    const where = `scene[${index}] (${scene.id || '?'})`;
    if (!scene.id || !/^[a-z0-9-]+$/.test(scene.id)) throw new Error(`${where}: id must be kebab-case`);
    if (ids.has(scene.id)) throw new Error(`${where}: duplicate id`);
    ids.add(scene.id);
    if (!scene.narration?.trim()) throw new Error(`${where}: narration is required`);
    if (!Array.isArray(scene.captions) || !scene.captions.length) throw new Error(`${where}: captions[] is required`);
    if (!Array.isArray(scene.title) || !scene.title.length) throw new Error(`${where}: title[] is required`);
    if (!scene.stage?.emoji) throw new Error(`${where}: stage.emoji is required`);
    if (!['hook', 'step', 'outro'].includes(scene.kind)) throw new Error(`${where}: kind must be hook|step|outro`);
    if (scene.kind === 'step' && (!scene.stage.metric || !scene.stage.metricLabel)) throw new Error(`${where}: step needs stage.metric and stage.metricLabel`);
    if (scene.kind === 'outro' && !scene.url) throw new Error(`${where}: outro needs url`);
    for (const key of ['minDuration', 'tail']) {
      if (scene[key] != null && (!Number.isFinite(scene[key]) || scene[key] < 0)) throw new Error(`${where}: ${key} must be a positive number`);
    }
  }
  if (!episode.scenes.some((s) => s.kind === 'outro')) throw new Error('Episode needs an outro scene');
  console.log(`[social] episode: ${episode.title} (${episodePath})`);
}

async function synthesizeNarrations(episode, workDir, audioDir, rate) {
  fs.mkdirSync(audioDir, { recursive: true });
  const inputJson = path.join(workDir, 'narration-input.json');
  writeJson(inputJson, episode.scenes.map((scene) => ({ id: scene.id, text: scene.narration })));
  const powershell = process.platform === 'win32'
    ? (fs.existsSync('C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe') ? 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe' : 'powershell.exe')
    : 'pwsh';
  console.log(`[social] SAPI narration (${episode.scenes.length} scenes, rate ${rate})`);
  const tts = spawnSync(powershell, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', TTS_SCRIPT, '-InputJson', inputJson, '-OutputDir', audioDir, '-Rate', String(rate)], { stdio: 'inherit', windowsHide: true });
  if (tts.error || tts.status !== 0) throw new Error(`Narration synthesis failed: ${tts.error?.message || `exit ${tts.status}`}`);

  const normalized = [];
  for (const scene of episode.scenes) {
    const raw = path.join(audioDir, `raw-${scene.id}.wav`);
    if (!fs.existsSync(raw)) throw new Error(`TTS output missing: ${raw}`);
    const out = path.join(audioDir, `${scene.id}.wav`);
    // Bring each short clip to a consistent speech level, trim edge silence and make a clean mono 48k stem.
    const filters = [
      'silenceremove=start_periods=1:start_duration=0.03:start_threshold=-46dB:detection=peak',
      'areverse',
      'silenceremove=start_periods=1:start_duration=0.03:start_threshold=-46dB:detection=peak',
      'areverse',
      'loudnorm=I=-16:TP=-1.5:LRA=7',
      'aresample=48000',
    ].join(',');
    try {
      runFfmpeg(['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', filters, '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', out], `audio normalise ${scene.id}`);
    } catch (error) {
      // If a future SAPI voice rejects a filter edge, fall back to level + mono conversion only.
      console.warn(`[social] trim filter failed for ${scene.id}, using plain normalised audio: ${error.message}`);
      runFfmpeg(['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', out], `audio fallback ${scene.id}`);
    }
    const duration = probeDuration(out);
    normalized.push({ id: scene.id, raw, path: out, duration });
    console.log(`[social] voice ${scene.id}: ${duration.toFixed(2)}s`);
  }
  return normalized;
}

function buildTimeline(episode, voices, fps) {
  const scenes = [];
  let cursor = 0;
  for (const [index, scene] of episode.scenes.entries()) {
    const voice = voices[index];
    const lead = Number(scene.lead ?? 0.32);
    const requestedTail = Number(scene.tail ?? 0.65);
    const naturalDuration = lead + voice.duration + requestedTail;
    const duration = Math.max(naturalDuration, Number(scene.minDuration ?? 0));
    const extraHold = duration - naturalDuration;

    const wordWeights = scene.captions.map((text) => (String(text).match(/[\p{L}\p{N}’'-]+/gu) || []).length + 0.65);
    const totalWeight = wordWeights.reduce((a, b) => a + b, 0);
    let accumulated = 0;
    const captions = scene.captions.map((text, ci) => {
      const startRel = ci === 0
        ? 0
        : Math.max(0.08, lead + (accumulated / totalWeight) * voice.duration - 0.06);
      accumulated += wordWeights[ci];
      const endRel = lead + (accumulated / totalWeight) * voice.duration - 0.06;
      return { text, start: startRel, end: endRel };
    });
    // Keep the last phrase on screen through the hold/CTA: never cut to a blank caption bar.
    const last = captions[captions.length - 1];
    last.end = duration;

    const start = cursor;
    cursor += duration;
    scenes.push({
      ...scene,
      index,
      start,
      duration,
      end: cursor,
      lead,
      audioDuration: voice.duration,
      tail: requestedTail + extraHold,
      speechStart: start + lead,
      captions: captions.map((c) => ({
        ...c,
        start: c.start,
        end: c.end,
        absoluteStart: start + c.start,
        absoluteEnd: start + c.end,
      })),
      audioPath: voice.path,
    });
  }
  return { scenes, totalDuration: cursor, fps };
}

function assembleVoiceTrack(timeline, workDir) {
  const inputArgs = timeline.scenes.flatMap((scene) => ['-i', scene.audioPath]);
  const delays = timeline.scenes.map((scene, i) => `[${i}:a]adelay=${Math.round(scene.speechStart * 1000)}:all=1[a${i}]`).join(';');
  const mixInputs = timeline.scenes.map((_, i) => `[a${i}]`).join('');
  // apad keeps the track the full film length after the last spoken word so the CTA can breathe.
  const filter = `${delays};${mixInputs}amix=inputs=${timeline.scenes.length}:normalize=0:dropout_transition=0,apad,atrim=start=0:end=${timeline.totalDuration.toFixed(3)},asetpts=N/SR/TB[out]`;
  const out = path.join(workDir, 'narration-full.wav');
  runFfmpeg(['-hide_banner', '-loglevel', 'error', '-y', ...inputArgs, '-filter_complex', filter, '-map', '[out]', '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', out], 'assembling narration track');
  return out;
}

function renderStage(scene) {
  const stage = scene.stage || {};
  const emoji = escapeHtml(stage.emoji);
  if (scene.kind === 'hook') {
    const stamp = stage.stamp
      ? `<div class="stage-stamp anim" data-delay="0.44" data-dy="-10" data-rot="-2.2" data-dur="0.5" data-bob="2" data-bob-speed="1.05">${escapeHtml(stage.stamp)}</div>`
      : '';
    return `<div class="stage anim" data-delay="0.12" data-dy="46" data-scale="0.97" data-dur="0.72">
      ${stamp}
      <div class="hook-art">
        <span class="hook-emoji anim" data-delay="0.24" data-dy="24" data-scale="0.68" data-ease="back" data-dur="0.84" data-rot="-5" data-bob="9" data-bob-speed="1.35">${emoji}</span>
        <span class="hook-plus anim" data-delay="0.32" data-dy="18" data-scale="0.72" data-ease="back" data-dur="0.55">+</span>
        <span class="hook-emoji two anim" data-delay="0.28" data-dy="24" data-scale="0.68" data-ease="back" data-dur="0.84" data-rot="5" data-bob="8" data-bob-speed="1.22" data-phase="1.4">${escapeHtml(stage.emoji2 || '')}</span>
      </div>
    </div>`;
  }
  if (scene.kind === 'outro') {
    return `<div class="stage anim" data-delay="0.12" data-dy="46" data-scale="0.97" data-dur="0.72">
      <div class="recipe-emoji anim" data-delay="0.24" data-dy="20" data-scale="0.72" data-ease="back" data-dur="0.78" data-bob="6" data-bob-speed="1.15">${emoji}</div>
      <div class="recipe-copy">
        <div class="recipe-overline anim" data-delay="0.26" data-dy="16" data-dur="0.5">THE RECIPE</div>
        <div class="recipe-name anim" data-delay="0.30" data-dy="24" data-dur="0.56">${escapeHtml(stage.recipe || '')}</div>
        <div class="recipe-meta anim" data-delay="0.38" data-dy="16" data-dur="0.5">${escapeHtml(stage.meta || '')}</div>
      </div>
      <div class="recipe-arrow anim" data-delay="0.44" data-dy="16" data-scale="0.7" data-ease="back" data-dur="0.52">→</div>
    </div>`;
  }
  const metricSize = Math.min(220, Math.max(60, Number(stage.metricSize) || 116));
  return `<div class="stage anim" data-delay="0.12" data-dy="46" data-scale="0.97" data-dur="0.72">
    <div class="art-wrap">
      <span class="art-emoji anim" data-delay="0.24" data-dy="24" data-scale="0.66" data-ease="back" data-dur="0.84" data-rot="-3" data-bob="8" data-bob-speed="1.3">${emoji}</span>
    </div>
    <div class="stage-copy">
      <div class="metric anim" data-delay="0.28" data-dy="34" data-dur="0.64" style="font-size:${metricSize}px">${escapeHtml(stage.metric || '')}</div>
      <div class="metric-label anim" data-delay="0.36" data-dy="22" data-dur="0.5">${escapeHtml(stage.metricLabel || '')}</div>
      <div class="metric-note anim" data-delay="0.46" data-dy="18" data-dur="0.5">${escapeHtml(stage.metricNote || '')}</div>
    </div>
  </div>`;
}

function renderScene(scene, totalScenes, episode) {
  const kind = scene.kind;
  const accent = scene.accent || 'warm';
  const size = Number(scene.titleSize) || 126;
  const lines = scene.title.map((line, i) => (
    `<span class="title-line anim${line.em ? ' is-em' : ''}" data-delay="${formatNumber(0.04 + i * 0.07)}" data-dy="54" data-dur="0.58">${escapeHtml(line.text)}</span>`
  )).join('\n');
  const subtitle = scene.subtitle
    ? `<p class="subtitle anim" data-delay="0.24" data-dy="26" data-dur="0.5">${escapeHtml(scene.subtitle)}</p>`
    : '';
  const outroCta = kind === 'outro'
    ? `<div class="outro-cta">
        <div class="url anim" data-delay="0.38" data-dy="34" data-dur="0.58">${escapeHtml(scene.url)}
          <span class="url-arrow anim" data-delay="0.50" data-dy="0" data-dx="-16" data-dur="0.5">↗</span>
        </div>
        <div class="url-note anim" data-delay="0.48" data-dy="20" data-dur="0.5">${escapeHtml(scene.urlNote || '')}</div>
      </div>`
    : '';
  const captions = scene.captions.map((c) => `<div class="caption-chunk" data-i="${scene.index}-${c.index}">${escapeHtml(c.text)}</div>`).join('\n');
  const serial = String(scene.index + 1).padStart(2, '0');
  const total = String(totalScenes).padStart(2, '0');
  const shortLabel = String(episode.shortTitle || episode.recipe || episode.slug).toUpperCase();
  const episodeNumber = String(episode.episode ?? 1).padStart(2, '0');

  return `<section class="scene scene--${kind}" data-scene="${escapeHtml(scene.id)}" data-kind="${kind}" data-accent="${escapeHtml(accent)}">
    <div class="dots"></div>
    <div class="arc arc-a" data-drift="20" data-drift-speed="0.2" data-phase="0.4"></div>
    <div class="arc arc-b" data-drift="13" data-drift-speed="0.16" data-phase="${formatNumber(1.3 + scene.index)}"></div>
    <header class="topbar">
      <div class="brand">${BRAND_SVG}<div><div class="brand-name">You &amp; Me Kitchen</div><div class="brand-tag">CHINESE COOKING, MADE CLEAR</div></div></div>
      <div class="scene-index">${serial} / ${total}</div>
    </header>
    <div class="story">
      <div class="kicker anim" data-delay="0" data-dy="24" data-dur="0.44">${escapeHtml(scene.kicker || '')}</div>
      <h1 class="title" style="font-size:${size}px">${lines}</h1>
      ${subtitle}
    </div>
    ${renderStage(scene)}
    ${outroCta}
    <div class="captions"><div class="caption-panel">${captions}</div></div>
    <footer class="footerline">
      <span><span class="f-url">youandme.pub</span><span class="f-dot">•</span>FREE RECIPE</span>
      <span class="f-right">EP. ${episodeNumber} — ${escapeHtml(shortLabel)}</span>
    </footer>
  </section>`;
}

function buildHtml(episode, timeline, fps) {
  const css = fs.readFileSync(VIDEO_CSS, 'utf8');
  const runtime = fs.readFileSync(VIDEO_RUNTIME, 'utf8').replace(/<\/script/gi, '<\\/script');
  const browserTimeline = {
    total: timeline.totalDuration,
    fps,
    scenes: timeline.scenes.map((scene) => ({
      id: scene.id,
      start: scene.start,
      duration: scene.duration,
      captions: scene.captions.map((c) => ({ start: c.start, end: c.end })),
    })),
  };
  const scenesHtml = timeline.scenes.map((scene) => {
    scene.captions = scene.captions.map((c, i) => ({ ...c, index: i }));
    return renderScene(scene, timeline.scenes.length, episode);
  }).join('\n');
  // renderScene annotates captions with indexes for debugging; timeline JSON carries only times.
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1080, initial-scale=1">
<title>${escapeHtml(episode.title)}</title>
<style>
${css}
</style>
</head>
<body>
<div id="deck">${scenesHtml}</div>
<script>window.__WOKWISE_TL__ = ${JSON.stringify(browserTimeline).replace(/</g, '\\u003c')};</script>
<script>
${runtime}
</script>
</body>
</html>`;
}

function writeSrt(timeline, file) {
  const lines = [];
  let index = 1;
  for (const scene of timeline.scenes) {
    for (const c of scene.captions) {
      lines.push(String(index++));
      lines.push(`${srtTime(c.absoluteStart)} --> ${srtTime(c.absoluteEnd)}`);
      lines.push(c.text);
      lines.push('');
    }
  }
  fs.writeFileSync(file, lines.join('\n'));
}

async function captureFrames(page, totalDuration, fps, silentPath) {
  const totalFrames = Math.max(1, Math.ceil(totalDuration * fps - 1e-6));
  const ff = spawn(FFMPEG, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
    silentPath,
  ], { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
  let err = '';
  ff.stderr.setEncoding('utf8');
  ff.stderr.on('data', (chunk) => { err = (err + chunk).slice(-12000); });
  const done = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (code) => code === 0 ? resolve() : reject(new Error(`video encode failed (exit ${code}): ${err.slice(-2500)}`)));
  });
  const started = Date.now();
  for (let i = 0; i < totalFrames; i++) {
    const t = i / fps;
    await page.evaluate((seconds) => window.renderAt(seconds), t);
    const frame = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(frame)) await once(ff.stdin, 'drain');
    if (i % 60 === 0 || i === totalFrames - 1) {
      console.log(`[social] frame ${i + 1}/${totalFrames} · ${((Date.now() - started) / 1000).toFixed(1)}s`);
    }
  }
  ff.stdin.end();
  await done;
  return totalFrames;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { console.log(usage()); return; }
  if (!opts.episode) { console.error(usage()); process.exitCode = 1; return; }

  const episodePath = path.resolve(process.cwd(), opts.episode);
  if (!fs.existsSync(episodePath)) throw new Error(`Episode file not found: ${episodePath}`);
  const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
  validateEpisode(episode, episodePath);
  const fps = opts.fps || Number(episode.fps) || 30;
  const rate = Number(episode.rate ?? 1);
  const outDir = opts.out ? path.resolve(process.cwd(), opts.out) : path.join(ROOT, 'social', 'out', episode.slug);
  const workDir = path.join(outDir, 'work');
  const audioDir = path.join(workDir, 'tts');
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(workDir, { recursive: true });

  const voices = await synthesizeNarrations(episode, workDir, audioDir, rate);
  const timeline = buildTimeline(episode, voices, fps);
  console.log(`[social] timeline: ${timeline.totalDuration.toFixed(2)}s · ${timeline.scenes.length} scenes · ${fps}fps`);
  for (const s of timeline.scenes) {
    console.log(`[social]   ${String(s.index + 1).padStart(2, '0')} ${s.id}: ${s.start.toFixed(2)}→${s.end.toFixed(2)} (${s.duration.toFixed(2)}s, voice ${s.audioDuration.toFixed(2)}s)`);
  }

  const voiceTrack = assembleVoiceTrack(timeline, workDir);
  const html = buildHtml(episode, timeline, fps);
  const htmlPath = path.join(workDir, 'deck.html');
  fs.writeFileSync(htmlPath, html);
  writeSrt(timeline, path.join(outDir, 'captions.srt'));
  const meta = {
    slug: episode.slug,
    title: episode.title,
    recipeUrl: episode.recipeUrl || episode.posts?.x?.match(/https?:\/\/\S+/)?.[0] || null,
    fps,
    duration: Number(timeline.totalDuration.toFixed(3)),
    dimensions: { width: 1080, height: 1920 },
    narration: { engine: 'Windows SAPI', voice: 'Microsoft Zira Desktop', rate },
    posts: episode.posts || null,
    scenes: timeline.scenes.map((s) => ({
      id: s.id, kind: s.kind, start: Number(s.start.toFixed(3)), duration: Number(s.duration.toFixed(3)),
      narration: s.narration,
      captions: s.captions.map((c) => ({ text: c.text, start: Number(c.absoluteStart.toFixed(3)), end: Number(c.absoluteEnd.toFixed(3)) })),
    })),
  };
  writeJson(path.join(outDir, 'meta.json'), meta);

  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--hide-scrollbars', '--force-color-profile=srgb', '--disable-lcd-text', '--font-render-hinting=none'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (error) => console.error('[social] page error:', error.message));
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => window.__WOKWISE_READY__ === true);

    if (opts.stills) {
      const stillsDir = path.join(outDir, 'stills');
      fs.rmSync(stillsDir, { recursive: true, force: true });
      fs.mkdirSync(stillsDir, { recursive: true });
      for (const scene of timeline.scenes) {
        const when = scene.start + Math.min(scene.duration - 0.35, scene.lead + scene.audioDuration * 0.62);
        await page.evaluate((seconds) => window.renderAt(seconds), when);
        const shot = await page.screenshot({ type: 'jpeg', quality: 94 });
        const file = path.join(stillsDir, `${String(scene.index + 1).padStart(2, '0')}-${scene.id}.jpg`);
        fs.writeFileSync(file, shot);
        console.log(`[social] still ${file} @ ${when.toFixed(2)}s`);
      }
      console.log(`[social] stills ready → ${stillsDir}`);
      return;
    }

    const silentPath = path.join(workDir, 'silent.mp4');
    console.log('[social] rendering frames…');
    const frames = await captureFrames(page, timeline.totalDuration, fps, silentPath);
    console.log('[social] muxing audio…');
    const finalPath = path.join(outDir, 'final.mp4');
    runFfmpeg([
      '-hide_banner', '-loglevel', 'error', '-y',
      '-i', silentPath, '-i', voiceTrack,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
      '-movflags', '+faststart', '-shortest', finalPath,
    ], 'muxing final video');
    const info = probeStreams(finalPath);
    const bytes = fs.statSync(finalPath).size;
    meta.final = {
      file: path.relative(ROOT, finalPath).replaceAll('\\', '/'),
      frames,
      bytes,
      video: info.streams?.find((s) => s.codec_type === 'video') || null,
      audio: info.streams?.find((s) => s.codec_type === 'audio') || null,
      containerDuration: info.format?.duration || null,
    };
    writeJson(path.join(outDir, 'meta.json'), meta);
    console.log(`[social] done → ${finalPath} (${(bytes / 1024 / 1024).toFixed(2)} MiB, ${frames} frames, ${meta.duration}s)`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(`[social] ERROR: ${error.stack || error.message || error}`);
  process.exitCode = 1;
});
