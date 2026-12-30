// Fujifilm X-T5 (X-Processor 5, AArch64) Native In-Camera Pose Guide & 4-Lens Auto-Switcher
// Runs purely in volatile DRAM (0x00c90000..0x00cd0000) via SD-Card Dual-Boot.
// Zero internal NOR flash writes. 100% pure RAF RAW & JPEG output.

#include <stdint.h>
#include <stddef.h>
#include "pose_assets.h"

// ---------------------------------------------------------------------------
// Verified Fujifilm X-T5 Firmware Addresses (v4.31 & v4.32)
// ---------------------------------------------------------------------------
#define XT5_OSD_SUBMIT_431      0x0147f0bcUL
#define XT5_OSD_SUBMIT_432      0x0147f0c4UL
#define XT5_KEY_TICK_SUB_BOTH   0x01407b20UL
#define XT5_KEY_ENQUEUE_BOTH    0x01405f58UL
#define XT5_OSD_PROLOGUE_WORD   0xa9bd7bfdu

// Identical across both X-T5 v4.31 and v4.32:
#define XT5_UI_MODE_ADDR        0x025f4f18UL  // uint32_t: 3 == REC live view
#define XT5_PENDING_MODE_ADDR   0x025f4f24UL  // uint32_t: 0 == settled
#define XT5_MENU_ACTIVE_ADDR    0x023ac1d0UL  // uint32_t: 0 == no menu open
#define XT5_OSD_FLIP180_ADDR    0x0205ec93UL  // uint8_t:  1 == display hardware 180° H+V OSD scanout flip active (both v4.31 & v4.32)
#define XT5_GRAVITY_ORIENT_ADDR 0x025f9ab4UL  // uint32_t: 0x2000=0°, 0x2003=90° CW (Grip Down), 0x2001=90° CCW (Grip Up), 0x2002=180°
#define XT5_GRAV_HORIZ_0        0x00002000u
#define XT5_GRAV_VERT_CCW       0x00002001u   // Shutter/Grip at TOP (+X = Sky/Head)
#define XT5_GRAV_HORIZ_180      0x00002002u
#define XT5_GRAV_VERT_CW        0x00002003u   // Shutter/Grip at BOTTOM (-X = Sky/Head)
#define XT5_KEY_SCANNER_BASE    0x01c09ca8UL  // 114 rows * 40 bytes; +0x21 == pressed (0/1)
#define XT5_KEY_SCANNER_STRIDE  40UL
#define XT5_KEY_STATE_OFFSET    0x21UL
#define XT5_LENS_RECORD_ADDR    0x021f5a68UL  // 128-byte mounted X-mount lens ID record

// Non-destructive Ping-Pong BGRA8888 DMA Scratch Buffers (2.5 MiB each, in 0x09000000 display pool)
#define XT5_SCRATCH_BUF_0       0x09b00000UL
#define XT5_SCRATCH_BUF_1       0x09d80000UL
#define XT5_SCRATCH_MAX_BYTES   0x00280000UL

// Verified X-T5 Key Scanner Rows (identical on v4.31 & v4.32)
#define ROW_S1_MAIN             1u
#define ROW_FN2                 3u
#define ROW_AFON                4u   // Rear AF-ON thumb button (ADC 1)
#define ROW_TRASH               6u   // Delete/Trash button: 100% idle in REC mode!
#define ROW_FN1                 8u   // Top Fn1 button next to shutter
#define ROW_AEL                 82u  // Rear AEL thumb button (Power Controller Reg 52)
#define ROW_DOWN                84u
#define ROW_LEFT                85u
#define ROW_RIGHT               86u
#define ROW_UP                  87u
#define ROW_S1_GRIP1            105u
#define ROW_S1_GRIP2            111u

typedef struct {
    uint64_t source;
    uint64_t primary;
    uint64_t secondary;
    uint32_t width;
    uint32_t height;
    uint64_t callback;
} OsdReq;

typedef int (*osd_submit_fn_t)(OsdReq *req);
typedef void (*key_tick_sub_fn_t)(void);
typedef void (*key_enqueue_fn_t)(uint32_t pk, uint32_t pressed);

// ---------------------------------------------------------------------------
// Persistent Plugin State in Resident RAM
// ---------------------------------------------------------------------------
typedef struct {
    uint32_t magic;
    uint8_t  enabled;
    uint8_t  active_bank;      // 0: Tele (>=50mm), 1: Fast Prime/Zoom (<=F2.1), 2: Std Zoom, 3: Ultra-Wide (<=15.5mm)
    uint8_t  exact_lens_id;    // 0..3 = User's 4 owned lenses (Chinese sprite), 0xFF = Dynamic X-mount lens label
    uint8_t  auto_lens;        // 1 = auto-follow physical X-mount lens, 0 = manual preview
    uint8_t  mirror;           // 0 = normal, 1 = horizontal mirror flip
    uint8_t  auto_rot;         // 1 = live gravity sensor auto-rotation, 0 = manual rotation lock
    uint8_t  rot_mode;         // 0 = 0° Horizontal, 1 = 90° CCW (Grip Top), 2 = 90° CW (Grip Bottom)
    uint8_t  size_idx;         // 0 = Full 9-Grid Standard (100%), 1 = Close-Up XL (114%), 2 = Compact (86%)
    uint8_t  color_idx;        // 0 = Amber Gold, 1 = Warm White, 2 = Emerald, 3 = Cyan
    uint8_t  anchor_idx;       // 0 = Center (480 / 320), 1 = Left 9-Grid Third, 2 = Right 9-Grid Third
    uint8_t  gallery_open;     // 0 = Live View Wireframe, 1 = 2x3 Pose Gallery Drawer
    uint8_t  ping_pong;
    uint8_t  has_seen_osd;
    uint8_t  pending_dirty;    // Latched until xt5_pose_on_osd_submit actually renders a frame!
    uint8_t  nudge_ticks;
    uint8_t  nudge_end_val;    // Restores AEL physical state (0 or 1) at end of 20ms wake pulse
    uint8_t  s1_active;
    uint8_t  afon_grace_ticks; // Preserves AF-ON modifier across ADC 1 switchover when Delete is pressed
    char     dyn_label[16];    // Real-time formatted lens spec for any future 5th+ X-mount lens
    uint16_t pose_idx[XT5_NUM_BANKS];
    uint16_t prev_bank_pose;
    uint32_t last_lens_sig;
    uint16_t lens_flash_ticks;
    uint16_t coach_ticks;      // Auto-fades bottom coaching bar after ~2.8s for 100% unobstructed 9-grid view!
    uint16_t trash_hold_ticks;
    uint16_t trash_gap_ticks;  // Counts ticks since last short tap on Delete for zero-conflict double-tap rotation lock!
    uint16_t rot_chain_ticks;  // 0.6s continuation window after double-tap
    uint16_t fn1_hold_ticks;
    uint16_t right_hold_ticks;
    uint16_t left_hold_ticks;
    uint8_t  trash_long_fired;
    uint8_t  trash_vlong_fired;
    uint8_t  trash_pack_fired;
    uint8_t  fn1_long_fired;
    uint8_t  right_long_fired;
    uint8_t  left_long_fired;
    uint8_t  prev_trash;
    uint8_t  prev_fn1;
    uint8_t  prev_fn2;
    uint8_t  prev_ael;
    uint8_t  prev_afon;
    uint8_t  prev_left;
    uint8_t  prev_right;
    uint8_t  prev_up;
    uint8_t  prev_down;
    uint8_t  prev_s1;
} Xt5PoseState;

static Xt5PoseState g_state;

// ---------------------------------------------------------------------------
// Minimal Freestanding Memory Helpers & 5x7 Crisp Bitmap ASCII Font
// ---------------------------------------------------------------------------
static inline void fast_copy_u32_buf(uint32_t *dst, const uint32_t *src, uint32_t count_px) {
    uint64_t *d64 = (uint64_t *)dst;
    const uint64_t *s64 = (const uint64_t *)src;
    uint32_t n64 = count_px >> 1;
    while (n64 >= 4) {
        d64[0] = s64[0];
        d64[1] = s64[1];
        d64[2] = s64[2];
        d64[3] = s64[3];
        d64 += 4;
        s64 += 4;
        n64 -= 4;
    }
    while (n64--) {
        *d64++ = *s64++;
    }
    if (count_px & 1u) {
        *((uint32_t *)d64) = *((const uint32_t *)s64);
    }
}

static inline void copy_reverse_u32_buf(uint32_t *dst, const uint32_t *src, uint32_t count_px) {
    for (uint32_t i = 0u; i < count_px; i++) {
        dst[i] = src[count_px - 1u - i];
    }
}

static inline void reverse_u32_buf_inplace(uint32_t *buf, uint32_t count_px) {
    if (count_px < 2u) return;
    uint32_t i = 0u;
    uint32_t j = count_px - 1u;
    while (i < j) {
        uint32_t t = buf[i];
        buf[i] = buf[j];
        buf[j] = t;
        i++;
        j--;
    }
}

static inline uint32_t pack_bgra(uint8_t r, uint8_t g, uint8_t b, uint8_t a) {
    return ((uint32_t)a << 24) | ((uint32_t)r << 16) | ((uint32_t)g << 8) | (uint32_t)b;
}

// Straight-alpha blend over existing BGRA8888 OSD pixel (preserves transparent live-view video!)
static inline void blend_px(uint32_t *dst_ptr, uint8_t sr, uint8_t sg, uint8_t sb, uint8_t sa) {
    if (sa == 0) return;
    if (sa >= 250) {
        *dst_ptr = pack_bgra(sr, sg, sb, sa);
        return;
    }
    uint32_t d = *dst_ptr;
    uint32_t da = (d >> 24) & 0xFFu;
    if (da == 0) {
        // Underlying OSD pixel is transparent live camera video -> write straight alpha directly!
        *dst_ptr = pack_bgra(sr, sg, sb, sa);
        return;
    }
    uint32_t db = d & 0xFFu;
    uint32_t dg = (d >> 8) & 0xFFu;
    uint32_t dr = (d >> 16) & 0xFFu;
    uint32_t inv = 255u - sa;
    uint32_t out_a = sa + ((da * inv + 127u) / 255u);
    uint32_t out_r = ((uint32_t)sr * sa + dr * inv + 127u) / 255u;
    uint32_t out_g = ((uint32_t)sg * sa + dg * inv + 127u) / 255u;
    uint32_t out_b = ((uint32_t)sb * sa + db * inv + 127u) / 255u;
    *dst_ptr = (out_a << 24) | (out_r << 16) | (out_g << 8) | out_b;
}

static void fill_rect(uint32_t *fb, int w, int h, int rx, int ry, int rw, int rh,
                      uint8_t r, uint8_t g, uint8_t b, uint8_t a) {
    int x0 = rx < 0 ? 0 : rx;
    int y0 = ry < 0 ? 0 : ry;
    int x1 = (rx + rw) > w ? w : (rx + rw);
    int y1 = (ry + rh) > h ? h : (ry + rh);
    if (x0 >= x1 || y0 >= y1) return;
    for (int y = y0; y < y1; y++) {
        uint32_t *row = fb + y * w;
        for (int x = x0; x < x1; x++) {
            blend_px(&row[x], r, g, b, a);
        }
    }
}

static void stroke_rect(uint32_t *fb, int w, int h, int rx, int ry, int rw, int rh, int thick,
                        uint8_t r, uint8_t g, uint8_t b, uint8_t a) {
    fill_rect(fb, w, h, rx, ry, rw, thick, r, g, b, a);
    fill_rect(fb, w, h, rx, ry + rh - thick, rw, thick, r, g, b, a);
    fill_rect(fb, w, h, rx, ry + thick, thick, rh - 2 * thick, r, g, b, a);
    fill_rect(fb, w, h, rx + rw - thick, ry + thick, thick, rh - 2 * thick, r, g, b, a);
}

// Render 2-bit anti-aliased PingFang SC sprite
static int draw_sprite(uint32_t *fb, int w, int h, int dx, int dy, const Xt5Sprite2B *spr,
                       uint8_t r, uint8_t g, uint8_t b, uint8_t max_a) {
    const uint8_t *p = spr->data;
    int sw = (int)spr->w;
    int sh = (int)spr->h;
    for (int sy = 0; sy < sh; sy++) {
        int py = dy + sy;
        if (py < 0 || py >= h) {
            p += (sw >> 2);
            continue;
        }
        uint32_t *row = fb + py * w;
        for (int sx = 0; sx < sw; sx += 4) {
            uint8_t packed = *p++;
            if (packed == 0) continue;
            for (int k = 0; k < 4; k++) {
                uint8_t q = (packed >> (k * 2)) & 3u;
                if (q == 0) continue;
                int px = dx + sx + k;
                if (px >= 0 && px < w) {
                    uint8_t a = (uint8_t)(((uint32_t)max_a * (q == 3 ? 255u : (q == 2 ? 176u : 92u))) >> 8);
                    blend_px(&row[px], r, g, b, a);
                }
            }
        }
    }
    return sw;
}

// Compact 5x7 ASCII glyphs for digits, letters & symbols
static const uint8_t *glyph_5x7(char c) {
    static const uint8_t G_0[7] = {0x0E,0x11,0x13,0x15,0x19,0x11,0x0E};
    static const uint8_t G_1[7] = {0x04,0x0C,0x04,0x04,0x04,0x04,0x0E};
    static const uint8_t G_2[7] = {0x0E,0x11,0x01,0x06,0x08,0x10,0x1F};
    static const uint8_t G_3[7] = {0x1F,0x02,0x04,0x06,0x01,0x11,0x0E};
    static const uint8_t G_4[7] = {0x02,0x06,0x0A,0x12,0x1F,0x02,0x02};
    static const uint8_t G_5[7] = {0x1F,0x10,0x1E,0x01,0x01,0x11,0x0E};
    static const uint8_t G_6[7] = {0x06,0x08,0x10,0x1E,0x11,0x11,0x0E};
    static const uint8_t G_7[7] = {0x1F,0x01,0x02,0x04,0x08,0x08,0x08};
    static const uint8_t G_8[7] = {0x0E,0x11,0x11,0x0E,0x11,0x11,0x0E};
    static const uint8_t G_9[7] = {0x0E,0x11,0x11,0x0F,0x01,0x02,0x0C};
    static const uint8_t G_C[7] = {0x0E,0x11,0x10,0x10,0x10,0x11,0x0E};
    static const uint8_t G_F[7] = {0x1F,0x10,0x10,0x1E,0x10,0x10,0x10};
    static const uint8_t G_G[7] = {0x0E,0x11,0x10,0x17,0x11,0x11,0x0F};
    static const uint8_t G_X[7] = {0x11,0x11,0x0A,0x04,0x0A,0x11,0x11};
    static const uint8_t G_SL[7]= {0x01,0x02,0x02,0x04,0x08,0x08,0x10};
    static const uint8_t G_DT[7]= {0x00,0x00,0x00,0x00,0x00,0x06,0x06};
    static const uint8_t G_HY[7]= {0x00,0x00,0x00,0x0E,0x00,0x00,0x00};
    static const uint8_t G_M[7] = {0x00,0x00,0x1A,0x15,0x15,0x15,0x15};
    static const uint8_t G_HS[7]= {0x0A,0x1F,0x0A,0x0A,0x1F,0x0A,0x00};
    static const uint8_t G_L[7] = {0x0C,0x08,0x08,0x08,0x08,0x08,0x0C};
    static const uint8_t G_R[7] = {0x0C,0x04,0x04,0x04,0x04,0x04,0x0C};
    static const uint8_t G_SP[7]= {0,0,0,0,0,0,0};
    switch (c) {
        case '0': return G_0; case '1': return G_1; case '2': return G_2;
        case '3': return G_3; case '4': return G_4; case '5': return G_5;
        case '6': return G_6; case '7': return G_7; case '8': return G_8;
        case '9': return G_9; case '/': return G_SL; case '.': return G_DT;
        case '-': return G_HY;
        case 'C': case 'c': return G_C;
        case 'F': case 'f': return G_F;
        case 'G': case 'g': return G_G;
        case 'X': case 'x': return G_X;
        case 'm': return G_M; case '#': return G_HS;
        case '[': return G_L; case ']': return G_R;
        default: return G_SP;
    }
}

static int measure_ascii(const char *s, int scale) {
    int w = 0;
    while (*s) {
        char ch = *s++;
        int adv = (ch == '.' || ch == '-' || ch == ' ') ? 4 : 6;
        w += adv * scale;
    }
    return w;
}

static int draw_ascii(uint32_t *fb, int w, int h, int dx, int dy, const char *s, int scale,
                      uint8_t r, uint8_t g, uint8_t b, uint8_t a) {
    int cur_x = dx;
    while (*s) {
        char ch = *s++;
        const uint8_t *g5 = glyph_5x7(ch);
        for (int row = 0; row < 7; row++) {
            uint8_t bits = g5[row];
            if (!bits) continue;
            for (int col = 0; col < 5; col++) {
                if (bits & (1u << (4 - col))) {
                    int px_off = (ch == '.' || ch == '-') ? (col - 1) : col;
                    if (px_off >= 0) {
                        fill_rect(fb, w, h, cur_x + px_off * scale, dy + row * scale,
                                  scale, scale, r, g, b, a);
                    }
                }
            }
        }
        int adv = (ch == '.' || ch == '-' || ch == ' ') ? 4 : 6;
        cur_x += adv * scale;
    }
    return cur_x - dx;
}

static void fmt_u3(char *buf, uint32_t val) {
    if (val > 999u) val = 999u;
    buf[0] = (char)('0' + (val / 100u));
    buf[1] = (char)('0' + ((val / 10u) % 10u));
    buf[2] = (char)('0' + (val % 10u));
    buf[3] = '\0';
}

static int fmt_focal(char *buf, uint32_t mm) {
    int p = 0;
    if (mm >= 100u) buf[p++] = (char)('0' + (mm / 100u) % 10u);
    if (mm >= 10u)  buf[p++] = (char)('0' + (mm / 10u) % 10u);
    buf[p++] = (char)('0' + (mm % 10u));
    buf[p++] = 'm';
    buf[p++] = 'm';
    buf[p] = '\0';
    return p;
}

// ---------------------------------------------------------------------------
// Hardware Key Scanner & Live X-Mount Lens Auto-Detection
// ---------------------------------------------------------------------------
static inline uint8_t key_pressed(uint32_t row) {
    volatile const uint8_t *p = (volatile const uint8_t *)(
        XT5_KEY_SCANNER_BASE + (uintptr_t)row * XT5_KEY_SCANNER_STRIDE + XT5_KEY_STATE_OFFSET
    );
    return (*p != 0) ? 1u : 0u;
}

static inline uint16_t read_be16(uintptr_t addr) {
    volatile const uint8_t *p = (volatile const uint8_t *)addr;
    return (uint16_t)(((uint16_t)p[0] << 8) | (uint16_t)p[1]);
}

static int append_u_int(char *buf, int p, uint32_t v) {
    if (v >= 100u) buf[p++] = (char)('0' + (v / 100u) % 10u);
    if (v >= 10u)  buf[p++] = (char)('0' + (v / 10u) % 10u);
    buf[p++] = (char)('0' + (v % 10u));
    return p;
}

static int append_fstop(char *buf, int p, uint16_t f_tenths) {
    uint32_t whole = (uint32_t)(f_tenths / 10u);
    uint32_t frac  = (uint32_t)(f_tenths % 10u);
    p = append_u_int(buf, p, whole);
    if (frac != 0u) {
        buf[p++] = '.';
        buf[p++] = (char)('0' + frac);
    }
    return p;
}

static void build_dynamic_lens_label(char *out, uint16_t focal_min, uint16_t focal_max,
                                     uint16_t f_wide, uint16_t f_tele) {
    uint32_t fmin_mm = (uint32_t)((focal_min + 5u) / 10u);
    uint32_t fmax_mm = (uint32_t)((focal_max + 5u) / 10u);

    // Check if +0x20 model string starts with "XF" / "XC" / "GF" AND matches focal_min
    volatile const uint8_t *mstr = (volatile const uint8_t *)(XT5_LENS_RECORD_ADDR + 0x20UL);
    char b0 = (char)mstr[0];
    char b1 = (char)mstr[1];
    uint8_t has_prefix = 0u;
    if (((b0 == 'X' && (b1 == 'F' || b1 == 'C')) || (b0 == 'G' && b1 == 'F'))) {
        int k = 2;
        if (mstr[k] == ' ') k++;
        uint32_t parsed = 0u;
        uint8_t got_digit = 0u;
        while (k < 10 && mstr[k] >= '0' && mstr[k] <= '9') {
            parsed = parsed * 10u + (uint32_t)(mstr[k] - '0');
            got_digit = 1u;
            k++;
        }
        if (got_digit && parsed == fmin_mm) {
            has_prefix = 1u;
        }
    }

    int p = 0;
    if (has_prefix) {
        out[p++] = b0;
        out[p++] = b1;
        out[p++] = ' ';
    }

    if (fmin_mm == fmax_mm || fmax_mm == 0u) {
        // Prime lens, e.g. "XF 56mm F1.2" or "85mm F1.4"
        p = append_u_int(out, p, fmin_mm);
        out[p++] = 'm';
        out[p++] = 'm';
    } else {
        // Zoom lens, e.g. "XF 18-55 F2.8" or "50-140 F2.8"
        p = append_u_int(out, p, fmin_mm);
        out[p++] = '-';
        p = append_u_int(out, p, fmax_mm);
        if (!has_prefix && fmax_mm < 100u && (f_tele == 0u || f_tele == f_wide)) {
            out[p++] = 'm';
            out[p++] = 'm';
        }
    }

    if (f_wide > 0u && f_wide <= 320u) {
        out[p++] = ' ';
        out[p++] = 'F';
        p = append_fstop(out, p, f_wide);
        if (!has_prefix && fmin_mm != fmax_mm && f_tele > f_wide && f_tele <= 160u && p <= 10) {
            out[p++] = '-';
            p = append_fstop(out, p, f_tele);
        }
    }
    out[p] = '\0';
}

static void init_state_if_needed(void) {
    if (g_state.magic != 0x58543550u) { // "XT5P"
        g_state.magic         = 0x58543550u;
        g_state.enabled       = 1u;
        g_state.active_bank   = 2u;
        g_state.exact_lens_id = 2u;
        g_state.auto_lens     = 1u;
        g_state.mirror        = 0u;
        g_state.auto_rot      = 1u; // Gravity auto-rotation ON by default!
        g_state.rot_mode      = 0u;
        g_state.size_idx      = 0u; // Full 9-grid calibrated scale
        g_state.color_idx     = 0u; // Fujifilm Amber Gold
        g_state.anchor_idx    = 0u; // Exact 9-Grid Center
        g_state.gallery_open  = 0u;
        g_state.ping_pong     = 0u;
        g_state.has_seen_osd  = 0u;
        g_state.pending_dirty = 0u;
        g_state.nudge_ticks   = 0u;
        g_state.nudge_end_val = 0u;
        g_state.s1_active     = 0u;
        g_state.afon_grace_ticks = 0u;
        g_state.coach_ticks   = 150u;
        g_state.dyn_label[0]  = '\0';
        for (int i = 0; i < XT5_NUM_BANKS; i++) {
            g_state.pose_idx[i] = 0u;
        }
        g_state.last_lens_sig = 0u;
    }
}

static uint8_t map_gravity_to_rot_mode(uint32_t raw_orient, uint8_t fallback) {
    if (raw_orient == XT5_GRAV_VERT_CW) {
        return 2u; // 90° Clockwise (Grip/Shutter at BOTTOM, Sky/Head at -X left)
    }
    if (raw_orient == XT5_GRAV_VERT_CCW) {
        return 1u; // 90° Counter-Clockwise (Grip/Shutter at TOP, Sky/Head at +X right)
    }
    if (raw_orient == XT5_GRAV_HORIZ_0 || raw_orient == XT5_GRAV_HORIZ_180) {
        return 0u; // Horizontal 0°
    }
    return fallback;
}

static uint8_t poll_gravity_orientation(void) {
    if (!g_state.auto_rot) {
        return 0u;
    }
    uint32_t raw = *(volatile const uint32_t *)XT5_GRAVITY_ORIENT_ADDR;
    uint8_t target = map_gravity_to_rot_mode(raw, g_state.rot_mode);
    if (target != g_state.rot_mode) {
        g_state.rot_mode = target;
        return 1u;
    }
    return 0u;
}

static void cycle_manual_or_auto_rotation(void) {
    // Cycle: Gravity Auto -> Lock CW (Grip Down) -> Lock CCW (Grip Up) -> Lock Horizontal -> Gravity Auto
    if (g_state.auto_rot) {
        g_state.auto_rot = 0u;
        g_state.rot_mode = 2u; // Most natural clockwise vertical hold first!
    } else if (g_state.rot_mode == 2u) {
        g_state.rot_mode = 1u; // Counter-clockwise vertical hold
    } else if (g_state.rot_mode == 1u) {
        g_state.rot_mode = 0u; // Locked horizontal (great for overhead flat-lay shots)
    } else {
        g_state.auto_rot = 1u; // Back to automatic gravity rotation!
        uint32_t raw = *(volatile const uint32_t *)XT5_GRAVITY_ORIENT_ADDR;
        g_state.rot_mode = map_gravity_to_rot_mode(raw, 0u);
    }
    g_state.coach_ticks = 140u;
}

static uint8_t poll_mounted_lens(void) {
    // 128-byte X-mount identification record at 0x021f5a68:
    // +0x20: ASCII lens model string (e.g. "XF56mmF1.2 R WR")
    // +0x68: focal_min_tenths (0.1mm), +0x6a: focal_max_tenths
    // +0x6c: f_wide_tenths (0.1f),     +0x6e: f_tele_tenths (0.1f)
    uint16_t focal_min = read_be16(XT5_LENS_RECORD_ADDR + 0x68UL);
    uint16_t focal_max = read_be16(XT5_LENS_RECORD_ADDR + 0x6aUL);
    uint16_t f_wide    = read_be16(XT5_LENS_RECORD_ADDR + 0x6cUL);
    uint16_t f_tele    = read_be16(XT5_LENS_RECORD_ADDR + 0x6eUL);

    if (focal_min < 60u || focal_min > 8000u) {
        return 0u; // Manual/adapted lens without electronic contacts or uninitialized
    }
    if (focal_max < focal_min || focal_max > 8000u) {
        focal_max = focal_min;
    }

    uint32_t sig = ((uint32_t)focal_min << 18)
                 ^ ((uint32_t)focal_max << 7)
                 ^ ((uint32_t)(f_wide & 0x7Fu))
                 ^ ((uint32_t)(f_tele & 0x7Fu) << 25);
    if (sig == 0u) sig = 1u;
    if (sig == g_state.last_lens_sig) {
        return 0u;
    }
    g_state.last_lens_sig = sig;

    // 1. Check exact signature of the user's 4 owned lenses first (renders dedicated Chinese sprite)
    uint8_t exact_id = 0xFFu;
    uint8_t new_bank = 2u;

    if (focal_min == 750u && focal_max == 750u && f_wide >= 11u && f_wide <= 13u) {
        exact_id = 0u; // 唯卓仕 AF 75mm F1.2 PRO
        new_bank = 0u;
    } else if (focal_min == 170u && focal_max == 400u && f_wide >= 17u && f_wide <= 19u) {
        exact_id = 1u; // 适马 Art 17-40mm F1.8 DC
        new_bank = 1u;
    } else if (focal_min == 180u && focal_max == 500u && f_wide >= 27u && f_wide <= 29u &&
               (f_tele == 0u || f_tele == 28u || f_tele >= 140u)) {
        exact_id = 2u; // 适马 18-50mm F2.8 DC DN (constant F2.8; Note: poke helper writes ap_max=160 at +0x6e)
        new_bank = 2u;
    } else if (focal_min == 130u && focal_max == 130u && f_wide >= 13u && f_wide <= 15u) {
        exact_id = 3u; // 唯卓仕 AF 13mm F1.4
        new_bank = 3u;
    } else {
        // 2. Universal Auto-Classification & Dynamic Spec Display for ANY future 5th+ X-mount lens!
        if (focal_min >= 500u) {
            // Any telephoto prime or zoom >= 50mm (e.g. XF 56mm F1.2, 85mm F1.4, 90mm F2, 50-140mm F2.8)
            new_bank = 0u;
        } else if (focal_min <= 155u && focal_max <= 260u) {
            // Any ultra-wide prime or zoom (e.g. 8-16mm, 10-24mm, 11-20mm, 14mm)
            new_bank = 3u;
        } else if (f_wide > 0u && f_wide <= 21u) {
            // Any fast F1.2-F2.0 standard/environmental prime or zoom (e.g. 16/1.4, 18/1.4, 23/1.4, 33/1.4, 35/1.4)
            new_bank = 1u;
        } else {
            // Any standard walkaround zoom or pancake (e.g. XF 18-55 F2.8-4, 16-55 F2.8, 16-80 F4, 27 F2.8)
            new_bank = 2u;
        }
        build_dynamic_lens_label(g_state.dyn_label, focal_min, focal_max, f_wide, f_tele);
    }

    g_state.exact_lens_id = exact_id;
    g_state.active_bank   = new_bank;
    g_state.auto_lens     = 1u;
    g_state.lens_flash_ticks = 24u;
    g_state.coach_ticks   = 150u;
    return 1u;
}

static void step_pose(int delta) {
    uint8_t bank = g_state.active_bank;
    uint16_t count = g_lens_banks[bank].count;
    if (count == 0) return;
    int cur = (int)g_state.pose_idx[bank] + delta;
    while (cur < 0) cur += (int)count;
    while (cur >= (int)count) cur -= (int)count;
    g_state.pose_idx[bank] = (uint16_t)cur;
}

static void step_next_pack(void) {
    uint8_t bank = g_state.active_bank;
    uint16_t start = g_lens_banks[bank].start_idx;
    uint16_t count = g_lens_banks[bank].count;
    if (count == 0) return;
    uint16_t cur = g_state.pose_idx[bank];
    uint8_t cur_pack = g_pose_entries[start + cur].pack_code;
    for (uint16_t step = 1u; step < count; step++) {
        uint16_t cand = (uint16_t)((cur + step) % count);
        uint8_t pcode = g_pose_entries[start + cand].pack_code;
        if (pcode != cur_pack || (pcode >= 10u && step >= 48u)) {
            g_state.pose_idx[bank] = cand;
            return;
        }
    }
}

static void step_prev_pack(void) {
    uint8_t bank = g_state.active_bank;
    uint16_t start = g_lens_banks[bank].start_idx;
    uint16_t count = g_lens_banks[bank].count;
    if (count == 0) return;
    uint16_t cur = g_state.pose_idx[bank];
    uint8_t cur_pack = g_pose_entries[start + cur].pack_code;
    for (uint16_t step = 1u; step < count; step++) {
        uint16_t cand = (uint16_t)((cur + count - step) % count);
        uint8_t pcode = g_pose_entries[start + cand].pack_code;
        if (pcode != cur_pack) {
            // Rewind to the first entry of this previous theme pack (up to 48 entries in meizi3)
            uint16_t best = cand;
            for (uint16_t k = 1u; k < 48u && (step + k) < count; k++) {
                uint16_t prev_c = (uint16_t)((cur + count - (step + k)) % count);
                if (g_pose_entries[start + prev_c].pack_code == pcode) {
                    best = prev_c;
                } else {
                    break;
                }
            }
            g_state.pose_idx[bank] = best;
            return;
        }
        if (pcode >= 10u && step >= 48u) {
            g_state.pose_idx[bank] = cand;
            return;
        }
    }
}

static uint8_t poll_controls_and_s1(void) {
    uint8_t dirty = 0u;
    uint8_t s1 = (uint8_t)(key_pressed(ROW_S1_MAIN) | key_pressed(ROW_S1_GRIP1) | key_pressed(ROW_S1_GRIP2));
    uint8_t trash = key_pressed(ROW_TRASH);
    uint8_t fn1   = key_pressed(ROW_FN1);
    uint8_t fn2   = key_pressed(ROW_FN2);
    uint8_t ael   = key_pressed(ROW_AEL);
    uint8_t afon  = key_pressed(ROW_AFON);
    uint8_t left  = key_pressed(ROW_LEFT);
    uint8_t right = key_pressed(ROW_RIGHT);
    uint8_t up    = key_pressed(ROW_UP);
    uint8_t down  = key_pressed(ROW_DOWN);

    // AF-ON shares ADC 1 with DELETE (0..788 overrides AF-ON's 2618..3066 when DELETE closes),
    // so keep a short 120ms grace window when AF-ON was held right before DELETE went down!
    if (afon && !trash) {
        g_state.afon_grace_ticks = 12u;
    } else if (!trash && g_state.afon_grace_ticks > 0u) {
        g_state.afon_grace_ticks--;
    }
    uint8_t mod_held = (ael || afon || g_state.afon_grace_ticks > 0u) ? 1u : 0u;

    if (s1 != g_state.prev_s1) {
        g_state.s1_active = s1;
        if (s1) g_state.gallery_open = 0u;
        dirty = 1u;
    }

    // Track elapsed ticks since last short Delete tap (for 1-finger double-tap rotation lock)
    if (!trash && g_state.trash_gap_ticks > 0u && g_state.trash_gap_ticks < 1000u) {
        g_state.trash_gap_ticks++;
    }
    if (!trash && g_state.rot_chain_ticks > 0u) {
        g_state.rot_chain_ticks++;
        if (g_state.rot_chain_ticks > 30u) g_state.rot_chain_ticks = 0u;
    }

    // 1. Zero-conflict Delete/Trash button (100% idle in stock X-T5 REC mode — zero native popups!)
    if (trash && !g_state.prev_trash) {
        uint8_t in_rot_chain  = (g_state.enabled && !g_state.gallery_open && !mod_held && g_state.rot_chain_ticks > 0u) ? 1u : 0u;
        uint8_t is_double_tap = (g_state.enabled && !g_state.gallery_open && !mod_held &&
                                 g_state.trash_gap_ticks > 0u && g_state.trash_gap_ticks <= 22u) ? 1u : 0u;
        g_state.trash_hold_ticks  = 1u;
        g_state.trash_long_fired  = 0u;
        g_state.trash_vlong_fired = 0u;
        g_state.trash_pack_fired  = 0u;
        if (mod_held) {
            // AEL + Delete (or AF-ON + Delete) -> Jump directly to the NEXT official theme pack!
            step_next_pack();
            g_state.enabled = 1u;
            g_state.coach_ticks = 160u;
            g_state.lens_flash_ticks = 12u;
            g_state.trash_long_fired = 1u;
            g_state.trash_pack_fired = 1u;
            g_state.trash_gap_ticks = 0u;
            g_state.rot_chain_ticks = 0u;
        } else if (!g_state.enabled) {
            g_state.enabled = 1u;
            g_state.coach_ticks = 150u;
            g_state.trash_long_fired = 1u;
            g_state.trash_gap_ticks = 0u;
            g_state.rot_chain_ticks = 0u;
        } else if (in_rot_chain) {
            // Continuation tap right after double-tap -> cycle Lock CW -> Lock CCW -> Lock Horiz -> Gravity Auto!
            cycle_manual_or_auto_rotation();
            g_state.trash_long_fired = 1u;
            g_state.trash_gap_ticks = 0u;
            g_state.rot_chain_ticks = 1u;
        } else if (is_double_tap) {
            // Double-tap Delete within ~0.44s -> rollback first tap's +1 and cycle rotation mode!
            g_state.pose_idx[g_state.active_bank] = g_state.prev_bank_pose;
            cycle_manual_or_auto_rotation();
            g_state.trash_long_fired = 1u;
            g_state.trash_gap_ticks = 0u;
            g_state.rot_chain_ticks = 1u;
        } else {
            g_state.prev_bank_pose = g_state.pose_idx[g_state.active_bank];
            step_pose(+1);
            g_state.coach_ticks = 140u;
            g_state.trash_gap_ticks = 1u;
        }
        dirty = 1u;
    } else if (trash && g_state.prev_trash) {
        if (g_state.trash_hold_ticks < 1000u) g_state.trash_hold_ticks++;
        if (ael && !g_state.prev_ael && !g_state.trash_pack_fired) {
            // Simultaneous / reverse-order Delete + AEL -> rollback +1 and jump to NEXT theme pack!
            if (!g_state.trash_long_fired) {
                g_state.pose_idx[g_state.active_bank] = g_state.prev_bank_pose;
                g_state.trash_long_fired = 1u;
            }
            step_next_pack();
            g_state.enabled = 1u;
            g_state.coach_ticks = 160u;
            g_state.lens_flash_ticks = 12u;
            g_state.trash_pack_fired = 1u;
            g_state.trash_gap_ticks = 0u;
            g_state.rot_chain_ticks = 0u;
            dirty = 1u;
        } else if (g_state.trash_hold_ticks == 15u && !g_state.trash_long_fired) {
            // Hold Delete ~0.35s: rollback the +1 step and toggle 2x3 Pose Gallery Drawer!
            g_state.pose_idx[g_state.active_bank] = g_state.prev_bank_pose;
            g_state.gallery_open ^= 1u;
            if (!g_state.gallery_open) g_state.coach_ticks = 140u;
            g_state.trash_long_fired = 1u;
            g_state.trash_gap_ticks = 0u;
            dirty = 1u;
        } else if (g_state.trash_hold_ticks == 48u && !g_state.trash_vlong_fired && !g_state.trash_pack_fired) {
            // Hold Delete ~1.0s: hide overlay completely
            g_state.gallery_open = 0u;
            g_state.enabled = 0u;
            g_state.trash_vlong_fired = 1u;
            g_state.trash_gap_ticks = 0u;
            dirty = 1u;
        }
    }

    // 2. Top Fn1 button (blind pose switching next to shutter; hold ~0.35s for Mirror Flip)
    if (fn1 && !g_state.prev_fn1) {
        g_state.fn1_hold_ticks = 1u;
        g_state.fn1_long_fired = 0u;
        if (ael) {
            g_state.active_bank = (uint8_t)((g_state.active_bank + 1u) % XT5_NUM_BANKS);
            g_state.auto_lens = 0u;
            g_state.lens_flash_ticks = 20u;
            g_state.coach_ticks = 150u;
            g_state.fn1_long_fired = 1u;
            dirty = 1u;
        } else if (g_state.enabled) {
            g_state.prev_bank_pose = g_state.pose_idx[g_state.active_bank];
            step_pose(+1);
            g_state.coach_ticks = 140u;
            dirty = 1u;
        }
    } else if (fn1 && g_state.prev_fn1) {
        if (g_state.fn1_hold_ticks < 1000u) g_state.fn1_hold_ticks++;
        if (g_state.fn1_hold_ticks == 16u && !g_state.fn1_long_fired && g_state.enabled) {
            g_state.pose_idx[g_state.active_bank] = g_state.prev_bank_pose;
            g_state.mirror ^= 1u;
            g_state.coach_ticks = 120u;
            g_state.fn1_long_fired = 1u;
            dirty = 1u;
        }
    }

    // 3. Direction keys (Note: Fn2 left untouched so stock X-T5 DRIVE menu never conflicts!)
    (void)fn2;
    if (right && !g_state.prev_right && g_state.enabled) {
        g_state.right_hold_ticks = 1u;
        g_state.right_long_fired = 0u;
        if (mod_held) {
            step_next_pack();
            g_state.right_long_fired = 1u;
        } else {
            g_state.prev_bank_pose = g_state.pose_idx[g_state.active_bank];
            step_pose(+1);
        }
        g_state.coach_ticks = 140u;
        dirty = 1u;
    } else if (right && g_state.prev_right && g_state.enabled) {
        if (g_state.right_hold_ticks < 1000u) g_state.right_hold_ticks++;
        if (g_state.right_hold_ticks == 12u && !g_state.right_long_fired) {
            // Hold Right ~0.32s: 1-handed Next Theme Pack jump!
            g_state.pose_idx[g_state.active_bank] = g_state.prev_bank_pose;
            step_next_pack();
            g_state.coach_ticks = 160u;
            g_state.lens_flash_ticks = 12u;
            g_state.right_long_fired = 1u;
            dirty = 1u;
        }
    }

    if (left && !g_state.prev_left && g_state.enabled) {
        g_state.left_hold_ticks = 1u;
        g_state.left_long_fired = 0u;
        if (mod_held) {
            step_prev_pack();
            g_state.left_long_fired = 1u;
        } else {
            g_state.prev_bank_pose = g_state.pose_idx[g_state.active_bank];
            step_pose(-1);
        }
        g_state.coach_ticks = 140u;
        dirty = 1u;
    } else if (left && g_state.prev_left && g_state.enabled) {
        if (g_state.left_hold_ticks < 1000u) g_state.left_hold_ticks++;
        if (g_state.left_hold_ticks == 12u && !g_state.left_long_fired) {
            // Hold Left ~0.32s: 1-handed Previous Theme Pack jump!
            g_state.pose_idx[g_state.active_bank] = g_state.prev_bank_pose;
            step_prev_pack();
            g_state.coach_ticks = 160u;
            g_state.lens_flash_ticks = 12u;
            g_state.left_long_fired = 1u;
            dirty = 1u;
        }
    }

    if (up && !g_state.prev_up && g_state.enabled) {
        if (g_state.gallery_open) {
            // Inside 2x3 Gallery: Up jumps directly to Previous Theme Pack!
            step_prev_pack();
        } else if (mod_held) {
            // AEL + Up: cycle wireframe color & 9-grid rule-of-thirds horizontal anchor!
            g_state.color_idx = (uint8_t)((g_state.color_idx + 1u) & 3u);
            if (g_state.color_idx == 0u) {
                g_state.anchor_idx = (uint8_t)((g_state.anchor_idx + 1u) % 3u);
            }
        } else {
            // Up key: 1-tap Pose Scale Preset cycle (Standard Full 9-Grid -> Close-Up XL 114% -> Compact 86%)!
            g_state.size_idx = (uint8_t)((g_state.size_idx + 1u) % 3u);
        }
        g_state.coach_ticks = 140u;
        dirty = 1u;
    }
    if (down && !g_state.prev_down) {
        if (g_state.gallery_open) {
            // Inside 2x3 Gallery: Down jumps directly to Next Theme Pack!
            step_next_pack();
        } else if (mod_held) {
            g_state.gallery_open ^= 1u;
            g_state.enabled = 1u;
        } else {
            g_state.enabled ^= 1u;
            if (!g_state.enabled) g_state.gallery_open = 0u;
            else g_state.coach_ticks = 140u;
        }
        dirty = 1u;
    }

    g_state.prev_s1    = s1;
    g_state.prev_trash = trash;
    g_state.prev_fn1   = fn1;
    g_state.prev_fn2   = fn2;
    g_state.prev_ael   = ael;
    g_state.prev_afon  = afon;
    g_state.prev_left  = left;
    g_state.prev_right = right;
    g_state.prev_up    = up;
    g_state.prev_down  = down;
    return dirty;
}

// ---------------------------------------------------------------------------
// Dual-Layer Anti-Glare Vector Pose Wireframe Renderer
// ---------------------------------------------------------------------------
static void get_theme_color(uint8_t idx, uint8_t *r, uint8_t *g, uint8_t *b) {
    switch (idx & 3u) {
        case 0: *r = 255; *g = 216; *b = 74;  break; // Fujifilm Amber Gold
        case 1: *r = 255; *g = 252; *b = 244; break; // Classic Warm White
        case 2: *r = 78;  *g = 242; *b = 160; break; // Focus Emerald Green
        default:*r = 92;  *g = 226; *b = 255; break; // Studio Ice Cyan
    }
}

static void render_pose_stream(
    uint32_t *fb, int w, int h,
    const Xt5PoseEntry *entry,
    int cx, int y_top,
    int scale_num, int scale_den,
    uint8_t mirror,
    uint8_t cr, uint8_t cg, uint8_t cb,
    uint8_t primary_alpha,
    int clip_x0, int clip_y0, int clip_x1, int clip_y1,
    uint8_t draw_halo
) {
    const uint8_t *blob_base = (const uint8_t *)XT5_POSE_BLOB_BASE;
    const uint8_t *p = blob_base + entry->offset;
    const uint8_t *end = p + entry->length;

    // Pass 0: Dark anti-glare halo (1px silhouette) for readability against bright white backgrounds
    // Pass 1: Crisp colored primary & 3D detail contours
    int first_pass = draw_halo ? 0 : 1;
    uint8_t detail_alpha = (uint8_t)(((uint32_t)primary_alpha * 175u) >> 8);
    uint8_t halo_alpha   = (uint8_t)(((uint32_t)primary_alpha * 185u) >> 8);

    for (int pass = first_pass; pass <= 1; pass++) {
        const uint8_t *cur = p;
        int row_y = 0;
        int prev_py = -9999;

        while (cur < end) {
            uint8_t cmd = *cur++;
            if (cmd == 0u) break;
            if (cmd & 0x80u) {
                row_y += (int)(cmd & 0x7Fu) + 1;
                continue;
            }
            int py0 = y_top + (row_y * scale_num) / scale_den;
            int py1 = y_top + ((row_y + 1) * scale_num) / scale_den;
            row_y++;
            if (py1 <= py0) py1 = py0 + 1;

            if (py1 <= clip_y0 || py0 >= clip_y1 || py1 <= 1 || py0 >= h - 1) {
                cur += (size_t)cmd * 2u;
                continue;
            }
            int sy0 = py0 < clip_y0 ? clip_y0 : py0;
            int sy1 = py1 > clip_y1 ? clip_y1 : py1;
            if (sy0 < 1) sy0 = 1;
            if (sy1 > h - 1) sy1 = h - 1;
            if (sy0 >= sy1) {
                cur += (size_t)cmd * 2u;
                continue;
            }

            for (uint8_t i = 0; i < cmd; i++) {
                if (cur + 2 > end) break;
                uint16_t word = (uint16_t)cur[0] | ((uint16_t)cur[1] << 8);
                cur += 2;

                int dx = (int)(word & 0x3FFu);
                if (dx & 0x200) dx -= 1024;
                int rlen = (int)((word >> 10) & 0x1Fu) + 1;
                uint8_t layer = (uint8_t)((word >> 15) & 1u);

                int x_start, x_end;
                if (!mirror) {
                    x_start = cx + (dx * scale_num) / scale_den;
                    x_end   = cx + ((dx + rlen) * scale_num + scale_den - 1) / scale_den;
                } else {
                    x_start = cx + ((-(dx + rlen)) * scale_num) / scale_den;
                    x_end   = cx + ((-dx) * scale_num + scale_den - 1) / scale_den;
                }
                if (x_end <= x_start) x_end = x_start + 1;
                // Bold primary contour gets +1px horizontal weight in full-screen live view
                if (layer == 0u && (scale_num * 4 >= scale_den * 3) && (x_end - x_start) == 1) {
                    x_end++;
                }

                if (x_end <= clip_x0 || x_start >= clip_x1) continue;
                int sx0 = x_start < clip_x0 ? clip_x0 : x_start;
                int sx1 = x_end   > clip_x1 ? clip_x1 : x_end;

                if (pass == 0) {
                    if (layer != 0u && sy0 == prev_py) continue;
                    for (int py = sy0; py < sy1; py++) {
                        uint32_t *row_ptr = fb + py * w;
                        if (sx0 - 1 >= clip_x0) blend_px(&row_ptr[sx0 - 1], 0, 0, 0, halo_alpha);
                        if (sx1 < clip_x1)      blend_px(&row_ptr[sx1],     0, 0, 0, halo_alpha);
                    }
                    uint32_t *top_ptr = fb + (sy0 - 1) * w;
                    uint32_t *bot_ptr = fb + sy1 * w;
                    for (int x = sx0; x < sx1; x++) {
                        if (sy0 - 1 >= clip_y0) blend_px(&top_ptr[x], 0, 0, 0, halo_alpha);
                        if (sy1 < clip_y1)      blend_px(&bot_ptr[x], 0, 0, 0, halo_alpha);
                    }
                } else {
                    uint8_t a = (layer == 0u) ? primary_alpha : detail_alpha;
                    for (int py = sy0; py < sy1; py++) {
                        uint32_t *row_ptr = fb + py * w;
                        for (int x = sx0; x < sx1; x++) {
                            blend_px(&row_ptr[x], cr, cg, cb, a);
                        }
                    }
                }
            }
            prev_py = sy0;
        }
    }
}

static void render_pose_stream_rotated(
    uint32_t *fb, int w, int h,
    const Xt5PoseEntry *entry,
    int x_head, int cy_rot,
    int rot_snum, int rot_sden,
    uint8_t rot_mode, uint8_t mirror,
    uint8_t cr, uint8_t cg, uint8_t cb,
    uint8_t primary_alpha,
    int clip_x0, int clip_y0, int clip_x1, int clip_y1
) {
    const uint8_t *blob_base = (const uint8_t *)XT5_POSE_BLOB_BASE;
    const uint8_t *p = blob_base + entry->offset;
    const uint8_t *end = p + entry->length;

    uint8_t detail_alpha = (uint8_t)(((uint32_t)primary_alpha * 175u) >> 8);
    uint8_t halo_alpha   = (uint8_t)(((uint32_t)primary_alpha * 185u) >> 8);

    for (int pass = 0; pass <= 1; pass++) {
        const uint8_t *cur = p;
        int row_y = 0;
        int prev_sx0 = -9999;

        while (cur < end) {
            uint8_t cmd = *cur++;
            if (cmd == 0u) break;
            if (cmd & 0x80u) {
                row_y += (int)(cmd & 0x7Fu) + 1;
                continue;
            }

            int x_start, x_end;
            if (rot_mode == 1u) {
                // 90° CCW (Grip/Shutter at TOP, +X = Sky/Head, -X = Floor/Feet):
                // row_y=0 starts at x_head (near +X) and advances towards -X (0)
                x_end   = x_head - (row_y * rot_snum) / rot_sden;
                x_start = x_head - ((row_y + 1) * rot_snum) / rot_sden;
            } else {
                // 90° CW (Grip/Shutter at BOTTOM, -X = Sky/Head, +X = Floor/Feet):
                // row_y=0 starts at x_head (near -X) and advances towards +X (960)
                x_start = x_head + (row_y * rot_snum) / rot_sden;
                x_end   = x_head + ((row_y + 1) * rot_snum) / rot_sden;
            }
            row_y++;
            if (x_end <= x_start) x_end = x_start + 1;

            if (x_end <= clip_x0 || x_start >= clip_x1 || x_end <= 1 || x_start >= w - 1) {
                cur += (size_t)cmd * 2u;
                continue;
            }
            int sx0 = x_start < clip_x0 ? clip_x0 : x_start;
            int sx1 = x_end   > clip_x1 ? clip_x1 : x_end;
            if (sx0 < 1) sx0 = 1;
            if (sx1 > w - 1) sx1 = w - 1;

            for (uint8_t i = 0; i < cmd; i++) {
                if (cur + 2 > end) break;
                uint16_t word = (uint16_t)cur[0] | ((uint16_t)cur[1] << 8);
                cur += 2;

                int dx = (int)(word & 0x3FFu);
                if (dx & 0x200) dx -= 1024;
                int rlen = (int)((word >> 10) & 0x1Fu) + 1;
                uint8_t layer = (uint8_t)((word >> 15) & 1u);

                int u0 = !mirror ? dx : -(dx + rlen);
                int u1 = !mirror ? (dx + rlen) : -dx;

                int y_start, y_end;
                if (rot_mode == 1u) {
                    y_start = cy_rot + (u0 * rot_snum) / rot_sden;
                    y_end   = cy_rot + (u1 * rot_snum + rot_sden - 1) / rot_sden;
                } else {
                    y_start = cy_rot - (u1 * rot_snum + rot_sden - 1) / rot_sden;
                    y_end   = cy_rot - (u0 * rot_snum) / rot_sden;
                }
                if (y_end <= y_start) y_end = y_start + 1;
                if (layer == 0u && (y_end - y_start) == 1) {
                    y_end++;
                }

                if (y_end <= clip_y0 || y_start >= clip_y1) continue;
                int sy0 = y_start < clip_y0 ? clip_y0 : y_start;
                int sy1 = y_end   > clip_y1 ? clip_y1 : y_end;
                if (sy0 < 1) sy0 = 1;
                if (sy1 > h - 1) sy1 = h - 1;
                if (sy0 >= sy1) continue;

                if (pass == 0) {
                    if (layer != 0u && sx0 == prev_sx0) continue;
                    for (int x = sx0; x < sx1; x++) {
                        if (sy0 - 1 >= clip_y0) blend_px(&fb[(sy0 - 1) * w + x], 0, 0, 0, halo_alpha);
                        if (sy1 < clip_y1)      blend_px(&fb[sy1 * w + x],       0, 0, 0, halo_alpha);
                    }
                    for (int y = sy0; y < sy1; y++) {
                        uint32_t *rptr = fb + y * w;
                        if (sx0 - 1 >= clip_x0) blend_px(&rptr[sx0 - 1], 0, 0, 0, halo_alpha);
                        if (sx1 < clip_x1)      blend_px(&rptr[sx1],     0, 0, 0, halo_alpha);
                    }
                } else {
                    uint8_t a = (layer == 0u) ? primary_alpha : detail_alpha;
                    for (int y = sy0; y < sy1; y++) {
                        uint32_t *rptr = fb + y * w;
                        for (int x = sx0; x < sx1; x++) {
                            blend_px(&rptr[x], cr, cg, cb, a);
                        }
                    }
                }
            }
            prev_sx0 = sx0;
        }
    }
}

static void draw_eye_af_reticle(uint32_t *fb, int w, int h, int tx, int ty,
                                uint8_t r, uint8_t g, uint8_t b, uint8_t a) {
    int rad = 10;
    int arm = 5;
    if (tx - rad < 12 || tx + rad >= w - 12 || ty - rad < 34 || ty + rad >= h - 12) return;
    // Four crisp L-brackets
    fill_rect(fb, w, h, tx - rad, ty - rad, arm, 1, r, g, b, a);
    fill_rect(fb, w, h, tx - rad, ty - rad, 1, arm, r, g, b, a);
    fill_rect(fb, w, h, tx + rad - arm + 1, ty - rad, arm, 1, r, g, b, a);
    fill_rect(fb, w, h, tx + rad, ty - rad, 1, arm, r, g, b, a);
    fill_rect(fb, w, h, tx - rad, ty + rad, arm, 1, r, g, b, a);
    fill_rect(fb, w, h, tx - rad, ty + rad - arm + 1, 1, arm, r, g, b, a);
    fill_rect(fb, w, h, tx + rad - arm + 1, ty + rad, arm, 1, r, g, b, a);
    fill_rect(fb, w, h, tx + rad, ty + rad - arm + 1, 1, arm, r, g, b, a);
}

// ---------------------------------------------------------------------------
// HUD & 2x3 Pose Gallery Drawer Compositing (Zero Native OSD Overlap!)
// ---------------------------------------------------------------------------
static const Xt5Sprite2B *lens_sprite(uint8_t bank) {
    switch (bank) {
        case 0: return &g_spr_LENS_0;
        case 1: return &g_spr_LENS_1;
        case 2: return &g_spr_LENS_2;
        default:return &g_spr_LENS_3;
    }
}

static const Xt5Sprite2B *shot_sprite(uint8_t code) {
    switch (code) {
        case 0: return &g_spr_SHOT_0;
        case 1: return &g_spr_SHOT_1;
        case 2: return &g_spr_SHOT_2;
        default:return &g_spr_SHOT_3;
    }
}

static const Xt5Sprite2B *pack_sprite(uint8_t pcode) {
    switch (pcode) {
        case 0:  return &g_spr_PACK_0;
        case 1:  return &g_spr_PACK_1;
        case 2:  return &g_spr_PACK_2;
        case 3:  return &g_spr_PACK_3;
        case 4:  return &g_spr_PACK_4;
        case 5:  return &g_spr_PACK_5;
        case 6:  return &g_spr_PACK_6;
        case 7:  return &g_spr_PACK_7;
        case 8:  return &g_spr_PACK_8;
        case 9:  return &g_spr_PACK_9;
        case 10: return &g_spr_PACK_10;
        default: return &g_spr_PACK_11;
    }
}

static int measure_active_lens_label(uint8_t bank) {
    if (g_state.auto_lens && g_state.exact_lens_id == 0xFFu && g_state.dyn_label[0] != '\0') {
        return measure_ascii(g_state.dyn_label, 2);
    }
    uint8_t sp_id = (g_state.auto_lens && g_state.exact_lens_id < XT5_NUM_BANKS)
                    ? g_state.exact_lens_id : bank;
    return (int)lens_sprite(sp_id)->w;
}

static int draw_active_lens_label(uint32_t *fb, int w, int h, int dx, int dy_sprite,
                                  uint8_t bank, uint8_t r, uint8_t g, uint8_t b, uint8_t a) {
    if (g_state.auto_lens && g_state.exact_lens_id == 0xFFu && g_state.dyn_label[0] != '\0') {
        return draw_ascii(fb, w, h, dx, dy_sprite + 2, g_state.dyn_label, 2, r, g, b, a);
    }
    uint8_t sp_id = (g_state.auto_lens && g_state.exact_lens_id < XT5_NUM_BANKS)
                    ? g_state.exact_lens_id : bank;
    return draw_sprite(fb, w, h, dx, dy_sprite, lens_sprite(sp_id), r, g, b, a);
}

static void render_top_pill(uint32_t *fb, int w, int h, uint8_t cr, uint8_t cg, uint8_t cb) {
    uint8_t bank = g_state.active_bank;
    uint16_t count = g_lens_banks[bank].count;
    uint16_t idx1  = (uint16_t)(g_state.pose_idx[bank] + 1u);

    int llabel_w = measure_active_lens_label(bank);
    const Xt5Sprite2B *mspr = g_state.auto_lens ? &g_spr_AUTO_TAG : &g_spr_MANUAL_TAG;
    const Xt5Sprite2B *rspr = NULL;
    if (g_state.auto_rot) {
        if (g_state.rot_mode != 0u) rspr = &g_spr_GRAV_VERT_TAG;
    } else {
        rspr = (g_state.rot_mode == 2u) ? &g_spr_ROT_CW_TAG
             : ((g_state.rot_mode == 1u) ? &g_spr_ROT_CCW_TAG : &g_spr_ROT_HORI_TAG);
    }
    const Xt5Sprite2B *szspr = (g_state.size_idx == 1u) ? &g_spr_SIZE_XL_TAG
                             : ((g_state.size_idx == 2u) ? &g_spr_SIZE_SM_TAG : NULL);

    int px = 34;
    int py = 8;
    int ph = 24;
    int num_w = measure_ascii("001/674", 2);
    int extra_w = (rspr ? ((int)rspr->w + 6) : 0)
                + (szspr ? ((int)szspr->w + 6) : 0)
                + (g_state.mirror ? ((int)g_spr_MIRROR_TAG.w + 6) : 0);
    int pw = 16 + llabel_w + 5 + (int)mspr->w + 7 + num_w + 7 + extra_w;
    if (px + pw > 380) pw = 380 - px;

    uint8_t flash = (g_state.lens_flash_ticks > 0u) ? 1u : 0u;
    if (g_state.lens_flash_ticks > 0u) g_state.lens_flash_ticks--;

    fill_rect(fb, w, h, px, py, pw, ph, 10, 12, 16, 210);
    stroke_rect(fb, w, h, px, py, pw, ph, 1,
                flash ? 255 : cr, flash ? 216 : cg, flash ? 74 : cb,
                flash ? 245 : 150);

    int cx = px + 6;
    fill_rect(fb, w, h, cx, py + 8, 6, 8, cr, cg, cb, 245);
    cx += 10;

    cx += draw_active_lens_label(fb, w, h, cx, py + 3, bank, 255, 255, 255, 248) + 4;

    uint8_t tr = g_state.auto_lens ? 78  : 255;
    uint8_t tg = g_state.auto_lens ? 242 : 196;
    uint8_t tb = g_state.auto_lens ? 160 : 68;
    fill_rect(fb, w, h, cx, py + 3, (int)mspr->w + 4, 18, tr, tg, tb, 42);
    cx += 2 + draw_sprite(fb, w, h, cx + 2, py + 3, mspr, tr, tg, tb, 245) + 5;

    // 3-digit pose counter NNN/MMM (e.g. 001/674)
    char num_buf[10];
    char c2[5];
    fmt_u3(num_buf, idx1);
    num_buf[3] = '/';
    fmt_u3(c2, count);
    num_buf[4] = c2[0];
    num_buf[5] = c2[1];
    num_buf[6] = c2[2];
    num_buf[7] = '\0';
    cx += draw_ascii(fb, w, h, cx, py + 5, num_buf, 2, 255, 216, 74, 248) + 4;

    if (rspr && (cx + (int)rspr->w + 3 <= px + pw)) {
        uint8_t rr = g_state.auto_rot ? 78  : 92;
        uint8_t rg = g_state.auto_rot ? 242 : 226;
        uint8_t rb = g_state.auto_rot ? 160 : 255;
        cx += draw_sprite(fb, w, h, cx, py + 3, rspr, rr, rg, rb, 248) + 4;
    }
    if (szspr && (cx + (int)szspr->w + 3 <= px + pw)) {
        cx += draw_sprite(fb, w, h, cx, py + 3, szspr, 255, 216, 74, 248) + 4;
    }
    if (g_state.mirror && (cx + (int)g_spr_MIRROR_TAG.w + 3 <= px + pw)) {
        draw_sprite(fb, w, h, cx, py + 3, &g_spr_MIRROR_TAG, 92, 226, 255, 245);
    }
}

static void render_bottom_coaching_bar(uint32_t *fb, int w, int h, const Xt5PoseEntry *entry,
                                       uint8_t cr, uint8_t cg, uint8_t cb) {
    // Translucent auto-fading toast pill cleanly above AF-C (y=552) & bottom exposure bar!
    int bx = 112;
    int by = 520;
    int bw = 736;
    int bh = 24;
    if (by + bh >= h) return;

    uint8_t fade_a = (g_state.coach_ticks < 24u) ? (uint8_t)(g_state.coach_ticks * 8u) : 192u;
    uint8_t txt_a  = (g_state.coach_ticks < 24u) ? (uint8_t)(g_state.coach_ticks * 10u) : 244u;
    fill_rect(fb, w, h, bx, by, bw, bh, 10, 12, 16, fade_a);
    stroke_rect(fb, w, h, bx, by, bw, bh, 1, 90, 98, 112, (uint8_t)(fade_a >> 1));
    fill_rect(fb, w, h, bx, by, 3, bh, cr, cg, cb, fade_a);

    int cx = bx + 8;
    // Official nolan2628 Theme Pack Tag (清甜少女 / 古风温婉 / 室内半身 / 3D素体 / 美姿实拍A...)
    const Xt5Sprite2B *pspr = pack_sprite(entry->pack_code);
    fill_rect(fb, w, h, cx, by + 3, (int)pspr->w + 4, 18, 255, 216, 74, (uint8_t)(fade_a >> 3));
    cx += 2 + draw_sprite(fb, w, h, cx + 2, by + 3, pspr, 255, 224, 110, txt_a) + 6;

    // Shot category (半身特写 / 环境坐姿 / 日常挂机 / 超广全身)
    const Xt5Sprite2B *sspr = shot_sprite(entry->shot_code);
    cx += draw_sprite(fb, w, h, cx, by + 3, sspr, cr, cg, cb, txt_a) + 7;

    // Focal length + recommended aperture (e.g. "75mm F1.2")
    char fbuf[16];
    int flen = fmt_focal(fbuf, entry->focal_mm);
    fbuf[flen++] = ' ';
    for (int i = 0; i < 5 && entry->ap[i]; i++) {
        fbuf[flen++] = entry->ap[i];
    }
    fbuf[flen] = '\0';
    cx += draw_ascii(fb, w, h, cx, by + 5, fbuf, 2, 255, 255, 255, txt_a) + 10;

    // Standing distance ("站位 1.8-2.8m")
    cx += draw_sprite(fb, w, h, cx, by + 3, &g_spr_DIST_TAG, 180, 190, 205, txt_a) + 3;
    cx += draw_ascii(fb, w, h, cx, by + 5, entry->dist, 2, 235, 240, 248, txt_a) + 10;

    // Right-aligned physical button legend
    int leg_x = bx + bw - (int)g_spr_LEGEND.w - 8;
    if (leg_x > cx + 4) {
        draw_sprite(fb, w, h, leg_x, by + 3, &g_spr_LEGEND, 185, 195, 210, txt_a);
    }
}

static void render_gallery_2x3(uint32_t *fb, int w, int h, uint8_t cr, uint8_t cg, uint8_t cb) {
    uint8_t bank = g_state.active_bank;
    uint16_t start = g_lens_banks[bank].start_idx;
    uint16_t count = g_lens_banks[bank].count;
    if (count == 0) return;
    uint16_t cur = g_state.pose_idx[bank];
    uint16_t page_base = (uint16_t)((cur / 6u) * 6u);

    int gx = 70;
    int gy = 40;
    int gw = 820;
    int gh = 494;
    fill_rect(fb, w, h, gx, gy, gw, gh, 10, 12, 16, 236);
    stroke_rect(fb, w, h, gx, gy, gw, gh, 1, cr, cg, cb, 185);

    // Gallery Header
    int hx = gx + 12;
    hx += draw_active_lens_label(fb, w, h, hx, gy + 6, bank, 255, 216, 74, 250) + 8;
    hx += draw_sprite(fb, w, h, hx, gy + 6, &g_spr_GALLERY_TAG, 255, 255, 255, 245) + 12;
    int hint_x = gx + gw - (int)g_spr_GAL_HINT.w - 12;
    if (hint_x > hx) {
        draw_sprite(fb, w, h, hint_x, gy + 6, &g_spr_GAL_HINT, 175, 225, 195, 235);
    }
    fill_rect(fb, w, h, gx + 8, gy + 28, gw - 16, 1, 80, 88, 102, 130);

    // 3 columns x 2 rows pose cards
    int pad_x = 12;
    int pad_y = 8;
    int card_w = (gw - pad_x * 4) / 3;
    int card_h = (gh - 36 - pad_y * 3) / 2;

    for (uint16_t slot = 0; slot < 6u; slot++) {
        uint16_t p_rel = (uint16_t)(page_base + slot);
        if (p_rel >= count) break;
        const Xt5PoseEntry *pe = &g_pose_entries[start + p_rel];
        uint8_t selected = (p_rel == cur) ? 1u : 0u;

        int col = (int)(slot % 3u);
        int row = (int)(slot / 3u);
        int cx0 = gx + pad_x + col * (card_w + pad_x);
        int cy0 = gy + 35 + row * (card_h + pad_y);

        fill_rect(fb, w, h, cx0, cy0, card_w, card_h,
                  selected ? 26 : 16, selected ? 28 : 19, selected ? 34 : 25, 236);
        stroke_rect(fb, w, h, cx0, cy0, card_w, card_h, selected ? 2 : 1,
                    selected ? cr : 82, selected ? cg : 90, selected ? cb : 105,
                    selected ? 250 : 125);

        // Card header: #NNN + Theme Pack + focal
        char nbuf[6];
        nbuf[0] = '#';
        fmt_u3(nbuf + 1, (uint32_t)(p_rel + 1u));
        draw_ascii(fb, w, h, cx0 + 7, cy0 + 6, nbuf, 2,
                   selected ? cr : 210, selected ? cg : 216, selected ? cb : 225, 245);
        draw_sprite(fb, w, h, cx0 + 60, cy0 + 4, pack_sprite(pe->pack_code),
                    selected ? 255 : 185, selected ? 255 : 192, selected ? 255 : 205, 235);

        char fbuf[12];
        fmt_focal(fbuf, pe->focal_mm);
        draw_ascii(fb, w, h, cx0 + card_w - 58, cy0 + 7, fbuf, 2, 170, 182, 198, 215);

        // Render scaled vector wireframe inside card! (480 * 10 / 26 = ~184px tall)
        render_pose_stream(
            fb, w, h, pe,
            cx0 + (card_w / 2), cy0 + 26,
            10, 26,
            g_state.mirror,
            selected ? cr : 225, selected ? cg : 232, selected ? cb : 242,
            selected ? 245 : 195,
            cx0 + 4, cy0 + 24, cx0 + card_w - 4, cy0 + card_h - 2,
            0
        );
    }
}

// ---------------------------------------------------------------------------
// Periodic Key-Scanner Task Hook (~10ms tick, called from 0x01408300)
// Guarantees instant OSD refresh even on conflict-free keys like DELETE!
// ---------------------------------------------------------------------------
void xt5_pose_on_key_tick(void) {
    ((key_tick_sub_fn_t)XT5_KEY_TICK_SUB_BOTH)();

    init_state_if_needed();

    if (g_state.nudge_ticks > 0u) {
        g_state.nudge_ticks--;
        if (g_state.nudge_ticks == 2u) {
            // Complete 20ms wake pulse by restoring AEL to its true live state (0 or 1)!
            uint8_t live_ael = key_pressed(ROW_AEL);
            ((key_enqueue_fn_t)XT5_KEY_ENQUEUE_BOTH)(19u, live_ael);
        }
    }

    uint32_t ui_mode      = *(volatile const uint32_t *)XT5_UI_MODE_ADDR;
    uint32_t pending_mode = *(volatile const uint32_t *)XT5_PENDING_MODE_ADDR;
    uint32_t menu_active  = *(volatile const uint32_t *)XT5_MENU_ACTIVE_ADDR;

    if (ui_mode != 3u || pending_mode != 0u || menu_active != 0u) {
        g_state.pending_dirty = 0u;
        return;
    }

    uint8_t dirty = poll_mounted_lens();
    if (poll_gravity_orientation()) {
        dirty = 1u;
    }
    if (poll_controls_and_s1()) {
        dirty = 1u;
    }
    if (g_state.coach_ticks > 0u && !g_state.gallery_open) {
        g_state.coach_ticks--;
        if (g_state.coach_ticks == 0u || g_state.coach_ticks == 16u || g_state.coach_ticks == 8u) {
            dirty = 1u;
        }
    }
    if (dirty) {
        g_state.pending_dirty = 1u;
    }

    if (g_state.pending_dirty && g_state.has_seen_osd && g_state.nudge_ticks == 0u) {
        // Non-blocking 20ms AE-L state-toggle pulse wakes Fujifilm's UI render loop BOTH when AEL is
        // released (1 -> 0) AND while AEL is held down during AEL+DELETE pack jumping (0 -> 1)!
        uint8_t live_ael = key_pressed(ROW_AEL);
        uint8_t pulse_val = live_ael ? 0u : 1u;
        g_state.nudge_end_val = live_ael;
        ((key_enqueue_fn_t)XT5_KEY_ENQUEUE_BOTH)(19u, pulse_val);
        g_state.nudge_ticks = 4u;
    }
}

// ---------------------------------------------------------------------------
// Main OSD DMA Submit Hook Entry (Called from xt5_pose_hook.S)
// ---------------------------------------------------------------------------
int xt5_pose_on_osd_submit(OsdReq *req) {
    // Auto-detect X-T5 v4.31 (0x0147f0bc) vs v4.32 (0x0147f0c4)
    uintptr_t stock_addr = (*(volatile const uint32_t *)XT5_OSD_SUBMIT_431 == XT5_OSD_PROLOGUE_WORD)
                         ? XT5_OSD_SUBMIT_431
                         : XT5_OSD_SUBMIT_432;
    osd_submit_fn_t stock_submit = (osd_submit_fn_t)stock_addr;

    if (!req) {
        return 0;
    }

    init_state_if_needed();

    // Only draw during settled REC shooting live view with ZERO native menus open!
    uint32_t ui_mode      = *(volatile const uint32_t *)XT5_UI_MODE_ADDR;
    uint32_t pending_mode = *(volatile const uint32_t *)XT5_PENDING_MODE_ADDR;
    uint32_t menu_active  = *(volatile const uint32_t *)XT5_MENU_ACTIVE_ADDR;

    if (ui_mode != 3u || pending_mode != 0u || menu_active != 0u) {
        return stock_submit(req);
    }

    uint32_t w = req->width;
    uint32_t h = req->height;
    uint64_t orig_src = req->source;
    uint64_t byte_len = (uint64_t)w * (uint64_t)h * 4ULL;

    if (orig_src < 0x08000000ULL || orig_src >= 0x20000000ULL ||
        w < 480u || w > 1280u || h < 320u || h > 720u ||
        byte_len > XT5_SCRATCH_MAX_BYTES) {
        return stock_submit(req);
    }

    g_state.has_seen_osd = 1u;
    g_state.pending_dirty = 0u;
    poll_mounted_lens();
    poll_gravity_orientation();
    uint8_t s1_held = g_state.s1_active;

    if (!g_state.enabled) {
        return stock_submit(req);
    }

    // Copy Fujifilm's OSD plane into our non-destructive ping-pong DMA scratch buffer.
    // Note: When AutoRotateShow activates 180° hardware OSD scanout flip (0x0205ec93 != 0, e.g. in 90° CCW 0x2001),
    // we unflip into true physical screen coordinates before compositing and re-flip before DMA submit so
    // our wireframe, Eye-AF reticle, top pill, coaching toast, and 2x3 gallery are ALWAYS 100% right-side up!
    uint8_t hw_flip180 = (*(volatile const uint8_t *)XT5_OSD_FLIP180_ADDR != 0u) ? 1u : 0u;
    uintptr_t scratch_addr = (g_state.ping_pong & 1u) ? XT5_SCRATCH_BUF_1 : XT5_SCRATCH_BUF_0;
    g_state.ping_pong ^= 1u;
    uint32_t *fb = (uint32_t *)scratch_addr;
    uint32_t total_px = w * h;
    if (hw_flip180) {
        copy_reverse_u32_buf(fb, (const uint32_t *)(uintptr_t)orig_src, total_px);
    } else {
        fast_copy_u32_buf(fb, (const uint32_t *)(uintptr_t)orig_src, total_px);
    }

    uint8_t cr, cg, cb;
    get_theme_color(g_state.color_idx, &cr, &cg, &cb);

    uint8_t bank = g_state.active_bank;
    const Xt5PoseEntry *entry = &g_pose_entries[g_lens_banks[bank].start_idx + g_state.pose_idx[bank]];

    // Scale coordinates proportionally if EVF/LCD width differs from 960
    int scale_n = (int)w;
    int scale_d = 960;

    render_top_pill(fb, (int)w, (int)h, cr, cg, cb);

    if (g_state.gallery_open) {
        render_gallery_2x3(fb, (int)w, (int)h, cr, cg, cb);
    } else {
        // Full-bleed 960x640 3:2 live-view frame (9-grid lines at x=320,640 and y=213,427)
        int clip_x0 = (4   * scale_n) / scale_d;
        int clip_x1 = (956 * scale_n) / scale_d;
        int clip_y0 = (34  * scale_n) / scale_d;
        int clip_y1 = (int)h - 2;
        if (clip_x0 < 2) clip_x0 = 2;
        if (clip_x1 > (int)w - 2) clip_x1 = (int)w - 2;

        // Auto-dim wireframe to ~38% opacity while shutter S1 is half-pressed for focusing!
        uint8_t wire_alpha = s1_held ? 96u : 238u;
        uint8_t b_anchor = (entry->flags & XT5_POSE_BOTTOM_ANCHOR) ? 1u : 0u;

        if (g_state.rot_mode == 0u) {
            // Horizontal 0° on 960x640 3:2 frame (9-grid vertical lines: 320, 640; horizontal lines: 213, 427)
            int base_cx = (g_state.anchor_idx == 1u) ? 336 : ((g_state.anchor_idx == 2u) ? 624 : 480);
            int cx = (base_cx * scale_n) / scale_d;

            int h_num, y_top_960;
            if (b_anchor) {
                // Half-body / 3/4-body: anchor bottom edge right to y=638 (bottom of 3:2 photo!)
                // Size 0 (Std): 564px tall (y=74..638, eyes right on 1st 9-grid line y=213!)
                // Size 1 (XL ): 636px tall (y=2..638)
                // Size 2 (SM ): 492px tall (y=146..638)
                h_num = (g_state.size_idx == 1u) ? 53 : ((g_state.size_idx == 2u) ? 41 : 47);
                int draw_h = (XT5_CANON_H * h_num) / 40;
                y_top_960 = 638 - draw_h;
            } else {
                // Full-body (feet visible): span cleanly across all 3 horizontal 9-grid bands!
                // Size 0 (Std): 540px tall (y=56..596, waist at y=326 center, feet standing at y=596!)
                // Size 1 (XL ): 588px tall (y=36..624)
                // Size 2 (SM ): 468px tall (y=92..560)
                h_num = (g_state.size_idx == 1u) ? 49 : ((g_state.size_idx == 2u) ? 39 : 45);
                int draw_h = (XT5_CANON_H * h_num) / 40;
                y_top_960 = (g_state.size_idx == 1u) ? 36 : ((652 - draw_h) / 2);
            }

            int snum = h_num * scale_n;
            int sden = 40 * scale_d;
            int y_top = (y_top_960 * scale_n) / scale_d;

            render_pose_stream(
                fb, (int)w, (int)h, entry,
                cx, y_top,
                snum, sden,
                g_state.mirror,
                cr, cg, cb,
                wire_alpha,
                clip_x0, clip_y0, clip_x1, clip_y1,
                1u
            );

            int af_dx = g_state.mirror ? -(int)entry->af_dx : (int)entry->af_dx;
            int af_x  = cx + (af_dx * snum) / sden;
            int af_y  = y_top + ((int)entry->af_ry * snum) / sden;
            if (!s1_held) {
                draw_eye_af_reticle(fb, (int)w, (int)h, af_x, af_y, cr, cg, cb, 165u);
            }
        } else {
            // Vertical Portrait Mode on 640x960 2:3 frame (9-grid lines: y=213,427 and x=320,640)
            // rot_mode == 2: 90° Clockwise (Grip/Shutter at BOTTOM +X=960, Sky/Head at TOP -X=0)
            // rot_mode == 1: 90° Counter-Clockwise (Grip/Shutter at TOP +X=960, Floor at BOTTOM -X=0)
            int base_cy = 320; // Exact 9-grid horizontal center of 640px vertical portrait!
            if (g_state.anchor_idx == 1u) {
                // Viewer's Left 1/3 9-grid line!
                base_cy = (g_state.rot_mode == 2u) ? 427 : 213;
            } else if (g_state.anchor_idx == 2u) {
                // Viewer's Right 1/3 9-grid line!
                base_cy = (g_state.rot_mode == 2u) ? 213 : 427;
            }
            int cy_rot = (base_cy * scale_n) / scale_d;

            int v_num, x_head_960;
            if (b_anchor) {
                // Half-body vertical: anchor bottom edge flush to vertical frame bottom (x=956 or x=4)!
                // Size 0 (Std): 840px tall (eyes dead-on upper 1/3 9-grid line x=320 / x=640!)
                // Size 1 (XL ): 912px tall
                // Size 2 (SM ): 732px tall
                v_num = (g_state.size_idx == 1u) ? 76 : ((g_state.size_idx == 2u) ? 61 : 70);
                int draw_v = (XT5_CANON_H * v_num) / 40;
                x_head_960 = (g_state.rot_mode == 2u) ? (956 - draw_v) : (4 + draw_v);
            } else {
                // Full-body vertical: centered across 960px vertical frame!
                // Size 0 (Std): 804px tall (x=78..882)
                // Size 1 (XL ): 876px tall (x=42..918)
                // Size 2 (SM ): 696px tall (x=132..828)
                v_num = (g_state.size_idx == 1u) ? 73 : ((g_state.size_idx == 2u) ? 58 : 67);
                int draw_v = (XT5_CANON_H * v_num) / 40;
                int margin = (960 - draw_v) / 2;
                x_head_960 = (g_state.rot_mode == 2u) ? margin : (960 - margin);
            }

            int rot_snum = v_num * scale_n;
            int rot_sden = 40 * scale_d;
            int x_head = (x_head_960 * scale_n) / scale_d;

            render_pose_stream_rotated(
                fb, (int)w, (int)h, entry,
                x_head, cy_rot,
                rot_snum, rot_sden,
                g_state.rot_mode, g_state.mirror,
                cr, cg, cb,
                wire_alpha,
                clip_x0, clip_y0, clip_x1, clip_y1
            );

            int af_u = g_state.mirror ? -(int)entry->af_dx : (int)entry->af_dx;
            int af_x, af_y;
            if (g_state.rot_mode == 1u) {
                af_x = x_head - ((int)entry->af_ry * rot_snum) / rot_sden;
                af_y = cy_rot + (af_u * rot_snum) / rot_sden;
            } else {
                af_x = x_head + ((int)entry->af_ry * rot_snum) / rot_sden;
                af_y = cy_rot - (af_u * rot_snum) / rot_sden;
            }
            if (!s1_held) {
                draw_eye_af_reticle(fb, (int)w, (int)h, af_x, af_y, cr, cg, cb, 165u);
            }
        }
    }

    if (!g_state.gallery_open && !s1_held && g_state.coach_ticks > 0u) {
        render_bottom_coaching_bar(fb, (int)w, (int)h, entry, cr, cg, cb);
    }

    if (hw_flip180) {
        reverse_u32_buf_inplace(fb, total_px);
    }

    // Drain CPU store buffer to DRAM beforelz_osd hardware DMA reads scratch_addr
    __asm__ volatile("dsb sy" ::: "memory");

    req->source = (uint64_t)scratch_addr;
    int rc = stock_submit(req);
    req->source = orig_src;
    return rc;
}
