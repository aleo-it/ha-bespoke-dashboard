#!/usr/bin/env python3
"""Make the three floor-plan images used by the panel from one top-down render.

    python3 make_plan_images.py RENDER.png OUT_DIR [--width 1200] [--preview LAMPS.json]

Writes into OUT_DIR:
  plan.jpg        daytime base (the render, resized; the panel softens it with CSS)
  plan-night.jpg  night: dark, cool, desaturated ambient light, contrast kept
  plan-lit.jpg    warm interior light (~2700 K), highlights rolled off so nothing clips

The panel draws plan-night (or plan) and, for every lamp that is on, reveals plan-lit
as a radial pool clipped to that lamp's room. Coordinates in the panel are in a
900-wide space with the render's aspect ratio.

--preview LAMPS.json writes preview-lit.jpg: the night image with the given pools lit,
so you can tune lamp positions before deploying. LAMPS.json is a list of
{"x":..,"y":..,"r":..,"box":[x0,y0,x1,y1]} in 900-wide units.

Requires Pillow and numpy (pip install pillow numpy).
"""
import argparse
import json
import os

import numpy as np
from PIL import Image, ImageFilter


def lum(a):
    return (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])[..., None]


def make(render, out_dir, width):
    src = Image.open(render).convert("RGB")
    src = src.resize((width, round(width * src.height / src.width)), Image.LANCZOS)
    os.makedirs(out_dir, exist_ok=True)
    src.save(os.path.join(out_dir, "plan.jpg"), quality=62, optimize=True, progressive=True)

    a = np.asarray(src).astype(np.float32) / 255.0

    # Night: desaturate, darken with a gamma curve so shadows stay deep, shift towards blue.
    n = 0.6 * lum(a) + 0.4 * a
    n = np.power(n, 1.45) * 0.30
    n = n * np.array([0.80, 0.88, 1.15]) + np.array([0.008, 0.012, 0.028])
    night = Image.fromarray((np.clip(n, 0, 1) * 255).astype(np.uint8))
    night.save(os.path.join(out_dir, "plan-night.jpg"), quality=64, optimize=True, progressive=True)

    # Warm light: tungsten white balance, moderate exposure, soft highlight roll-off,
    # a touch more saturation and a faint glow.
    w = a * np.array([1.08, 0.96, 0.74])
    w = np.power(w, 0.95) * 1.04
    w = w / (1 + 0.18 * w) * 1.12
    wl = lum(w)
    w = np.clip(wl + (w - wl) * 1.15, 0, 1)
    lit = Image.fromarray((w * 255).astype(np.uint8))
    glow = np.asarray(lit.filter(ImageFilter.GaussianBlur(16))).astype(np.float32)
    lit = Image.fromarray(np.clip(np.asarray(lit).astype(np.float32) * 0.94 + glow * 0.10, 0, 255).astype(np.uint8))
    lit.save(os.path.join(out_dir, "plan-lit.jpg"), quality=66, optimize=True, progressive=True)
    return night, lit


def preview(night, lit, lamps, out_dir):
    nb = np.asarray(night).astype(np.float32)
    lb = np.asarray(lit).astype(np.float32)
    h, w = nb.shape[:2]
    s = w / 900
    yy, xx = np.mgrid[0:h, 0:w]
    mask = np.zeros((h, w), np.float32)
    for lp in lamps:
        d = np.sqrt((xx - lp["x"] * s) ** 2 + (yy - lp["y"] * s) ** 2) / (lp["r"] * s)
        pool = np.clip(1 - d, 0, 1) ** 1.6
        x0, y0, x1, y1 = lp["box"]
        inside = (xx >= x0 * s) & (xx <= x1 * s) & (yy >= y0 * s) & (yy <= y1 * s)
        mask = np.maximum(mask, pool * inside)
    comp = nb * (1 - mask[..., None]) + lb * mask[..., None]
    Image.fromarray(comp.astype(np.uint8)).save(os.path.join(out_dir, "preview-lit.jpg"), quality=75)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("render")
    ap.add_argument("out_dir")
    ap.add_argument("--width", type=int, default=1200)
    ap.add_argument("--preview", help="JSON list of lamps to light in preview-lit.jpg")
    args = ap.parse_args()
    night, lit = make(args.render, args.out_dir, args.width)
    if args.preview:
        with open(args.preview) as f:
            preview(night, lit, json.load(f), args.out_dir)
    for name in sorted(os.listdir(args.out_dir)):
        if name.endswith(".jpg"):
            print(f"{name}: {os.path.getsize(os.path.join(args.out_dir, name)) // 1024} KB")
