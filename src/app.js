/**
 * XT5 Pose Monitor Pro — Authentic GitHub ZVE10-Plugin / ZVP-Share Edition
 * - Directly loads & decodes all 18 official CC0-1.0 .zppose packs (1,289 genuine portrait wireframes!)
 * - Dual-layer 2-bit RLE rendering (bold contour + 1px dark anti-glare outline + 3D construction detail)
 * - Adapted for FUJIFILM X-T5: 3:2 Landscape (with Left/Center/Right Rule-of-Thirds placement) & 2:3 Portrait
 * - Zero-overlap docked split interface + IntersectionObserver lazy thumbnail canvas rendering
 * - iPhone 16 Pro Hot-Shoe Co-Axial Lens Sync + 1920x1080 Transparent PNG Exporter
 */

import {
  ZVP_COLORS,
  getPosePixels,
  parseZpposeBundle,
  decodePoseRle2Bit,
  buildOfficialZpposeBundle,
  renderZvpMaskToXt5Canvas,
  extractPhotoToZvpMask
} from './zvp-engine.js';
import { FUJI_LUTS } from './fuji-luts.js';

const GRIDS = [
  { name: '网格9', cls: 'grid-9' },
  { name: '网格24', cls: 'grid-24' },
  { name: '无网格', cls: 'grid-none' }
];

// Maps X-T5 APS-C focal length (mm) across user's 4 lenses (13mm .. 75mm)
// to iPhone 16 Pro's multi-camera zoom factor (24mm 1x main baseline; 0.82x ultra-wide; 4.7x = 113mm 5x tetraprism!)
function focalMmToIphone16ProZoom(mm) {
  const equiv = mm * 1.5; // 13->19.5, 17->25.5, 23->34.5, 33->49.5, 40->60, 50->75, 75->112.5
  return Math.round((equiv / 24) * 100) / 100;
}

function snapFocalBucketMm(mm) {
  if (mm <= 14) return 13;
  if (mm <= 19) return 18;
  if (mm <= 29) return 23;
  if (mm <= 44) return 35;
  if (mm <= 58) return 50;
  return 75;
}

const FAV_KEY = 'xt5_zvp_favorites_v1';
const SB_PAGE_SIZE = 40;
const CAT_PAGE_SIZE = 60;

function loadFavs() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

function saveFavs(set) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify([...set]));
  } catch {}
}

const state = {
  catalog: null,
  packMap: new Map(),       // packId -> pack metadata
  allItems: [],             // 1,289 official items + custom items
  customItems: [],          // { gid, packId:'custom', pixels, portraitSrc, ... }
  activeGid: 1,
  filterPack: 'tangshuipian-shinei-half',
  filterLens: 'all',        // 'all' | 'viltrox_13' | 'sigma_17_40' | 'sigma_18_50' | 'viltrox_75'
  includeCompatLenses: false,
  searchQuery: '',
  sbPage: 0,
  catPage: 0,
  favorites: loadFavs(),

  // X-T5 Viewfinder & ZVP Overlay Config
  overlayEnabled: true,
  portraitMode: false,      // false = X-T5 3:2 Landscape, true = X-T5 2:3 Vertical Portrait
  anchor: 'center',         // 'left' | 'center' | 'right' (X-T5 3:2 Rule-of-Thirds shift)
  poseScale: 1.0,
  mirror: false,
  colorIdx: 0,              // 0 = Amber #FFAA00 (authentic ZVE10-Plugin default!)
  outline: true,            // 1px dark anti-glare outline
  opacity: 0.85,
  gridIdx: 0,
  lutIdx: 1,                // CLASSIC Neg.
  cleanFullscreen: false,
  s1Locked: false,

  // Camera / iPhone 16 Pro Co-axial
  coaxialActive: false,
  coaxialZoom: 2.15,
  autoSyncZoom: true,
  usingLiveCamera: false,
  activeStream: null,

  // Custom Studio
  studioImg: null,
  studioExtract: null
};

let toastTimer = null;
let thumbObserver = null;
let renderSeq = 0;

const el = (id) => document.getElementById(id);

function getActiveItem() {
  return state.allItems.find((it) => it.gid === state.activeGid) || state.allItems[0];
}

function getFilteredItems(overrideQuery = null) {
  const q = (overrideQuery !== null ? overrideQuery : state.searchQuery).trim().toLowerCase();
  return state.allItems.filter((it) => {
    if (state.filterPack === 'fav' && !state.favorites.has(it.gid)) return false;
    if (state.filterPack === 'custom' && it.packId !== 'custom') return false;
    if (state.filterPack !== 'all' && state.filterPack !== 'fav' && state.filterPack !== 'custom' && it.packId !== state.filterPack) {
      return false;
    }
    if (state.filterLens !== 'all') {
      if (state.includeCompatLenses) {
        if (!(it.compatLenses || [it.lensId]).includes(state.filterLens)) return false;
      } else if (it.lensId !== state.filterLens) {
        return false;
      }
    }
    if (q) {
      const pack = state.packMap.get(it.packId);
      const hay = `${it.gid} ${it.zh} ${it.rawName} ${it.shot} ${it.focal} ${it.lens} ${it.dist || ''} ${it.comp} ${pack?.name || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

async function resolveItemPixels(item) {
  if (item.pixels) return item.pixels;
  const pack = state.packMap.get(item.packId);
  if (!pack) throw new Error(`Unknown pack ${item.packId}`);
  return getPosePixels(pack.id, pack.bundleUrl, item.entryIdx);
}

// ==================== 1. Render Active Pose onto X-T5 3:2 / 2:3 Viewfinder ====================
async function renderActivePose() {
  const item = getActiveItem();
  if (!item) return;
  const seq = ++renderSeq;

  const total = state.allItems.length;
  const color = ZVP_COLORS[state.colorIdx];
  const wrap = el('poseOverlayWrap');
  const canvas = el('zvpLiveCanvas');

  // Adjust canvas internal resolution for crisp 3:2 (1200x800) vs 2:3 (800x1200)
  const targetW = state.portraitMode ? 800 : 1200;
  const targetH = state.portraitMode ? 1200 : 800;
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  wrap.style.opacity = state.overlayEnabled ? String(state.s1Locked ? 1 : state.opacity) : '0';

  // Sync UI badges immediately before async bundle fetch completes
  const idStr = `#${String(item.gid).padStart(4, '0')}`;
  el('livePoseCounter').textContent = `${idStr} / ${total}`;
  el('fsBadgeText').textContent = `${idStr} ${item.zh} · ${item.lens}`;

  el('btnToggleOverlay').classList.toggle('active', state.overlayEnabled);
  el('btnToggleOverlay').textContent = state.overlayEnabled ? '线稿·开' : '线稿·关';
  el('btnMirrorLive').classList.toggle('active', state.mirror);
  el('btnMirrorLive').textContent = state.mirror ? '镜像·开' : '镜像';
  el('btnColorLive').textContent = `色·${color.zh}`;
  el('btnOutlineLive').classList.toggle('active', state.outline);
  el('btnRotateFrame').textContent = state.portraitMode ? '竖拍 2:3' : '横拍 3:2';
  el('anchorGroup').classList.toggle('hidden', state.portraitMode);

  document.querySelectorAll('.anc-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.anchor === state.anchor);
  });

  // Update Unobstructed Right/Bottom Coach Card
  const pack = state.packMap.get(item.packId);
  el('coachEyebrow').textContent = pack
    ? `GitHub 原版包：${pack.name} · 作者 ${pack.author} (${pack.license})`
    : '客片提取 / 自定义导入 .zppose';
  el('coachZhTitle').textContent = item.zh;
  el('coachEnTitle').textContent = `${idStr} · ${item.rawName}`;
  el('coachLensBadge').textContent = item.lens;
  el('coachApBadge').textContent = item.ap;
  el('coachDistBadge').textContent = `站位 ${item.dist || '1.8m–3.0m'}`;
  el('coachShotBadge').textContent = item.shot;
  el('coachFilmBadge').textContent = item.film;
  el('coachTipText').textContent = item.tip;

  const isFav = state.favorites.has(item.gid);
  const favBtn = el('btnFavPose');
  favBtn.classList.toggle('is-fav', isFav);
  favBtn.textContent = isFav ? '★ 已收藏' : '☆ 收藏';

  if (state.coaxialActive && state.autoSyncZoom) {
    setCoaxialFocalMm(item.focalMm || 35);
  }

  document.querySelectorAll('.pose-thumb-card').forEach((c) => {
    c.classList.toggle('selected', Number(c.dataset.gid) === item.gid);
  });

  try {
    const pixels = await resolveItemPixels(item);
    if (seq !== renderSeq) return;
    renderZvpMaskToXt5Canvas(canvas, pixels, {
      colorId: color.id,
      mirror: state.mirror,
      outline: state.outline,
      portraitSrc: item.portraitSrc,
      anchor: state.portraitMode ? 'center' : state.anchor,
      scale: state.poseScale,
      showAfBox: true,
      af: item.af,
      afLocked: state.s1Locked
    });
  } catch (err) {
    console.error('Pose render error:', err);
  }
}

// ==================== 2. Lazy Thumbnail Observer & Pack Selector ====================
function ensureThumbObserver() {
  if (thumbObserver) thumbObserver.disconnect();
  thumbObserver = new IntersectionObserver((entries) => {
    for (const ent of entries) {
      if (!ent.isIntersecting) continue;
      const card = ent.target;
      thumbObserver.unobserve(card);
      paintThumbCard(card);
    }
  }, { rootMargin: '180px' });
}

async function paintThumbCard(card) {
  const gid = Number(card.dataset.gid);
  const item = state.allItems.find((x) => x.gid === gid);
  const canvas = card.querySelector('canvas');
  if (!item || !canvas) return;
  try {
    const pixels = await resolveItemPixels(item);
    renderZvpMaskToXt5Canvas(canvas, pixels, {
      colorId: ZVP_COLORS[state.colorIdx].id,
      mirror: state.mirror,
      outline: true,
      portraitSrc: item.portraitSrc,
      anchor: 'center',
      scale: 1.0,
      background: '#0e1015',
      showAfBox: false
    });
  } catch {}
}

function buildPackTabsHtml() {
  const tabs = [
    { id: 'all', label: `全部 (${state.allItems.length})` },
    { id: 'fav', label: `★收藏 (${state.favorites.size})` }
  ];
  if (state.catalog) {
    for (const p of state.catalog.packs) {
      tabs.push({ id: p.id, label: p.shortLabel });
    }
  }
  if (state.customItems.length > 0) {
    tabs.push({ id: 'custom', label: `自制/导入 (${state.customItems.length})` });
  }
  return tabs.map((t) =>
    `<button type="button" class="sc-pill ${state.filterPack === t.id ? 'active' : ''}" data-pack="${t.id}">${t.label}</button>`
  ).join('');
}

function renderPackTabs() {
  const html = buildPackTabsHtml();
  el('scenarioPills').innerHTML = html;
  el('modalScenarioTabs').innerHTML = html;
  el('topTotalBtnText').textContent = `${state.allItems.length}套原版总库 (${(state.catalog?.packs.length || 18)}包)`;

  document.querySelectorAll('.sc-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filterPack = btn.dataset.pack;
      state.sbPage = 0;
      state.catPage = 0;
      renderPackTabs();
      renderSidebarGrid();
      if (!el('catalogModal').classList.contains('hidden')) {
        renderCatalogModalGrid();
      }
    });
  });
}

function renderSidebarGrid() {
  const list = getFilteredItems();
  const pages = Math.max(1, Math.ceil(list.length / SB_PAGE_SIZE));
  state.sbPage = Math.min(state.sbPage, pages - 1);
  const slice = list.slice(state.sbPage * SB_PAGE_SIZE, (state.sbPage + 1) * SB_PAGE_SIZE);

  el('sidebarListCount').textContent = `筛选：${list.length} 套原版线稿`;
  el('sbPageLabel').textContent = `${state.sbPage + 1}/${pages}`;

  if (slice.length === 0) {
    el('sidebarPoseGrid').innerHTML = `<div style="grid-column:1/-1;padding:18px;text-align:center;color:#7e8696;font-size:12.5px;">无匹配项，可切换至“全部 (1289)”或清除搜索</div>`;
    return;
  }

  ensureThumbObserver();
  el('sidebarPoseGrid').innerHTML = slice.map((item) => `
    <div class="pose-thumb-card ${item.gid === state.activeGid ? 'selected' : ''}" data-gid="${item.gid}">
      <div class="thumb-svg-box">
        <canvas width="180" height="240"></canvas>
      </div>
      <div class="thumb-meta-bar">
        <span class="thumb-title">#${String(item.gid).padStart(4, '0')} ${item.zh}</span>
        <span class="thumb-focal">${item.lens.replace('唯卓仕 ', '').replace('适马 ', '').replace(' → 拧至 ', '·').replace(' (定焦)', '')}</span>
      </div>
    </div>
  `).join('');

  el('sidebarPoseGrid').querySelectorAll('.pose-thumb-card').forEach((card) => {
    thumbObserver.observe(card);
    card.addEventListener('click', () => {
      state.activeGid = Number(card.dataset.gid);
      state.overlayEnabled = true;
      renderActivePose();
      showBlindToast();
    });
  });
}

function renderCatalogModalGrid() {
  const list = getFilteredItems(el('inpModalSearch').value);
  const pages = Math.max(1, Math.ceil(list.length / CAT_PAGE_SIZE));
  state.catPage = Math.min(state.catPage, pages - 1);
  const slice = list.slice(state.catPage * CAT_PAGE_SIZE, (state.catPage + 1) * CAT_PAGE_SIZE);

  el('catalogCountBadge').textContent = `${list.length} 套`;
  el('catPageLabel').textContent = `第 ${state.catPage + 1} / ${pages} 页`;

  el('catalogGrid').innerHTML = slice.map((item) => `
    <div class="pose-thumb-card ${item.gid === state.activeGid ? 'selected' : ''}" data-gid="${item.gid}">
      <div class="thumb-svg-box">
        <canvas width="210" height="280"></canvas>
      </div>
      <div class="thumb-meta-bar">
        <span class="thumb-title">#${String(item.gid).padStart(4, '0')} ${item.zh}</span>
        <span class="thumb-focal">${item.lens.replace(' → 拧至 ', '·').replace(' (定焦)', '')}</span>
      </div>
    </div>
  `).join('');

  el('catalogGrid').querySelectorAll('.pose-thumb-card').forEach((card) => {
    paintThumbCard(card);
    card.addEventListener('click', () => {
      state.activeGid = Number(card.dataset.gid);
      state.overlayEnabled = true;
      el('catalogModal').classList.add('hidden');
      renderActivePose();
      showBlindToast();
    });
  });
}

function stepPose(delta) {
  const list = getFilteredItems();
  const pool = list.length > 0 ? list : state.allItems;
  if (!pool.length) return;
  const idx = pool.findIndex((x) => x.gid === state.activeGid);
  const next = idx >= 0 ? (idx + delta + pool.length) % pool.length : 0;
  state.activeGid = pool[next].gid;
  state.overlayEnabled = true;
  renderActivePose();
  showBlindToast();
}

function showBlindToast() {
  const item = getActiveItem();
  if (!item) return;
  el('toastCode').textContent = `#${String(item.gid).padStart(4, '0')}`;
  el('toastTitle').textContent = `${item.zh} · ${item.lens}`;
  const t = el('blindToast');
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 1200);
}

// ==================== 3. Export 1920x1080 Transparent PNG from Genuine GitHub Mask ====================
async function exportCurrentSeeMoPng() {
  const item = getActiveItem();
  if (!item) return;
  const pixels = await resolveItemPixels(item);

  const out = document.createElement('canvas');
  out.width = 1920;
  out.height = 1080;
  const ctx = out.getContext('2d');
  ctx.clearRect(0, 0, 1920, 1080);

  // Render genuine GitHub ZPPOS01 mask into center 1620x1080 (exact 3:2 X-T5 HDMI area!)
  const sub = document.createElement('canvas');
  sub.width = 1620;
  sub.height = 1080;
  renderZvpMaskToXt5Canvas(sub, pixels, {
    colorId: ZVP_COLORS[state.colorIdx].id,
    mirror: state.mirror,
    outline: state.outline,
    portraitSrc: item.portraitSrc,
    anchor: state.anchor,
    scale: state.poseScale,
    showAfBox: true,
    af: item.af,
    afLocked: true
  });
  ctx.drawImage(sub, 150, 0);

  // Left & Right 150px pillarboxes outside the 3:2 photo area
  ctx.fillStyle = 'rgba(9, 11, 15, 0.84)';
  ctx.fillRect(0, 0, 148, 1080);
  ctx.fillRect(1772, 0, 148, 1080);
  ctx.strokeStyle = 'rgba(255, 170, 0, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 1, 1620, 1078);

  ctx.fillStyle = '#DE543E';
  ctx.fillRect(14, 20, 120, 38);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 19px "PingFang SC", sans-serif';
  ctx.fillText(`#${String(item.gid).padStart(4, '0')}`, 36, 46);

  ctx.fillStyle = '#FFAA00';
  ctx.font = 'bold 18px "PingFang SC", sans-serif';
  ctx.fillText(item.focal, 46, 95);
  ctx.fillText(item.ap, 50, 122);
  ctx.fillStyle = '#F5F3EE';
  [...item.zh.slice(0, 12)].forEach((ch, idx) => ctx.fillText(ch, 64, 170 + idx * 28));

  const cleanTip = item.tip.replace(/[【】；。！，]/g, ' ');
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '18px "PingFang SC", sans-serif';
  [0, 1, 2].forEach((col) => {
    const seg = [...cleanTip.slice(col * 28, (col + 1) * 28)];
    seg.forEach((ch, r) => ctx.fillText(ch, 1796 + col * 42, 60 + r * 35));
  });

  const a = document.createElement('a');
  a.href = out.toDataURL('image/png');
  a.download = `XT5_ZVP_${String(item.gid).padStart(4, '0')}_${item.rawName}.png`;
  a.click();
}

// ==================== 4. Camera / iPhone 16 Pro Co-Axial (13mm Ultra-Wide to 75mm 5x Tele!) ====================
function setCoaxialFocalMm(mm) {
  const zoom = focalMmToIphone16ProZoom(mm);
  state.coaxialZoom = zoom;
  const bucket = snapFocalBucketMm(mm);

  const track = state.activeStream?.getVideoTracks?.()[0];
  const caps = track?.getCapabilities?.();
  if (state.coaxialActive && caps?.zoom) {
    const hwZoom = Math.max(caps.zoom.min, Math.min(caps.zoom.max, zoom));
    track.applyConstraints({ advanced: [{ zoom: hwZoom }] }).catch(() => {});
    // Residual digital scale if lens goes slightly wider/longer than hardware range
    const residual = zoom / hwZoom;
    el('feedZoomWrap').style.transform = Math.abs(residual - 1) > 0.05 ? `scale(${Math.max(0.85, Math.min(2.6, residual))})` : 'scale(1)';
  } else {
    el('feedZoomWrap').style.transform = state.coaxialActive ? `scale(${Math.max(0.88, Math.min(3.0, zoom))})` : 'scale(1)';
  }

  document.querySelectorAll('.fz-btn').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.mm) === bucket);
  });
}

async function startIphoneCoaxialMode() {
  try {
    if (state.activeStream) state.activeStream.getTracks().forEach((t) => t.stop());
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1280 }, zoom: true },
      audio: false
    });
    state.activeStream = stream;
    state.usingLiveCamera = true;
    state.coaxialActive = true;
    const video = el('cameraVideo');
    video.srcObject = stream;
    video.classList.remove('hidden');
    el('demoSceneCanvas').classList.add('hidden');
    el('rehearsalBgImg').classList.add('hidden');
    el('btnIphoneCoaxial').classList.add('active');
    el('sourceStatusDot').classList.add('live');
    el('sourceLabel').textContent = '16Pro四镜同轴';
    const item = getActiveItem();
    setCoaxialFocalMm(item?.focalMm || 35);
  } catch (err) {
    alert(`开启后置摄像头失败：${err.message}`);
  }
}

async function refreshVideoDevices() {
  const sel = el('videoDeviceSelect');
  if (!navigator.mediaDevices?.enumerateDevices) return;
  const cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
  sel.innerHTML = cams.length
    ? cams.map((c, i) => `<option value="${c.deviceId}">${c.label || `视频输入 #${i + 1}`}</option>`).join('')
    : `<option value="">点击下方开启视频流授权访问</option>`;
}

function applyLut() {
  const lut = FUJI_LUTS[state.lutIdx];
  el('osdLutColor').style.background = lut.badgeColor;
  el('osdLutName').textContent = lut.name.split(' ')[0];
  el('cameraVideo').style.filter = lut.cssFilter;
  el('demoSceneCanvas').style.filter = lut.cssFilter;
  el('rehearsalBgImg').style.filter = lut.cssFilter;

  el('lutList').innerHTML = FUJI_LUTS.map((l, i) => `
    <button type="button" class="lut-item ${i === state.lutIdx ? 'active' : ''}" data-lut="${i}">
      <span class="lut-code-box" style="background:${l.badgeColor}">${l.code}</span>
      <div class="lut-item-text"><strong>${l.name}</strong><span>${l.desc}</span></div>
    </button>
  `).join('');
  el('lutList').querySelectorAll('.lut-item').forEach((b) => {
    b.addEventListener('click', () => { state.lutIdx = Number(b.dataset.lut); applyLut(); });
  });

  const r = lut.recipe;
  el('lutRecipeCard').innerHTML = `
    <strong style="color:#fde68a">X-T5 机内 C1–C7 直出配方（${lut.name}）</strong>
    <div class="recipe-grid">
      <span>动态范围：<b>${r.dr}</b></span><span>颗粒效果：<b>${r.grain}</b></span>
      <span>色彩效果：<b>${r.ccFx}</b></span><span>彩色FX蓝：<b>${r.ccBlue}</b></span>
      <span>白平衡：<b>${r.wb}</b></span><span>高光/阴影：<b>H${r.hi} / S${r.sh}</b></span>
      <span>色彩/锐度：<b>C${r.color} / Sh${r.sharp}</b></span><span>高ISO降噪：<b>${r.nr}</b></span>
    </div>
  `;
}

function startDemoSceneLoop() {
  const canvas = el('demoSceneCanvas');
  const ctx = canvas.getContext('2d');
  const orbs = Array.from({ length: 12 }, (_, i) => ({
    x: 110 + ((i * 181) % 1140), y: 90 + ((i * 139) % 540),
    r: 30 + (i % 5) * 18, p: i * 0.75, c: i % 2 === 0 ? '255, 206, 145' : '150, 205, 240'
  }));
  function tick(ts) {
    if (!canvas.classList.contains('hidden')) {
      const t = ts * 0.0007;
      const g = ctx.createRadialGradient(675, 380, 40, 675, 450, 820);
      g.addColorStop(0, '#1f2633');
      g.addColorStop(1, '#0f131a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (const o of orbs) {
        const dx = Math.sin(t + o.p) * 14, dy = Math.cos(t * 0.8 + o.p) * 9;
        const rg = ctx.createRadialGradient(o.x + dx, o.y + dy, 2, o.x + dx, o.y + dy, o.r);
        rg.addColorStop(0, `rgba(${o.c}, 0.14)`);
        rg.addColorStop(1, `rgba(${o.c}, 0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(o.x + dx, o.y + dy, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ==================== 5. Bind Events ====================
function bindEvents() {
  el('btnPrevPose').addEventListener('click', () => stepPose(-1));
  el('btnNextPose').addEventListener('click', () => stepPose(1));

  el('viewfinderFrame').addEventListener('wheel', (e) => {
    e.preventDefault();
    stepPose(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  let sx = 0, sy = 0;
  el('viewfinderFrame').addEventListener('touchstart', (e) => {
    sx = e.touches[0]?.clientX || 0; sy = e.touches[0]?.clientY || 0;
  }, { passive: true });
  el('viewfinderFrame').addEventListener('touchend', (e) => {
    const dx = (e.changedTouches[0]?.clientX || 0) - sx;
    const dy = (e.changedTouches[0]?.clientY || 0) - sy;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) stepPose(dx < 0 ? 1 : -1);
  }, { passive: true });

  // X-T5 3:2 vs 2:3 & Rule-of-Thirds Anchor Controls
  el('btnRotateFrame').addEventListener('click', () => {
    state.portraitMode = !state.portraitMode;
    el('viewfinderFrame').classList.toggle('portrait-mode', state.portraitMode);
    renderActivePose();
  });

  document.querySelectorAll('.anc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.anchor = btn.dataset.anchor;
      renderActivePose();
    });
  });

  el('btnToggleOverlay').addEventListener('click', () => {
    state.overlayEnabled = !state.overlayEnabled;
    renderActivePose();
  });
  el('btnMirrorLive').addEventListener('click', () => {
    state.mirror = !state.mirror;
    renderActivePose();
    renderSidebarGrid();
  });
  el('btnColorLive').addEventListener('click', () => {
    state.colorIdx = (state.colorIdx + 1) % ZVP_COLORS.length;
    renderActivePose();
    renderSidebarGrid();
  });
  el('btnOutlineLive').addEventListener('click', () => {
    state.outline = !state.outline;
    renderActivePose();
  });
  el('btnGridCycle').addEventListener('click', () => {
    state.gridIdx = (state.gridIdx + 1) % GRIDS.length;
    el('gridOverlay').className = `vf-grid ${GRIDS[state.gridIdx].cls}`;
    el('btnGridCycle').textContent = GRIDS[state.gridIdx].name;
  });
  el('rngPoseScale').addEventListener('input', (e) => {
    state.poseScale = Number(e.target.value) / 100;
    renderActivePose();
  });
  el('rngLiveOpacity').addEventListener('input', (e) => {
    state.opacity = Number(e.target.value) / 100;
    state.overlayEnabled = true;
    renderActivePose();
  });

  // Clean Fullscreen
  const setCleanFs = (on) => {
    state.cleanFullscreen = on;
    el('app').classList.toggle('clean-fs', on);
  };
  el('btnCleanFullscreen').addEventListener('click', () => setCleanFs(true));
  el('btnExitCleanFs').addEventListener('click', () => setCleanFs(false));

  // Favorites
  el('btnFavPose').addEventListener('click', () => {
    const id = state.activeGid;
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveFavs(state.favorites);
    renderPackTabs();
    renderActivePose();
    if (state.filterPack === 'fav') renderSidebarGrid();
  });

  // Search, Focal Filter & Pagination
  el('inpQuickSearch').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    state.sbPage = 0;
    if (state.searchQuery && state.filterPack !== 'all') {
      state.filterPack = 'all';
      renderPackTabs();
    }
    renderSidebarGrid();
  });
  el('sidebarFocalPills').querySelectorAll('.f-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filterLens = btn.dataset.lens;
      state.sbPage = 0;
      state.catPage = 0;
      // When user mounts a specific lens (e.g. 75 F1.2 or 13 F1.4), auto-switch pack scope to 'all' if current small pack has 0 matches!
      if (state.filterLens !== 'all' && getFilteredItems().length === 0) {
        state.filterPack = 'all';
        renderPackTabs();
      }
      el('sidebarFocalPills').querySelectorAll('.f-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderSidebarGrid();
      const filtered = getFilteredItems();
      if (filtered.length > 0 && !filtered.some((x) => x.gid === state.activeGid)) {
        state.activeGid = filtered[0].gid;
        renderActivePose();
      }
    });
  });

  el('chkIncludeCompat').addEventListener('change', (e) => {
    state.includeCompatLenses = e.target.checked;
    state.sbPage = 0;
    renderSidebarGrid();
  });

  el('btnSbPrevPage').addEventListener('click', () => {
    if (state.sbPage > 0) { state.sbPage--; renderSidebarGrid(); }
  });
  el('btnSbNextPage').addEventListener('click', () => {
    const pages = Math.ceil(getFilteredItems().length / SB_PAGE_SIZE);
    if (state.sbPage < pages - 1) { state.sbPage++; renderSidebarGrid(); }
  });

  // Catalog Modal
  const openCatalog = () => {
    el('inpModalSearch').value = state.searchQuery;
    state.catPage = 0;
    renderPackTabs();
    renderCatalogModalGrid();
    el('catalogModal').classList.remove('hidden');
  };
  el('btnOpenCatalog').addEventListener('click', openCatalog);
  el('btnExpandCatalog').addEventListener('click', openCatalog);
  el('btnCloseCatalog').addEventListener('click', () => el('catalogModal').classList.add('hidden'));
  el('inpModalSearch').addEventListener('input', () => { state.catPage = 0; renderCatalogModalGrid(); });
  el('btnCatPrevPage').addEventListener('click', () => {
    if (state.catPage > 0) { state.catPage--; renderCatalogModalGrid(); }
  });
  el('btnCatNextPage').addEventListener('click', () => {
    const pages = Math.ceil(getFilteredItems(el('inpModalSearch').value).length / CAT_PAGE_SIZE);
    if (state.catPage < pages - 1) { state.catPage++; renderCatalogModalGrid(); }
  });

  // iPhone 16 Pro Co-Axial & Video Source
  el('btnIphoneCoaxial').addEventListener('click', startIphoneCoaxialMode);
  document.querySelectorAll('.fz-btn').forEach((b) => {
    b.addEventListener('click', () => setCoaxialFocalMm(Number(b.dataset.mm)));
  });
  el('chkAutoZoom').addEventListener('change', (e) => { state.autoSyncZoom = e.target.checked; });

  el('btnVideoSource').addEventListener('click', async () => {
    el('sourceModal').classList.remove('hidden');
    await refreshVideoDevices();
  });
  el('btnCloseSource').addEventListener('click', () => el('sourceModal').classList.add('hidden'));
  el('btnRefreshDevices').addEventListener('click', refreshVideoDevices);
  el('btnStartSelectedCam').addEventListener('click', async () => {
    const devId = el('videoDeviceSelect').value;
    try {
      if (state.activeStream) state.activeStream.getTracks().forEach((t) => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: devId ? { deviceId: { exact: devId }, width: { ideal: 1920 }, height: { ideal: 1280 } } : true,
        audio: false
      });
      state.activeStream = stream;
      state.usingLiveCamera = true;
      state.coaxialActive = false;
      el('feedZoomWrap').style.transform = 'scale(1)';
      el('btnIphoneCoaxial').classList.remove('active');
      const v = el('cameraVideo');
      v.srcObject = stream;
      v.classList.remove('hidden');
      el('demoSceneCanvas').classList.add('hidden');
      el('rehearsalBgImg').classList.add('hidden');
      el('sourceStatusDot').classList.add('live');
      el('sourceLabel').textContent = (stream.getVideoTracks()[0]?.label || '外部信号').slice(0, 14);
      el('sourceModal').classList.add('hidden');
    } catch (err) {
      alert(`无法打开设备：${err.message}`);
    }
  });
  el('btnUseDemoScene').addEventListener('click', () => {
    if (state.activeStream) state.activeStream.getTracks().forEach((t) => t.stop());
    state.activeStream = null; state.usingLiveCamera = false; state.coaxialActive = false;
    el('feedZoomWrap').style.transform = 'scale(1)';
    el('btnIphoneCoaxial').classList.remove('active');
    el('cameraVideo').classList.add('hidden');
    el('rehearsalBgImg').classList.add('hidden');
    el('demoSceneCanvas').classList.remove('hidden');
    el('sourceStatusDot').classList.remove('live');
    el('sourceLabel').textContent = '信号源 / 采集卡';
    el('sourceModal').classList.add('hidden');
  });
  el('inputRehearsalBg').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = el('rehearsalBgImg');
    img.src = URL.createObjectURL(f);
    img.classList.remove('hidden');
    el('demoSceneCanvas').classList.add('hidden');
    el('cameraVideo').classList.add('hidden');
    el('sourceLabel').textContent = '环境照试拍';
    el('sourceModal').classList.add('hidden');
  });

  // LUT & Transparent PNG Export
  el('btnOpenLut').addEventListener('click', () => el('lutModal').classList.remove('hidden'));
  el('btnCloseLut').addEventListener('click', () => el('lutModal').classList.add('hidden'));
  el('btnExportSeeMoPng').addEventListener('click', exportCurrentSeeMoPng);

  // S1 Focus Lock
  const sBtn = el('btnS1S2');
  const setS1 = (on) => { state.s1Locked = on; sBtn.classList.toggle('s1-held', on); renderActivePose(); };
  sBtn.addEventListener('pointerdown', () => setS1(true));
  sBtn.addEventListener('pointerup', () => setS1(false));
  sBtn.addEventListener('pointerleave', () => { if (state.s1Locked) setS1(false); });
  sBtn.addEventListener('dblclick', exportCurrentSeeMoPng);

  // Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight' || e.key === 't' || e.key === 'T') stepPose(1);
    else if (e.key === 'ArrowLeft' || e.key === 'w' || e.key === 'W') stepPose(-1);
    else if (e.key === 'm' || e.key === 'M') el('btnMirrorLive').click();
    else if (e.key === 'c' || e.key === 'C') el('btnColorLive').click();
    else if (e.key === 'Escape' && state.cleanFullscreen) setCleanFs(false);
    else if (e.code === 'Space') { e.preventDefault(); setS1(true); }
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') setS1(false); });

  // Custom Photo -> Official ZPPOS01 Studio & Community .zppose Importer
  el('btnOpenStudio').addEventListener('click', () => el('studioModal').classList.remove('hidden'));
  el('btnCloseStudio').addEventListener('click', () => el('studioModal').classList.add('hidden'));

  const refreshStudio = () => {
    if (!state.studioImg) return;
    const threshold = Number(el('rngThreshold').value);
    const blur = Number(el('rngBlur').value);
    el('lblThreshold').textContent = String(threshold);
    el('lblBlur').textContent = String(blur);
    state.studioExtract = extractPhotoToZvpMask(state.studioImg, { threshold, blur });
    renderZvpMaskToXt5Canvas(el('studioCanvas'), state.studioExtract.pixels, {
      colorId: ZVP_COLORS[state.colorIdx].id,
      portraitSrc: state.studioExtract.portraitSrc,
      background: '#0d0f14'
    });
  };
  ['rngThreshold', 'rngBlur'].forEach((id) => el(id).addEventListener('input', refreshStudio));

  el('inputPosePhoto').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      state.studioImg = img;
      el('inpCustomZh').value = f.name.replace(/\.[^.]+$/, '').slice(0, 18) || '客片提取姿势';
      refreshStudio();
    };
    img.src = URL.createObjectURL(f);
  });

  el('btnSaveCustomPose').addEventListener('click', () => {
    if (!state.studioExtract) return alert('请先上传一张客片提取线稿！');
    const gid = state.allItems.length + 1;
    const item = {
      gid,
      packId: 'custom',
      entryIdx: state.customItems.length,
      rawName: `custom_${state.customItems.length + 1}`,
      zh: el('inpCustomZh').value.trim() || `客片姿势 ${state.customItems.length + 1}`,
      shot: '客片提取',
      lensId: 'sigma_17_40',
      compatLenses: ['sigma_17_40', 'sigma_18_50'],
      focalMm: 35,
      focal: '35mm',
      lens: '适马 17-40 F1.8 → 拧至 35mm',
      ap: 'f/1.8',
      dist: '1.5m–2.2m',
      angle: '标准视角',
      comp: '原片比例',
      film: 'CLASSIC Neg.',
      portraitSrc: state.studioExtract.portraitSrc,
      af: [0.5, 0.25],
      tip: el('inpCustomTip').value.trim(),
      pixels: state.studioExtract.pixels
    };
    state.customItems.push(item);
    state.allItems.push(item);
    state.filterPack = 'custom';
    state.activeGid = gid;
    el('studioModal').classList.add('hidden');
    renderPackTabs();
    renderSidebarGrid();
    renderActivePose();
  });

  el('btnExportZppose').addEventListener('click', () => {
    const srcList = state.customItems.length
      ? state.customItems
      : (state.studioExtract ? [{ name: el('inpCustomZh').value, flags: state.studioExtract.portraitSrc ? 1 : 0, pixels: state.studioExtract.pixels }] : []);
    if (!srcList.length) return alert('请先提取至少一张客片线稿！');
    const bin = buildOfficialZpposeBundle(srcList.map((x) => ({
      name: x.rawName || x.name || 'custom_pose',
      category: 5,
      flags: x.portraitSrc ? 1 : (x.flags || 0),
      angle: 0,
      pixels: x.pixels
    })));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bin], { type: 'application/octet-stream' }));
    a.download = 'xt5-custom.zppose';
    a.click();
  });

  el('inputImportPack').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const entries = parseZpposeBundle(await f.arrayBuffer());
      entries.forEach((ent) => {
        const gid = state.allItems.length + 1;
        const item = {
          gid,
          packId: 'custom',
          entryIdx: state.customItems.length,
          rawName: ent.name,
          zh: `${f.name.replace(/\.zppose$/i, '')} · ${ent.name}`,
          shot: '导入.zppose',
          lensId: 'sigma_17_40',
          compatLenses: ['sigma_17_40', 'sigma_18_50'],
          focalMm: 35,
          focal: '35mm',
          lens: '适马 17-40 F1.8 → 拧至 35mm',
          ap: 'f/1.8',
          dist: '1.5m–2.2m',
          angle: '标准视角',
          comp: '导入构图',
          film: 'CLASSIC Neg.',
          portraitSrc: ent.portraitSrc,
          af: [0.5, 0.25],
          tip: `已从外部 ZPPOS01 包 (${f.name}) 通过 CRC32 校验导入。`,
          pixels: decodePoseRle2Bit(ent.rleBytes)
        };
        state.customItems.push(item);
        state.allItems.push(item);
      });
      if (state.customItems.length) {
        state.filterPack = 'custom';
        state.activeGid = state.customItems[state.customItems.length - 1].gid;
        el('studioModal').classList.add('hidden');
        renderPackTabs();
        renderSidebarGrid();
        renderActivePose();
      }
    } catch (err) {
      alert(`ZPPOS01 (.zppose) 校验失败：${err.message}`);
    }
  });
}

// ==================== 6. Boot ====================
async function boot() {
  startDemoSceneLoop();
  applyLut();
  bindEvents();

  const res = await fetch('./assets/zvp-poses/catalog.json');
  const catalog = await res.json();
  state.catalog = catalog;
  for (const pack of catalog.packs) {
    state.packMap.set(pack.id, pack);
    state.allItems.push(...pack.items);
  }

  // Default to tangshuipian-shinei-half or first pack's first item
  const firstInDefault = state.allItems.find((x) => x.packId === state.filterPack) || state.allItems[0];
  if (firstInDefault) state.activeGid = firstInDefault.gid;

  renderPackTabs();
  renderSidebarGrid();
  await renderActivePose();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

boot();
