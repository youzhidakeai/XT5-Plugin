#!/usr/bin/env python3
"""
Exports genuine nolan2628/ZVP-Share (.zppose / ZPPOS01) dual-layer portrait wireframes into:
1. dist/MONITOR_PNG_OVERLAYS/ — 1920x1080 RGBA Transparent PNG Overlays for iPhone 16 Pro (Accsoon SEE)
   & 5" HDMI Field Monitors (centered inside X-T5's 1620x1080 3:2 active HDMI frame, zero text overlap!).
2. dist/XT5_SD_CARD/DCIM/ — FUJIFILM X-T5 DCF 4:2:2 Baseline JPEGs (3888x2592 + FUJIFILM MakerNote 0x927C
   + high-contrast IFD1 160x120 9-grid thumbnail) built directly from the genuine GitHub wireframes!

Pass `--all` to export all 1,289 PNGs; default exports all 11 core packs (379 PNGs) + 120 X-T5 DCF cards fast.
"""

import argparse
import concurrent.futures
import json
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path

from build_xt5_sdcard import build_xt5_exif_app1, strip_app_segments

ROOT = Path(__file__).resolve().parent.parent
POSES_DIR = ROOT / "assets" / "zvp-poses"
PNG_OUT_DIR = ROOT / "dist" / "MONITOR_PNG_OVERLAYS"
SD_DCIM_DIR = ROOT / "dist" / "XT5_SD_CARD" / "DCIM"

W, H = 640, 480

# Authentic ZVE10-Plugin dual-layer Amber RGBA LUT:
# 0 = transparent, 1 = 1px dark anti-glare outline, 2 = Amber #FFAA00 primary, 3 = Amber 3D detail
LUT_RGBA_TRANSPARENT = (
    b"\x00\x00\x00\x00",
    b"\x00\x00\x00\xb4",
    b"\xff\xaa\x00\xfc",
    b"\xff\xaa\x00\x98",
)

LUT_RGBA_DARKBG = (
    b"\x10\x12\x17\xff",
    b"\x00\x00\x00\xff",
    b"\xff\xb4\x24\xff",
    b"\xd6\x96\x28\xff",
)


def decode_rle_2bit(data: bytes) -> bytes:
    out = bytearray()
    pos = 0
    n = len(data)
    while pos < n:
        tag = data[pos]
        pos += 1
        op = (tag >> 6) & 3
        arg = tag & 0x3F
        if op == 0:
            out.extend(b"\x00" * (arg + 1))
        elif op == 1:
            lo = data[pos]
            pos += 1
            out.extend(b"\x00" * (((arg << 8) | lo) + 1))
        elif op == 2:
            val = data[pos]
            pos += 1
            out.extend(bytes([val]) * (arg + 2))
        else:
            run = arg + 1
            out.extend(data[pos : pos + run])
            pos += run
    pix = bytearray(W * H)
    for bi, b in enumerate(out):
        base = bi * 4
        pix[base] = b & 3
        pix[base + 1] = (b >> 2) & 3
        pix[base + 2] = (b >> 4) & 3
        pix[base + 3] = (b >> 6) & 3
    return bytes(pix)


def write_pam(pix: bytes, lut, path: Path):
    rgba = b"".join(lut[v] for v in pix)
    hdr = b"P7\nWIDTH 640\nHEIGHT 480\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n"
    path.write_bytes(hdr + rgba)


def export_one_png(task: tuple) -> str:
    pack_folder, filename, rle, portrait_src, work_dir = task
    pix = decode_rle_2bit(rle)
    pam_path = work_dir / f"p_{pack_folder}_{filename}.pam"
    write_pam(pix, LUT_RGBA_TRANSPARENT, pam_path)

    out_sub = PNG_OUT_DIR / pack_folder
    out_sub.mkdir(parents=True, exist_ok=True)
    out_png = out_sub / filename

    rot = ["-rotate", "-90"] if portrait_src else []
    # Fit upright pose cleanly inside 1920x1080 transparent canvas (3:2 active center 1620x1080)
    subprocess.run(
        [
            "magick",
            str(pam_path),
            *rot,
            "-filter", "Lanczos",
            "-resize", "1540x1020",
            "-background", "none",
            "-gravity", "center",
            "-extent", "1920x1080",
            str(out_png),
        ],
        check=True,
    )
    pam_path.unlink(missing_ok=True)
    return str(out_png)


def export_one_xt5_dcf(task: tuple) -> str:
    dcf_folder, dscf_name, rle, portrait_src, job_meta, work_dir = task
    pix = decode_rle_2bit(rle)
    pam_path = work_dir / f"sd_{dcf_folder}_{dscf_name}.pam"
    write_pam(pix, LUT_RGBA_DARKBG, pam_path)

    main_jpg = work_dir / f"sd_{dcf_folder}_{dscf_name}_m.jpg"
    thumb_jpg = work_dir / f"sd_{dcf_folder}_{dscf_name}_t.jpg"
    rot = ["-rotate", "-90"] if portrait_src else []

    # Main 3888x2592 (X-T5 S 3:2) Baseline YCbCr 4:2:2
    subprocess.run(
        [
            "magick", str(pam_path), *rot,
            "-filter", "Lanczos", "-resize", "3600x2460",
            "-background", "#101217", "-gravity", "center", "-extent", "3888x2592",
            "-colorspace", "sRGB", "-type", "TrueColor",
            "-sampling-factor", "2x1,1x1,1x1", "-interlace", "none", "-quality", "89",
            str(main_jpg),
        ],
        check=True,
    )
    # Bold 160x120 IFD1 9-Grid Thumbnail
    subprocess.run(
        [
            "magick", str(pam_path), *rot,
            "-morphology", "Dilate", "Disk:1.5",
            "-resize", "152x114",
            "-background", "#101217", "-gravity", "center", "-extent", "160x120",
            "-colorspace", "sRGB", "-type", "TrueColor",
            "-sampling-factor", "2x1,1x1,1x1", "-interlace", "none", "-quality", "84",
            str(thumb_jpg),
        ],
        check=True,
    )

    thumb_clean = b"\xff\xd8" + strip_app_segments(thumb_jpg.read_bytes())
    main_body = strip_app_segments(main_jpg.read_bytes())
    app1 = build_xt5_exif_app1(thumb_clean, job_meta, None)

    out_folder = SD_DCIM_DIR / dcf_folder
    out_folder.mkdir(parents=True, exist_ok=True)
    (out_folder / dscf_name).write_bytes(b"\xff\xd8" + app1 + main_body)
    pam_path.unlink(missing_ok=True)
    return f"{dcf_folder}/{dscf_name}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--all", action="store_true", help="Export all 1,289 transparent PNG overlays")
    args = ap.parse_args()

    catalog = json.loads((POSES_DIR / "catalog.json").read_text(encoding="utf-8"))
    if PNG_OUT_DIR.exists():
        shutil.rmtree(PNG_OUT_DIR)
    if SD_DCIM_DIR.exists():
        shutil.rmtree(SD_DCIM_DIR)
    PNG_OUT_DIR.mkdir(parents=True, exist_ok=True)
    SD_DCIM_DIR.mkdir(parents=True, exist_ok=True)

    # Core 11 packs (379 poses) by default, or all 18 packs (1,289 poses) with --all
    default_png_packs = {
        "tangshuipian-shinei-half",
        "tangshuipian-shinei-full",
        "tangshuipian-cute-girl",
        "tangshuipian-feisty",
        "tangshuipian-spring",
        "tangshuipian-summer",
        "tangshuipian-winter",
        "tangshuipian-hanfu-cute",
        "tangshuipian-hanfu-gentle",
        "tangshuipian-mannequin-01",
        "tangshuipian-meizi3-01",
    }

    # Map 6 representative DCF folders for X-T5 Slot-2 In-Camera SD Card
    sd_folder_plan = [
        ("101_HALF", ["tangshuipian-shinei-half", "tangshuipian-cute-girl"], 1000, 1, 30),
        ("102_FULL", ["tangshuipian-shinei-full"], 2000, 2, 30),
        ("103_OUTD", ["tangshuipian-spring", "tangshuipian-summer"], 3000, 3, 30),
        ("104_COOL", ["tangshuipian-feisty", "tangshuipian-winter"], 4000, 4, 30),
        ("105_3DMN", ["tangshuipian-mannequin-01"], 5000, 2, 30),
        ("106_MEIZ", ["tangshuipian-meizi3-01"], 6000, 5, 30),
    ]

    # Load raw RLE slices per pack
    pack_rles = {}
    for pack in catalog["packs"]:
        raw = (POSES_DIR / pack["id"] / "bundle.zppose").read_bytes()
        entries = []
        for i in range(pack["count"]):
            off = 32 + i * 48
            _, _, flg, _, _, doff, dlen, _ = struct.unpack("<32sBBBBIII", raw[off : off + 48])
            entries.append((raw[doff : doff + dlen], bool(flg & 1)))
        pack_rles[pack["id"]] = entries

    with tempfile.TemporaryDirectory(prefix="xt5_zvp_exp_") as tmp:
        work_dir = Path(tmp)
        png_tasks = []
        for idx, pack in enumerate(catalog["packs"]):
            if not args.all and pack["id"] not in default_png_packs:
                continue
            folder_label = f"{idx + 1:02d}_{pack['shortLabel'].split(' ')[0]}"
            for item in pack["items"]:
                rle, psrc = pack_rles[pack["id"]][item["entryIdx"]]
                fname = f"{item['gid']:04d}_{item['rawName']}_{item['focal']}.png"
                png_tasks.append((folder_label, fname, rle, psrc, work_dir))

        sd_tasks = []
        pack_lookup = {p["id"]: p for p in catalog["packs"]}
        for dcf_folder, pids, base_num, rating, limit in sd_folder_plan:
            collected = []
            for pid in pids:
                if pid in pack_lookup:
                    collected.extend(pack_lookup[pid]["items"])
            for k, item in enumerate(collected[:limit], start=1):
                rle, psrc = pack_rles[item["packId"]][item["entryIdx"]]
                dscf = f"DSCF{base_num + k}.JPG"
                jmeta = {
                    "poseId": item["gid"],
                    "focalMm": item.get("focalMm", 35),
                    "apertureF": float(item["ap"].replace("f/", "")) or 1.8,
                    "lens": item.get("exifLens", item["lens"]),
                    "rating": rating,
                    "filmMode": 0x0800,
                    "afX": item["af"][0],
                    "afY": item["af"][1],
                }
                sd_tasks.append((dcf_folder, dscf, rle, psrc, jmeta, work_dir))

        print(f"Rendering {len(png_tasks)} 1080p transparent PNGs + {len(sd_tasks)} X-T5 DCF JPEGs from GitHub .zppose...")
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            list(pool.map(export_one_png, png_tasks))
            list(pool.map(export_one_xt5_dcf, sd_tasks))

    print(f"DONE! Exported {len(png_tasks)} genuine GitHub PNG masks -> {PNG_OUT_DIR}")
    print(f"DONE! Exported {len(sd_tasks)} genuine GitHub X-T5 DCF JPEGs -> {SD_DCIM_DIR}")


if __name__ == "__main__":
    main()
