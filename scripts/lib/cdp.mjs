// Minimal Chrome DevTools Protocol driver for a locally installed Edge/Chrome,
// used by the screenshot and end-to-end scripts. No dependencies (Node 22+ for WebSocket).
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CANDIDATES = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge'
].filter(Boolean);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch() {
  const exe = CANDIDATES.find((p) => existsSync(p));
  if (!exe) throw new Error('No Chromium-based browser found. Set BROWSER=/path/to/chrome.');
  const profile = await mkdtemp(join(tmpdir(), 'cdp-'));
  const port = 9300 + Math.floor(Math.random() * 600);
  const proc = spawn(
    exe,
    ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--disable-extensions', '--mute-audio', 'about:blank'],
    { stdio: 'ignore' }
  );

  let wsUrl;
  for (let i = 0; i < 100 && !wsUrl; i++) {
    try {
      wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl;
    } catch {
      await sleep(150);
    }
  }
  if (!wsUrl) {
    proc.kill();
    throw new Error('Browser did not start');
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let nextId = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else for (const l of listeners) l(msg);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });

  const browser = {
    send,
    on(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    async close() {
      try {
        await send('Browser.close');
      } catch {}
      ws.close();
      proc.kill();
      await sleep(300);
      await rm(profile, { recursive: true, force: true }).catch(() => {});
    },
    newPage: (opts) => newPage(browser, opts)
  };
  return browser;
}

async function newPage(browser, { width = 1440, height = 900, mobile = width < 768, reducedMotion = false, initScript = '' } = {}) {
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => browser.send(method, params, sessionId);

  const errors = [];
  browser.on((msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push('console.error: ' + msg.params.args.map((a) => a.value ?? a.description).join(' '));
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errors.push('log: ' + msg.params.entry.text + (msg.params.entry.url ? ' ' + msg.params.entry.url : ''));
  });

  await s('Page.enable');
  await s('Runtime.enable');
  await s('Log.enable');
  await s('Network.enable');
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  if (mobile) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (reducedMotion) await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (initScript) await s('Page.addScriptToEvaluateOnNewDocument', { source: initScript });

  const requests = [];
  browser.on((msg) => {
    if (msg.sessionId === sessionId && msg.method === 'Network.responseReceived') requests.push({ url: msg.params.response.url, status: msg.params.response.status });
  });

  const evaluate = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };

  const waitFor = (method, timeout = 15000) =>
    new Promise((resolve) => {
      const off = browser.on((msg) => {
        if (msg.sessionId === sessionId && msg.method === method) {
          off();
          clearTimeout(t);
          resolve(true);
        }
      });
      const t = setTimeout(() => {
        off();
        resolve(false);
      }, timeout);
    });

  return {
    errors,
    requests,
    send: s,
    evaluate,
    async goto(url) {
      const loaded = waitFor('Page.loadEventFired');
      await s('Page.navigate', { url });
      await loaded;
      await evaluate(`document.fonts ? document.fonts.ready.then(() => true) : true`);
    },
    async waitForImages(timeout = 15000) {
      return evaluate(`new Promise((resolve) => {
        const start = Date.now();
        const tick = () => {
          const imgs = [...document.images].filter((i) => i.getBoundingClientRect().width > 0);
          if (imgs.every((i) => i.complete) || Date.now() - start > ${timeout}) resolve(imgs.filter((i) => i.complete && i.naturalWidth).length + '/' + imgs.length);
          else setTimeout(tick, 100);
        };
        tick();
      })`);
    },
    async click(selector) {
      // Scroll instantly, then wait until the element stops moving (reveal animations).
      const box = await evaluate(`(async () => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return null;
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        let prev = '';
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 60));
          const r = el.getBoundingClientRect();
          const key = Math.round(r.x) + ',' + Math.round(r.y);
          if (key === prev) break;
          prev = key;
        }
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      })()`);
      if (!box) throw new Error('Not found: ' + selector);
      for (const type of ['mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
    },
    async key(key, code = key) {
      const keyCode = { Escape: 27, Enter: 13, Tab: 9, ArrowRight: 39, ArrowLeft: 37 }[key] || 0;
      await s('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode });
      await s('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode });
    },
    async type(text) {
      await s('Input.insertText', { text });
    },
    /** Full-page screenshot. Elements sized from the viewport (the hero) are locked first. */
    async screenshot({ scale = 1, quality = 72 } = {}) {
      const docH = await evaluate(`(() => {
        document.querySelectorAll('.hero').forEach((h) => (h.style.height = h.getBoundingClientRect().height + 'px'));
        return Math.ceil(document.documentElement.scrollHeight);
      })()`);
      const shot = await s('Page.captureScreenshot', {
        format: 'jpeg',
        quality,
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height: docH, scale }
      });
      return Buffer.from(shot.data, 'base64');
    },
    close: () => browser.send('Target.closeTarget', { targetId })
  };
}
