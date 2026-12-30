#!/usr/bin/env python3
"""
Compile & link Fujifilm X-T5 bare-metal AArch64 in-camera pose engine at fixed DRAM address
0x00c90000 (certified 256 KiB resident_region), verify zero external relocations, and emit:
  - xt5_pose_resident.bin
  - overlay_431.json (for X-T5 v4.31)
  - overlay_432.json (for X-T5 v4.32)
"""
import hashlib
import json
import struct
import subprocess
import tempfile
from pathlib import Path

BASE_VA = 0x00C90000
BLOB_VA = 0x05E00000
MAX_RESIDENT_BYTES = 256 * 1024  # Fits strictly inside certified 256 KiB resident_region 0x00c90000..0x00cd0000!

IN_DIR = Path(__file__).resolve().parent
WORK_DIR = Path(tempfile.gettempdir()) / "xt5-pose-build" / "resident"


def extract_macho_flat_image(macho_path: Path, base_va: int) -> tuple[bytes, int]:
    """Extract all segments (__TEXT, __DATA_CONST, __DATA) from fixed-base Mach-O into a flat RAM image."""
    raw = macho_path.read_bytes()
    magic, _cputype, _cpusub, _filetype, ncmds, _sizeofcmds, _flags, _res = struct.unpack_from(
        "<IIIIIIII", raw, 0
    )
    assert magic == 0xFEEDFACF, f"Expected MH_MAGIC_64, got {magic:#x}"

    off = 32
    segs = []
    sym_undef = []
    for _ in range(ncmds):
        cmd, cmdsize = struct.unpack_from("<II", raw, off)
        if cmd == 0x19:  # LC_SEGMENT_64
            segname = raw[off + 8 : off + 24].split(b"\x00", 1)[0].decode()
            vmaddr, vmsize, fileoff, filesize = struct.unpack_from("<QQQQ", raw, off + 24)
            if segname != "__PAGEZERO" and vmsize > 0:
                segs.append((segname, vmaddr, vmsize, fileoff, filesize))
        elif cmd == 0x0B:  # LC_DYSYMTAB
            iundefsym, nundefsym = struct.unpack_from("<II", raw, off + 28)
            if nundefsym > 0:
                sym_undef.append((iundefsym, nundefsym))
        off += cmdsize

    assert not sym_undef, f"Undefined external symbols remain in Mach-O: {sym_undef}"
    assert segs, "No loadable segments found"

    segs.sort(key=lambda s: s[1])
    assert segs[0][1] == base_va, f"First segment at {segs[0][1]:#x} != {base_va:#x}"

    max_end = max(vm + vmsz for _, vm, vmsz, _, _ in segs)
    total_mem_size = max_end - base_va
    assert total_mem_size <= MAX_RESIDENT_BYTES, (
        f"Resident footprint {total_mem_size} B exceeds 256 KiB ({MAX_RESIDENT_BYTES} B)!"
    )

    image = bytearray(total_mem_size)
    max_file_end = 0
    for segname, vmaddr, vmsize, fileoff, filesize in segs:
        rel = vmaddr - base_va
        print(f"  Segment {segname:14s}: va={vmaddr:#010x} mem={vmsize:6d} B file={filesize:6d} B")
        if filesize > 0:
            image[rel : rel + filesize] = raw[fileoff : fileoff + filesize]
            max_file_end = max(max_file_end, rel + filesize)

    # Note: trailing zero-initialized __bss stays inside resident_region (which starts all-zero in DRAM!),
    # so we can keep the full total_mem_size (4-byte aligned) to ensure fujimod-sd-card validates the entire
    # extent including our BSS against overlaps!
    aligned_end = (total_mem_size + 15) & ~15
    if len(image) < aligned_end:
        image.extend(b"\x00" * (aligned_end - len(image)))
    return bytes(image), total_mem_size


def main() -> None:
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    hook_s = IN_DIR / "xt5_pose_hook.S"
    engine_c = IN_DIR / "xt5_pose_engine.c"
    hook_o = WORK_DIR / "xt5_pose_hook.o"
    engine_o = WORK_DIR / "xt5_pose_engine.o"
    linked_macho = WORK_DIR / "xt5_pose_resident.macho"

    cflags = [
        "/usr/bin/clang",
        "-target", "arm64-apple-macos13",
        "-Oz",
        "-mgeneral-regs-only",
        "-ffreestanding",
        "-fno-builtin",
        "-fno-stack-protector",
        "-fno-PIC",
        "-mno-outline-atomics",
        "-fno-unwind-tables",
        "-fno-asynchronous-unwind-tables",
        "-Wall",
        "-Wextra",
        "-Werror",
        f"-I{IN_DIR}",
    ]

    subprocess.check_call(cflags + ["-c", str(hook_s), "-o", str(hook_o)])
    subprocess.check_call(cflags + ["-c", str(engine_c), "-o", str(engine_o)])

    # Link with _xt5_pose_entry pinned right at offset 0 of __TEXT (0x00c90000)
    order_file = WORK_DIR / "symbol.order"
    order_file.write_text("_xt5_pose_entry\n_xt5_pose_tick_entry\n_xt5_pose_on_osd_submit\n_xt5_pose_on_key_tick\n")

    ldflags = [
        "/usr/bin/ld",
        "-arch", "arm64",
        "-platform_version", "macos", "13.0.0", "13.0.0",
        "-e", "_xt5_pose_entry",
        "-preload",
        "-segalign", "0x20",
        "-segaddr", "__TEXT", f"0x{BASE_VA:x}",
        "-order_file", str(order_file),
        "-o", str(linked_macho),
        str(hook_o),
        str(engine_o),
    ]
    subprocess.check_call(ldflags)

    # Verify _xt5_pose_entry is literally at 0x00c90000!
    nm_out = subprocess.check_output(["/usr/bin/nm", "-n", str(linked_macho)], text=True)
    entry_addr = None
    tick_addr = None
    for line in nm_out.splitlines():
        parts = line.split()
        if len(parts) == 3 and parts[2] == "_xt5_pose_entry":
            entry_addr = int(parts[0], 16)
        elif len(parts) == 3 and parts[2] == "_xt5_pose_tick_entry":
            tick_addr = int(parts[0], 16)
    assert entry_addr == BASE_VA, f"_xt5_pose_entry at {entry_addr:#x} != {BASE_VA:#x}!\n{nm_out}"
    assert tick_addr == BASE_VA + 0x14, f"_xt5_pose_tick_entry at {tick_addr:#x} != {BASE_VA + 0x14:#x}!\n{nm_out}"

    flat_bytes, mem_size = extract_macho_flat_image(linked_macho, BASE_VA)
    # Double check first instruction is stp x29, x30, [sp, #-16]! (0xa9bf7bfd)
    first_word, = struct.unpack_from("<I", flat_bytes, 0)
    assert first_word == 0xA9BF7BFD, f"Unexpected entry instruction {first_word:#010x}"

    out_bin = IN_DIR / "xt5_pose_resident.bin"
    out_bin.write_bytes(flat_bytes)
    sha = hashlib.sha256(flat_bytes).hexdigest()
    zero_sha = hashlib.sha256(b"\x00" * len(flat_bytes)).hexdigest()
    print(f"Built {out_bin}: {len(flat_bytes)} bytes ({len(flat_bytes)/1024:.1f} KiB / 256.0 KiB), sha256={sha}")

    blob_bin = IN_DIR / "xt5_pose_blob.bin"
    blob_bytes = blob_bin.read_bytes()
    blob_sha = hashlib.sha256(blob_bytes).hexdigest()
    print(f"Verified {blob_bin}: {len(blob_bytes)} bytes ({len(blob_bytes)/1024/1024:.2f} MiB @ {BLOB_VA:#010x}), sha256={blob_sha}")

    # Emit fujimod --ram-patches descriptors for X-T5 v4.31 and v4.32
    # Both firmwares share the identical key-scanner periodic BL at 0x01408300 (old=0x97fffe08 -> BL 0x00c90014 = 0x97e21f45)
    specs = [
        ("431", 0x014790BC, 0x94001800, 0x97E05BD1),
        ("432", 0x014790C4, 0x94001800, 0x97E05BCF),
    ]
    for tag, call_va, old_w, new_w in specs:
        ram_patches = {
            "words": [
                {"address": call_va,    "old": old_w,      "new": new_w},
                {"address": 0x01408300, "old": 0x97FFFE08, "new": 0x97E21F45},
            ],
            "payloads": [
                {
                    "address": BASE_VA,
                    "file": "xt5_pose_resident.bin",
                    "sha256": sha,
                    "replaces": zero_sha,
                },
                {
                    "address": BLOB_VA,
                    "file": "xt5_pose_blob.bin",
                    "sha256": blob_sha,
                },
            ],
        }
        rp_path = IN_DIR / f"ram_patches_{tag}.json"
        rp_path.write_text(json.dumps(ram_patches, indent=2) + "\n")
        print(f"Wrote {rp_path}")


if __name__ == "__main__":
    main()
