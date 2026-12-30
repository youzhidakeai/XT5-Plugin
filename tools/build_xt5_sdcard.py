#!/usr/bin/env python3
"""
FUJIFILM X-T5 Pure In-Camera OS-Integrated DCF Pack Builder (Zero External Monitor)
-----------------------------------------------------------------------------------
Builds a 6-folder, 192-card native X-T5 SD Card Slot-2 Pose System:
  dist/XT5_SD_CARD/DCIM/
    ├── 101_HALF/DSCF1001.JPG .. DSCF1016.JPG   (★1 半身特写 16套)
    ├── 102_FULL/DSCF2001.JPG .. DSCF2016.JPG   (★2 全身构图 16套)
    ├── 103_STRT/DSCF3001.JPG .. DSCF3016.JPG   (★3 松弛街拍 16套)
    ├── 104_DUOS/DSCF4001.JPG .. DSCF4016.JPG   (★4 双人互动 16套)
    ├── 105_MIRR/DSCF5001.JPG .. DSCF5064.JPG   (全64套水平镜像翻转版)
    └── 106_MEXP/DSCF6001.JPG .. DSCF6064.JPG   (纯黑底零文字多重曝光光学底片版)

Key In-Camera Firmware Integrations:
1. Genuine Binary FUJIFILM MakerNote (0x927C, "FUJIFILM\\x0c\\x00\\x00\\x00" with relative offsets):
   - Version (0x0000 = "0130"), Quality (0x1000 = "FINE   "), Sharpness, WhiteBalance
   - FocusMode (0x1021), FocusPixel (0x1023 = exact [X, Y] Eye-AF coordinates on 3888x2592!)
   - FilmMode (0x1401 = recommended Fuji Film Simulation), Rating (0x1431 = ★1..★5 for X-T5 Image Search!)
2. Dedicated High-Legibility 160x120 IFD1 Matrix Tile Thumbnail:
   - X-T5's native "3x3 九宫格" & "10x10 百宫格" Playback grid displays IFD1 (160x120)!
   - Custom bold-stroke color-coded UI tiles turn X-T5's native 9-frame playback into a crisp graphical menu,
     while pressing MENU/OK opens the full 3888x2592 thin-line 1:1 wireframe + shooting formula!
3. Optional Real X-T5 Body Sample MakerNote Cloner (--clone-from <your_XT5_DSCFxxxx.JPG>):
   - Clones your exact camera body's original MakerNote byte-for-byte while patching Rating & FocusPixel!
"""

import argparse
import concurrent.futures
import json
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DCIM_DIR = ROOT_DIR / "dist" / "XT5_SD_CARD" / "DCIM"

TYPE_BYTE = 1
TYPE_ASCII = 2
TYPE_SHORT = 3
TYPE_LONG = 4
TYPE_RATIONAL = 5
TYPE_UNDEFINED = 7


def strip_app_segments(jpeg_bytes: bytes) -> bytes:
    """Strips APP0..APP15 and COM segments, returning clean JPEG stream after SOI (FF D8)."""
    if jpeg_bytes[:2] != b"\xff\xd8":
        raise ValueError("Invalid JPEG header (missing SOI)")
    i = 2
    out = bytearray()
    n = len(jpeg_bytes)
    while i < n:
        if jpeg_bytes[i] != 0xFF:
            out.extend(jpeg_bytes[i:])
            break
        marker = jpeg_bytes[i + 1]
        if marker == 0xDA:
            out.extend(jpeg_bytes[i:])
            break
        if marker == 0xD9:
            out.extend(b"\xff\xd9")
            break
        if marker in (0x00, 0xFF) or (0xD0 <= marker <= 0xD7):
            out.extend(jpeg_bytes[i : i + 2])
            i += 2
            continue
        seg_len = struct.unpack(">H", jpeg_bytes[i + 2 : i + 4])[0]
        if not (0xE0 <= marker <= 0xEF or marker == 0xFE):
            out.extend(jpeg_bytes[i : i + 2 + seg_len])
        i += 2 + seg_len
    return bytes(out)


def extract_makernote_from_real_xt5(sample_jpg: Path) -> bytes | None:
    """Extracts raw 0x927C FUJIFILM MakerNote bytes from a real X-T5 JPEG if provided via --clone-from."""
    raw = sample_jpg.read_bytes()
    idx = raw.find(b"FUJIFILM\x0c\x00\x00\x00")
    if idx < 0:
        return None
    # Parse IFD inside MakerNote to determine exact span
    count = struct.unpack_from("<H", raw, idx + 12)[0]
    max_end = 12 + 2 + count * 12 + 4
    type_sizes = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8}
    for k in range(count):
        e_ofs = idx + 14 + k * 12
        _, t_type, t_cnt, val_ofs = struct.unpack_from("<HHII", raw, e_ofs)
        byte_len = t_cnt * type_sizes.get(t_type, 1)
        if byte_len > 4:
            max_end = max(max_end, val_ofs + byte_len)
    if max_end % 2 == 1:
        max_end += 1
    return raw[idx : idx + max_end]


def patch_cloned_makernote(mn_bytes: bytes, focus_x: int, focus_y: int, rating: int) -> bytes:
    """Updates FocusPixel (0x1023) and Rating (0x1431) in-place inside a cloned FUJIFILM MakerNote."""
    buf = bytearray(mn_bytes)
    if buf[:12] != b"FUJIFILM\x0c\x00\x00\x00":
        return mn_bytes
    count = struct.unpack_from("<H", buf, 12)[0]
    for k in range(count):
        e_ofs = 14 + k * 12
        tag_id, t_type, t_cnt, _ = struct.unpack_from("<HHII", buf, e_ofs)
        if tag_id == 0x1023 and t_type == TYPE_SHORT and t_cnt == 2:
            struct.pack_into("<HH", buf, e_ofs + 8, focus_x, focus_y)
        elif tag_id == 0x1431 and t_type == TYPE_LONG and t_cnt == 1:
            struct.pack_into("<I", buf, e_ofs + 8, rating)
    return bytes(buf)


def pack_ifd(entries, base_offset: int, next_ifd_offset: int = 0) -> bytes:
    entries_sorted = sorted(entries, key=lambda e: e[0])
    table_size = 2 + len(entries_sorted) * 12 + 4
    extra_offset = base_offset + table_size

    table = bytearray(struct.pack("<H", len(entries_sorted)))
    extra = bytearray()

    for tag_id, tag_type, count, raw_val in entries_sorted:
        if len(raw_val) <= 4:
            padded = raw_val.ljust(4, b"\x00")
            table.extend(struct.pack("<HHI4s", tag_id, tag_type, count, padded))
        else:
            val_ofs = extra_offset + len(extra)
            table.extend(struct.pack("<HHII", tag_id, tag_type, count, val_ofs))
            extra.extend(raw_val)
            if len(extra) % 2 == 1:
                extra.append(0)

    table.extend(struct.pack("<I", next_ifd_offset))
    return bytes(table + extra)


def ascii_entry(tag_id: int, text: str):
    raw = text.encode("ascii", errors="replace") + b"\x00"
    return (tag_id, TYPE_ASCII, len(raw), raw)


def short_entry(tag_id: int, val: int):
    return (tag_id, TYPE_SHORT, 1, struct.pack("<H", val))


def short2_entry(tag_id: int, v1: int, v2: int):
    return (tag_id, TYPE_SHORT, 2, struct.pack("<HH", v1, v2))


def long_entry(tag_id: int, val: int):
    return (tag_id, TYPE_LONG, 1, struct.pack("<I", val))


def rational_entry(tag_id: int, num: int, den: int):
    return (tag_id, TYPE_RATIONAL, 1, struct.pack("<II", num, den))


def undef_entry(tag_id: int, raw: bytes):
    return (tag_id, TYPE_UNDEFINED, len(raw), raw)


def build_fujifilm_makernote(focus_x: int, focus_y: int, film_mode: int, rating: int) -> bytes:
    """
    Builds an authentic FUJIFILM Type-1 MakerNote block ("FUJIFILM" + uint32(12) + IFD).
    CRITICAL: All value offsets inside Fujifilm MakerNote are relative to byte 0 of the MakerNote!
    """
    mn_entries = [
        undef_entry(0x0000, b"0130"),                           # Version 0130
        ascii_entry(0x0010, "593230303031323631323239"),        # InternalSerialNumber
        ascii_entry(0x1000, "FINE   "),                         # Quality (8 bytes w/ NUL)
        short_entry(0x1001, 3),                                 # Sharpness: Normal
        short_entry(0x1002, 0),                                 # WhiteBalance: Auto
        short_entry(0x1003, 256),                               # Saturation: Normal
        short_entry(0x1004, 256),                               # Contrast: Normal
        short_entry(0x1010, 2),                                 # FujiFlashMode: Off
        short_entry(0x1020, 0),                                 # Macro: Off
        short_entry(0x1021, 0),                                 # FocusMode: Auto
        short2_entry(0x1023, focus_x, focus_y),                 # FocusPixel [X, Y] -> native X-T5 AF box!
        short_entry(0x1100, 0),                                 # AutoBracketing: Off
        short_entry(0x1300, 0),                                 # BlurWarning: None
        short_entry(0x1301, 0),                                 # FocusWarning: Good
        short_entry(0x1302, 0),                                 # ExposureWarning: Good
        short_entry(0x1400, 1),                                 # DynamicRange: Standard
        short_entry(0x1401, film_mode),                         # FilmMode (Provia / Classic Neg / etc.)
        long_entry(0x1431, rating),                             # Rating (★1..★5 -> X-T5 Image Search!)
    ]
    # Header is 12 bytes ("FUJIFILM" + 0x0000000c), so IFD base_offset relative to MakerNote start is 12!
    ifd_bytes = pack_ifd(mn_entries, base_offset=12, next_ifd_offset=0)
    return b"FUJIFILM" + struct.pack("<I", 12) + ifd_bytes


def build_xt5_exif_app1(
    thumb_jpeg: bytes,
    job: dict,
    cloned_mn_template: bytes | None = None,
) -> bytes:
    pose_id = job["poseId"]
    focal_mm = job["focalMm"]
    aperture_f = job["apertureF"]
    lens_name = job["lens"]
    focus_x = max(0, min(3887, int(round(job["afX"] * 3888))))
    focus_y = max(0, min(2591, int(round(job["afY"] * 2592))))
    rating = job["rating"]
    film_mode = job["filmMode"]

    if cloned_mn_template:
        makernote_bytes = patch_cloned_makernote(cloned_mn_template, focus_x, focus_y, rating)
    else:
        makernote_bytes = build_fujifilm_makernote(focus_x, focus_y, film_mode, rating)

    dt_str = f"2026:12:29 12:{pose_id // 60:02d}:{pose_id % 60:02d}"

    def assemble(exif_ofs: int, interop_ofs: int, ifd1_ofs: int, thumb_ofs: int):
        ifd0_entries = [
            ascii_entry(0x010F, "FUJIFILM"),
            ascii_entry(0x0110, "X-T5"),
            short_entry(0x0112, 1),
            rational_entry(0x011A, 72, 1),
            rational_entry(0x011B, 72, 1),
            short_entry(0x0128, 2),
            ascii_entry(0x0131, "Digital Camera X-T5 Ver4.31"),
            ascii_entry(0x0132, dt_str),
            short_entry(0x0213, 2),
            long_entry(0x8769, exif_ofs),
            short_entry(0xC4A5, 0),  # PrintIM presence marker
        ]
        ifd0_bytes = pack_ifd(ifd0_entries, 8, next_ifd_offset=ifd1_ofs)

        exif_entries = [
            rational_entry(0x829A, 1, 250),
            rational_entry(0x829D, int(round(aperture_f * 10)), 10),
            short_entry(0x8822, 3),
            short_entry(0x8827, 400),
            short_entry(0x8830, 2),
            undef_entry(0x9000, b"0232"),
            ascii_entry(0x9003, dt_str),
            ascii_entry(0x9004, dt_str),
            undef_entry(0x9101, b"\x01\x02\x03\x00"),
            rational_entry(0x9102, 32, 10),
            rational_entry(0x920A, focal_mm * 10, 10),
            undef_entry(0x927C, makernote_bytes),  # Authentic FUJIFILM MakerNote!
            undef_entry(0xA000, b"0100"),
            short_entry(0xA001, 1),
            long_entry(0xA002, 3888),
            long_entry(0xA003, 2592),
            long_entry(0xA005, interop_ofs),
            undef_entry(0xA300, b"\x03"),
            undef_entry(0xA301, b"\x01"),
            short_entry(0xA401, 0),
            short_entry(0xA402, 0),
            short_entry(0xA403, 0),
            short_entry(0xA405, int(round(focal_mm * 1.5))),
            short_entry(0xA406, 0),
            ascii_entry(0xA432, "FUJIFILM"),
            ascii_entry(0xA434, lens_name),
        ]
        exif_bytes = pack_ifd(exif_entries, exif_ofs, next_ifd_offset=0)

        interop_entries = [
            ascii_entry(0x0001, "R98"),
            undef_entry(0x0002, b"0100"),
        ]
        interop_bytes = pack_ifd(interop_entries, interop_ofs, next_ifd_offset=0)

        ifd1_entries = [
            short_entry(0x0103, 6),
            short_entry(0x0112, 1),
            rational_entry(0x011A, 72, 1),
            rational_entry(0x011B, 72, 1),
            short_entry(0x0128, 2),
            long_entry(0x0201, thumb_ofs),
            long_entry(0x0202, len(thumb_jpeg)),
            short_entry(0x0213, 2),
        ]
        ifd1_bytes = pack_ifd(ifd1_entries, ifd1_ofs, next_ifd_offset=0)
        return ifd0_bytes, exif_bytes, interop_bytes, ifd1_bytes

    b0, b_exif, b_inter, b_ifd1 = assemble(0, 0, 0, 0)
    exif_ofs = 8 + len(b0)
    interop_ofs = exif_ofs + len(b_exif)
    ifd1_ofs = interop_ofs + len(b_inter)
    thumb_ofs = ifd1_ofs + len(b_ifd1)

    b0, b_exif, b_inter, b_ifd1 = assemble(exif_ofs, interop_ofs, ifd1_ofs, thumb_ofs)
    tiff_stream = struct.pack("<2sHI", b"II", 0x002A, 8) + b0 + b_exif + b_inter + b_ifd1 + thumb_jpeg
    app1_payload = b"Exif\x00\x00" + tiff_stream
    if len(app1_payload) + 2 > 65535:
        raise ValueError(f"APP1 segment exceeds 64KB ({len(app1_payload)} bytes)")
    return b"\xff\xe1" + struct.pack(">H", len(app1_payload) + 2) + app1_payload


def process_job(job: dict, dcim_dir: Path, work_dir: Path, cloned_mn: bytes | None) -> str:
    uid = f"{job['folder']}_{job['dscf']}"
    main_png = work_dir / f"{uid}_main.png"
    thumb_png = work_dir / f"{uid}_thumb.png"
    main_jpg = work_dir / f"{uid}_main.jpg"
    thumb_jpg = work_dir / f"{uid}_thumb.jpg"

    folder_dir = dcim_dir / job["folder"]
    folder_dir.mkdir(parents=True, exist_ok=True)
    final_path = folder_dir / job["dscf"]

    # 1. Rasterize Main 3888x2592 (S 3:2) & Dedicated 160x120 9-Grid Tile SVG
    subprocess.run(
        ["rsvg-convert", "-w", "3888", "-h", "2592", job["mainSvgPath"], "-o", str(main_png)],
        check=True,
    )
    subprocess.run(
        ["rsvg-convert", "-w", "160", "-h", "120", job["thumbSvgPath"], "-o", str(thumb_png)],
        check=True,
    )

    # 2. Encode Baseline DCT YCbCr 4:2:2 Main JPEG & Dedicated 160x120 IFD1 Thumbnail JPEG
    subprocess.run(
        [
            "magick", str(main_png),
            "-colorspace", "sRGB", "-type", "TrueColor",
            "-sampling-factor", "2x1,1x1,1x1", "-interlace", "none", "-quality", "90",
            str(main_jpg),
        ],
        check=True,
    )
    subprocess.run(
        [
            "magick", str(thumb_png),
            "-colorspace", "sRGB", "-type", "TrueColor",
            "-sampling-factor", "2x1,1x1,1x1", "-interlace", "none", "-quality", "84",
            str(thumb_jpg),
        ],
        check=True,
    )

    thumb_clean = b"\xff\xd8" + strip_app_segments(thumb_jpg.read_bytes())
    main_body = strip_app_segments(main_jpg.read_bytes())
    app1 = build_xt5_exif_app1(thumb_clean, job, cloned_mn)

    final_path.write_bytes(b"\xff\xd8" + app1 + main_body)
    return f"{job['folder']}/{job['dscf']}"


def main():
    ap = argparse.ArgumentParser(description="Build Pure In-Camera FUJIFILM X-T5 DCF SD Card System")
    ap.add_argument("-o", "--dcim", default=str(DEFAULT_DCIM_DIR), help="Target DCIM folder path")
    ap.add_argument("--clone-from", default="", help="Optional real X-T5 DSCFxxxx.JPG to clone MakerNote from")
    args = ap.parse_args()

    dcim_dir = Path(args.dcim)
    if dcim_dir.exists():
        shutil.rmtree(dcim_dir)
    dcim_dir.mkdir(parents=True, exist_ok=True)

    cloned_mn = None
    if args.clone_from:
        cloned_mn = extract_makernote_from_real_xt5(Path(args.clone_from))
        if cloned_mn:
            print(f"Cloned {len(cloned_mn)}-byte authentic MakerNote from {args.clone_from}")

    with tempfile.TemporaryDirectory(prefix="xt5_incam_") as tmp:
        work_dir = Path(tmp)
        render_script = ROOT_DIR / "tools" / "render_sdcard_svgs.mjs"
        subprocess.run(["node", str(render_script), str(work_dir)], cwd=str(ROOT_DIR), check=True)

        # Render the printable 8x8 Pocket Optical Reference Sheet
        sheet_svg = work_dir / "pocket_sheet.svg"
        sheet_png = ROOT_DIR / "dist" / "XT5_64_POSES_OPTICAL_SHEET.png"
        subprocess.run(["rsvg-convert", "-w", "3740", "-h", "2900", str(sheet_svg), "-o", str(sheet_png)], check=True)
        print(f"Generated printable 8x8 optical sheet: {sheet_png}")

        jobs = json.loads((work_dir / "manifest.json").read_text(encoding="utf-8"))
        print(f"Encoding {len(jobs)} pure in-camera X-T5 DCF JPEGs with FUJIFILM MakerNote + 9-Grid IFD1 tiles...")

        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            futs = [pool.submit(process_job, j, dcim_dir, work_dir, cloned_mn) for j in jobs]
            results = [f.result() for f in concurrent.futures.as_completed(futs)]

    print(f"Done! Built {len(results)} X-T5 in-camera cards across 6 DCF folders in {dcim_dir}")


if __name__ == "__main__":
    main()
