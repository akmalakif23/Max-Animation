import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('output');
const framesDir = path.join(outDir, 'cabin-frames');
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

const duration = 10;
const fps = 24;
const totalFrames = duration * fps;
const server = spawn(process.execPath, ['scripts/server.js'], { stdio: 'ignore' });
let browser;

try {
  await new Promise(resolve => setTimeout(resolve, 700));
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 720, height: 1280 },
    deviceScaleFactor: 1
  });
  page.on('pageerror', error => console.error('Browser error:', error.message));
  await page.goto('http://127.0.0.1:4173/src/cabin-window-seat.html?render=1', {
    waitUntil: 'networkidle'
  });
  await page.waitForFunction(() => typeof window.renderAt === 'function');

  for (let frame = 0; frame < totalFrames; frame++) {
    await page.evaluate(time => window.renderAt(time), frame / fps);
    await page.screenshot({
      path: path.join(framesDir, `frame-${String(frame).padStart(5, '0')}.png`)
    });
  }

  await browser.close();
  browser = null;

  const output = path.join(outDir, 'max-window-seat-node.mp4');
  const ffmpeg = spawn('ffmpeg', [
    '-y', '-framerate', String(fps),
    '-i', path.join(framesDir, 'frame-%05d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', output
  ], { stdio: 'inherit' });

  const code = await new Promise((resolve, reject) => {
    ffmpeg.on('close', resolve);
    ffmpeg.on('error', reject);
  });
  if (code !== 0) throw new Error(`FFmpeg exited with code ${code}`);
  console.log(`Rendered ${output}`);
} finally {
  if (browser) await browser.close();
  server.kill();
}
