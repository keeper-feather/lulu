#!/usr/bin/env python3
"""Chroma-key and fit a single generated cardinal repair into one v2 cell."""

import argparse
import json
import math
from pathlib import Path

from PIL import Image


CELL_WIDTH = 192
CELL_HEIGHT = 208


def color_distance(pixel: tuple[int, int, int, int]) -> float:
    red, green, blue, _alpha = pixel
    return math.sqrt(red * red + (green - 255) ** 2 + blue * blue)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--json-out", required=True)
    parser.add_argument("--threshold", type=float, default=96.0)
    args = parser.parse_args()

    input_path = Path(args.input).expanduser().resolve()
    output_path = Path(args.output).expanduser().resolve()
    report_path = Path(args.json_out).expanduser().resolve()

    with Image.open(input_path) as opened:
        source = opened.convert("RGBA")
    pixels = source.load()
    for y in range(source.height):
        for x in range(source.width):
            if color_distance(pixels[x, y]) <= args.threshold:
                pixels[x, y] = (0, 0, 0, 0)

    bbox = source.getbbox()
    if bbox is None:
        raise SystemExit("cardinal repair is empty after chroma removal")
    sprite = source.crop(bbox)
    scale = min((CELL_WIDTH - 10) / sprite.width, (CELL_HEIGHT - 10) / sprite.height, 1.0)
    sprite = sprite.resize(
        (max(1, round(sprite.width * scale)), max(1, round(sprite.height * scale))),
        Image.Resampling.LANCZOS,
    )
    cell = Image.new("RGBA", (CELL_WIDTH, CELL_HEIGHT), (0, 0, 0, 0))
    offset = ((CELL_WIDTH - sprite.width) // 2, (CELL_HEIGHT - sprite.height) // 2)
    cell.alpha_composite(sprite, offset)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    cell.save(output_path)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(
        json.dumps(
            {
                "ok": True,
                "input": str(input_path),
                "output": str(output_path),
                "source_bbox": list(bbox),
                "scale": scale,
                "offset": list(offset),
                "output_size": [CELL_WIDTH, CELL_HEIGHT],
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
