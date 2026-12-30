# XT5-Plugin — 富士 X-T5 机内原生人像姿势线稿与全自动镜头识别系统

**零刷机 · 纯内存（DRAM）SD 双系统运行 · 100% 原片 RAF/JPG 纯净 · 内置 `nolan2628` 全量 18 套 1,289 张人像线稿 · 物理换镜头自动切库 · 单指盲操横竖拍旋转**

[详细上机使用指南](docs/user-guide.md) · [X-T5 跨品牌直出胶片配方表（佳能/哈苏/理光GR/徕卡）](docs/xt5-cross-brand-recipes.md) · [第三方开源致谢](THIRD_PARTY_NOTICES.md)

---

## 项目简介

受索尼社区开源项目 [`nolan2628/ZVE10-Plugin`](https://github.com/nolan2628/ZVE10-Plugin) 启发，本项目基于 [`FujiMod`](https://github.com/justjake/fujimod) 的 **X-Processor 5 无损 SD 卡内存引导（`SD_BOOT`）** 架构，为 **Fujifilm X-T5（支持 `v4.31` 与 `v4.32` 固件）** 打造了一套纯裸机 AArch64 机内实时取景人像姿势线稿引导系统——**无需外接任何热靴监视器或手机采集卡**，直接在相机背屏与 EVF 电子取景器内零延迟叠加抗眩光双层人像线稿。

> **100% 零刷机安全声明**：
> 1. 本仓库**不包含、不分发任何字节的富士原厂固件**（用户使用富士官网下载的官方 `FWUP0030.DAT` 在本地一键合成自己的 SD 引导卡）。
> 2. 全程运行于断电即清空的 **易失性内存（DRAM）**，**绝不向机身内部 NOR 闪存写入或擦除任何字节**，生成目录自动剔除 `.DAT` 升级包。
> 3. 关机按双波轮开机进入线稿辅助系统；普通关机再普通开机即 **100% 恢复出厂原版固件**。线稿仅在 `lz_osd` 屏幕显示转换前的独立双缓冲暂存区合成，**传感器直出的 4000 万像素 RAF RAW 与 JPEG 成片 100% 纯净无印记**。

---

## 实机帧画面预览（X-T5 `v4.31` 硬件级仿真）

| 实时取景线稿 + 跨主题包秒跳 | 机内原生 `2×3` 姿势缩略图库（全 1,289 张） |
| :---: | :---: |
| ![唯卓仕 75mm F1.2 实时线稿](docs/images/01_viltrox75_liveview.png) | ![机内 2x3 姿势图库](docs/images/02_in_camera_2x3_gallery.png) |

| 双击删除键 `90° / 270°` 竖拍满幅旋转 | 未来任意新镜头（如 `XF 56mm F1.2`）免适配动态识别 |
| :---: | :---: |
| ![90度竖拍人像旋转](docs/images/03_vertical_90_rotation.png) | ![动态识别任意 X 卡口镜头](docs/images/04_dynamic_any_xmount_lens.png) |

---

## 核心特性

1. **全量 18 套 `.zppose` 共 `1,289` 张真机线稿一次性常驻内存**
   - 完整收录 `nolan2628/ZVE10-Plugin` & `ZVP-Share` 全部 18 套人像姿势包（*清甜少女、飒爽御姐、古风灵动、古风温婉、室内全身、室内半身、春日户外、盛夏街拍、冬日雪景、3D素体 01/02、美姿实拍 01~07*），RLE 矢量流编码仅 `9.91 MiB` 常驻高位空闲内存 `0x05e00000`，切姿延迟 `< 1 ms`。
2. **X 卡口电子触点实时识别（4 支主力镜头专属中文角标 + 任意新镜头终身免改动态参数）**
   - 以 `50 Hz` 轮询富士卡口镜头协议内存（`0x021f5a68`），**物理拧下换镜头瞬间自动切入对应焦段景别库**，每套镜头库独立记忆上次拍到的序号。
   - **原生内置专属苹方中文角标的 4 支基准主力镜头**：
     1. **唯卓仕 Viltrox AF 75mm F1.2 PRO**（等效 `112.5mm`）→ 自动显示 `唯卓仕 75mm F1.2` · 匹配 **674 张**特写/半身糖水库
     2. **适马 Sigma Art 17-40mm F1.8 DC**（等效 `25.5-60mm`）→ 自动显示 `适马 17-40 F1.8` · 匹配 **378 张**室内/咖啡馆/环境人像库
     3. **适马 Sigma 18-50mm F2.8 DC DN**（等效 `27-75mm`）→ 自动显示 `适马 18-50 F2.8` · 匹配 **181 张**日常挂机/街拍旅拍库
     4. **唯卓仕 Viltrox AF 13mm F1.4**（等效 `19.5mm`）→ 自动显示 `唯卓仕 13mm F1.4` · 匹配 **230 张**超广角大长腿/全身张力库
   - **其他任意带电子触点 X 卡口镜头自动动态兼容**：实时读取真实型号前缀、焦段与最大光圈（如动态显示 `XF 56mm F1.2`、`XF 18-55 F2.8`、`23mm F1.4`、`50-140 F2.8`），并按焦段与光圈自动归入上述 4 大景别库（`≥50mm` 中长焦 / `16~49mm ≤F2.1` 大光圈人文 / `16~49mm >F2.1` 标准变焦 / `≤15.5mm` 超广角）。
3. **零冲突单指盲操（接管取景态 100% 闲置的左上角 `删除键 🗑️`）**
   - 不占用你的 `Fn2`（保留富士原厂连拍驱动菜单），不弹窗、不抢快门：
     - **单击 `删除键`（或 `Fn1`）**：下一张姿势（`+1`）
     - **快速双击 `删除键`**：切换 **`横拍 0° → 竖拍 90°（快门朝上） → 竖拍 270°（快门朝下）`**，线稿与眼部对焦框自动按 `2:3` 竖构图 `1.33×` 满幅放大
     - **长按 `删除键`（~0.4s）**：展开 / 收起 **机内 `2×3` 姿势图库抽屉**
     - **按住 `AEL` + 单击 `删除键`**：跨 18 套主题包秒跳
     - **长按 `Fn1`（~0.35s）**：左右水平镜像翻转（`镜像`）
     - **半按快门 `S1` 对焦**：自动收起图库，并将线稿柔化淡出至 **38% 透明度**，松开即恢复高对比抗眩光描边
     - **长按 `删除键`（~1.0s）**：一键彻底关闭隐藏线稿（再单击 `删除键` 即恢复）
     - **打开 `MENU` / `Q` / 照片回放**：线稿与中文 HUD **100% 自动隐身让位**

---

## 硬件内存架构（X-T5 `v4.31` & `v4.32` 双版本兼容）

| 内存地址 (DRAM) | 大小 | 用途与安全隔离验证 |
| :--- | :--- | :--- |
| `0x00c90000 .. 0x00ca11e0` | `68.5 KiB` | AArch64 裸机驻留引擎（`-ffreestanding -mgeneral-regs-only`）+ 苹方 2-bit 抗锯齿中文 HUD 字模，落在原厂全零 `resident_region` 内 |
| `0x05e00000 .. 0x067ea240` | `9.91 MiB` | 全量 1,289 张双层抗眩光 RLE 姿势数据区（原厂冷启动与实拍期间全零空闲高位 DRAM） |
| `0x09b00000` / `0x09d80000` | `2 × 2.5 MiB` | 非破坏性 Ping-Pong BGRA8888 OSD DMA 合成暂存区（零修改原厂 UI 源缓冲区） |
| `0x014790bc` (`4.31`) / `0x014790c4` (`4.32`) | `4 Bytes` | 挂钩 `BL osd_convert_submit` -> `_xt5_pose_entry (0x00c90000)`（引擎自动识别 `4.31` / `4.32` 原函数入口） |
| `0x01408300` (`4.31` & `4.32` 相同) | `4 Bytes` | 挂钩 `50 Hz` 周期按键扫描任务 -> `_xt5_pose_tick_entry (0x00c90014)`，确保闲置删除键即时唤醒 UI 重绘 |

---

## 快速构建你自己的无损双系统 SD 引导卡

### 1. 环境准备
- macOS（自带 Apple Silicon `clang`、`ld`、`swift`）与 Python 3.10+
- 编译 [`FujiMod`](https://github.com/justjake/fujimod) 的 `fujimod-sd-card` 工具：
  ```bash
  git clone https://github.com/justjake/fujimod.git
  cd fujimod && cargo build --release -p fujimod-recovery --bin fujimod-sd-card
  export FUJIMOD_SD_CARD="$PWD/target/release/fujimod-sd-card"
  ```
- 从 [富士官方网站](https://fujifilm-x.com/global/support/download/firmware/cameras/x-t5/) 下载与你机身当前版本完全一致的官方固件文件 `FWUP0030.DAT`（`v4.31` 或 `v4.32`）。

### 2. 一键编译并打包 SD 卡文件
```bash
git clone https://github.com/youzhidakeai/XT5-Plugin.git
cd XT5-Plugin

# 可选：从 assets/zvp-poses 重新编译 1,289 张姿势库与中文 HUD 字模
python3 in_camera/build_pose_assets.py

# 一键生成对应机身版本（4.31 或 4.32）的无损 SD 引导文件
./scripts/build_sd_boot.sh 4.31 /path/to/FWUP0030_431.DAT ./build/XT5_v4.31_SD_CARD
```

### 3. 拷入 `≤ 32GB` FAT32 SD 卡上机
1. 准备一张 **32GB 或更小容量** 的标准 **MBR + FAT32** 格式 UHS-I SD 卡（推荐双卡槽分工：**卡槽 1** 插这张 32GB 引导卡，**卡槽 2** 插高速大容量主力存储卡拍 40MP RAW）。
2. 将生成的 `marble_init.bin` 与 `ffboot.bin` 两个文件拷入 **SD 卡根目录**（严禁放入任何 `.DAT` 文件），在电脑上点击“安全推出”后拔卡插入 X-T5 **卡槽 1**。
3. 关机状态下弹一下电池断电 3 秒再推回，**同时按住【前指令拨盘 + 后指令拨盘】不放**，拨动 `ON` 开机，约 5~7 秒直接进入带线稿的实拍取景界面！

---

## 仓库目录结构

```text
XT5-Plugin/
├── in_camera/                  # 富士 X-T5 机内裸机 AArch64 核心引擎
│   ├── xt5_pose_hook.S         # 双入口 ARM64 汇编跳板 (0x00c90000 / 0x00c90014)
│   ├── xt5_pose_engine.c       # OSD DMA 双缓冲合成、镜头协议动态识别、2x3图库、90/270度竖拍旋转
│   ├── build_pose_assets.py    # 18 套 .zppose (1,289 张) RLE 矢量流编码与苹方字模生成器
│   ├── build_in_camera.py      # 裸机定点编译链接器 (-mgeneral-regs-only) 与 RAM 补丁描述生成
│   ├── ram_patches_431.json    # X-T5 v4.31 内存补丁清单
│   └── ram_patches_432.json    # X-T5 v4.32 内存补丁清单
├── scripts/
│   └── build_sd_boot.sh        # 一键合成无损 SD 双系统引导卡脚本（自动剔除 .DAT）
├── assets/zvp-poses/           # nolan2628 官方 18 套 .zppose 原始人像姿势包与索引
├── docs/                       # 详细中文上机手册、C1~C4 跨品牌胶片配方表与实机截图
├── index.html / src/ / tools/  # 附赠外接热靴手机/浏览器 PWA 预览伴侣工具
├── LICENSE                     # GPL-3.0 开源许可证
└── THIRD_PARTY_NOTICES.md      # 上游开源致谢与无原厂固件合规声明
```

---

## 开源协议与致谢

- 本项目遵循 **[GNU General Public License v3.0 (GPL-3.0)](LICENSE)** 开源。
- 特别致谢：
  - **[`nolan2628/ZVE10-Plugin`](https://github.com/nolan2628/ZVE10-Plugin)** 与 **[`ZVP-Share`](https://nolan2628.github.io/ZVP-Share/)**：开创性的机内人像线稿引导交互与 18 套高质量 `.zppose` 姿势资源库。
  - **[`justjake/fujimod`](https://github.com/justjake/fujimod)**：里程碑式的富士 X-Processor 5 无损 SD 卡内存引导研究与硬件级仿真器工具链。
