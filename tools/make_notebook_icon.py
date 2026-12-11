"""Draw icons/notebook-192.png: the "My Notebook" home-screen shortcut icon.

A purple rounded square with a white notebook (spine and ruled lines), so it never looks like the
blue Math Coach icon. Pure Python (no Pillow needed). Run from the math-coach folder:

    python3 tools/make_notebook_icon.py
"""
import pathlib
import struct
import zlib

SIZE, SS = 192, 4  # draw at 4x and average down for smooth edges
N = SIZE * SS
BG = (0x8E, 0x44, 0xAD)
WHITE = (255, 255, 255)
SPINE = (0x6C, 0x2E, 0x8A)
LINE = (0xC9, 0xB3, 0xD9)


def in_round_rect(x, y, x0, y0, x1, y1, r):
    if x < x0 or x > x1 or y < y0 or y > y1:
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def colour_at(x, y):
    """Colour at a point in 192-px units, or None for transparent."""
    if not in_round_rect(x, y, 0, 0, 192, 192, 40):
        return None
    if in_round_rect(x, y, 48, 34, 150, 160, 10):  # the notebook page
        if x < 68:
            return SPINE
        for ly in (70, 92, 114, 136):
            if 80 <= x <= 138 and abs(y - ly) <= 2.2:
                return LINE
        return WHITE
    return BG


def render():
    rows = []
    for py in range(SIZE):
        row = bytearray([0])  # PNG filter: none
        for px in range(SIZE):
            acc = [0, 0, 0, 0]
            for sy in range(SS):
                for sx in range(SS):
                    c = colour_at(px + (sx + 0.5) / SS, py + (sy + 0.5) / SS)
                    if c:
                        acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; acc[3] += 255
            a = acc[3] // (SS * SS)
            if a:
                n = acc[3] / 255
                row += bytes([round(acc[0] / n), round(acc[1] / n), round(acc[2] / n), a])
            else:
                row += bytes(4)
        rows.append(bytes(row))
    return b"".join(rows)


def png(raw):
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


out = pathlib.Path(__file__).resolve().parent.parent / "icons" / "notebook-192.png"
out.write_bytes(png(render()))
print(f"{out} ({out.stat().st_size} bytes)")
