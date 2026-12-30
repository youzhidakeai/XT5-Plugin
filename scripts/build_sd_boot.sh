#!/usr/bin/env bash
set -euo pipefail

# Build non-flashing Fujifilm X-T5 (v4.31 / v4.32) SD-Card Dual-Boot RAM files
# using your own official Fujifilm FWUP0030.DAT update file and fujimod-sd-card.
#
# Usage:
#   ./scripts/build_sd_boot.sh <4.31|4.32> /path/to/FWUP0030.DAT [output_dir]

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <4.31|4.32> /path/to/FWUP0030.DAT [output_dir]" >&2
  exit 1
fi

VERSION="$1"
DAT_PATH="$2"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="${3:-${ROOT_DIR}/build/XT5_v${VERSION}_SD_CARD}"

case "$VERSION" in
  4.31)
    FW_ID="xt5-431"
    PATCH_JSON="${ROOT_DIR}/in_camera/ram_patches_431.json"
    ;;
  4.32)
    FW_ID="xt5-432"
    PATCH_JSON="${ROOT_DIR}/in_camera/ram_patches_432.json"
    ;;
  *)
    echo "Error: Unsupported firmware version '${VERSION}'. Supported: 4.31, 4.32" >&2
    exit 1
    ;;
esac

if [[ ! -f "$DAT_PATH" ]]; then
  echo "Error: Firmware file not found: $DAT_PATH" >&2
  exit 1
fi

FUJIMOD_SD_BIN="${FUJIMOD_SD_CARD:-fujimod-sd-card}"
if ! command -v "$FUJIMOD_SD_BIN" >/dev/null 2>&1; then
  echo "Error: '${FUJIMOD_SD_BIN}' CLI not found in PATH." >&2
  echo "Build it from https://github.com/justjake/fujimod:" >&2
  echo "  cargo build --release -p fujimod-recovery --bin fujimod-sd-card" >&2
  echo "and set FUJIMOD_SD_CARD=/path/to/fujimod-sd-card" >&2
  exit 1
fi

# Ensure resident engine binary & RAM patch descriptors are up to date
if [[ ! -f "${ROOT_DIR}/in_camera/xt5_pose_blob.bin" ]]; then
  python3 "${ROOT_DIR}/in_camera/build_pose_assets.py"
fi
python3 "${ROOT_DIR}/in_camera/build_in_camera.py"

TMP_BUILD="$(mktemp -d)"
trap 'rm -rf "$TMP_BUILD"' EXIT

"$FUJIMOD_SD_BIN" sd-boot-v1-startup "$FW_ID" "$DAT_PATH" "$TMP_BUILD/card" --ram-patches "$PATCH_JSON"

mkdir -p "$OUT_DIR"
# Copy ONLY marble_init.bin and ffboot.bin — NEVER copy FWUP0030.DAT onto the SD card!
cp -X "$TMP_BUILD/card/marble_init.bin" "$OUT_DIR/marble_init.bin"
cp -X "$TMP_BUILD/card/ffboot.bin" "$OUT_DIR/ffboot.bin"

echo ""
echo "Built safe non-flashing SD-Card Dual-Boot files in: $OUT_DIR"
shasum -a 256 "$OUT_DIR/marble_init.bin" "$OUT_DIR/ffboot.bin"
echo "Copy ONLY marble_init.bin and ffboot.bin to the root of a <=32GB MBR+FAT32 SD card (Slot 1)."
