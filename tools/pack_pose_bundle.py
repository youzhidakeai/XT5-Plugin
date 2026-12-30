#!/usr/bin/env python3
"""
CLI Companion Tool: Pack any folder of PNG/JPG images into a ZPPOS01 (.zppose) 2-bit RLE pose bundle
compatible with XT5-Pose-Plugin & ZVE10-Plugin style 640x480 2-bit RLE semantic pose packs.

Usage:
  python3 tools/pack_pose_bundle.py <input_image_or_folder> -o dist/sample-pack.zppose
"""

import argparse
import struct
import subprocess
import tempfile
from pathlib import Path

ZP_W, ZP_H = 640, 480


def image_to_2bit_mask(img_path: Path) -> bytes:
    """Uses ImageMagick to resize & extract 640x480 grayscale edge map, then quantizes to 2-bit mask."""
    with tempfile.NamedTemporaryFile(suffix=".gray", delete=False) as tf:
        gray_path = Path(tf.name)
    try:
        subprocess.run(
            [
                "magick",
                str(img_path),
                "-resize", f"{ZP_W}x{ZP_H}",
                "-background", "black",
                "-gravity", "center",
                "-extent", f"{ZP_W}x{ZP_H}",
                "-colorspace", "Gray",
                "-canny", "0x1+10%+25%",
                "-depth", "8",
                f"gray:{gray_path}",
            ],
            check=True,
        )
        raw = gray_path.read_bytes()
    finally:
        gray_path.unlink(missing_ok=True)

    mask = bytearray(ZP_W * ZP_H)
    for i, val in enumerate(raw[: ZP_W * ZP_H]):
        if val > 128:
            mask[i] = 1
        elif val > 48:
            mask[i] = 2
    return bytes(mask)


def rle_encode_2bit(mask: bytes) -> bytes:
    out = bytearray()
    n = len(mask)
    i = 0
    while i < n:
        v = mask[i] & 0x03
        run = 1
        while i + run < n and (mask[i + run] & 0x03) == v and run < 63:
            run += 1
        out.append((v << 6) | run)
        i += run
    return bytes(out)


def pack_bundle(image_paths: list[Path], out_path: Path):
    chunks = [b"ZPPOS01\x00" + struct.pack("<HH", 1, len(image_paths))]
    for p in image_paths:
        mask = image_to_2bit_mask(p)
        rle = rle_encode_2bit(mask)
        name_b = p.stem.encode("utf-8")[:63].ljust(64, b"\x00")
        tip_b = f"CLI 打包姿势：{p.stem}".encode("utf-8")[:127].ljust(128, b"\x00")
        chunks.append(name_b + tip_b + struct.pack("<I", len(rle)) + rle)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    data = b"".join(chunks)
    out_path.write_bytes(data)
    print(f"Packed {len(image_paths)} pose(s) -> {out_path} ({len(data) / 1024:.1f} KiB)")


def main():
    ap = argparse.ArgumentParser(description="Pack images into ZPPOS01 (.zppose) 2-bit RLE bundle")
    ap.add_argument("input", help="Input image file or directory of images")
    ap.add_argument("-o", "--output", default="dist/custom.zppose", help="Output .zppose file path")
    args = ap.parse_args()

    inp = Path(args.input)
    if inp.is_dir():
        imgs = sorted([p for p in inp.iterdir() if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}])
    else:
        imgs = [inp]

    if not imgs:
        raise SystemExit("No input images found.")
    pack_bundle(imgs, Path(args.output))


if __name__ == "__main__":
    main()
