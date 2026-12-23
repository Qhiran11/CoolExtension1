"""Generate anti-aliased PNG extension icons (16, 32, 48, 128) for AuraTab.

Uses only the Python standard library (math, struct, zlib) so anyone can
regenerate icons reproducibly without external dependencies.
"""

from __future__ import annotations

import math
import os
import struct
import zlib

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "icons")
SIZES = (16, 32, 48, 128)


def clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if v < lo else (hi if v > hi else v)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = clamp((x - edge0) / (edge1 - edge0))
    return t * t * (3.0 - 2.0 * t)


def sdf_rounded_rect(x: float, y: float, half_w: float, half_h: float, r: float) -> float:
    qx = abs(x) - half_w + r
    qy = abs(y) - half_h + r
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r


def blend_over(dst: tuple[float, float, float, float], src: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    sr, sg, sb, sa = src
    dr, dg, db, da = dst
    out_a = sa + da * (1.0 - sa)
    if out_a <= 1e-6:
        return (0.0, 0.0, 0.0, 0.0)
    r = (sr * sa + dr * da * (1.0 - sa)) / out_a
    g = (sg * sa + dg * da * (1.0 - sa)) / out_a
    b = (sb * sa + db * da * (1.0 - sa)) / out_a
    return (r, g, b, out_a)


def aura_gradient(t: float) -> tuple[float, float, float]:
    # Warm Naruto/Ember Gold -> Vivid Orange -> Deep Ember
    t = clamp(t)
    if t < 0.5:
        u = t * 2.0
        return (lerp(1.0, 1.0, u), lerp(0.84, 0.56, u), lerp(0.42, 0.12, u))
    u = (t - 0.5) * 2.0
    return (lerp(1.0, 0.96, u), lerp(0.56, 0.28, u), lerp(0.12, 0.04, u))


def sample_pixel(nx: float, ny: float, px_size: float) -> tuple[float, float, float, float]:
    # Coordinates centered in [-1, 1]
    x = nx * 2.0 - 1.0
    y = ny * 2.0 - 1.0
    aa = max(px_size * 2.2, 0.015)

    # 1. Rounded squircle base
    d_box = sdf_rounded_rect(x, y, 0.90, 0.90, 0.42)
    box_alpha = 1.0 - smoothstep(-aa, aa, d_box)
    if box_alpha <= 0.001:
        return (0.0, 0.0, 0.0, 0.0)

    diag = clamp((x + y) * 0.35 + 0.5)
    bg_r = lerp(0.09, 0.14, diag)
    bg_g = lerp(0.08, 0.08, diag)
    bg_b = lerp(0.13, 0.06, diag)
    color = (bg_r, bg_g, bg_b, box_alpha)

    # 2. Inner glass edge highlight
    border_band = 1.0 - smoothstep(0.0, aa * 2.0, abs(d_box + 0.025))
    color = blend_over(color, (1.0, 0.95, 0.88, border_band * 0.22 * box_alpha))

    # 3. Soft radial ember aura
    dist = math.hypot(x, y)
    glow = math.exp(-dist * dist * 3.8) * 0.42
    color = blend_over(color, (1.0, 0.60, 0.14, glow * box_alpha))

    # 4. Open Aura Ring (stylized orbital arc)
    ring_r = 0.56
    ring_half_w = 0.058
    d_ring = abs(dist - ring_r) - ring_half_w
    angle = math.atan2(y, x)  # [-pi, pi]
    # Small stylized gap on top-right (~-0.7 rad)
    gap_diff = abs(((angle + 0.72 + math.pi) % (2.0 * math.pi)) - math.pi)
    arc_mask = smoothstep(0.30, 0.44, gap_diff)
    ring_alpha = (1.0 - smoothstep(-aa, aa, d_ring)) * arc_mask
    if ring_alpha > 0.001:
        gr, gg, gb = aura_gradient((x + y) * 0.45 + 0.5)
        color = blend_over(color, (gr, gg, gb, ring_alpha * box_alpha))

    # 5. Four-point Aura Spark star in center
    ax = abs(x)
    ay = abs(y)
    # Superellipse star profile: (ax^0.55 + ay^0.55) <= R^0.55
    star_metric = (ax ** 0.58 + ay ** 0.58) ** (1.0 / 0.58)
    d_star = star_metric - 0.40
    star_alpha = 1.0 - smoothstep(-aa, aa, d_star)
    if star_alpha > 0.001:
        gr, gg, gb = aura_gradient(clamp(dist * 1.4))
        color = blend_over(color, (gr, gg, gb, star_alpha * box_alpha))

    # 6. Warm bright core
    core_alpha = 1.0 - smoothstep(-aa, aa, dist - 0.095)
    if core_alpha > 0.001:
        color = blend_over(color, (1.0, 0.97, 0.90, core_alpha * 0.95 * box_alpha))

    return color


def write_png(path: str, size: int) -> None:
    ss = 3 if size <= 48 else 2  # Supersampling factor for silky edges
    raw_rows = bytearray()
    px_size = 1.0 / size

    for y in range(size):
        raw_rows.append(0)  # Filter type 0 (None)
        for x in range(size):
            ar = ag = ab = aa = 0.0
            for sy in range(ss):
                for sx in range(ss):
                    nx = (x + (sx + 0.5) / ss) / size
                    ny = (y + (sy + 0.5) / ss) / size
                    r, g, b, a = sample_pixel(nx, ny, px_size)
                    ar += r * a
                    ag += g * a
                    ab += b * a
                    aa += a
            inv = 1.0 / (ss * ss)
            aa *= inv
            if aa > 1e-6:
                r_out = clamp((ar * inv) / aa)
                g_out = clamp((ag * inv) / aa)
                b_out = clamp((ab * inv) / aa)
            else:
                r_out = g_out = b_out = 0.0
            raw_rows.extend((
                int(round(r_out * 255)),
                int(round(g_out * 255)),
                int(round(b_out * 255)),
                int(round(clamp(aa) * 255)),
            ))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw_rows), 9)) + chunk(b"IEND", b"")
    with open(path, "wb") as fh:
        fh.write(png)


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    for size in SIZES:
        out = os.path.join(OUT_DIR, f"icon-{size}.png")
        write_png(out, size)
        print(f"Generated {out}")


if __name__ == "__main__":
    main()
