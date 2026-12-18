#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [urlText, outputName, ...extra] = process.argv.slice(2);
if (!urlText || !outputName || extra.length) {
  console.error('Usage: node render.mjs <page-url> <output-name>');
  process.exit(2);
}
let pageUrl;
try { pageUrl = new URL(urlText); } catch { throw new Error('Page URL must be a valid http(s) URL.'); }
if (!['http:', 'https:'].includes(pageUrl.protocol) || pageUrl.username || pageUrl.password) {
  throw new Error('Page URL must use http(s) and must not contain credentials.');
}
if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(outputName) || outputName === '.' || outputName === '..') {
  throw new Error('Output name must contain only letters, numbers, dots, underscores, and hyphens, and cannot be a path.');
}

const outputDir = process.cwd();
const outputs = [
  { file: path.join(outputDir, `${outputName}-vertical.mp4`), width: 1080, height: 1920, composition: null },
  { file: path.join(outputDir, `${outputName}-landscape.mp4`), width: 1280, height: 720, composition: 'landscape.html' },
];
for (const output of outputs) {
  if (fs.existsSync(output.file)) throw new Error(`Refusing to overwrite existing output: ${output.file}`);
}
for (const tool of ['ffmpeg', 'ffprobe']) {
  try { execFileSync(tool, ['-version'], { stdio: 'ignore' }); }
  catch { throw new Error(`${tool} is required and must be on PATH.`); }
}

const tempProject = fs.mkdtempSync(path.join(os.tmpdir(), 'labo-end-card-'));
const run = (program, args, options = {}) => execFileSync(program, args, { stdio: 'inherit', ...options });
try {
  const gsapPath = path.join(here, 'node_modules', 'gsap', 'dist', 'gsap.min.js');
  fs.copyFileSync(gsapPath, path.join(tempProject, 'gsap.min.js'));
  const qrSvg = await QRCode.toString(urlText, {
    type: 'svg', errorCorrectionLevel: 'M', margin: 4,
    color: { dark: '#14161A', light: '#FAF9F4' },
  });
  fs.writeFileSync(path.join(tempProject, 'qr.svg'), qrSvg);

  const hyperframesBin = path.join(here, 'node_modules', 'hyperframes', 'bin', 'hyperframes.mjs');
  const templates = [path.join(here, 'templates', 'vertical.html'), path.join(here, 'templates', 'landscape.html')];
  for (let i = 0; i < outputs.length; i += 1) {
    const output = outputs[i];
    fs.copyFileSync(templates[i], path.join(tempProject, 'index.html'));
    const args = [hyperframesBin, 'render', '--output', output.file, '--fps', '24', '--no-browser-gpu', '--quality', 'delivery', '--crf', '14', '--strict'];
    run(process.execPath, args, { cwd: tempProject });
    verifyMetadata(output);
    verifyQrAtWidths(output.file, urlText);
  }
} finally {
  fs.rmSync(tempProject, { recursive: true, force: true });
}

function verifyMetadata(output) {
  const raw = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,duration',
    '-show_entries', 'format=duration', '-of', 'json', output.file,
  ], { encoding: 'utf8' });
  const probe = JSON.parse(raw);
  const video = probe.streams.find((stream) => stream.codec_type === 'video');
  if (!video || Number(video.width) !== output.width || Number(video.height) !== output.height || video.r_frame_rate !== '24/1' || Math.abs(Number(probe.format.duration) - 3) > 0.001) {
    throw new Error(`Unexpected render format or duration: ${output.file}`);
  }
  console.log(`Verified ${path.basename(output.file)}: ${output.width}x${output.height}, 24 fps, 3 s.`);
}

function verifyQrAtWidths(file, expectedUrl) {
  for (const width of [1080, 720, 480, 390, 300]) {
    const png = execFileSync('ffmpeg', [
      '-v', 'error', '-ss', '1.5', '-i', file, '-vf', `scale=${width}:-1:flags=lanczos`,
      '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', 'pipe:1',
    ]);
    const image = PNG.sync.read(png);
    const decoded = jsQR(new Uint8ClampedArray(image.data), image.width, image.height, { inversionAttempts: 'attemptBoth' });
    if (decoded?.data !== expectedUrl) {
      throw new Error(`QR verification failed for ${path.basename(file)} at ${width}px wide (decoded: ${decoded?.data ?? 'nothing'}).`);
    }
    console.log(`QR verified from ${path.basename(file)} at ${width}px: ${decoded.data}`);
  }
}
