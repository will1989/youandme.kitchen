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

/** Schedule one video in TikTok Studio for a date and time in Asia/Shanghai. */
export async function scheduleTikTok(browser, { videoPath, caption, date, time, log = console.log }) {
  if (!fs.existsSync(videoPath)) throw new Error(`Video not found: ${videoPath}`);
  const absoluteVideo = path.resolve(videoPath);
  const created = await browser.call('tabs', {
    action: 'new',
    url: 'https://www.tiktok.com/tiktokstudio/upload?lang=en',
    label: `Wokwise TikTok ${date} ${time}`,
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

/** Schedule one text post in X's native scheduler. */
export async function scheduleX(browser, { text, date, time, log = console.log }) {
  if (text.length > 280) throw new Error(`X post is too long: ${text.length} > 280`);
  const created = await browser.call('tabs', {
    action: 'new',
    url: 'https://x.com/home',
    label: `Wokwise X ${date} ${time}`,
  });
  const tabId = tabIdFrom(created);
  try {
    log(`[x] tab ${tabId}; waiting for the composer`);
    await browser.waitUntil(
      tabId,
      `!!document.querySelector('a[data-testid="SideNav_NewTweet_Button"], button[data-testid="SideNav_NewTweet_Button"]') || !!document.querySelector('[role=dialog] [data-testid=tweetTextarea_0]')`,
      'X home or compose',
      45_000,
    );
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
