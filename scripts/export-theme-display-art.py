#!/usr/bin/env python3
"""Bake display WebPs from the reviewed originals (Pillow 13.0.0).
Run only at authoring time. The browser never loads an image renderer.
"""
import json
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / "public/assets/knightfall/theme-collections"
catalog = json.loads((root / "theme-recipes.json").read_text())
for kit in catalog["themes"]:
    folder = root / kit["collection"]
    primary = {kit["hero"], kit["background"]}
    for filename in sorted(primary | set(kit["showcase"])):
        source = folder / filename
        with Image.open(source) as master:
            for width in ((768, 1280) if filename in primary else (768,)):
                image = master.convert("RGB")
                image.thumbnail((width, round(width * 1.25)), Image.Resampling.LANCZOS)
                target = source.with_name(f"{source.stem}.ui-{width}.webp")
                image.save(target, "WEBP", quality=76, method=6)
                print(f"{target.name} {image.width}x{image.height} {target.stat().st_size:,} bytes")

# The recovered collections already have small, reviewable WebP masters.
# Keep their original pixel dimensions (some are tiny) and bake lighter copies.
recovered = json.loads((root / "development-collections.json").read_text())
for kit in recovered["collections"]:
    source = root / kit["slug"] / kit["artwork"]["environmentPreview"]
    with Image.open(source) as master:
        target = source.with_name(f"{source.stem}.ui.webp")
        master.convert("RGB").save(target, "WEBP", quality=78, method=6)
        print(f"{target.name} {master.width}x{master.height} {source.stat().st_size:,} -> {target.stat().st_size:,} bytes")
