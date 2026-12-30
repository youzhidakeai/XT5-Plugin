#!/usr/bin/env node
/**
 * Pure In-Camera FUJIFILM X-T5 Multi-Folder Pose Asset Renderer
 * Generates:
 * 1. Main 3888x2592 (S 3:2) 1:1 Viewfinder Alignment HUD SVGs:
 *    - 101_HALF (DSCF1001..1016) 半身 16套
 *    - 102_FULL (DSCF2001..2016) 全身 16套
 *    - 103_STRT (DSCF3001..3016) 街拍 16套
 *    - 104_DUOS (DSCF4001..4016) 双人 16套
 *    - 105_MIRR (DSCF5001..5064) 全64套水平镜像版（机内拨轮直接看反向构图！）
 *    - 106_MEXP (DSCF6001..6064) 纯黑底零文字光学重曝底片版（配合机内多重曝光 BRIGHT 实时取景叠影）
 * 2. Dedicated Ultra-Bold 160x120 IFD1 Thumbnail SVGs:
 *    - X-T5's native "3x3 九宫格" & "10x10 百宫格" Playback grid reads IFD1 (160x120) instead of the main image!
 *    - By rendering a dedicated bold-stroke, color-coded UI tile into IFD1, X-T5's native 9-frame playback
 *      transforms into a crystal-clear native in-camera graphical pose selector menu!
 * 3. Printable Credit-Card / Pocket Optical Sheet SVG (8x8 = 64 pure-black wireframes for 2-second Multi-Exposure Frame-1 lock).
 */

import fs from 'node:fs';
import path from 'node:path';
import { POSES, POSE_CATEGORIES, renderPoseSvgContent } from '../src/poses-data.js';

const outDir = process.argv[2] || '/tmp/xt5_incamera_svgs';
fs.mkdirSync(outDir, { recursive: true });

const CAT_FOLDER_MAP = {
  half: { folder: '101_HALF', baseNum: 1000, rating: 1, color: '#DE543E', label: '半身' },
  full: { folder: '102_FULL', baseNum: 2000, rating: 2, color: '#3B82F6', label: '全身' },
  street: { folder: '103_STRT', baseNum: 3000, rating: 3, color: '#F59E0B', label: '街拍' },
  duo: { folder: '104_DUOS', baseNum: 4000, rating: 4, color: '#10B981', label: '双人' }
};

const FILM_MODE_HEX = {
  'PROVIA': 0x0000,
  'ASTIA': 0x0120,
  'Velvia': 0x0200,
  'PRO Neg. Std': 0x0500,
  'CLASSIC CHROME': 0x0600,
  'ETERNA': 0x0700,
  'CLASSIC Neg.': 0x0800,
  'NOSTALGIC Neg.': 0x0900,
  'REALA ACE': 0x0a00
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildMainHudSvg(pose, catInfo, mirror = false) {
  const globalNo = String(pose.id).padStart(2, '0');
  const catNo = String(pose.idx).padStart(2, '0');
  const mirrorTag = mirror ? ' [镜像]' : '';

  const innerPose = renderPoseSvgContent(pose, {
    color: '#F6F1E6',
    strokeWidth: 3.6,
    mirror,
    showGuides: true,
    showAfBox: true,
    afActive: true,
    uidPrefix: `m_${pose.id}_${mirror ? 'r' : 'n'}`
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="1944" height="1296">
  <rect width="900" height="600" fill="#101216"/>
  <g stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1">
    <line x1="300" y1="0" x2="300" y2="600"/>
    <line x1="600" y1="0" x2="600" y2="600"/>
    <line x1="0" y1="200" x2="900" y2="200"/>
    <line x1="0" y1="400" x2="900" y2="400"/>
  </g>
  ${innerPose}
  <rect x="0" y="0" width="900" height="44" fill="#090A0D" fill-opacity="0.85"/>
  <rect x="16" y="9" width="92" height="26" rx="5" fill="${catInfo.color}"/>
  <text x="62" y="27" text-anchor="middle" fill="#FFFFFF" font-family="PingFang SC, Hiragino Sans GB, sans-serif" font-size="13" font-weight="800">${esc(catInfo.label)} ${catNo}/16</text>
  <text x="120" y="27" fill="#F6F1E6" font-family="PingFang SC, Hiragino Sans GB, sans-serif" font-size="16" font-weight="800">#${globalNo} ${esc(pose.zh)}${mirrorTag} <tspan fill="#94A3B8" font-size="12" font-weight="600">${esc(pose.en)}</tspan></text>
  <text x="884" y="27" text-anchor="end" fill="#F5B942" font-family="PingFang SC, Hiragino Sans GB, sans-serif" font-size="13" font-weight="700">${esc(pose.lens)} · ${esc(pose.aperture)} · ${esc(pose.comp)} · ${esc(pose.film)}</text>

  <rect x="0" y="552" width="900" height="48" fill="#090A0D" fill-opacity="0.88"/>
  <rect x="16" y="564" width="4" height="24" rx="2" fill="${catInfo.color}"/>
  <text x="30" y="581" fill="#E6E1D6" font-family="PingFang SC, Hiragino Sans GB, sans-serif" font-size="13.5" font-weight="600">${esc(pose.tip)}</text>
</svg>`;
}

/**
 * Dedicated 160x120 IFD1 Thumbnail SVG so X-T5's native "3x3 九宫格" & "10x10 百宫格"
 * looks like an ultra-crisp native camera plugin grid menu!
 */
function buildNineGridTileThumbSvg(pose, catInfo, mirror = false, pureClean = false) {
  const catNo = String(pose.idx).padStart(2, '0');
  const accent = pureClean ? '#8B5CF6' : catInfo.color;
  const tag = pureClean ? `重曝${String(pose.id).padStart(2, '0')}` : `${catInfo.label}${catNo}`;

  const boldPose = renderPoseSvgContent(pose, {
    color: '#FFFFFF',
    strokeWidth: 11.5, // Extra bold so 160x120 tile on X-T5 3x3 LCD grid is razor-clear!
    mirror,
    showGuides: false,
    showAfBox: false,
    uidPrefix: `th_${pose.id}_${mirror ? 'r' : 'n'}_${pureClean ? 'c' : 'h'}`
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="160" height="120">
  <rect width="320" height="240" fill="#121419"/>
  <rect x="2" y="2" width="316" height="236" rx="10" fill="none" stroke="${accent}" stroke-width="4" stroke-opacity="0.85"/>
  <!-- Top Badge Bar -->
  <rect x="0" y="0" width="320" height="36" fill="${accent}"/>
  <text x="12" y="25" fill="#FFFFFF" font-family="PingFang SC, sans-serif" font-size="20" font-weight="800">${esc(tag)}${mirror ? '·镜' : ''}</text>
  <text x="308" y="25" text-anchor="end" fill="#FFFFFF" font-family="PingFang SC, sans-serif" font-size="18" font-weight="700">${esc(pose.focal)}</text>

  <!-- Scaled 900x600 Pose inside middle area (320 x 166) -->
  <g transform="translate(20, 34) scale(0.3111)">
    ${boldPose}
  </g>

  <!-- Giant Readable Bottom Title for X-T5 3x3 Matrix -->
  <rect x="0" y="196" width="320" height="44" fill="#08090C" fill-opacity="0.92"/>
  <text x="160" y="226" text-anchor="middle" fill="#F6F1E6" font-family="PingFang SC, sans-serif" font-size="25" font-weight="800">${esc(pose.zh)}</text>
</svg>`;
}

/**
 * Pure Black (#000000) Zero-Text Wireframe for X-T5 In-Camera Multiple Exposure ("BRIGHT" mode)
 */
function buildPureMultiExpSvg(pose, mirror = false) {
  const innerPose = renderPoseSvgContent(pose, {
    color: '#D6D3CD',
    strokeWidth: 3.8,
    mirror,
    showGuides: false,
    showAfBox: false,
    uidPrefix: `me_${pose.id}_${mirror ? 'r' : 'n'}`
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="1944" height="1296">
  <rect width="900" height="600" fill="#000000"/>
  ${innerPose}
</svg>`;
}

const jobs = [];

// 1. Category Folders 101_HALF .. 104_DUOS (16 poses each -> <2 pages in X-T5 3x3 grid!)
for (const pose of POSES) {
  const catInfo = CAT_FOLDER_MAP[pose.cat];
  const dscf = `DSCF${catInfo.baseNum + pose.idx}.JPG`;
  const mainSvgPath = path.join(outDir, `${catInfo.folder}_${dscf}.svg`);
  const thumbSvgPath = path.join(outDir, `${catInfo.folder}_${dscf}_thumb.svg`);

  fs.writeFileSync(mainSvgPath, buildMainHudSvg(pose, catInfo, false));
  fs.writeFileSync(thumbSvgPath, buildNineGridTileThumbSvg(pose, catInfo, false, false));

  jobs.push({
    folder: catInfo.folder,
    dscf,
    mainSvgPath,
    thumbSvgPath,
    poseId: pose.id,
    focalMm: parseInt(pose.focal, 10) || 35,
    apertureF: parseFloat(pose.aperture.replace('f/', '')) || 2.0,
    lens: pose.lens,
    rating: pose.score >= 96 ? 5 : catInfo.rating,
    catRating: catInfo.rating,
    filmMode: FILM_MODE_HEX[pose.film] ?? 0x0000,
    afX: pose.af[0],
    afY: pose.af[1]
  });
}

// 2. Folder 105_MIRR: All 64 Horizontal Mirrored Poses (DSCF5001..5064)
for (const pose of POSES) {
  const catInfo = CAT_FOLDER_MAP[pose.cat];
  const dscf = `DSCF${5000 + pose.id}.JPG`;
  const mainSvgPath = path.join(outDir, `105_MIRR_${dscf}.svg`);
  const thumbSvgPath = path.join(outDir, `105_MIRR_${dscf}_thumb.svg`);

  fs.writeFileSync(mainSvgPath, buildMainHudSvg(pose, catInfo, true));
  fs.writeFileSync(thumbSvgPath, buildNineGridTileThumbSvg(pose, catInfo, true, false));

  jobs.push({
    folder: '105_MIRR',
    dscf,
    mainSvgPath,
    thumbSvgPath,
    poseId: pose.id,
    focalMm: parseInt(pose.focal, 10) || 35,
    apertureF: parseFloat(pose.aperture.replace('f/', '')) || 2.0,
    lens: pose.lens,
    rating: catInfo.rating,
    catRating: catInfo.rating,
    filmMode: FILM_MODE_HEX[pose.film] ?? 0x0000,
    afX: 1 - pose.af[0],
    afY: pose.af[1]
  });
}

// 3. Folder 106_MEXP: All 64 Pure-Black Zero-Text Optical Targets (DSCF6001..6064)
for (const pose of POSES) {
  const catInfo = CAT_FOLDER_MAP[pose.cat];
  const dscf = `DSCF${6000 + pose.id}.JPG`;
  const mainSvgPath = path.join(outDir, `106_MEXP_${dscf}.svg`);
  const thumbSvgPath = path.join(outDir, `106_MEXP_${dscf}_thumb.svg`);

  fs.writeFileSync(mainSvgPath, buildPureMultiExpSvg(pose, false));
  fs.writeFileSync(thumbSvgPath, buildNineGridTileThumbSvg(pose, catInfo, false, true));

  jobs.push({
    folder: '106_MEXP',
    dscf,
    mainSvgPath,
    thumbSvgPath,
    poseId: pose.id,
    focalMm: parseInt(pose.focal, 10) || 35,
    apertureF: parseFloat(pose.aperture.replace('f/', '')) || 2.0,
    lens: pose.lens,
    rating: catInfo.rating,
    catRating: catInfo.rating,
    filmMode: FILM_MODE_HEX[pose.film] ?? 0x0000,
    afX: pose.af[0],
    afY: pose.af[1]
  });
}

// 4. Printable High-Res 8x8 Pocket Optical Reference Sheet (for wallet card / quick Multi-Exposure Frame-1 snap)
const sheetCells = POSES.map((pose, idx) => {
  const col = idx % 8;
  const row = Math.floor(idx / 8);
  const x = 40 + col * 460;
  const y = 130 + row * 340;
  const catInfo = CAT_FOLDER_MAP[pose.cat];
  const pSvg = renderPoseSvgContent(pose, {
    color: '#F6F1E6',
    strokeWidth: 4.5,
    showGuides: false,
    showAfBox: false,
    uidPrefix: `sh_${pose.id}`
  });
  return `
    <g transform="translate(${x}, ${y})">
      <rect width="440" height="293" rx="8" fill="#000000" stroke="#2A2D36" stroke-width="2"/>
      <g transform="scale(0.4889)">${pSvg}</g>
      <text x="12" y="318" fill="${catInfo.color}" font-family="PingFang SC, sans-serif" font-size="18" font-weight="800">#${String(pose.id).padStart(2, '0')}</text>
      <text x="58" y="318" fill="#E6E1D6" font-family="PingFang SC, sans-serif" font-size="18" font-weight="700">${esc(pose.zh)} · ${esc(pose.focal)}</text>
    </g>
  `;
}).join('');

const pocketSheetSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3740 2900" width="3740" height="2900">
  <rect width="3740" height="2900" fill="#0B0C0F"/>
  <text x="45" y="78" fill="#F6F1E6" font-family="PingFang SC, sans-serif" font-size="42" font-weight="800">FUJIFILM X-T5 · 64 套人像姿势线稿光学底片总表（支持打印折叠放相机包 / 多重曝光 BRIGHT 第1帧速拍）</text>
  ${sheetCells}
</svg>`;

fs.writeFileSync(path.join(outDir, 'pocket_sheet.svg'), pocketSheetSvg);
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(jobs, null, 2));
console.log(`Prepared ${jobs.length} X-T5 in-camera DCF jobs across 6 folders + 8x8 optical sheet.`);
