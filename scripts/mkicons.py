import struct, zlib, os

OUT = os.path.join(os.path.dirname(__file__), "..", "public")
os.makedirs(OUT, exist_ok=True)


def png(name, size, rgb):
    w = h = size
    raw = bytearray()
    r, g, b = rgb
    for _ in range(h):
        raw.append(0)
        for _ in range(w):
            raw += bytes((r, g, b))

    def chunk(t, d):
        c = t + d
        return struct.pack(">I", len(d)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    data = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )
    with open(os.path.join(OUT, name), "wb") as f:
        f.write(data)


GOLD = (201, 162, 39)  # #c9a227
png("icon-192.png", 192, GOLD)
png("icon-512.png", 512, GOLD)
png("favicon.png", 32, GOLD)
print("gold icons written to", os.path.abspath(OUT))
