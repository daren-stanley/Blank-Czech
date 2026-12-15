#!/usr/bin/env python3
"""Seals and unseals the story files in story/*.dat (UTF-8 text, XOR with a key, then base64).
The game decodes a chapter with the same key (js/story.js) only once it is unlocked.

  python3 tools/story.py encode plain.json story/ch1.dat
  python3 tools/story.py decode story/ch1.dat [out.txt]     (prints if no out file)
"""
import base64, sys

KEY = b"vzpominky-klic-2026"


def xor(data: bytes) -> bytes:
    return bytes(b ^ KEY[i % len(KEY)] for i, b in enumerate(data))


def encode(text: str) -> str:
    return base64.b64encode(xor(text.encode("utf-8"))).decode("ascii")


def decode(blob: str) -> str:
    return xor(base64.b64decode(blob.strip())).decode("utf-8")


if __name__ == "__main__":
    cmd, src = sys.argv[1], sys.argv[2]
    if cmd == "encode":
        out = encode(open(src, encoding="utf-8").read())
        # wrap at 76 so the file looks like any other data blob
        open(sys.argv[3], "w").write("\n".join(out[i:i + 76] for i in range(0, len(out), 76)) + "\n")
    elif cmd == "decode":
        txt = decode(open(src).read())
        if len(sys.argv) > 3:
            open(sys.argv[3], "w", encoding="utf-8").write(txt)
        else:
            print(txt)
