# Third-Party Notices & Upstream Attributions

This project (`XT5-Plugin`) is licensed under the **GNU General Public License v3.0 (`GPL-3.0`)** (see [LICENSE](./LICENSE)).

**No Fujifilm Firmware Redistributed**: This repository contains **zero bytes** of proprietary Fujifilm firmware (`FWUP0030.DAT`, `ffboot.bin`, or `marble_init.bin`). Users build their own volatile-RAM SD-card boot files locally from an official firmware update downloaded directly from Fujifilm.

---

## 1. `nolan2628/ZVE10-Plugin` & `ZVP-Share` (`GPL-3.0`)

The in-camera portrait pose guide UX concept and the 18 `.zppose` (`ZPPOS01` 2-bit RLE) portrait wireframe bundles under `assets/zvp-poses/` (compiled into `in_camera/xt5_pose_blob.bin`) originate from:

- Upstream Repository: https://github.com/nolan2628/ZVE10-Plugin
- Pose Community Hub: https://nolan2628.github.io/ZVP-Share/
- License: GNU General Public License v3.0 (`GPL-3.0`)

---

## 2. `FujiMod` (`justjake/fujimod`, `GPL-2.0-only`)

This project targets the non-flashing X-Processor 5 SD-Card RAM startup format (`sd-boot-v1-startup --ram-patches`) and hardware emulator research pioneered by **FujiMod**. `fujimod-sd-card` and `fujimod-emulator` are invoked externally by the user as standalone CLI tools and are not linked into or redistributed within this repository.

- Upstream Repository: https://github.com/justjake/fujimod
- License: GNU General Public License v2.0 (`GPL-2.0-only`)
