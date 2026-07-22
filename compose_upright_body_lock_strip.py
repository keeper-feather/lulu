#!/usr/bin/env python3
"""Repeat the approved upright base as an eight-slot visual body-lock guide."""

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent / "yellow-run"
SOURCE = ROOT / "references/canonical-base.png"
OUTPUT = ROOT / "references/upright-body-lock-strip.png"
SLOT = 420
COUNT = 8


def main() -> None:
    with Image.open(SOURCE) as source:
        upright = source.convert("RGB").resize((SLOT, SLOT), Image.Resampling.LANCZOS)
    board = Image.new("RGB", (SLOT * COUNT, SLOT), (0, 255, 0))
    for index in range(COUNT):
        board.paste(upright, (index * SLOT, 0))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    board.save(OUTPUT, format="PNG", optimize=True)


if __name__ == "__main__":
    main()
