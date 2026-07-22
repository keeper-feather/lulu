#!/usr/bin/env python3
"""Compose supplied VIP Lulu references into one lossless imagegen input board."""

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent
INPUTS = [
    ROOT / "yellow-run/references/reference-01.png",
    ROOT / "yellow-run/references/reference-02.png",
    ROOT / "yellow-run/references/reference-03.png",
]
OUTPUT = ROOT / "yellow-run/references/vip-lulu-reference-board.png"

PANEL_WIDTH = 800
PANEL_HEIGHT = 800
PADDING = 36


def fit(image: Image.Image, width: int, height: int) -> Image.Image:
    image = image.convert("RGBA")
    image.thumbnail((width, height), Image.Resampling.LANCZOS)
    return image


def main() -> None:
    board = Image.new(
        "RGBA",
        (PANEL_WIDTH * len(INPUTS), PANEL_HEIGHT),
        (244, 240, 223, 255),
    )
    for index, path in enumerate(INPUTS):
        with Image.open(path) as source:
            image = fit(source, PANEL_WIDTH - 2 * PADDING, PANEL_HEIGHT - 2 * PADDING)
        x = index * PANEL_WIDTH + (PANEL_WIDTH - image.width) // 2
        y = (PANEL_HEIGHT - image.height) // 2
        board.alpha_composite(image, (x, y))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    board.convert("RGB").save(OUTPUT, format="PNG", optimize=True)


if __name__ == "__main__":
    main()
