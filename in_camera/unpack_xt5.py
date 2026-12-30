#!/usr/bin/env python3
"""
Unpack and verify Fujifilm X-T5 (v4.31 / v4.32) firmware sections from a user-supplied official
FWUP0030.DAT file using FujiMod's recovery catalog recipes.

Usage:
  python3 in_camera/unpack_xt5.py --recipes /path/to/fujimod/catalog/recovery/recipes.generated.json \
      --firmware xt5-431 --dat /path/to/FWUP0030.DAT --out ./build/unpacked
"""
import argparse
import hashlib
import json
import struct
from pathlib import Path


def decompress_method4(raw: bytes) -> bytes:
    unpacked, packed, _pages, page_sz, method = struct.unpack_from("<5I", raw, 0)
    assert page_sz == 0x4000 and method == 4, (page_sz, method)
    body = raw[20:packed]
    out = bytearray()
    pos = 0
    n = len(body)
    while pos < n:
        cmd = body[pos]
        pos += 1
        if cmd < 0x80:
            out.extend(body[pos : pos + cmd])
            pos += cmd
        else:
            b2 = body[pos]
            pos += 1
            dist = ((cmd & 0x7F) << 4) | (b2 >> 4)
            length = b2 & 0x0F
            for _ in range(length):
                out.append(out[-dist])
    assert len(out) == unpacked, (len(out), unpacked)
    return bytes(out)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--recipes", type=Path, required=True, help="Path to FujiMod recipes.generated.json")
    parser.add_argument("--firmware", choices=["xt5-431", "xt5-432"], required=True)
    parser.add_argument("--dat", type=Path, required=True, help="Path to official Fujifilm FWUP0030.DAT")
    parser.add_argument("--out", type=Path, required=True, help="Output directory for unpacked sections")
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    data = json.loads(args.recipes.read_text())
    recipes = data["recipes"] if isinstance(data, dict) and "recipes" in data else data

    rec = next(r for r in recipes if r["firmware_id"] == args.firmware)
    raw_dat = args.dat.read_bytes()
    assert hashlib.sha256(raw_dat).hexdigest() == rec["source_sha256"], "FWUP0030.DAT SHA-256 mismatch!"
    inv = bytes(b ^ 0xFF for b in raw_dat)
    for reg in rec["plan"]["regions"]:
        rname = reg["name"]
        if rname in ("reset stage", "section0", "section1", "section2", "section4", "section5"):
            src = reg["source"]
            chunk = inv[src["dat_offset"] : src["dat_offset"] + src["size"]]
            dec = decompress_method4(chunk) if src["compression"] == "method4" else chunk
            assert hashlib.sha256(dec).hexdigest() == src["sha256"], f"hash mismatch {args.firmware} {rname}"
            slug = rname.replace(" ", "_")
            addr = reg["address"]
            out_file = args.out / f"{args.firmware}_{slug}_0x{addr:08x}.bin"
            out_file.write_bytes(dec)
            print(f"OK {args.firmware} {rname:12s} @ 0x{addr:08x} ({len(dec):9d} B) -> {out_file}")


if __name__ == "__main__":
    main()
