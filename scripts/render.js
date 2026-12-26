import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('output');
const framesDir = path.join(outDir, 'frames');
if (fs.existsSync(framesDir)) fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });
const duration = 12;
const fps = 24;
const total = duration * fps;

const server = spawn(process.execPath, ['scripts/server.js'], { stdio: 'ignore' });
let browser;
try {
  await new Promise(r => setTimeout(r, 700));
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => typeof window.renderAt === 'function');
  for (let i = 0; i < total; i++) {
    await page.evaluate(t => window.renderAt(t), i / fps);
    await page.screenshot({ path: path.join(framesDir, `frame-${String(i).padStart(5,'0')}.png`) });
  }
  await browser.close();
  browser = null;
  const output = path.join(outDir, 'max-cabin-test.mp4');
  const ff = spawn('ffmpeg', ['-y','-framerate',String(fps),'-i',path.join(framesDir,'frame-%05d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',output], { stdio: 'inherit' });
  const code = await new Promise((resolve,reject) => { ff.on('close',resolve); ff.on('error',reject); });
  if (code !== 0) throw new Error(`FFmpeg exited with code ${code}`);
  console.log('Rendered output/max-cabin-test.mp4');
} finally {
  if (browser) await browser.close();
  server.kill();
}
