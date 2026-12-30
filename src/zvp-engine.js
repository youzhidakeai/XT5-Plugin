/**
 * Authentic ZPPOS01 (.zppose) Binary Decoder, Dual-Layer Renderer & Bundler
 * Directly aligned with nolan2628/ZVE10-Plugin (include/zvp_pose.h) & nolan2628/ZVP-Share,
 * adapted for FUJIFILM X-T5 native 3:2 / 2:3 sensor framing and Rule-of-Thirds anchor placement.
 */

export const ZPPOSE_MAGIC = 'ZPPOS01\0';
export const ZPPOSE_VERSION = 1;
export const ZPPOSE_W = 640;
export const ZPPOSE_H = 480;
export const ZPPOSE_PIXELS = ZPPOSE_W * ZPPOSE_H;
export const ZPPOSE_MASK_BYTES = ZPPOSE_PIXELS / 4; // 76,800 B
export const ZPPOSE_HEADER_SIZE = 32;
export const ZPPOSE_ENTRY_SIZE = 48;
export const ZPPOSE_FLAG_PORTRAIT = 1;

export const ZVP_COLORS = [
  { id: 'amber', hex: '#FFAA00', rgb: [255, 170, 0],   zh: '琥珀黄' },
  { id: 'white', hex: '#FFFFFF', rgb: [255, 255, 255], zh: '纯白' },
  { id: 'green', hex: '#44DD88', rgb: [68, 221, 136],  zh: '翠绿' },
  { id: 'cyan',  hex: '#44CCFF', rgb: [68, 204, 255],  zh: '青蓝' },
  { id: 'coral', hex: '#FB7185', rgb: [251, 113, 133], zh: '富士红' }
];

// IEEE 802.3 CRC32
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

export function crc32Bytes(u8, start = 0, end = u8.length) {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Decodes ZPPOS01 4-opcode byte-level RLE into 307,200 2-bit pixels (0..3):
 *   0 = transparent
 *   1 = 1px soft dark outline (4-neighborhood of primary stroke)
 *   2 = primary bold contour line
 *   3 = internal 3D anatomical / detail line
 */
export function decodePoseRle2Bit(rle) {
  const mask = new Uint8Array(ZPPOSE_MASK_BYTES);
  let pos = 0;
  let outPos = 0;
  while (pos < rle.length) {
    const tag = rle[pos++];
    const op = (tag >>> 6) & 3;
    const arg = tag & 0x3f;
    if (op === 0) {
      const run = arg + 1;
      if (outPos + run > ZPPOSE_MASK_BYTES) throw new Error('RLE short-zero overflow');
      outPos += run;
    } else if (op === 1) {
      if (pos >= rle.length) throw new Error('RLE long-zero truncated');
      const run = ((arg << 8) | rle[pos++]) + 1;
      if (outPos + run > ZPPOSE_MASK_BYTES) throw new Error('RLE long-zero overflow');
      outPos += run;
    } else if (op === 2) {
      if (pos >= rle.length) throw new Error('RLE repeat truncated');
      const val = rle[pos++];
      const run = arg + 2;
      if (outPos + run > ZPPOSE_MASK_BYTES) throw new Error('RLE repeat overflow');
      mask.fill(val, outPos, outPos + run);
      outPos += run;
    } else {
      const run = arg + 1;
      if (pos + run > rle.length || outPos + run > ZPPOSE_MASK_BYTES) throw new Error('RLE literal overflow');
      mask.set(rle.subarray(pos, pos + run), outPos);
      pos += run;
      outPos += run;
    }
  }
  if (outPos !== ZPPOSE_MASK_BYTES) {
    throw new Error(`RLE length mismatch: ${outPos} != ${ZPPOSE_MASK_BYTES}`);
  }
  const pixels = new Uint8Array(ZPPOSE_PIXELS);
  for (let i = 0; i < ZPPOSE_MASK_BYTES; i++) {
    const b = mask[i];
    const base = i * 4;
    pixels[base] = b & 3;
    pixels[base + 1] = (b >>> 2) & 3;
    pixels[base + 2] = (b >>> 4) & 3;
    pixels[base + 3] = (b >>> 6) & 3;
  }
  return pixels;
}

/**
 * Encodes 307,200 2-bit pixels (0..3) into official ZPPOS01 4-opcode RLE stream.
 */
export function encodePoseRle2Bit(pixels) {
  if (pixels.length !== ZPPOSE_PIXELS) throw new Error('Expected 640x480 pixels');
  const raw = new Uint8Array(ZPPOSE_MASK_BYTES);
  for (let i = 0; i < ZPPOSE_MASK_BYTES; i++) {
    const b = i * 4;
    raw[i] = (pixels[b] & 3) | ((pixels[b + 1] & 3) << 2) | ((pixels[b + 2] & 3) << 4) | ((pixels[b + 3] & 3) << 6);
  }

  const out = [];
  const lit = [];
  const flushLit = () => {
    let p = 0;
    while (p < lit.length) {
      const chunk = lit.slice(p, p + 64);
      out.push(0xc0 | (chunk.length - 1), ...chunk);
      p += chunk.length;
    }
    lit.length = 0;
  };

  let i = 0;
  while (i < raw.length) {
    const b = raw[i];
    if (b === 0) {
      let run = 1;
      const lim = Math.min(raw.length, i + 16384);
      while (i + run < lim && raw[i + run] === 0) run++;
      if (run >= 2 || lit.length === 0) {
        flushLit();
        const rm1 = run - 1;
        if (run <= 64) out.push(rm1);
        else out.push(0x40 | (rm1 >> 8), rm1 & 0xff);
        i += run;
        continue;
      }
    }
    let run = 1;
    const lim = Math.min(raw.length, i + 65);
    while (i + run < lim && raw[i + run] === b) run++;
    if (run >= 3) {
      flushLit();
      out.push(0x80 | (run - 2), b);
      i += run;
    } else {
      lit.push(b);
      i++;
      if (lit.length >= 64) flushLit();
    }
  }
  flushLit();
  return new Uint8Array(out);
}

/**
 * Parses an official ZPPOS01 (.zppose) binary buffer with full header & entry CRC32 verification.
 */
export function parseZpposeBundle(arrayBuffer) {
  const buf = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
  if (buf.length < ZPPOSE_HEADER_SIZE) throw new Error('文件小于 32B Header');
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const magic = String.fromCharCode(...buf.subarray(0, 8));
  if (magic !== ZPPOSE_MAGIC) throw new Error('无效 ZPPOS01 文件头');

  const ver = dv.getUint32(8, true);
  const count = dv.getUint16(12, true);
  const w = dv.getUint16(14, true);
  const h = dv.getUint16(16, true);
  const hcrc = dv.getUint32(28, true);
  if (ver !== ZPPOSE_VERSION || w !== ZPPOSE_W || h !== ZPPOSE_H || count < 1) {
    throw new Error(`ZPPOS01 头参数不支持 (ver=${ver}, ${w}x${h}, count=${count})`);
  }
  if (crc32Bytes(buf, 0, 28) !== hcrc) throw new Error('ZPPOS01 Header CRC32 校验失败');

  const tblEnd = ZPPOSE_HEADER_SIZE + count * ZPPOSE_ENTRY_SIZE;
  const td = new TextDecoder('utf-8');
  const entries = [];

  for (let i = 0; i < count; i++) {
    const eOff = ZPPOSE_HEADER_SIZE + i * ZPPOSE_ENTRY_SIZE;
    const ns = buf.subarray(eOff, eOff + 32);
    const nul = ns.indexOf(0);
    const name = td.decode(ns.subarray(0, nul >= 0 ? nul : 32));
    const category = buf[eOff + 32];
    const flags = buf[eOff + 33];
    const angle = buf[eOff + 34];
    const dOff = dv.getUint32(eOff + 36, true);
    const dLen = dv.getUint32(eOff + 40, true);
    const dCrc = dv.getUint32(eOff + 44, true);
    if (dOff < tblEnd || dOff + dLen > buf.length || dLen === 0) {
      throw new Error(`ZPPOS01 条目 #${i} 数据越界`);
    }
    const rleBytes = buf.subarray(dOff, dOff + dLen);
    if (crc32Bytes(rleBytes, 0, rleBytes.length) !== dCrc) {
      throw new Error(`ZPPOS01 条目 #${i} CRC32 校验失败`);
    }
    entries.push({
      index: i,
      name,
      category,
      flags,
      angle,
      portraitSrc: Boolean(flags & ZPPOSE_FLAG_PORTRAIT),
      rleBytes
    });
  }
  return entries;
}

/**
 * Builds a spec-compliant ZPPOS01 (.zppose) binary buffer with valid header & payload CRC32s.
 */
export function buildOfficialZpposeBundle(items) {
  const enc = new TextEncoder();
  const payloadStart = ZPPOSE_HEADER_SIZE + items.length * ZPPOSE_ENTRY_SIZE;
  let payloadTotal = 0;
  const prepared = items.map((it) => {
    const rle = it.rleBytes || encodePoseRle2Bit(it.pixels);
    payloadTotal += rle.length;
    return { it, rle };
  });

  const out = new Uint8Array(payloadStart + payloadTotal);
  const dv = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) out[i] = ZPPOSE_MAGIC.charCodeAt(i);
  dv.setUint32(8, ZPPOSE_VERSION, true);
  dv.setUint16(12, prepared.length, true);
  dv.setUint16(14, ZPPOSE_W, true);
  dv.setUint16(16, ZPPOSE_H, true);
  dv.setUint32(28, crc32Bytes(out, 0, 28), true);

  let dataOff = payloadStart;
  prepared.forEach(({ it, rle }, idx) => {
    const eOff = ZPPOSE_HEADER_SIZE + idx * ZPPOSE_ENTRY_SIZE;
    const nb = enc.encode(it.name || `custom_${idx + 1}`).slice(0, 31);
    out.set(nb, eOff);
    out[eOff + 32] = (it.category ?? 5) & 0xff;
    out[eOff + 33] = (it.flags ?? 0) & 0xff;
    out[eOff + 34] = (it.angle ?? 0) & 0xff;
    dv.setUint32(eOff + 36, dataOff, true);
    dv.setUint32(eOff + 40, rle.length, true);
    dv.setUint32(eOff + 44, crc32Bytes(rle, 0, rle.length), true);
    out.set(rle, dataOff);
    dataOff += rle.length;
  });
  return out;
}

// ==================== Bundle Fetch & Decoded Pixel Cache ====================
const bundleCache = new Map(); // packId -> Promise<entries[]>
const pixelCache = new Map();  // `${packId}:${entryIdx}` -> Uint8Array(307200)

export async function loadPackEntries(packId, bundleUrl) {
  if (!bundleCache.has(packId)) {
    const p = fetch(bundleUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${bundleUrl}`);
        return res.arrayBuffer();
      })
      .then((buf) => parseZpposeBundle(buf));
    bundleCache.set(packId, p);
  }
  return bundleCache.get(packId);
}

export async function getPosePixels(packId, bundleUrl, entryIdx) {
  const key = `${packId}:${entryIdx}`;
  if (pixelCache.has(key)) return pixelCache.get(key);
  const entries = await loadPackEntries(packId, bundleUrl);
  const entry = entries[entryIdx];
  if (!entry) throw new Error(`Missing entry ${entryIdx} in ${packId}`);
  const pix = decodePoseRle2Bit(entry.rleBytes);
  // Keep LRU bounded to ~120 decoded masks (~36 MB max)
  if (pixelCache.size > 120) {
    const oldest = pixelCache.keys().next().value;
    pixelCache.delete(oldest);
  }
  pixelCache.set(key, pix);
  return pix;
}

/**
 * Renders an authentic ZPPOS01 2-bit dual-layer mask onto a target FUJIFILM X-T5 3:2 or 2:3 Canvas!
 *
 * opts:
 *  - colorId: 'amber' | 'white' | 'green' | 'cyan' | 'coral'
 *  - mirror: boolean
 *  - outline: boolean (1px dark anti-glare outline around main stroke, default true)
 *  - portraitSrc: boolean (entry flags & 1 -> upright 480x640)
 *  - anchor: 'left' | 'center' | 'right' (X-T5 3:2 Rule-of-Thirds horizontal placement!)
 *  - scale: number (0.8 .. 1.3, default 1.0)
 *  - background: optional fill color string (null = transparent live overlay)
 *  - af: optional [afX, afY] normalized upright coordinates for Fuji Eye-AF box
 *  - afLocked: boolean (green locked vs subtle white target box)
 */
export function renderZvpMaskToXt5Canvas(canvas, pixels, opts = {}) {
  const cw = canvas.width;
  const ch = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, cw, ch);

  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, cw, ch);
  }

  // 1. Paint 640x480 dual-layer RGBA offscreen buffer matching ZVE10-Plugin's exact LUT
  const off = document.createElement('canvas');
  off.width = ZPPOSE_W;
  off.height = ZPPOSE_H;
  const octx = off.getContext('2d');
  const imgData = octx.createImageData(ZPPOSE_W, ZPPOSE_H);
  const d = imgData.data;

  const col = ZVP_COLORS.find((c) => c.id === opts.colorId) || ZVP_COLORS[0];
  const [r, g, b] = col.rgb;
  const aOutline = opts.outline === false ? 0 : 175;

  for (let i = 0; i < ZPPOSE_PIXELS; i++) {
    const v = pixels[i];
    if (v === 0) continue;
    const o = i * 4;
    if (v === 2) {
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 252;
    } else if (v === 3) {
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 152;
    } else if (aOutline > 0) {
      d[o] = 0; d[o + 1] = 0; d[o + 2] = 0; d[o + 3] = aOutline;
    }
  }
  octx.putImageData(imgData, 0, 0);

  // 2. Upright dimensions (480x640 if portraitSrc else 640x480)
  const isPortSrc = Boolean(opts.portraitSrc);
  const uw = isPortSrc ? ZPPOSE_H : ZPPOSE_W; // 480 or 640
  const uh = isPortSrc ? ZPPOSE_W : ZPPOSE_H; // 640 or 480

  // Fit upright figure into X-T5 3:2 (e.g. 1200x800) or 2:3 (e.g. 800x1200) canvas
  const userScale = opts.scale || 1.0;
  const fitScale = Math.min((cw * 0.94) / uw, (ch * 0.95) / uh) * userScale;
  const drawW = uw * fitScale;
  const drawH = uh * fitScale;

  // Rule-of-Thirds Horizontal Anchor Adaptation for X-T5 3:2 Landscape Composition!
  let centerX = cw * 0.5;
  if (cw > ch) {
    if (opts.anchor === 'left') centerX = cw * 0.35;
    else if (opts.anchor === 'right') centerX = cw * 0.65;
  }
  const centerY = ch * 0.51;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(centerX, centerY);
  if (opts.mirror) ctx.scale(-1, 1);
  ctx.scale(fitScale, fitScale);
  if (isPortSrc) {
    // Rotate -90 deg (-PI/2 = 270 deg CW, matching ZVP-Share rotSteps=3)
    ctx.rotate(-Math.PI / 2);
  }
  ctx.drawImage(off, -ZPPOSE_W / 2, -ZPPOSE_H / 2);
  ctx.restore();

  // 3. Optional Fujifilm X-T5 Eye-AF Target Box mapped to upright pose coordinates
  if (opts.showAfBox && Array.isArray(opts.af)) {
    const rawAfX = opts.mirror ? (1 - opts.af[0]) : opts.af[0];
    const afPxX = centerX + (rawAfX - 0.5) * drawW;
    const afPxY = centerY + (opts.af[1] - 0.5) * drawH;
    const boxR = Math.max(14, Math.round(Math.min(cw, ch) * 0.026));

    ctx.save();
    ctx.strokeStyle = opts.afLocked ? '#37E37A' : 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = opts.afLocked ? 2.6 : 1.8;
    ctx.strokeRect(afPxX - boxR, afPxY - boxR, boxR * 2, boxR * 2);
    // Fuji crosshair ticks
    const tick = Math.round(boxR * 0.35);
    ctx.beginPath();
    ctx.moveTo(afPxX - boxR - tick, afPxY); ctx.lineTo(afPxX - boxR, afPxY);
    ctx.moveTo(afPxX + boxR, afPxY); ctx.lineTo(afPxX + boxR + tick, afPxY);
    ctx.moveTo(afPxX, afPxY - boxR - tick); ctx.lineTo(afPxX, afPxY - boxR);
    ctx.moveTo(afPxX, afPxY + boxR); ctx.lineTo(afPxX, afPxY + boxR + tick);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Extracts a ZVE10-Plugin compatible 640x480 2-bit dual-layer mask (0=bg, 1=outline, 2=core, 3=detail)
 * from any uploaded reference photo in the browser.
 */
export function extractPhotoToZvpMask(img, opts = {}) {
  const threshold = opts.threshold ?? 40;
  const blur = opts.blur ?? 2;
  const portraitSrc = img.height > img.width;

  // Work in upright 480x640 if vertical photo, then rotate +90 deg CW into 640x480 storage (PORTRAIT_SRC)
  const uw = portraitSrc ? ZPPOSE_H : ZPPOSE_W;
  const uh = portraitSrc ? ZPPOSE_W : ZPPOSE_H;

  const off = document.createElement('canvas');
  off.width = uw;
  off.height = uh;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, uw, uh);
  if (blur > 0) ctx.filter = `blur(${blur * 0.65}px)`;
  const sc = Math.min(uw / img.width, uh / img.height);
  ctx.drawImage(img, (uw - img.width * sc) / 2, (uh - img.height * sc) / 2, img.width * sc, img.height * sc);
  ctx.filter = 'none';

  const { data } = ctx.getImageData(0, 0, uw, uh);
  const lum = new Float32Array(uw * uh);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    lum[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  const upright = new Uint8Array(uw * uh);
  const hi = threshold * 3.1;
  const lo = threshold * 1.85;
  for (let y = 1; y < uh - 1; y++) {
    for (let x = 1; x < uw - 1; x++) {
      const idx = y * uw + x;
      const gx = -lum[idx - uw - 1] + lum[idx - uw + 1] - 2 * lum[idx - 1] + 2 * lum[idx + 1] - lum[idx + uw - 1] + lum[idx + uw + 1];
      const gy = -lum[idx - uw - 1] - 2 * lum[idx - uw] - lum[idx - uw + 1] + lum[idx + uw - 1] + 2 * lum[idx + uw] + lum[idx + uw + 1];
      const mag = Math.hypot(gx, gy);
      if (mag >= hi) upright[idx] = 2;
      else if (mag >= lo) upright[idx] = 3;
    }
  }

  // Add 1px 4-neighborhood dark outline (val=1) around val=2 strokes
  for (let y = 1; y < uh - 1; y++) {
    for (let x = 1; x < uw - 1; x++) {
      const idx = y * uw + x;
      if (upright[idx] === 2) {
        if (upright[idx - 1] === 0) upright[idx - 1] = 1;
        if (upright[idx + 1] === 0) upright[idx + 1] = 1;
        if (upright[idx - uw] === 0) upright[idx - uw] = 1;
        if (upright[idx + uw] === 0) upright[idx + uw] = 1;
      }
    }
  }

  if (!portraitSrc) return { pixels: upright, portraitSrc: false };

  // Rotate +90 deg CW from upright 480x640 (ux, uy) into stored 640x480 (sx = 639 - uy, sy = ux)
  const stored = new Uint8Array(ZPPOSE_PIXELS);
  for (let uy = 0; uy < uh; uy++) {
    const sx = 639 - uy;
    for (let ux = 0; ux < uw; ux++) {
      stored[ux * ZPPOSE_W + sx] = upright[uy * uw + ux];
    }
  }
  return { pixels: stored, portraitSrc: true };
}
