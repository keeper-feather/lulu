#!/usr/bin/env python3
"""Combine approved cardinal anchors and row 9 into one lossless input board."""

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent / "yellow-run"
ANCHORS = ROOT / "decoded/look-anchors-approved.png"
ROW_9 = ROOT / "decoded/look-row-9-registered.png"
OUTPUT = ROOT / "references/look-continuity-board.png"


def paste_centered(board: Image.Image, image: Image.Image, y: int) -> None:
    rgba = image.convert("RGBA")
    x = (board.width - rgba.width) // 2
    board.alpha_composite(rgba, (x, y))


def main() -> None:
    board = Image.new("RGBA", (1536, 480), (244, 240, 223, 255))
    with Image.open(ANCHORS) as anchors:
        paste_centered(board, anchors, 24)
    with Image.open(ROW_9) as row_9:
        paste_centered(board, row_9, 248)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    board.convert("RGB").save(OUTPUT, format="PNG", optimize=True)


if __name__ == "__main__":
    main()
