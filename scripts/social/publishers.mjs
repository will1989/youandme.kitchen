/**
 * Native scheduling through the signed-in accounts in the local Edge profile.
 *
 * There are no platform API keys and no cookies are copied into the repository.
 * huashu-chrome drives the already-open browser. Each publisher creates and
 * cleans up its own background tab and verifies the native scheduled entry.
 */
import fs from 'node:fs';
import path from 'node:path';
import { sleep } from './browser.mjs';
import { xCharacterCount } from './links.mjs';

const WEEKDAYS_ZH = ['日', '一', '二', '三', '四', '五', '六'];

function tabIdFrom(result) {
  const match = result.match(/\[(\d+)\]/);
  if (!match) throw new Error(`Could not read a tab id from: ${result.slice(0, 300)}`);
  return Number(match[1]);
}

function compact(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

/** TikTok's time picker labels are zero-padded (for example "Hours 08"). */
export function timeOptionLabel(kind, value) {
  return `${kind} ${String(value).padStart(2, '0')}`;
}

/** TikTok's content manager drops the leading zero from the hour (for example "8:00"). */
export function tiktokClockLabel(time) {
  const [hour, minute] = time.split(':');
  return `${Number(hour)}:${minute}`;
}

/** X's new calendar exposes each day as an aria-label such as 2026年12月23日星期三. */
export function xCalendarLabel(date) {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = WEEKDAYS_ZH[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${year}年${month}月${day}日星期${weekday}`;
}

/** Schedule one video in TikTok Studio for a date and time in Asia/Shanghai. */
export async function scheduleTikTok(browser, { videoPath, caption, date, time, log = console.log }) {
  if (!fs.existsSync(videoPath)) throw new Error(`Video not found: ${videoPath}`);
  const absoluteVideo = path.resolve(videoPath);
  const created = await browser.call('tabs', {
    action: 'new',
    url: 'https://www.tiktok.com/tiktokstudio/upload?lang=en',
    label: `You & Me Kitchen TikTok ${date} ${time}`
  });
  const tabId = tabIdFrom(created);

  try {
    log(`[tiktok] tab ${tabId}; waiting for the uploader`);
    await browser.waitUntil(
      tabId,
      `!!document.querySelector('input[type=file]') && document.readyState === 'complete'`,
      'TikTok uploader',
      60_000,
    );
    // A previous failed run can leave an unsaved editor draft. TikTok then
    // shows a resume prompt that swallows file uploads until it is dismissed.
    await sleep(1500);
    const staleDraft = await browser.evaluate(
      tabId,
      `(() => {
        if (!document.body.innerText.includes('过往编辑') && !/unsaved/i.test(document.body.innerText)) return 'none';
        const discard = [...document.querySelectorAll('button')]
          .find((button) => ['放弃', 'Discard'].includes(button.innerText.trim()));
        if (!discard) return 'prompt-without-discard';
        discard.click();
        return 'discarded';
      })()`,
    );
    if (staleDraft === 'discarded') {
      log('[tiktok] discarded an unsaved draft left by an earlier attempt');
      await sleep(1500);
    } else if (staleDraft !== 'none') {
      throw new Error(`TikTok unsaved-draft prompt could not be dismissed: ${staleDraft}`);
    }
    await browser.call('upload', { tabId, path: absoluteVideo });
    log(`[tiktok] uploaded ${path.basename(absoluteVideo)}; waiting for processing`);
    const captionJson = JSON.stringify(caption);
    // Uploading re-renders the editor a few times. Wait for the editor to
    // settle, then verify the caption; retry if Draft.js drops the paste.
    let enteredCaption = '';
    // On a slow uplink a 5 MB vertical video can take minutes to finish.
    // "已上传" only appears once TikTok has finished receiving and processing it.
    const captionDeadline = Date.now() + 360_000;
    let waitLogs = 0;
    while (Date.now() < captionDeadline) {
      try {
        const ready = await browser.evaluate(
          tabId,
          `!!document.querySelector('.public-DraftEditor-content') && document.body.innerText.includes('已上传')`,
        );
        if (!ready) {
          waitLogs += 1;
          if (waitLogs === 1 || waitLogs % 15 === 0) {
            log('[tiktok] waiting for the uploader to finish processing…');
          }
          await sleep(1000);
          continue;
        }
        // Draft.js ignores DOM writes. Focus the editor, use a real Ctrl+A,
        // then synthetic paste so Draft's own paste pipeline replaces the caption.
        await browser.evaluate(
          tabId,
          `(() => {
            const editor = document.querySelector('.public-DraftEditor-content');
            if (!editor) return false;
            editor.focus();
            return true;
          })()`,
        );
        await sleep(250);
        await browser.call('key', { tabId, key: 'ctrl+a', real: true });
        await sleep(250);
        const pasted = await browser.evaluate(
          tabId,
          `(() => {
            const editor = document.querySelector('.public-DraftEditor-content');
            if (!editor) return false;
            const data = new DataTransfer();
            data.setData('text/plain', ${captionJson});
            editor.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }));
            return true;
          })()`,
        );
        if (!pasted) {
          await sleep(1000);
          continue;
        }
        await sleep(1000);
        enteredCaption = compact(
          await browser.evaluate(tabId, `document.querySelector('.public-DraftEditor-content')?.innerText || ''`),
        );
        if (enteredCaption === compact(caption)) break;
      } catch {
        // The editor may be between upload renders; try again.
      }
      await sleep(1000);
    }
    if (enteredCaption !== compact(caption)) {
      throw new Error(`TikTok caption verification failed. Got: ${enteredCaption.slice(0, 220)}`);
    }

    const radioClicked = await browser.evaluate(
      tabId,
      `(() => {
        const el = document.querySelector('input[type=radio][name=postSchedule][value=schedule]');
        if (!el) return false;
        el.click();
        return true;
      })()`,
    );
    if (!radioClicked) throw new Error('TikTok schedule radio was not found');
    await sleep(700);

    const [year, month, day] = date.split('-').map(Number);
    const weekday = WEEKDAYS_ZH[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
    // TikTok omits zero padding in its aria labels (e.g. 2026年12月17日 星期四).
    const normalizedLabel = `${year}年${month}月${day}日 星期${weekday}`;

    await browser.call('key', { tabId, key: 'Escape' });
    await sleep(300);
    const openedDatePicker = await browser.evaluate(
      tabId,
      `(() => {
        const el = document.querySelector('[aria-label="Select date"]');
        if (!el) return false;
        el.click();
        return true;
      })()`,
    );
    if (!openedDatePicker) throw new Error('TikTok date picker trigger was not found');
    await browser.waitUntil(
      tabId,
      `!!document.querySelector('[role=grid] button')`,
      'TikTok calendar grid',
      5000,
    );
    let pickedDate = false;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const candidate = await browser.evaluate(
        tabId,
        `(() => {
          const label = ${JSON.stringify(normalizedLabel)};
          const buttons = [...document.querySelectorAll('[role=grid] button')];
          const hit = buttons.find((button) => button.getAttribute('aria-label') === label);
          if (hit && !hit.disabled) { hit.click(); return { picked: true }; }
          // The calendar widget has unlabeled chevrons above the grid. The right
          // one is the next-month button; use geometry so this works in any locale.
          const grid = document.querySelector('[role=grid]');
          if (!grid) return { picked: false, reason: 'calendar grid missing' };
          const box = grid.getBoundingClientRect();
          const arrows = [...document.querySelectorAll('button')].filter((button) => {
            if (button === hit || !button.offsetParent) return false;
            const r = button.getBoundingClientRect();
            return r.width > 12 && r.width < 60 && r.height > 12 && r.height < 60
              && r.bottom <= box.top + 8 && r.top >= box.top - 70 && r.left > box.left + box.width * 0.55;
          }).sort((a, b) => b.getBoundingClientRect().left - a.getBoundingClientRect().left);
          if (arrows[0]) { arrows[0].click(); return { picked: false, navigated: true }; }
          return { picked: false, reason: 'target day not visible and no next arrow', label, seen: buttons.slice(0, 8).map(b => b.getAttribute('aria-label')) };
        })()`,
      );
      if (candidate?.picked) { pickedDate = true; break; }
      log(`[tiktok] calendar navigation: ${JSON.stringify(candidate)}`);
      await sleep(350);
    }
    if (!pickedDate) throw new Error(`TikTok could not select ${normalizedLabel}`);
    await sleep(650);

    // Open the time picker and set both columns explicitly; do not rely on
    // whatever hour happens to be selected by default.
    const openedTimePicker = await browser.evaluate(
      tabId,
      `(() => {
        const el = document.querySelector('[aria-label="Select time"]');
        if (!el) return false;
        el.click();
        return true;
      })()`,
    );
    if (!openedTimePicker) throw new Error('TikTok time picker trigger was not found');
    await sleep(500);
    const hour = Number(time.split(':')[0]);
    const minute = Number(time.split(':')[1]);
    const missingTimeOption = async (label) => {
      const seen = await browser.evaluate(
        tabId,
        `JSON.stringify({
          labels: [...document.querySelectorAll('[role=option]')].map((el) => el.getAttribute('aria-label')),
          texts: [...document.querySelectorAll('[role=option]')].map((el) => (el.innerText || '').trim()),
          trigger: document.querySelector('[aria-label="Select time"]')?.outerHTML.slice(0, 1800),
          dialogs: [...document.querySelectorAll('[role=dialog]')].map((el) => el.innerText.slice(0, 1200)),
        })`,
      );
      return new Error(`TikTok time option missing: ${label}; DOM ${JSON.stringify(seen).slice(0, 1800)}`);
    };
    for (const [kind, value] of [['Hours', hour], ['Minutes', minute]]) {
      const label = timeOptionLabel(kind, value);
      const option = await browser.evaluate(
        tabId,
        `(() => {
          const option = [...document.querySelectorAll('[role=option]')]
            .find((el) => el.getAttribute('aria-label') === ${JSON.stringify(label)});
          if (!option) return false;
          option.click();
          return true;
        })()`,
      );
      if (!option) {
        // Selecting an hour can close the popover; reopen before its minute.
        const expanded = await browser.evaluate(
          tabId,
          `document.querySelector('[aria-label="Select time"]')?.getAttribute('aria-expanded') === 'true'`,
        );
        if (!expanded) {
          await browser.evaluate(
            tabId,
            `document.querySelector('[aria-label="Select time"]')?.click() ?? false`,
          );
          await sleep(450);
          const retry = await browser.evaluate(
            tabId,
            `(() => {
              const option = [...document.querySelectorAll('[role=option]')]
                .find((el) => el.getAttribute('aria-label') === ${JSON.stringify(label)});
              if (!option) return false;
              option.click();
              return true;
            })()`,
          );
          if (!retry) throw await missingTimeOption(label);
        } else {
          throw await missingTimeOption(label);
        }
      }
      await sleep(350);
    }
    await browser.call('key', { tabId, key: 'Escape' });
    await sleep(350);

    const chosen = await browser.evaluate(
      tabId,
      `JSON.stringify({
        date: document.querySelector('[aria-label="Select date"] .Picker__value')?.innerText || '',
        time: document.querySelector('[aria-label="Select time"] .Picker__value')?.innerText || '',
        caption: document.querySelector('.public-DraftEditor-content')?.innerText || '',
        button: document.querySelector('button[data-e2e=post_video_button]')?.innerText || ''
      })`,
    );
    const yy = String(year);
    if (!chosen.date.includes(`${yy}年${month}月${day}日`) || !chosen.time.startsWith(time)) {
      throw new Error(`TikTok schedule time verification failed: ${JSON.stringify(chosen)} expected ${date} ${time}`);
    }
    if (!chosen.button.includes('预约发布')) {
      throw new Error(`TikTok composer is not in schedule mode: ${chosen.button}`);
    }
    log(`[tiktok] ready: ${chosen.date} ${chosen.time} — ${compact(chosen.caption).slice(0, 110)}…`);

    const submitted = await browser.evaluate(
      tabId,
      `(() => {
        const button = document.querySelector('button[data-e2e=post_video_button]');
        if (!button || button.disabled) return false;
        button.click();
        return true;
      })()`,
    );
    if (!submitted) throw new Error('TikTok publish button unavailable');
    await browser.waitUntil(
      tabId,
      `location.pathname.includes('/tiktokstudio/content') || document.body.innerText.includes('操作成功')`,
      'TikTok scheduled confirmation',
      60_000,
    );
    const clockLabel = tiktokClockLabel(time);
    await browser.waitUntil(
      tabId,
      `(() => {
        const text = document.body.innerText;
        return text.includes(${JSON.stringify(`${month}月${day}日`)}) && (text.includes(${JSON.stringify(time)}) || text.includes(${JSON.stringify(clockLabel)}));
      })()`,
      'TikTok scheduled item in the content manager',
      30_000,
    );
    const result = await browser.evaluate(tabId, `document.body.innerText`);
    // The content manager uses Chinese dates and drops a leading zero from the
    // hour ("12月20日 8:00"). This assertion still catches immediate posting.
    if (!new RegExp(`月${day}日`).test(result) || !(result.includes(time) || result.includes(clockLabel))) {
      throw new Error(`TikTok scheduled item was not visible after submit. Expected ${date} ${time}.`);
    }
    log(`[tiktok] scheduled: “${compact(caption).slice(0, 80)}…” for ${date} ${time} GMT+8`);
    return { tabId, scheduledFor: date, time };
  } finally {
    await browser.closeTabs([tabId]);
  }
}

/** Open X's native scheduling picker; the click can be dropped while X is still settling, so retry a few times. */
export async function ensureXSchedulePickerOpen(browser, tabId, log = () => {}) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const dialog = await browser.evaluate(
      tabId,
      `(() => {
        const dialog = document.querySelector('[role=dialog]');
        if (!dialog) return null;
        return {
          hasTimeInput: !!dialog.querySelector('input[type=time]'),
          text: (dialog.innerText || '').slice(0, 200),
        };
      })()`,
    );
    if (dialog?.hasTimeInput) return;
    if (dialog) {
      throw new Error(`X schedule dialog opened without a time input: ${dialog.text}`);
    }
    const clicked = await browser.evaluate(
      tabId,
      `(() => {
        const composer = document.querySelector('[data-composer="v1"]');
        const button = composer && [...composer.querySelectorAll('button')].find((candidate) => {
          const label = (candidate.getAttribute('aria-label') || '') + ' ' + (candidate.innerText || '');
          return /预排期帖子|schedule/i.test(label);
        });
        if (!button || button.disabled) return false;
        button.click();
        return true;
      })()`,
    );
    if (!clicked) throw new Error('X schedule option was not found');
    try {
      await browser.waitUntil(
        tabId,
        `!!document.querySelector('[role=dialog] input[type=time]')`,
        'X schedule picker',
        10_000,
      );
      return;
    } catch (error) {
      if (attempt === 3) throw error;
      log(`[x] schedule picker did not open on attempt ${attempt}/3; retrying`);
      await sleep(500);
    }
  }
}

/**
 * X's current home timeline renders an inline composer ([data-composer="v1"])
 * with a calendar-button date picker instead of the old dialog and date input.
 * Keep this separate from the legacy path below so either rollout still works.
 */
async function scheduleXInline(browser, { tabId, text, date, time, log }) {
  const [year, month, day] = date.split('-').map(Number);
  const dayLabel = `${year}年${month}月${day}日`;
  const dateLabel = xCalendarLabel(date);
  const clockLabel = tiktokClockLabel(time);
  const textJson = JSON.stringify(text);

  const entered = await browser.evaluate(
    tabId,
    `(() => {
      const editor = document.querySelector('[data-composer="v1"] textarea');
      if (!editor) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      setter.call(editor, ${textJson});
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      editor.focus();
      return true;
    })()`,
  );
  if (!entered) throw new Error('X inline composer textarea was not found');
  await sleep(900);
  const enteredText = await browser.evaluate(
    tabId,
    `document.querySelector('[data-composer="v1"] textarea')?.value || ''`,
  );
  if (compact(enteredText) !== compact(text)) {
    throw new Error(`X composer text verification failed: ${enteredText.slice(0, 200)}`);
  }

  await browser.waitUntil(
    tabId,
    `(() => {
      const composer = document.querySelector('[data-composer="v1"]');
      return !!composer && [...composer.querySelectorAll('button')].some((button) => {
        const label = (button.getAttribute('aria-label') || '') + ' ' + (button.innerText || '');
        return /预排期帖子|schedule/i.test(label) && !button.disabled;
      });
    })()`,
    'X schedule control',
    10_000,
  );
  await ensureXSchedulePickerOpen(browser, tabId, log);

  let pickedDate = false;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const candidate = await browser.evaluate(
      tabId,
      `(() => {
        const dialog = document.querySelector('[role=dialog]');
        if (!dialog) return { picked: false, error: 'dialog missing' };
        const hit = [...dialog.querySelectorAll('button')]
          .find((button) => button.getAttribute('aria-label') === ${JSON.stringify(dateLabel)});
        if (hit && !hit.disabled) { hit.click(); return { picked: true }; }
        const next = [...dialog.querySelectorAll('button')].find((button) => {
          return !button.disabled && /下个月|next month/i.test(button.getAttribute('aria-label') || '');
        });
        if (next) { next.click(); return { picked: false, navigated: true }; }
        return {
          picked: false,
          error: 'target day not visible and no next-month button',
          labels: [...dialog.querySelectorAll('button[aria-label]')].slice(0, 12)
            .map((button) => button.getAttribute('aria-label')),
        };
      })()`,
    );
    if (candidate?.picked) { pickedDate = true; break; }
    if (candidate?.error) throw new Error(`X calendar: ${JSON.stringify(candidate)}`);
    await sleep(350);
  }
  if (!pickedDate) throw new Error(`X calendar could not select ${dateLabel}`);
  await sleep(500);

  const timeSet = await browser.evaluate(
    tabId,
    `(() => {
      const input = document.querySelector('[role=dialog] input[type=time]');
      if (!input) return null;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, ${JSON.stringify(time)});
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return input.value;
    })()`,
  );
  if (timeSet !== time) throw new Error(`X schedule time input rejected ${time}: ${timeSet}`);
  await sleep(650);
  const pickerState = await browser.evaluate(
    tabId,
    `JSON.stringify({
      date: [...document.querySelectorAll('[role=dialog] button[aria-label]')]
        .find((button) => button.className.includes('bg-btn-brand'))?.getAttribute('aria-label') || '',
      time: document.querySelector('[role=dialog] input[type=time]')?.value || '',
      selected: document.querySelector('[role=dialog] [role=option][aria-selected=true]')?.innerText || '',
    })`,
  );
  // browser.evaluate already unwraps a JSON-stringified bridge value into an object.
  const chosen = pickerState;
  if (
    !chosen ||
    typeof chosen !== 'object' ||
    chosen.date !== dateLabel ||
    chosen.time !== time ||
    compact(chosen.selected) !== clockLabel
  ) {
    throw new Error(`X schedule controls did not retain ${dateLabel} ${time}: ${JSON.stringify(chosen)}`);
  }

  const submittedPicker = await browser.evaluate(
    tabId,
    `(() => {
      const dialog = document.querySelector('[role=dialog]');
      if (!dialog) return '';
      const button = [...dialog.querySelectorAll('button')].find((candidate) => {
        return candidate.getAttribute('role') !== 'option' && !candidate.disabled
          && candidate.className.includes('bg-btn-primary');
      });
      if (!button) return '';
      const label = (button.innerText || '').trim();
      button.click();
      return label;
    })()`,
  );
  if (!submittedPicker) throw new Error('X schedule picker submit button was not found');
  await browser.waitUntil(
    tabId,
    `(() => {
      if (document.querySelector('[role=dialog]')) return false;
      const composer = document.querySelector('[data-composer="v1"]');
      const text = composer?.innerText || '';
      return text.includes(${JSON.stringify(dayLabel)}) && text.includes(${JSON.stringify(clockLabel)})
        && /发送|scheduled/i.test(text);
    })()`,
    'X scheduled-time indicator',
    20_000,
  );
  const indicator = await browser.evaluate(
    tabId,
    `(() => {
      const composer = document.querySelector('[data-composer="v1"]');
      const lines = (composer?.innerText || '').split(String.fromCharCode(10)).map((line) => line.trim()).filter(Boolean);
      return lines.find((line) => line.includes(${JSON.stringify(clockLabel)}) && /发送|scheduled/i.test(line)) || '';
    })()`,
  );
  if (!indicator.includes(dayLabel) || !indicator.includes(clockLabel)) {
    throw new Error(`X scheduled-time indicator did not match the booking: ${indicator}`);
  }
  log(`[x] ready: ${indicator}; text ${compact(text).slice(0, 100)}…`);

  const submitted = await browser.evaluate(
    tabId,
    `(() => {
      const composer = document.querySelector('[data-composer="v1"]');
      if (!composer) return false;
      const button = [...composer.querySelectorAll('button')].find((candidate) => {
        return !candidate.disabled && candidate.className.includes('bg-btn-primary');
      });
      if (!button) return false;
      button.click();
      return true;
    })()`,
  );
  if (!submitted) throw new Error('X Schedule button was not enabled');
  await browser.waitUntil(
    tabId,
    `(() => {
      const composer = document.querySelector('[data-composer="v1"]');
      const body = document.body.innerText || '';
      const cleared = !!composer && !(composer.querySelector('textarea')?.value || '').trim();
      return cleared && (body.includes('你的帖子将在') || /your post (was|will be) scheduled|post will be sent/i.test(body));
    })()`,
    'X scheduled post confirmation',
    30_000,
  );
  await sleep(700);
  const after = await browser.evaluate(
    tabId,
    `JSON.stringify({
      cleared: !(document.querySelector('[data-composer="v1"] textarea')?.value || '').trim(),
      confirmation: (document.body.innerText || '').split(String.fromCharCode(10))
        .find((line) => line.includes('你的帖子将在') || /scheduled|will be sent/i.test(line)) || '',
    })`,
  );
  log(`[x] scheduled: ${indicator} — ${JSON.stringify(after).slice(0, 240)}`);
  return { tabId, scheduledFor: date, time, indicator };
}

/** Schedule one text post in X's native scheduler. */
export async function scheduleX(browser, { text, date, time, log = console.log }) {
  const length = xCharacterCount(text);
  if (length > 280) throw new Error(`X post is too long: ${length} > 280`);
  const created = await browser.call('tabs', {
    action: 'new',
    url: 'https://x.com/home',
    label: `You & Me Kitchen X ${date} ${time}`
  });
  const tabId = tabIdFrom(created);
  try {
    log(`[x] tab ${tabId}; waiting for the composer`);
    await browser.waitUntil(
      tabId,
      `!!document.querySelector('a[data-testid="SideNav_NewTweet_Button"], button[data-testid="SideNav_NewTweet_Button"]') || !!document.querySelector('[role=dialog] [data-testid=tweetTextarea_0]') || !!document.querySelector('[data-composer="v1"] textarea')`,
      'X home or compose',
      45_000,
    );
    if (await browser.evaluate(tabId, `!!document.querySelector('[data-composer="v1"] textarea')`)) {
      return await scheduleXInline(browser, { tabId, text, date, time, log });
    }
    // A direct cold load of /compose/post can return X's sparse "Try again"
    // shell. Home loads reliably; its native Post button is a client-side
    // transition that opens the composer with the session already hydrated.
    const composerAlreadyOpen = await browser.evaluate(
      tabId,
      `!!document.querySelector('[role=dialog] [data-testid=tweetTextarea_0]')`,
    );
    if (!composerAlreadyOpen) {
      await browser.call('click', {
        tabId,
        selector: 'a[data-testid="SideNav_NewTweet_Button"], button[data-testid="SideNav_NewTweet_Button"]',
        real: true,
      });
    }
    await browser.waitUntil(
      tabId,
      `!!document.querySelector('[role=dialog] [data-testid=tweetTextarea_0]')`,
      'X compose dialog',
      30_000,
    );
    const textJson = JSON.stringify(text);
    await browser.evaluate(
      tabId,
      `(() => {
        const editor = document.querySelector('[role=dialog] [data-testid=tweetTextarea_0]');
        editor.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(editor);
        selection.removeAllRanges();
        selection.addRange(range);
        const data = new DataTransfer();
        data.setData('text/plain', ${textJson});
        editor.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }));
        return true;
      })()`,
    );
    await sleep(900);
    const entered = await browser.evaluate(
      tabId,
      `document.querySelector('[role=dialog] [data-testid=tweetTextarea_0]')?.innerText || ''`,
    );
    if (!entered.includes('youandme.pub') && !compact(entered).includes(compact(text).slice(0, 30))) {
      throw new Error(`X composer text verification failed: ${entered.slice(0, 200)}`);
    }
    // Dismiss the hashtag autocomplete before using the toolbar.
    await browser.call('key', { tabId, key: 'Escape' });
    await sleep(350);
    const dialogStillOpen = await browser.evaluate(
      tabId,
      `!!document.querySelector('[role=dialog] [data-testid=tweetTextarea_0]')`,
    );
    if (!dialogStillOpen) throw new Error('X composer closed while dismissing suggestions');

    await browser.call('click', { tabId, selector: '[role=dialog] [data-testid=scheduleOption]' });
    await browser.waitUntil(
      tabId,
      `!!document.querySelector('[role=dialog] input[type=date]') && !!document.querySelector('[role=dialog] input[type=time]')`,
      'X schedule picker',
      20_000,
    );

    const setter = `Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set`;
    await browser.evaluate(
      tabId,
      `(() => {
        const input = document.querySelector('[role=dialog] input[type=date]');
        ${setter}.call(input, ${JSON.stringify(date)});
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return input.value;
      })()`,
    );
    await sleep(350);
    await browser.evaluate(
      tabId,
      `(() => {
        const input = document.querySelector('[role=dialog] input[type=time]');
        ${setter}.call(input, ${JSON.stringify(time)});
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return input.value;
      })()`,
    );
    await sleep(650);
    const pickerState = await browser.evaluate(
      tabId,
      `JSON.stringify({
        date: document.querySelector('[role=dialog] input[type=date]')?.value,
        time: document.querySelector('[role=dialog] input[type=time]')?.value,
        dialog: document.querySelector('[role=dialog]')?.innerText.slice(0, 260) || ''
      })`,
    );
    if (pickerState.date !== date || pickerState.time !== time) {
      throw new Error(`X schedule controls did not accept ${date} ${time}: ${JSON.stringify(pickerState)}`);
    }

    await browser.call('click', { tabId, selector: '[data-testid=scheduledConfirmationPrimaryAction]' });
    await sleep(1100);
    const confirmation = await browser.evaluate(
      tabId,
      `document.querySelector('[role=dialog]')?.innerText || ''`,
    );
    if (!confirmation.includes('发布')) throw new Error('X scheduling confirmation was not shown');
    // Close the schedule form and return to the composer. The dropdown can be
    // re-rendered, so inspect the indicator before its final real click.
    await browser.call('key', { tabId, key: 'Escape' });
    await sleep(450);
    const indicator = await browser.evaluate(
      tabId,
      `document.querySelector('[data-testid=scheduledTweetIndicator]')?.innerText || ''`,
    );
    if (!indicator.includes('发布')) {
      throw new Error(`X scheduled indicator not found after confirmation. Dialog: ${confirmation.slice(0, 200)}`);
    }
    const buttonState = await browser.evaluate(
      tabId,
      `(() => {
        const button = document.querySelector('[role=dialog] [data-testid=tweetButton]');
        return {
          domDisabled: button?.disabled ?? true,
          ariaDisabled: button?.getAttribute('aria-disabled'),
          label: button?.innerText || '',
        };
      })()`,
    );
    if (buttonState.domDisabled || buttonState.ariaDisabled === 'true' || !buttonState.label) {
      throw new Error(`X schedule button not enabled: ${JSON.stringify(buttonState)}`);
    }
    log(`[x] ready: ${indicator}; text ${compact(entered).slice(0, 100)}…`);
    await browser.call('click', { tabId, selector: '[role=dialog] [data-testid=tweetButton]', real: true });
    await browser.waitUntil(
      tabId,
      `!!document.querySelector('[data-testid=toast]') || !document.querySelector('[role=dialog]')`,
      'X scheduled post confirmation',
      30_000,
    );
    await sleep(700);
    const after = await browser.evaluate(
      tabId,
      `JSON.stringify({ toasts: [...document.querySelectorAll('[data-testid=toast]')].map((node) => node.innerText), dialogOpen: !!document.querySelector('[role=dialog]') })`,
    );
    log(`[x] scheduled: ${indicator} — ${JSON.stringify(after).slice(0, 240)}`);
    return { tabId, scheduledFor: date, time, indicator };
  } finally {
    await browser.closeTabs([tabId]);
  }
}
