/**
 * Custom Photo -> Portrait Pose Line-Art Extractor (Sobel Gradient + Adaptive Non-Max Threshold)
 * & Binary .zppose (ZPPOS01 2-bit RLE 640x480 semantic mask) / .xtpose.json Encoder & Decoder.
 */

const ZPPOSE_MAGIC = 'ZPPOS01\0';
const ZP_W = 640;
const ZP_H = 480;

/**
 * Extracts a clean 640x480 binary edge mask (Uint8Array: 0 = transparent, 1 = primary line, 2 = soft contour)
 * from an ImageBitmap / HTMLImageElement.
 */
export function extractLineArtMask(img, opts = {}) {
  const threshold = opts.threshold ?? 42;
  const blurRadius = opts.blur ?? 2;
  const dilate = opts.dilate ?? 1;

  const off = document.createElement('canvas');
  off.width = ZP_W;
  off.height = ZP_H;
  const ctx = off.getContext('2d', { willReadFrequently: true });

  // Fit 3:2 / 4:3 centered
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, ZP_W, ZP_H);
  if (blurRadius > 0) {
    ctx.filter = `blur(${blurRadius * 0.7}px)`;
  }
  const scale = Math.min(ZP_W / img.width, ZP_H / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (ZP_W - dw) / 2, (ZP_H - dh) / 2, dw, dh);
  ctx.filter = 'none';

  const { data } = ctx.getImageData(0, 0, ZP_W, ZP_H);
  const lum = new Float32Array(ZP_W * ZP_H);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    lum[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  // Sobel edge magnitude
  const rawMask = new Uint8Array(ZP_W * ZP_H);
  const hiThresh = threshold * 3.2;
  const loThresh = threshold * 2.0;

  for (let y = 1; y < ZP_H - 1; y++) {
    for (let x = 1; x < ZP_W - 1; x++) {
      const idx = y * ZP_W + x;
      const gx =
        -lum[idx - ZP_W - 1] + lum[idx - ZP_W + 1] -
        2 * lum[idx - 1] + 2 * lum[idx + 1] -
        lum[idx + ZP_W - 1] + lum[idx + ZP_W + 1];
      const gy =
        -lum[idx - ZP_W - 1] - 2 * lum[idx - ZP_W] - lum[idx - ZP_W + 1] +
        lum[idx + ZP_W - 1] + 2 * lum[idx + ZP_W] + lum[idx + ZP_W + 1];
      const mag = Math.hypot(gx, gy);
      if (mag >= hiThresh) rawMask[idx] = 1;
      else if (mag >= loThresh) rawMask[idx] = 2;
    }
  }

  if (dilate <= 0) return rawMask;

  const out = new Uint8Array(rawMask);
  for (let d = 0; d < dilate; d++) {
    const src = new Uint8Array(out);
    for (let y = 1; y < ZP_H - 1; y++) {
      for (let x = 1; x < ZP_W - 1; x++) {
        const idx = y * ZP_W + x;
        if (src[idx] === 1) {
          out[idx - 1] = 1;
          out[idx + 1] = 1;
          out[idx - ZP_W] = 1;
          out[idx + ZP_W] = 1;
        }
      }
    }
  }
  return out;
}

/**
 * Renders a 640x480 2-bit semantic mask onto any target canvas (e.g., 900x600 3:2) with tint & mirror.
 */
export function drawMaskToCanvas(canvas, mask, opts = {}) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, w, h);
  }

  const hex = (opts.color || '#F6F1E6').replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16) || 246;
  const g = parseInt(hex.slice(2, 4), 16) || 241;
  const b = parseInt(hex.slice(4, 6), 16) || 230;

  const tmp = document.createElement('canvas');
  tmp.width = ZP_W;
  tmp.height = ZP_H;
  const tctx = tmp.getContext('2d');
  const imgData = tctx.createImageData(ZP_W, ZP_H);
  const px = imgData.data;

  for (let i = 0; i < mask.length; i++) {
    const v = mask[i];
    if (v === 0) continue;
    const o = i * 4;
    px[o] = r;
    px[o + 1] = g;
    px[o + 2] = b;
    px[o + 3] = v === 1 ? 245 : 120;
  }
  tctx.putImageData(imgData, 0, 0);

  ctx.save();
  if (opts.mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  // Center inside 3:2 canvas preserving aspect
  const scale = Math.min(w / ZP_W, h / ZP_H);
  const dw = ZP_W * scale;
  const dh = ZP_H * scale;
  ctx.drawImage(tmp, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.restore();
}

/**
 * Encodes an array of custom poses into compact ZPPOS01 2-bit RLE binary format (.zppose).
 * Header: "ZPPOS01\0" (8B) | version u16 (1) | count u16 | [ entries... ]
 * Each entry: name UTF-8 (64B padded) | tip UTF-8 (128B padded) | rleByteLen u32 | RLE pairs [val(2b)|run(6b) or extended]
 */
export function encodeZpposeBundle(customPoses) {
  const enc = new TextEncoder();
  const chunks = [];

  const header = new Uint8Array(12);
  header.set(enc.encode(ZPPOSE_MAGIC).slice(0, 8), 0);
  const hView = new DataView(header.buffer);
  hView.setUint16(8, 1, true);
  hView.setUint16(10, customPoses.length, true);
  chunks.push(header);

  for (const item of customPoses) {
    const rle = rleEncode2Bit(item.mask);
    const meta = new Uint8Array(64 + 128 + 4);
    meta.set(enc.encode(item.zh || 'Custom Pose').slice(0, 63), 0);
    meta.set(enc.encode(item.tip || '').slice(0, 127), 64);
    new DataView(meta.buffer).setUint32(192, rle.length, true);
    chunks.push(meta, rle);
  }

  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export function decodeZpposeBundle(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const dec = new TextDecoder();
  const magic = dec.decode(bytes.slice(0, 7));
  if (magic !== 'ZPPOS01') {
    throw new Error('无效的 .zppose 文件头 (需要 ZPPOS01 格式)');
  }
  const view = new DataView(arrayBuffer);
  const count = view.getUint16(10, true);
  let offset = 12;
  const poses = [];

  for (let i = 0; i < count; i++) {
    const zhRaw = bytes.slice(offset, offset + 64);
    const zh = dec.decode(zhRaw).replace(/\0+$/, '') || `自定义姿势 ${i + 1}`;
    const tipRaw = bytes.slice(offset + 64, offset + 192);
    const tip = dec.decode(tipRaw).replace(/\0+$/, '');
    const rleLen = view.getUint32(offset + 192, true);
    offset += 196;
    const rleData = bytes.slice(offset, offset + rleLen);
    offset += rleLen;
    const mask = rleDecode2Bit(rleData, ZP_W * ZP_H);
    poses.push({ zh, tip, mask });
  }
  return poses;
}

function rleEncode2Bit(mask) {
  const out = [];
  let i = 0;
  while (i < mask.length) {
    const val = mask[i] & 0x03;
    let run = 1;
    while (i + run < mask.length && (mask[i + run] & 0x03) === val && run < 63) {
      run++;
    }
    out.push((val << 6) | run);
    i += run;
  }
  return new Uint8Array(out);
}

function rleDecode2Bit(rle, totalPixels) {
  const mask = new Uint8Array(totalPixels);
  let pos = 0;
  for (let i = 0; i < rle.length && pos < totalPixels; i++) {
    const byte = rle[i];
    const val = (byte >> 6) & 0x03;
    const run = byte & 0x3f;
    for (let k = 0; k < run && pos < totalPixels; k++) {
      mask[pos++] = val;
    }
  }
  return mask;
}
