// Films the panel doing real work.   node demo/record.mjs <work folder> <film kit folder> <song.wav>
// Start the engine first with demo/serve.py from the engine repository. SPDX-License-Identifier: MIT | Copyright (c) 2026 MASH
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const [out, kit, song] = process.argv.slice(2), root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), { Recorder, launch } = await import(pathToFileURL(path.resolve(kit, 'record.mjs')));
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const web = http.createServer((q, r) => { const f = path.join(root, path.normalize(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404), r.end(); r.setHeader('content-type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(8124, '127.0.0.1');
const W = 480, H = 853, b = await launch(), page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3, colorScheme: 'dark' }), r = new Recorder(page, out, { w: W, h: H });
page.on('pageerror', (e) => console.log(e.message));
await page.goto('http://localhost:8124/src/sidepanel/sidepanel.html'); await page.waitForTimeout(1500);

r.cap('Drop in|a song.'); await r.snap(); r.chapter('measure'); r.hold(0.9);
const chooser = page.waitForEvent('filechooser', { timeout: 15000 }); await r.click('#drop', { wait: 100 }); await (await chooser).setFiles(song);
await r.live(1.2, 8); await page.waitForFunction(() => /\d/.test(document.querySelector('#fcSpeedValue')?.textContent || ''), null, { timeout: 40000 }); r.t += 0.2; await r.snap(0.3);
r.cap('Loudness, peak,|clipping, crest.'); await r.zoom('#fcMeasure', 1.35, 0.9); r.hold(2.6); await r.snap();
r.cap('Its key|and its tempo.'); await r.zoom('#fcPitch', 1.12, 0.9); r.hold(2.4); await r.snap(); await r.zoom(null, 1, 0.8); r.hold(0.8);

r.chapter('lyrics'); r.cap('Now the|words.'); await r.move('#lang', 0.8); await page.selectOption('#lang', 'bn-BD'); await page.waitForTimeout(150); r.t += 0.2; await r.snap(0.2);
await r.click('#lyrics', { wait: 100 }); r.cap('The engine on|your machine|listens.');
for (let i = 0; i < 60; i++) { await r.live(0.5, 4); if (await page.locator('#lines').isVisible()) break; }
await page.waitForTimeout(400); await r.snap(0.3);
r.cap('Bangla in,|Bangla out.'); await r.zoom('#lines', 1.2, 0.8); r.hold(2.2); await r.snap(); await r.zoom(null, 1, 0.7);
r.cap('Click a line,|hear that line.'); await r.click(page.locator('#lines > *').nth(2), { wait: 200 }); await page.evaluate(() => { const a = document.querySelector('#song'); a.playbackRate = 0.1; a.currentTime = 14.45; }); await r.live(2.6, 8); await page.evaluate(() => document.querySelectorAll('audio').forEach((a) => a.pause()));

r.chapter('edit'); const box = page.locator('#edList textarea').nth(1); r.cap('It heard|one word wrong.'); await r.zoom(box, 1.3, 0.9); r.hold(1.9);
const heard = await box.inputValue(), last = [...heard.trimEnd().split(' ').pop()].length + heard.length - heard.trimEnd().length;
await r.click(box, { d: 0.7, dx: 60 }); await page.keyboard.press('Control+End'); r.cap('Fix it.');
for (let i = 0; i < last; i++) { await page.keyboard.press('Backspace'); r.t += 0.09; await r.snap(); }
for (const c of ['চু', 'ড়ি']) { await page.keyboard.insertText(c); r.t += 0.3; await r.snap(); } r.hold(1.3); await r.snap(); await r.zoom(null, 1, 0.8);
r.cap('The subtitle file|follows at once.'); await r.zoom('#edSrt', 1.3, 0.9); r.hold(2.2); await r.snap(); await r.zoom(null, 1, 0.7);
await r.click('#edDownloadSrt', { wait: 300 }); r.cap('Take it|with you.'); r.hold(1.6); await r.snap(); r.chapter('done');
r.save({ box: [1180, 50, 552, 980], heard }); await b.close(); web.close(); process.exit(0);
