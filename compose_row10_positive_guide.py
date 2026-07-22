#!/usr/bin/env python3
"""Compose a non-packaging all-positive row-10 visual guide."""

from pathlib import Path
from PIL import Image


ROOT = Path(__file__).resolve().parent / "yellow-run"
ATLAS = ROOT / "qa/look-directions/row10-v3-atlas.png"
LATE_DIR = ROOT / "qa/look-directions/late-guide-cells"
OUTPUT = ROOT / "references/look-row-10-positive-guide.png"

CELL_WIDTH = 192
CELL_HEIGHT = 208
ROW_10 = 10
LATE_FILES = ["090.png", "180.png", "270.png"]
LATE_PROGRESS = [0.20, 0.35, 0.65]


def main() -> None:
    board = Image.new("RGBA", (CELL_WIDTH * 8, CELL_HEIGHT), (0, 255, 0, 255))
    with Image.open(ATLAS) as opened:
        atlas = opened.convert("RGBA")
    early_cells = []
    for column in range(5):
        cell = atlas.crop(
            (
                column * CELL_WIDTH,
                ROW_10 * CELL_HEIGHT,
                (column + 1) * CELL_WIDTH,
                (ROW_10 + 1) * CELL_HEIGHT,
            )
        )
        early_cells.append(cell)
        board.alpha_composite(cell, (column * CELL_WIDTH, 0))

    start_box = early_cells[4].getbbox()
    up_cell = atlas.crop(
        (
            0,
            9 * CELL_HEIGHT,
            CELL_WIDTH,
            10 * CELL_HEIGHT,
        )
    )
    end_box = up_cell.getbbox()
    if start_box is None or end_box is None:
        raise SystemExit("missing 270 or 000 guide cell")
    start_height = start_box[3] - start_box[1]
    end_height = end_box[3] - end_box[1]
    start_bottom = start_box[3]
    end_bottom = end_box[3]
    start_center_x = (start_box[0] + start_box[2]) / 2
    end_center_x = (end_box[0] + end_box[2]) / 2

    late_cells = []
    for filename in LATE_FILES:
        with Image.open(LATE_DIR / filename) as opened:
            late_cells.append(opened.convert("RGBA"))
    for late_index, cell in enumerate(late_cells, start=1):
        offset = late_index + 4
        box = cell.getbbox()
        if box is None:
            continue
        sprite = cell.crop(box)
        progress = LATE_PROGRESS[late_index - 1]
        target_height = round(start_height + (end_height - start_height) * progress)
        target_bottom = round(start_bottom + (end_bottom - start_bottom) * progress)
        target_center_x = start_center_x + (end_center_x - start_center_x) * progress
        shared_scale = target_height / sprite.height
        sprite = sprite.resize(
            (
                max(1, round(sprite.width * shared_scale)),
                max(1, round(sprite.height * shared_scale)),
            ),
            Image.Resampling.LANCZOS,
        )
        normalized = Image.new("RGBA", (CELL_WIDTH, CELL_HEIGHT), (0, 0, 0, 0))
        x = round(target_center_x - sprite.width / 2)
        y = target_bottom - sprite.height
        normalized.alpha_composite(sprite, (x, y))
        cell = normalized
        board.alpha_composite(cell, (offset * CELL_WIDTH, 0))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    board.convert("RGB").save(OUTPUT, format="PNG", optimize=True)


if __name__ == "__main__":
    main()
