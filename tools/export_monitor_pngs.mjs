#!/usr/bin/env node
/**
 * Exports all 240 Portrait Poses as 1920x1080 RGBA Transparent PNG Overlays
 * Tailored for FUJIFILM X-T5 HDMI -> iPhone 16 Pro (Accsoon SeeMo / Accsoon SEE App) & 5" Field Monitors.
 *
 * Geometry:
 * - Center 1620x1080 (x = 150..1770): Exact 3:2 X-T5 HDMI active frame with transparent wireframe & Eye-AF box.
 * - Left 150px pillarbox (x = 0..148): Pose ID, Category Color Tag, Vertical Title, Recommended Lens/Aperture.
 * - Right 150px pillarbox (x = 1772..1920): Non-overlapping Vertical Coaching Tips (never blocks 3:2 live feed!).
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { POSES, POSE_CATEGORIES, renderPoseSvgContent } from '../src/poses-240.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = path.join(ROOT, 'dist', 'MONITOR_PNG_OVERLAYS');

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function verticalCharsSvg(text, x, startY, stepY, fontSize, fill, weight = 700, maxChars = 28) {
  const chars = [...text].slice(0, maxChars);
  return chars.map((ch, i) =>
    `<text x="${x}" y="${startY + i * stepY}" text-anchor="middle" fill="${fill}" font-family="PingFang SC, Hiragino Sans GB, sans-serif" font-size="${fontSize}" font-weight="${weight}">${esc(ch)}</text>`
  ).join('');
}

function build1080pOverlaySvg(pose, catObj) {
  const numStr = String(pose.id).padStart(3, '0');
  const inner3x2 = renderPoseSvgContent(pose, {
    color: '#F6F1E6',
    strokeWidth: 3.4,
    mirror: false,
    showGuides: true,
    showAfBox: true,
    afActive: true,
    uidPrefix: `ov_${pose.id}`
  });

  // Split tip into 3 vertical columns in the right 150px pillarbox (x = 1802, 1846, 1890)
  const cleanTip = pose.tip.replace(/[；。！，]/g, ' ');
  const col1 = cleanTip.slice(0, 26);
  const col2 = cleanTip.slice(26, 52);
  const col3 = cleanTip.slice(52, 78);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <!-- Left & Right Pillarbox Semi-Translucent Backdrop (outside 3:2 active camera image!) -->
  <rect x="0" y="0" width="148" height="1080" fill="#090B0F" fill-opacity="0.82"/>
  <rect x="1772" y="0" width="148" height="1080" fill="#090B0F" fill-opacity="0.82"/>
  <rect x="150" y="1" width="1620" height="1078" fill="none" stroke="${catObj.color}" stroke-opacity="0.45" stroke-width="2"/>

  <!-- Center 1620x1080 (Exact 3:2 = 900x600 * 1.8) Transparent Pose Wireframe -->
  <g transform="translate(150, 0) scale(1.8)">
    ${inner3x2}
  </g>

  <!-- Left Pillarbox Metadata -->
  <rect x="14" y="20" width="120" height="38" rx="7" fill="${catObj.color}"/>
  <text x="74" y="46" text-anchor="middle" fill="#FFFFFF" font-family="PingFang SC, sans-serif" font-size="20" font-weight="800">#${numStr}</text>
  <text x="74" y="84" text-anchor="middle" fill="#94A3B8" font-family="PingFang SC, sans-serif" font-size="16" font-weight="700">${esc(catObj.zh)}</text>

  ${verticalCharsSvg(pose.zh, 74, 134, 34, 26, '#F6F1E6', 800, 8)}

  <rect x="16" y="430" width="116" height="128" rx="8" fill="#161922"/>
  <text x="74" y="462" text-anchor="middle" fill="#F5B942" font-family="PingFang SC, sans-serif" font-size="20" font-weight="800">${esc(pose.focal)}</text>
  <text x="74" y="492" text-anchor="middle" fill="#E2E8F0" font-family="PingFang SC, sans-serif" font-size="17" font-weight="700">${esc(pose.aperture)}</text>
  <text x="74" y="522" text-anchor="middle" fill="#38BDF8" font-family="PingFang SC, sans-serif" font-size="15" font-weight="700">${esc(pose.angle || '平视')}</text>
  <text x="74" y="548" text-anchor="middle" fill="#94A3B8" font-family="PingFang SC, sans-serif" font-size="13" font-weight="700">${esc(pose.comp)}</text>

  <!-- Right Pillarbox Unobstructed Vertical Coaching Instructions -->
  <text x="1846" y="42" text-anchor="middle" fill="#F87171" font-family="PingFang SC, sans-serif" font-size="17" font-weight="800">摆姿口诀</text>
  ${verticalCharsSvg(col1, 1806, 82, 36, 20, '#F5F3EE', 600, 26)}
  ${verticalCharsSvg(col2, 1848, 82, 36, 20, '#F5F3EE', 600, 26)}
  ${verticalCharsSvg(col3, 1890, 82, 36, 20, '#CBD5E1', 600, 26)}
</svg>`;
}

async function main() {
  fs.rmSync(OUT_ROOT, { recursive: true, force: true });
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xt5_png240_'));

  const tasks = POSES.map((pose) => {
    const catIdx = POSE_CATEGORIES.findIndex((c) => c.id === pose.cat);
    const catObj = POSE_CATEGORIES[catIdx];
    const folderName = `${String(catIdx + 1).padStart(2, '0')}_${catObj.zh}`;
    const dir = path.join(OUT_ROOT, folderName);
    fs.mkdirSync(dir, { recursive: true });

    const svgPath = path.join(tmpDir, `ov_${pose.id}.svg`);
    const pngPath = path.join(dir, `${String(pose.id).padStart(3, '0')}_${pose.zh}_${pose.focal}.png`);
    fs.writeFileSync(svgPath, build1080pOverlaySvg(pose, catObj));
    return { svgPath, pngPath };
  });

  // Parallel pool of 8 rsvg-convert workers
  let cursor = 0;
  const concurrency = 8;
  async function worker() {
    while (cursor < tasks.length) {
      const job = tasks[cursor++];
      await new Promise((resolve, reject) => {
        execFile('rsvg-convert', ['-w', '1920', '-h', '1080', job.svgPath, '-o', job.pngPath], (err) =>
          err ? reject(err) : resolve()
        );
      });
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Exported ${tasks.length} transparent 1920x1080 PNG monitor overlays to ${OUT_ROOT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
