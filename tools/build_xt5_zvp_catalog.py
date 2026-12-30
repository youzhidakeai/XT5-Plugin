#!/usr/bin/env python3
"""
Builds the XT5-adapted catalog index (assets/zvp-poses/catalog.json) from the 18 official
nolan2628/ZVP-Share ZPPOS01 (.zppose) bundles (1,289 genuine portrait pose line-art templates),
tailored specifically to the photographer's exact 4 physical X-Mount lenses:
  1. sigma_17_40 : 适马 Art 17-40mm F1.8 DC     (等效 25.5–60mm, 室内/咖啡/暗光/高画质主力)
  2. sigma_18_50 : 适马 18-50mm F2.8 DC DN      (等效 27–75mm, 户外街拍/轻便机动/50端中焦)
  3. viltrox_75  : 唯卓仕 AF 75mm F1.2 PRO       (等效 113mm, 糖水片空气切割/特写/户外远摄剥离背景)
  4. viltrox_13  : 唯卓仕 AF 13mm F1.4           (等效 20mm, 低机位大长腿/室内窄空间大景/建筑张力)
"""

import json
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSES_DIR = ROOT / "assets" / "zvp-poses"

ZVP_MAGIC = b"ZPPOS01\x00"
W, H = 640, 480

USER_LENSES = {
    "viltrox_13": {
        "id": "viltrox_13",
        "short": "唯卓仕 13mm F1.4",
        "full": "唯卓仕 AF 13mm F1.4",
        "exif": "Viltrox AF 13mm F1.4 XF",
        "equiv": "等效 20mm",
    },
    "sigma_17_40": {
        "id": "sigma_17_40",
        "short": "适马 17-40 F1.8",
        "full": "适马 Art 17-40mm F1.8 DC",
        "exif": "SIGMA 17-40mm F1.8 DC Art",
        "equiv": "等效 26-60mm",
    },
    "sigma_18_50": {
        "id": "sigma_18_50",
        "short": "适马 18-50 F2.8",
        "full": "适马 18-50mm F2.8 DC DN",
        "exif": "SIGMA 18-50mm F2.8 DC DN",
        "equiv": "等效 27-75mm",
    },
    "viltrox_75": {
        "id": "viltrox_75",
        "short": "唯卓仕 75mm F1.2",
        "full": "唯卓仕 AF 75mm F1.2 PRO",
        "exif": "Viltrox AF 75mm F1.2 PRO XF",
        "equiv": "等效 113mm",
    },
}

ANGLE_ZH = {
    0: "标准机位",
    1: "正面平视",
    2: "45°斜侧",
    3: "90°纯侧",
    4: "高机位俯拍",
    5: "低机位仰拍",
    6: "背影回眸",
}

PACK_PROFILES = {
    "tangshuipian-shinei-half": {
        "short": "室内半身 (15)",
        "env": "indoor",
        "film": "CLASSIC Neg.",
        "note": "室内窗光/探店半身：优先挂【适马 17-40mm F1.8】拧到 33–40mm 端全开 f/1.8 兼顾低ISO纯净度与柔美虚化。",
    },
    "tangshuipian-shinei-full": {
        "short": "室内全身 (30)",
        "env": "indoor_full",
        "film": "CLASSIC Neg.",
        "note": "室内全身构图：空间够用【适马 17-40mm F1.8】的 17–23mm 端；空间局促或想要逆天腿长直接换【唯卓仕 13mm F1.4】低机位！",
    },
    "tangshuipian-cute-girl": {
        "short": "清甜少女 (15)",
        "env": "sweet",
        "film": "ASTIA",
        "note": "清甜元气糖水风：户外开阔处上【唯卓仕 75mm F1.2】退后切割杂景，近距离互动切【适马 17-40mm F1.8】35–40mm 端。",
    },
    "tangshuipian-feisty": {
        "short": "飒爽御姐 (16)",
        "env": "cool",
        "film": "CLASSIC CHROME",
        "note": "酷飒御姐气场：全身低机位用【唯卓仕 13mm F1.4】或【适马 17-40】17mm 端拉出修长张力；半身冷感特写用【75mm F1.2】。",
    },
    "tangshuipian-spring": {
        "short": "春日户外 (20)",
        "env": "outdoor_flora",
        "film": "ASTIA",
        "note": "春日花草公园：【唯卓仕 75mm F1.2 PRO】主场！借前排花枝全开 f/1.2 拍出梦幻彩雾前景与空气切割感。",
    },
    "tangshuipian-summer": {
        "short": "盛夏街拍 (23)",
        "env": "outdoor_street",
        "film": "REALA ACE",
        "note": "晴天机动街拍：【适马 18-50mm F2.8】290g 单手跟拍最轻松，23–50mm 随时推拉抓拍，强光记得开 X-T5 电子快门防过曝。",
    },
    "tangshuipian-winter": {
        "short": "冬日氛围 (18)",
        "env": "winter",
        "film": "NOSTALGIC Neg.",
        "note": "冬日大衣/雪景近景：【唯卓仕 75mm F1.2】在 3–5 米外全开 f/1.2 把树枝雪景化成奶油光斑，眼神锁近侧眼。",
    },
    "tangshuipian-hanfu-cute": {
        "short": "古风灵动 (30)",
        "env": "hanfu_move",
        "film": "ASTIA",
        "note": "古风灵动抓拍：用【适马 18-50mm F2.8】35–50mm 或【17-40mm F1.8】抓转身裙摆；背景杂乱园林直接上【75mm F1.2】。",
    },
    "tangshuipian-hanfu-gentle": {
        "short": "古风温婉 (16)",
        "env": "hanfu_calm",
        "film": "NOSTALGIC Neg.",
        "note": "古风温婉写意：【唯卓仕 75mm F1.2 PRO】绝对统治区！113mm 等效长焦彻底抹平园林游客与杂乱现代背景。",
    },
    "tangshuipian-mannequin-01": {
        "short": "3D素体全身01 (56)",
        "env": "mannequin",
        "film": "PROVIA",
        "note": "双层 3D 素体全身站姿：日常挂【适马 18-50】23–35mm 腰平拍；窄巷/大长腿换【唯卓仕 13mm F1.4】头部居中脚伸底边。",
    },
    "tangshuipian-mannequin-02": {
        "short": "3D素体全身02 (50)",
        "env": "mannequin",
        "film": "PROVIA",
        "note": "双层 3D 素体全身第 2 辑：挂【适马 17-40mm F1.8】用 23mm f/1.8 拍全身小立体感，或退后 10 米用【75mm F1.2】拍全身空气切割！",
    },
    "tangshuipian-meizi3-01": {
        "short": "美姿高细节01 (140)",
        "env": "tangshui",
        "film": "ASTIA",
        "note": "糖水片高细节实拍线稿：户外首选【唯卓仕 75mm F1.2】，室内/街头首选【适马 17-40mm F1.8】直接按手位 1:1 抄作业。",
    },
    "tangshuipian-meizi3-02": {
        "short": "美姿高细节02 (154)",
        "env": "tangshui",
        "film": "CLASSIC Neg.",
        "note": "糖水片高细节第 2 辑：注意手肘与道具支撑关系；挂【17-40 F1.8】拧 33–40mm 方便随时上前帮模特调整衣角。",
    },
    "tangshuipian-meizi3-03": {
        "short": "美姿高细节03 (138)",
        "env": "tangshui",
        "film": "REALA ACE",
        "note": "糖水片高细节第 3 辑：晴天挂【18-50 F2.8】用 50mm 端（等效 75mm）f/2.8 拍半身与七分身，锐利轻便对焦飞快。",
    },
    "tangshuipian-meizi3-04": {
        "short": "美姿高细节04 (131)",
        "env": "tangshui",
        "film": "ASTIA",
        "note": "糖水片高细节第 4 辑：上【唯卓仕 75mm F1.2】拍时快门保持 1/250s 以上压住 X-T5 四千万像素细节，人眼识别锁前眼。",
    },
    "tangshuipian-meizi3-05": {
        "short": "美姿高细节05 (152)",
        "env": "tangshui",
        "film": "CLASSIC Neg.",
        "note": "糖水片高细节第 5 辑：全身伸腿动作若想强化透视张力，用【17-40 F1.8】17mm 端或【13mm F1.4】微仰机位效果惊艳。",
    },
    "tangshuipian-meizi3-06": {
        "short": "美姿高细节06 (151)",
        "env": "tangshui",
        "film": "NOSTALGIC Neg.",
        "note": "糖水片高细节第 6 辑：下午四点斜逆光换上【唯卓仕 75mm F1.2】全开 f/1.2，金色发丝边缘光+奶油焦外直出封神。",
    },
    "tangshuipian-meizi3-07": {
        "short": "美姿高细节07 (134)",
        "env": "tangshui",
        "film": "REALA ACE",
        "note": "糖水片高细节第 7 辑：利用【适马 18-50】或【17-40】一镜走天下优势，同一动作先 23mm 拍环境全身再拧到 40/50mm 抓特写。",
    },
}


def decode_rle_2bit(data: bytes) -> bytes:
    expected_bytes = (W * H) // 4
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


def analyze_and_match_4_lenses(pix: bytes, portrait_src: bool, env: str, ang: int, idx_in_pack: int):
    uw = 480 if portrait_src else 640
    uh = 640 if portrait_src else 480

    row_counts = [0] * uh
    col_counts = [0] * uw
    active_count = 0

    for sy in range(0, H, 2):
        row_off = sy * W
        for sx in range(0, W, 2):
            if pix[row_off + sx] == 2:
                ux = sy if portrait_src else sx
                uy = (639 - sx) if portrait_src else sy
                row_counts[uy] += 1
                col_counts[ux] += 1
                active_count += 1

    valid_ys = [y for y, c in enumerate(row_counts) if c >= 3]
    valid_xs = [x for x, c in enumerate(col_counts) if c >= 3]
    if not valid_ys or not valid_xs:
        min_x, max_x, min_y, max_y = 120, uw - 120, 80, uh - 80
    else:
        min_y, max_y = valid_ys[0], valid_ys[-1]
        min_x, max_x = valid_xs[0], valid_xs[-1]

    if active_count == 0 or max_y <= min_y:
        return {
            "af": [0.5, 0.25], "shot": "半身人像", "comp": "居中稳定",
            "lensId": "sigma_17_40", "compatLenses": ["sigma_17_40", "sigma_18_50"],
            "focalMm": 35, "ap": "f/1.8", "dist": "1.6m–2.2m",
            "altText": "晴天轻便备选：适马 18-50mm 拧至 35mm f/2.8",
        }

    span_h = (max_y - min_y) / uh
    span_w = (max_x - min_x) / uw
    touches_bottom = (uh - max_y) / uh < 0.045
    aspect_hw = (max_y - min_y) / max(1, (max_x - min_x))

    # Locate head centroid for X-T5 Eye-AF box
    head_y_limit = min_y + max(18, int((max_y - min_y) * 0.17))
    hx_sum, hy_sum, h_cnt = 0, 0, 0
    for sy in range(0, H, 2):
        row_off = sy * W
        for sx in range(0, W, 2):
            if pix[row_off + sx] >= 2:
                ux = sy if portrait_src else sx
                uy = (639 - sx) if portrait_src else sy
                if min_y <= uy <= head_y_limit:
                    hx_sum += ux
                    hy_sum += uy
                    h_cnt += 1

    if h_cnt > 0:
        af_x = max(0.12, min(0.88, round((hx_sum / h_cnt) / uw, 3)))
        af_y = max(0.10, min(0.75, round(((hy_sum / h_cnt) + (head_y_limit - min_y) * 0.18) / uh, 3)))
    else:
        af_x, af_y = 0.5, 0.22

    cx_norm = ((min_x + max_x) * 0.5) / uw
    comp = "重心偏左" if cx_norm < 0.44 else ("重心偏右" if cx_norm > 0.56 else "居中稳定")

    # Classify geometric framing
    if touches_bottom and (span_w > 0.50 or span_h < 0.72):
        shot_kind = "closeup"  # 特写 / 近景半身
    elif touches_bottom and span_h < 0.85:
        shot_kind = "half"     # 标准半身 / 七分身
    elif not touches_bottom and aspect_hw < 1.68:
        shot_kind = "sit"      # 坐姿 / 蹲姿 / 大裙摆横向张力
    elif span_h >= 0.76 and (ang == 5 or span_w > 0.44):
        shot_kind = "wide_full" # 动态张力全身 / 仰拍大长腿
    else:
        shot_kind = "full"     # 标准全身站姿

    # Smart routing across user's exact 4 lenses!
    if env == "indoor":
        lens_id = "sigma_17_40"
        focal_mm = 40 if shot_kind == "closeup" else 33
        ap = "f/1.8"
        dist = "1.0m–1.6m" if focal_mm == 40 else "1.4m–2.0m"
        shot = "室内特写/半身" if shot_kind == "closeup" else "室内半身"
        compat = ["sigma_17_40", "sigma_18_50"]
        alt = f"光线充足也可挂【适马 18-50 F2.8】拧到 {50 if focal_mm == 40 else 35}mm f/2.8"
    elif env == "indoor_full":
        if shot_kind == "wide_full" or (idx_in_pack % 3 == 0):
            lens_id = "viltrox_13"
            focal_mm = 13
            ap = "f/1.4"
            dist = "1.3m–2.0m"
            shot = "超广室内全身"
            compat = ["viltrox_13", "sigma_17_40"]
            alt = "注意头部居中防边缘拉伸！空间退得开可用【适马 17-40】17mm f/1.8"
        else:
            lens_id = "sigma_17_40"
            focal_mm = 18 if span_h > 0.8 else 23
            ap = "f/1.8"
            dist = "2.2m–3.2m"
            shot = "室内全身"
            compat = ["sigma_17_40", "sigma_18_50", "viltrox_13"]
            alt = "退不开时换【唯卓仕 13mm F1.4】；白天窗光足可用【适马 18-50】18–23mm"
    elif env in ("outdoor_flora", "winter", "hanfu_calm"):
        # Viltrox 75mm F1.2 PRO Prime Territory!
        lens_id = "viltrox_75"
        focal_mm = 75
        ap = "f/1.2" if shot_kind in ("closeup", "half") else "f/1.4"
        dist = "2.4m–3.8m" if shot_kind in ("closeup", "half") else "7.5m–11m (远摄切割)"
        shot = "75mm糖水半身" if shot_kind in ("closeup", "half") else "75mm远摄全身切割"
        compat = ["viltrox_75", "sigma_18_50"]
        alt = "退不开距离时换【适马 18-50 F2.8】拧到 50mm 端（站近至 2.2m–4m）"
    elif env == "outdoor_street":
        if shot_kind == "wide_full":
            lens_id = "viltrox_13"
            focal_mm = 13
            ap = "f/2.0"
            dist = "1.4m–2.2m"
            shot = "超广街头全身"
            compat = ["viltrox_13", "sigma_18_50", "sigma_17_40"]
            alt = "日常挂机不换头可直接用【适马 18-50】18mm 端或【17-40】17mm 端低机位"
        else:
            lens_id = "sigma_18_50"
            focal_mm = 50 if shot_kind in ("closeup", "half") else (28 if shot_kind == "sit" else 23)
            ap = "f/2.8"
            dist = "1.8m–3.5m"
            shot = "街拍半身(50端)" if focal_mm == 50 else "轻便街拍全身"
            compat = ["sigma_18_50", "sigma_17_40", "viltrox_75"]
            alt = "傍晚暗光换【适马 17-40 F1.8】；追求极致背景虚化换【唯卓仕 75mm F1.2】"
    else:
        # Balanced commercial routing across sweet / cool / hanfu_move / mannequin / 1,000 tangshui series
        if shot_kind == "closeup":
            lens_id = "viltrox_75"
            focal_mm = 75
            ap = "f/1.2"
            dist = "2.0m–3.2m"
            shot = "特写/半身切割"
            compat = ["viltrox_75", "sigma_18_50", "sigma_17_40"]
            alt = "室内近距改用【适马 18-50】50mm f/2.8 或【17-40】40mm f/1.8"
        elif shot_kind == "half":
            if idx_in_pack % 2 == 0:
                lens_id = "sigma_17_40"
                focal_mm = 40
                ap = "f/1.8"
                dist = "1.3m–2.0m"
                shot = "半身/七分人像"
                compat = ["sigma_17_40", "sigma_18_50", "viltrox_75"]
                alt = "户外背景杂乱可换【唯卓仕 75mm F1.2】退后至 3.5m 彻底虚化杂物"
            else:
                lens_id = "sigma_18_50"
                focal_mm = 50
                ap = "f/2.8"
                dist = "1.8m–2.6m"
                shot = "中焦半身肖像"
                compat = ["sigma_18_50", "viltrox_75", "sigma_17_40"]
                alt = "想要刀锐奶化空气感换【唯卓仕 75mm F1.2】；室内暗光换【17-40】40mm f/1.8"
        elif shot_kind == "sit":
            lens_id = "sigma_17_40"
            focal_mm = 28 if span_w > 0.48 else 35
            ap = "f/1.8"
            dist = "1.6m–2.5m"
            shot = "坐姿/蹲姿构图"
            compat = ["sigma_17_40", "sigma_18_50", "viltrox_13"]
            alt = "晴天轻便用【适马 18-50】28–35mm；台阶狭小空间伸长腿可试【13mm F1.4】"
        elif shot_kind == "wide_full":
            if idx_in_pack % 3 == 0:
                lens_id = "viltrox_13"
                focal_mm = 13
                ap = "f/1.4"
                dist = "1.4m–2.1m"
                shot = "超广大长腿全身"
                compat = ["viltrox_13", "sigma_17_40", "sigma_18_50"]
                alt = "头部务必贴近中轴线，脚尖探向底角！稳妥不夸张可用【17-40】17mm f/1.8"
            else:
                lens_id = "sigma_17_40"
                focal_mm = 17
                ap = "f/1.8"
                dist = "2.2m–3.0m"
                shot = "广角张力全身"
                compat = ["sigma_17_40", "viltrox_13", "sigma_18_50"]
                alt = "想要更夸张建筑大长腿换【唯卓仕 13mm F1.4】；白天挂机用【18-50】18mm"
        else:
            # Standard standing full-body: split cleanly between 17-40 (23mm), 18-50 (28/35mm), and 75mm F1.2 telephoto full-body!
            mod = idx_in_pack % 4
            if mod == 0:
                lens_id = "viltrox_75"
                focal_mm = 75
                ap = "f/1.2"
                dist = "8.5m–12m (全身切割)"
                shot = "长焦全身糖水"
                compat = ["viltrox_75", "sigma_18_50", "sigma_17_40"]
                alt = "场地退不开 10 米时切【适马 17-40】23–33mm f/1.8 或【18-50】35mm"
            elif mod == 1:
                lens_id = "sigma_18_50"
                focal_mm = 28
                ap = "f/2.8"
                dist = "3.0m–4.2m"
                shot = "机动全身站姿"
                compat = ["sigma_18_50", "sigma_17_40"]
                alt = "傍晚/树荫弱光换【适马 17-40mm F1.8】28mm f/1.8 压低感光度"
            else:
                lens_id = "sigma_17_40"
                focal_mm = 23
                ap = "f/1.8"
                dist = "2.6m–3.6m"
                shot = "经典35等效全身"
                compat = ["sigma_17_40", "sigma_18_50", "viltrox_75"]
                alt = "白天轻便出行用【适马 18-50】23mm；开阔公园可退远换【75mm F1.2】"

    return {
        "af": [af_x, af_y],
        "shot": shot,
        "comp": comp,
        "lensId": lens_id,
        "compatLenses": compat,
        "focalMm": focal_mm,
        "ap": ap,
        "dist": dist,
        "altText": alt,
    }


def format_display_title(pack_meta: dict, raw_name: str, idx_in_pack: int) -> str:
    pack_short = pack_meta["name"].split("（")[0].replace("糖水片美姿3 ", "美姿3·")
    if raw_name.startswith("糖水片美姿3_"):
        code = raw_name.split("_")[-1]
        return f"{pack_short} #{code}"
    return f"{pack_short} · {idx_in_pack + 1:02d}"


def main():
    packs_out = []
    global_id = 0
    lens_counts = {k: 0 for k in USER_LENSES}
    compat_counts = {k: 0 for k in USER_LENSES}

    ordered_dirs = sorted(
        [d for d in POSES_DIR.iterdir() if d.is_dir() and (d / "bundle.zppose").is_file()],
        key=lambda p: (
            0 if any(k in p.name for k in ("shinei", "cute", "feisty", "spring", "summer", "winter", "hanfu"))
            else (1 if "mannequin" in p.name else 2),
            p.name,
        ),
    )

    for d in ordered_dirs:
        meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
        raw = (d / "bundle.zppose").read_bytes()
        magic, ver, count, w, h, _, _, _, hcrc = struct.unpack("<8sIHHHHIII", raw[:32])
        assert magic == ZVP_MAGIC and ver == 1 and w == W and h == H
        assert (zlib.crc32(raw[:28]) & 0xFFFFFFFF) == hcrc

        prof = PACK_PROFILES.get(d.name, {
            "short": f"{meta['name']} ({count})",
            "env": "tangshui",
            "film": "PROVIA",
            "note": meta.get("description", ""),
        })

        items = []
        for i in range(count):
            off = 32 + i * 48
            nb, cat, flg, ang, _, doff, dlen, dcrc = struct.unpack("<32sBBBBIII", raw[off : off + 48])
            rle = raw[doff : doff + dlen]
            assert (zlib.crc32(rle) & 0xFFFFFFFF) == dcrc
            name = nb.split(b"\x00", 1)[0].decode("utf-8")
            portrait_src = bool(flg & 1)
            pix = decode_rle_2bit(rle)
            m = analyze_and_match_4_lenses(pix, portrait_src, prof["env"], ang, i)

            global_id += 1
            lens_info = USER_LENSES[m["lensId"]]
            lens_counts[m["lensId"]] += 1
            for cl in m["compatLenses"]:
                compat_counts[cl] += 1

            f_mm = m["focalMm"]
            equiv_mm = int(round(f_mm * 1.5))
            is_zoom = "17-40" in lens_info["short"] or "18-50" in lens_info["short"]
            lens_badge = f"{lens_info['short']} → 拧至 {f_mm}mm" if is_zoom else f"{lens_info['short']} (定焦)"
            angle_label = ANGLE_ZH.get(ang, "标准机位")
            zh_title = format_display_title(meta, name, i)

            tip = (
                f"【首选挂机：{lens_info['full']} · {f_mm}mm (等效{equiv_mm}mm) · {m['ap']} · 建议站位 {m['dist']}】"
                f" {prof['note']} （{m['altText']}）"
            )

            items.append({
                "gid": global_id,
                "packId": d.name,
                "entryIdx": i,
                "rawName": name,
                "zh": zh_title,
                "shot": m["shot"],
                "lensId": m["lensId"],
                "compatLenses": m["compatLenses"],
                "focalMm": f_mm,
                "focal": f"{f_mm}mm",
                "lens": lens_badge,
                "exifLens": lens_info["exif"],
                "ap": m["ap"],
                "dist": m["dist"],
                "angle": angle_label,
                "comp": m["comp"],
                "film": prof["film"],
                "portraitSrc": portrait_src,
                "af": m["af"],
                "tip": tip,
            })

        packs_out.append({
            "id": d.name,
            "name": meta["name"],
            "shortLabel": prof["short"],
            "author": meta.get("author", "ZVP-Share"),
            "license": meta.get("license", "CC0-1.0"),
            "bundleUrl": f"./assets/zvp-poses/{d.name}/bundle.zppose",
            "count": count,
            "film": prof["film"],
            "items": items,
        })

    catalog = {
        "source": "nolan2628/ZVE10-Plugin & nolan2628/ZVP-Share (CC0-1.0)",
        "adaptedFor": "FUJIFILM X-T5 + User 4-Lens Arsenal",
        "userLenses": list(USER_LENSES.values()),
        "primaryCounts": lens_counts,
        "compatCounts": compat_counts,
        "totalPacks": len(packs_out),
        "totalPoses": global_id,
        "packs": packs_out,
    }
    out_file = POSES_DIR / "catalog.json"
    out_file.write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Primary Best-Match Distribution:", lens_counts)
    print("Compatible Shootable Distribution:", compat_counts)
    print(f"SUCCESS: Indexed {global_id} poses for user's 4 lenses -> {out_file}")


if __name__ == "__main__":
    main()
