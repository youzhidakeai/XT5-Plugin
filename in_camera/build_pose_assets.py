#!/usr/bin/env python3
"""
Compile ALL 1,289 genuine nolan2628/ZVE10-Plugin & ZVP-Share (.zppose / ZPPOS01) portrait poses
across all 18 official packs into:
  1. in_camera/xt5_pose_blob.bin (~9.91 MiB, loaded into X-T5's verified 19 MiB all-zero high DRAM
     at 0x05e00000 via fujimod-sd-card --ram-patches)
  2. in_camera/pose_assets.h (compact index table + PingFang SC Chinese HUD & 18-pack theme sprites,
     fitting inside X-T5's 256 KiB certified resident_region at 0x00c90000..0x00cd0000).
"""
import hashlib
import json
import struct
import subprocess
import tempfile
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent
ROOT = OUT_DIR.parent
ZVP_DIR = ROOT / "assets" / "zvp-poses"

XT5_POSE_BLOB_BASE = 0x05E00000

# All 4 physical X-mount lenses owned by the user:
# Primary counts in catalog.json: viltrox_75=674, sigma_17_40=378, sigma_18_50=181, viltrox_13=56 (total = 1,289!)
# For viltrox_13 we include all 56 primary 13mm poses + compatible wide full-body poses (230 total).
BANK_SPECS = [
    ("viltrox_75",  "唯卓仕 75mm F1.2", False),  # 674 primary poses
    ("sigma_17_40", "适马 17-40 F1.8",  False),  # 378 primary poses
    ("sigma_18_50", "适马 18-50 F2.8",  False),  # 181 primary poses
    ("viltrox_13",  "唯卓仕 13mm F1.4", True),   # 56 primary + 174 wide compat = 230 poses
]

def pack_id_to_code(pack_id: str) -> int:
    mapping = {
        "tangshuipian-cute-girl":    0,  # 清甜少女
        "tangshuipian-feisty":       1,  # 飒爽御姐
        "tangshuipian-hanfu-cute":   2,  # 古风灵动
        "tangshuipian-hanfu-gentle": 3,  # 古风温婉
        "tangshuipian-shinei-full":  4,  # 室内全身
        "tangshuipian-shinei-half":  5,  # 室内半身
        "tangshuipian-spring":       6,  # 春日户外
        "tangshuipian-summer":       7,  # 盛夏街拍
        "tangshuipian-winter":       8,  # 冬日雪景
        "tangshuipian-mannequin-01": 9,  # 3D素体
        "tangshuipian-mannequin-02": 9,  # 3D素体
        "tangshuipian-meizi3-01":   10,  # 美姿实拍A
        "tangshuipian-meizi3-02":   10,
        "tangshuipian-meizi3-03":   10,
        "tangshuipian-meizi3-04":   11,  # 美姿实拍B
        "tangshuipian-meizi3-05":   11,
        "tangshuipian-meizi3-06":   11,
        "tangshuipian-meizi3-07":   11,
    }
    return mapping.get(pack_id, 10)


def classify_shot(shot_zh: str, focal_mm: int) -> int:
    if "超广" in shot_zh or focal_mm <= 15:
        return 3  # 超广全身
    if "坐" in shot_zh or "蹲" in shot_zh or "环境" in shot_zh:
        return 1  # 环境坐姿
    if "特写" in shot_zh or "半身" in shot_zh or focal_mm >= 50:
        return 0  # 半身特写
    return 2      # 日常挂机


def decode_zppose_bundle(bundle_path: Path) -> list[tuple[bool, bytes]]:
    buf = bundle_path.read_bytes()
    assert buf[:8] == b"ZPPOS01\x00", f"bad magic in {bundle_path}"
    ver, count, w, h = struct.unpack_from("<IHHH", buf, 8)
    assert ver == 1 and w == 640 and h == 480
    entries = []
    for i in range(count):
        eoff = 32 + i * 48
        flags = buf[eoff + 33]
        doff, dlen, _dcrc = struct.unpack_from("<III", buf, eoff + 36)
        portrait_src = bool(flags & 1)
        entries.append((portrait_src, buf[doff : doff + dlen]))
    return entries


def decode_rle_to_upright(rle: bytes, portrait_src: bool) -> tuple[int, int, bytearray]:
    """Decode 640x480 2-bit RLE and rotate -90 deg if portrait_src -> (uw, uh, pixels)."""
    mask = bytearray(76800)
    pos = 0
    out = 0
    n = len(rle)
    while pos < n:
        tag = rle[pos]
        pos += 1
        op = (tag >> 6) & 3
        arg = tag & 0x3F
        if op == 0:
            out += arg + 1
        elif op == 1:
            out += ((arg << 8) | rle[pos]) + 1
            pos += 1
        elif op == 2:
            val = rle[pos]
            pos += 1
            run = arg + 2
            mask[out : out + run] = bytes([val]) * run
            out += run
        else:
            run = arg + 1
            mask[out : out + run] = rle[pos : pos + run]
            pos += run
            out += run
    assert out == 76800

    raw = bytearray(640 * 480)
    idx = 0
    for b in mask:
        if b == 0:
            idx += 4
        else:
            raw[idx] = b & 3
            raw[idx + 1] = (b >> 2) & 3
            raw[idx + 2] = (b >> 4) & 3
            raw[idx + 3] = (b >> 6) & 3
            idx += 4

    if not portrait_src:
        return 640, 480, raw

    uw, uh = 480, 640
    rot = bytearray(uw * uh)
    for sy in range(480):
        roff = sy * 640
        for sx in range(640):
            v = raw[roff + sx]
            if v >= 2:
                rot[(639 - sx) * 480 + sy] = v
    return uw, uh, rot


def encode_pose_for_xt5(uw: int, uh: int, pix: bytearray) -> bytes:
    """Scale upright pose into X-T5's 840x480 3:2 live-view viewport (height=452 px) with zero 1px line loss."""
    target_h = 452
    scale = target_h / float(uh)
    target_w = int(round(uw * scale))
    half_w = target_w // 2

    grid = [bytearray(target_w) for _ in range(target_h)]
    for sy in range(uh):
        ty = int(sy * scale)
        if ty >= target_h:
            ty = target_h - 1
        roff = sy * uw
        grow = grid[ty]
        for sx in range(uw):
            v = pix[roff + sx]
            if v >= 2:
                tx = int(sx * scale)
                if tx >= target_w:
                    tx = target_w - 1
                cur = grow[tx]
                if cur == 0 or (v == 2 and cur == 3):
                    grow[tx] = v

    stream = bytearray()
    empty_skip = 0

    def flush_skip() -> None:
        nonlocal empty_skip
        while empty_skip > 0:
            step = min(empty_skip, 128)
            stream.append(0x80 | (step - 1))
            empty_skip -= step

    for ty in range(target_h):
        grow = grid[ty]
        spans: list[tuple[int, int, int]] = []
        x = 0
        while x < target_w:
            v = grow[x]
            if v < 2:
                x += 1
                continue
            start = x
            while x < target_w and grow[x] == v and (x - start) < 32:
                x += 1
            run_len = x - start
            dx = start - half_w
            if -512 <= dx <= 511:
                layer = 0 if v == 2 else 1
                spans.append((dx, run_len, layer))
        if not spans:
            empty_skip += 1
            continue
        flush_skip()
        spans = spans[:127]
        stream.append(len(spans))
        for dx, rlen, layer in spans:
            dx_u10 = dx & 0x3FF
            word = dx_u10 | (((rlen - 1) & 0x1F) << 10) | ((layer & 1) << 15)
            stream.extend(struct.pack("<H", word))

    stream.append(0x00)
    return bytes(stream)


def render_chinese_sprites() -> list[tuple[str, int, int, bytes]]:
    swift_code = r'''
import Foundation
import CoreGraphics
import CoreText

let items: [(String, String, CGFloat)] = [
    ("LENS_0", "唯卓仕 75mm F1.2", 14.0),
    ("LENS_1", "适马 17-40 F1.8", 14.0),
    ("LENS_2", "适马 18-50 F2.8", 14.0),
    ("LENS_3", "唯卓仕 13mm F1.4", 14.0),
    ("AUTO_TAG", "自动", 12.0),
    ("MANUAL_TAG", "手动", 12.0),
    ("MIRROR_TAG", "镜像", 12.0),
    ("ROT90_TAG", "竖90", 11.5),
    ("ROT270_TAG", "竖270", 11.5),
    ("GALLERY_TAG", "2x3 姿势图库 (全1289张)", 13.5),
    ("GAL_HINT", "短按删除选姿 · AEL+删除切主题包 · 半按快门实拍", 12.0),
    ("SHOT_0", "半身特写", 13.0),
    ("SHOT_1", "环境坐姿", 13.0),
    ("SHOT_2", "日常挂机", 13.0),
    ("SHOT_3", "超广全身", 13.0),
    ("DIST_TAG", "站位", 13.0),
    ("LEGEND", "单击删除:切姿  双击删除:竖拍旋转  长按删除:图库  AEL+删除:切包", 11.5),
    ("PACK_0", "清甜少女", 12.5),
    ("PACK_1", "飒爽御姐", 12.5),
    ("PACK_2", "古风灵动", 12.5),
    ("PACK_3", "古风温婉", 12.5),
    ("PACK_4", "室内全身", 12.5),
    ("PACK_5", "室内半身", 12.5),
    ("PACK_6", "春日户外", 12.5),
    ("PACK_7", "盛夏街拍", 12.5),
    ("PACK_8", "冬日雪景", 12.5),
    ("PACK_9", "3D素体", 12.5),
    ("PACK_10", "美姿实拍A", 12.5),
    ("PACK_11", "美姿实拍B", 12.5),
]

var results: [[String: Any]] = []
for (key, text, size) in items {
    let font = CTFontCreateWithName("PingFangSC-Semibold" as CFString, size, nil)
    let attrs: [NSAttributedString.Key: Any] = [
        NSAttributedString.Key(kCTFontAttributeName as String): font,
        NSAttributedString.Key(kCTForegroundColorFromContextAttributeName as String): true
    ]
    let attrStr = NSAttributedString(string: text, attributes: attrs)
    let line = CTLineCreateWithAttributedString(attrStr)
    var ascent: CGFloat = 0, descent: CGFloat = 0, leading: CGFloat = 0
    let width = Int(ceil(CTLineGetTypographicBounds(line, &ascent, &descent, &leading))) + 4
    let height = 18
    var buf = [UInt8](repeating: 0, count: width * height)
    let cs = CGColorSpaceCreateDeviceGray()
    buf.withUnsafeMutableBytes { ptr in
        let ctx = CGContext(
            data: ptr.baseAddress,
            width: width,
            height: height,
            bitsPerComponent: 8,
            bytesPerRow: width,
            space: cs,
            bitmapInfo: CGImageAlphaInfo.none.rawValue
        )!
        ctx.setFillColor(gray: 0.0, alpha: 1.0)
        ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))
        ctx.setFillColor(gray: 1.0, alpha: 1.0)
        ctx.textPosition = CGPoint(x: 2.0, y: floor(descent) + 2.0)
        CTLineDraw(line, ctx)
    }
    let paddedW = (width + 3) & ~3
    var packed: [UInt8] = []
    for y in 0..<height {
        for x in stride(from: 0, to: paddedW, by: 4) {
            var b: UInt8 = 0
            for k in 0..<4 {
                let px = (x + k < width) ? buf[y * width + (x + k)] : 0
                let q: UInt8 = (px < 48) ? 0 : (px < 128) ? 1 : (px < 205) ? 2 : 3
                b |= (q << (k * 2))
            }
            packed.append(b)
        }
    }
    results.append(["key": key, "w": paddedW, "h": height, "bytes": packed])
}
let data = try! JSONSerialization.data(withJSONObject: results)
FileHandle.standardOutput.write(data)
'''
    tmp_root = Path(tempfile.gettempdir()) / "xt5-pose-build"
    tmp_root.mkdir(parents=True, exist_ok=True)
    cache_json = tmp_root / "sprites_cache_1289.json"
    cache_hash = hashlib.sha256(swift_code.encode()).hexdigest()
    parsed = None
    if cache_json.exists():
        cached = json.loads(cache_json.read_text())
        if cached.get("hash") == cache_hash:
            parsed = cached["rows"]
    if parsed is None:
        swift_file = tmp_root / "gen_sprites_1289.swift"
        swift_file.write_text(swift_code)
        raw_json = subprocess.check_output(
            ["/usr/bin/swift", "-module-cache-path", str(tmp_root / "swift-module-cache"), str(swift_file)]
        )
        parsed = json.loads(raw_json)
        cache_json.write_text(json.dumps({"hash": cache_hash, "rows": parsed}))

    return [(row["key"], row["w"], row["h"], bytes(row["bytes"])) for row in parsed]


def main() -> None:
    cat = json.loads((ZVP_DIR / "catalog.json").read_text())
    all_items = []
    # Keep 11 themed packs first for clean category browsing, followed by all 7 meizi3 packs (1,000 poses)!
    curated_packs = [p for p in cat["packs"] if not p["id"].startswith("tangshuipian-meizi3")]
    meizi_packs   = [p for p in cat["packs"] if p["id"].startswith("tangshuipian-meizi3")]
    for p in curated_packs + meizi_packs:
        all_items.extend(p["items"])

    assert len(all_items) == 1289, f"Expected 1,289 official poses, found {len(all_items)}"

    bundle_cache: dict[str, list[tuple[bool, bytes]]] = {}

    def get_entry(pack_id: str, idx: int) -> tuple[bool, bytes]:
        if pack_id not in bundle_cache:
            bundle_cache[pack_id] = decode_zppose_bundle(ZVP_DIR / pack_id / "bundle.zppose")
        return bundle_cache[pack_id][idx]

    blob = bytearray()
    encoded_cache: dict[tuple[str, int], tuple[int, int, bool]] = {}
    bank_meta = []
    pose_records = []

    for bank_idx, (lens_id, lens_zh, include_compat) in enumerate(BANK_SPECS):
        primary = [it for it in all_items if it["lensId"] == lens_id]
        compat  = [it for it in all_items if it["lensId"] != lens_id and lens_id in it.get("compatLenses", [])] if include_compat else []
        candidates = primary + compat

        start_pose_idx = len(pose_records)
        new_bytes = 0
        for it in candidates:
            key = (it["packId"], int(it["entryIdx"]))
            if key in encoded_cache:
                offset, enc_len, psrc = encoded_cache[key]
            else:
                psrc, rle = get_entry(key[0], key[1])
                uw, uh, pix = decode_rle_to_upright(rle, psrc)
                encoded = encode_pose_for_xt5(uw, uh, pix)
                offset = len(blob)
                enc_len = len(encoded)
                assert enc_len <= 65535, f"Single pose {key} exceeds 64 KiB ({enc_len})"
                blob.extend(encoded)
                new_bytes += enc_len
                encoded_cache[key] = (offset, enc_len, psrc)

            af = it.get("af", [0.5, 0.25])
            scale = 452.0 / (640.0 if psrc else 480.0)
            draw_w = (480.0 if psrc else 640.0) * scale
            af_dx = int(round((af[0] - 0.5) * draw_w))
            af_y  = int(round(14 + af[1] * 452.0))
            focal_mm  = int(it.get("focalMm", 35))
            ap_str    = it.get("ap", "f/1.8").replace("f/", "F")[:5]
            dist_raw  = it.get("dist", "1.5-2.5m").split(" ")[0].replace("–", "-")[:9]
            shot_code = classify_shot(it.get("shot", ""), focal_mm)
            pack_code = pack_id_to_code(it["packId"])

            pose_records.append({
                "offset": offset,
                "length": enc_len,
                "af_dx": max(-300, min(300, af_dx)),
                "af_y": max(24, min(456, af_y)),
                "focal_mm": focal_mm,
                "shot_code": shot_code,
                "pack_code": pack_code,
                "ap": ap_str,
                "dist": dist_raw,
            })

        count = len(candidates)
        bank_meta.append((lens_id, lens_zh, start_pose_idx, count, new_bytes))
        print(f"Bank {bank_idx} ({lens_id:12s} / {lens_zh}): {count:4d} poses (+{new_bytes:7d} unique B)")

    assert len(encoded_cache) == 1289, f"Expected all 1,289 unique poses encoded, got {len(encoded_cache)}"

    # Align blob to 16 bytes and write to xt5_pose_blob.bin
    if len(blob) % 16 != 0:
        blob.extend(b"\x00" * (16 - (len(blob) % 16)))
    blob_path = OUT_DIR / "xt5_pose_blob.bin"
    blob_path.write_bytes(blob)
    print(f"Wrote {blob_path}: {len(blob)} B ({len(blob)/1024/1024:.2f} MiB) for ALL {len(encoded_cache)} unique poses!")

    sprites = render_chinese_sprites()
    sprite_total = sum(len(s[3]) for s in sprites)
    print(f"Total index entries: {len(pose_records)}, Chinese HUD & 18-pack sprites: {sprite_total} B")

    lines = [
        "// Auto-generated from ALL 18 official nolan2628/ZVE10-Plugin & ZVP-Share (.zppose) packs (1,289 unique poses)",
        "#pragma once",
        "#include <stdint.h>",
        "",
        f"#define XT5_POSE_BLOB_BASE 0x{XT5_POSE_BLOB_BASE:08x}UL",
        f"#define XT5_NUM_BANKS {len(bank_meta)}",
        f"#define XT5_NUM_PACK_TAGS 12",
        f"#define XT5_TOTAL_POSES {len(pose_records)}",
        f"#define XT5_UNIQUE_POSES {len(encoded_cache)}",
        "",
        "typedef struct {",
        "    uint32_t offset;",
        "    uint16_t length;",
        "    int16_t  af_dx;",
        "    uint16_t af_y;",
        "    uint8_t  focal_mm;",
        "    uint8_t  shot_code;",
        "    uint8_t  pack_code;",
        "    char     ap[6];",
        "    char     dist[10];",
        "} Xt5PoseEntry;",
        "",
        "typedef struct {",
        "    uint16_t start_idx;",
        "    uint16_t count;",
        "} Xt5LensBank;",
        "",
        "typedef struct {",
        "    uint16_t w;",
        "    uint16_t h;",
        "    const uint8_t *data;",
        "} Xt5Sprite2B;",
        "",
        "static const Xt5LensBank g_lens_banks[XT5_NUM_BANKS] = {",
    ]
    for _lid, _lzh, sidx, cnt, _ub in bank_meta:
        lines.append(f"    {{ {sidx}u, {cnt}u }},")
    lines.append("};")
    lines.append("")

    lines.append("static const Xt5PoseEntry g_pose_entries[XT5_TOTAL_POSES] = {")
    for pr in pose_records:
        lines.append(
            f'    {{ {pr["offset"]}u, {pr["length"]}u, {pr["af_dx"]}, {pr["af_y"]}u, '
            f'{pr["focal_mm"]}u, {pr["shot_code"]}u, {pr["pack_code"]}u, "{pr["ap"]}", "{pr["dist"]}" }},'
        )
    lines.append("};")
    lines.append("")

    for key, sw, sh, sbytes in sprites:
        hex_bytes = ", ".join(f"0x{b:02x}" for b in sbytes)
        lines.append(f"static const uint8_t g_spr_data_{key}[{len(sbytes)}] = {{ {hex_bytes} }};")
        lines.append(f"static const Xt5Sprite2B g_spr_{key} = {{ {sw}u, {sh}u, g_spr_data_{key} }};")
    lines.append("")

    out_h = OUT_DIR / "pose_assets.h"
    out_h.write_text("\n".join(lines))
    print(f"Wrote {out_h} ({out_h.stat().st_size} bytes text)")


if __name__ == "__main__":
    main()
