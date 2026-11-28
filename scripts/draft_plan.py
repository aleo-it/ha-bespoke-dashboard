#!/usr/bin/env python3
"""Draw a clean top-down floor plan (SVG) from a room description, aligned with the panel.

    python3 draft_plan.py house.json OUT_DIR [--level 1|2|3]

Writes:
  OUT_DIR/plan.svg            the plan, 900 units wide (use it as planImage: /local/home-panel/plan.svg)
  OUT_DIR/plan-config.json    area / covers[].at / lamps per room, in the panel's 900-wide space,
                              plus "viewBox" for the panel's SVG — paste into DEFAULT_CONFIG.rooms

Levels (draft → enhancement, re-run with more detail as the user confirms the layout):
  1  rooms as floors + walls (enough to confirm the layout with the user)
  2  + doors (wall gaps with swing arcs) and windows (frost strokes), outer walls thicker
  3  + floor materials per room type (wood, tiles, carpet) and furniture silhouettes

Input (metres, origin top-left, x → right, y → down):
{
  "rooms": [
    { "id": "living", "name": "Living room", "type": "living", "x": 0, "y": 5, "w": 6.5, "h": 4,
      "doors":   [ { "wall": "n", "at": 5.6, "width": 0.9 } ],          # at = metres along the wall
      "windows": [ { "wall": "w", "from": 0.6, "to": 2.0, "cover": "cover.living_room_window" } ],
      "lamps":   [ { "entity": "light.living_room_main", "x": 3.2, "y": 7, "r": 3.2 } ],
      "furniture": [ { "type": "sofa", "x": 0.6, "y": 7.6, "w": 2.6, "h": 0.9 } ] }
  ]
}
Room types: living, kitchen, bedroom, kids, office, bathroom, hallway, laundry, balcony.
Furniture types: sofa, bed, table, desk, kitchen (counter), island, bath, shower, wc, wardrobe, rug.
Coordinates may come from the user's description, a photo of a floor plan or a sketch.
"""
import argparse
import json
import os

W = 900          # panel space width
MARGIN = 18      # units around the plan

FLOOR = {        # base colour, material
    "living": ("#C9B79C", "wood"), "kitchen": ("#D9D6CF", "tiles"), "bedroom": ("#CDBBA0", "wood"),
    "kids": ("#B98E6A", "parquet"), "office": ("#C9C4BA", "carpet"), "bathroom": ("#E4E6E8", "tiles"),
    "hallway": ("#B9A88F", "wood"), "laundry": ("#D3D5D6", "tiles"), "balcony": ("#A9654D", "tiles"),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("house")
    ap.add_argument("out_dir")
    ap.add_argument("--level", type=int, default=2, choices=[1, 2, 3])
    a = ap.parse_args()
    house = json.load(open(a.house))
    rooms = house["rooms"]
    maxx = max(r["x"] + r["w"] for r in rooms)
    maxy = max(r["y"] + r["h"] for r in rooms)
    s = (W - 2 * MARGIN) / maxx
    H = round(maxy * s + 2 * MARGIN)
    P = lambda m: round(MARGIN + m * s, 1)          # metres → panel units
    L = lambda m: round(m * s, 1)                   # length

    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">']
    out.append("""<defs>
  <pattern id="wood" width="60" height="14" patternUnits="userSpaceOnUse"><rect width="60" height="14" fill="none"/>
    <path d="M0 13.5H60M28 0V14" stroke="#000" stroke-opacity=".07" stroke-width="1"/></pattern>
  <pattern id="parquet" width="24" height="24" patternUnits="userSpaceOnUse">
    <path d="M0 0H12V12H0zM12 12H24V24H12z" fill="#000" fill-opacity=".06"/></pattern>
  <pattern id="tiles" width="22" height="22" patternUnits="userSpaceOnUse">
    <path d="M22 0V22M0 22H22" stroke="#000" stroke-opacity=".08" stroke-width="1"/></pattern>
  <pattern id="carpet" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" fill="#000" fill-opacity=".05"/></pattern>
  <filter id="inner" x="0" y="0" width="1" height="1"><feFlood flood-color="#000" flood-opacity=".18"/>
    <feComposite in2="SourceAlpha" operator="out"/><feGaussianBlur stdDeviation="6"/><feComposite in2="SourceAlpha" operator="in"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode/></feMerge></filter>
</defs>""")
    out.append(f'<rect width="{W}" height="{H}" fill="#F4F5F7"/>')

    cfg = {"viewBox": f"0 0 {W} {H}", "rooms": {}}
    wall = 4 if a.level == 1 else 5
    outer = 9 if a.level >= 2 else wall

    # floors
    for r in rooms:
        x, y, w, h = P(r["x"]), P(r["y"]), L(r["w"]), L(r["h"])
        col, mat = FLOOR.get(r.get("type", "living"), ("#CFC6B8", "wood"))
        filt = ' filter="url(#inner)"' if a.level >= 3 else ""
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{col}"{filt}/>')
        if a.level >= 3:
            out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#{mat})"/>')
        cfg["rooms"][r["id"]] = {"area": [round(x), round(y), round(w), round(h)]}

    # furniture (level 3)
    if a.level >= 3:
        for r in rooms:
            for f in r.get("furniture", []):
                fx, fy, fw, fh = P(f["x"]), P(f["y"]), L(f["w"]), L(f["h"])
                t = f["type"]
                fill = {"rug": "#E9E4DA", "bed": "#F7F6F3", "sofa": "#8E8F94", "table": "#F5F5F2", "desk": "#6B7C73",
                        "kitchen": "#ECEBE7", "island": "#E2DED6", "bath": "#FFFFFF", "shower": "#EEF2F4", "wc": "#FFFFFF",
                        "wardrobe": "#D8D2C7"}.get(t, "#E6E2DA")
                rx = 10 if t in ("bath", "wc", "table", "sofa", "bed") else 3
                out.append(f'<rect x="{fx}" y="{fy}" width="{fw}" height="{fh}" rx="{rx}" fill="{fill}" stroke="#000" stroke-opacity=".12"/>')
                if t == "bed":
                    out.append(f'<rect x="{fx + 6}" y="{fy + 6}" width="{fw - 12}" height="{min(fh * .18, 28)}" rx="6" fill="#E9E6E0"/>')
                if t == "sofa":
                    out.append(f'<rect x="{fx}" y="{fy + fh * .62}" width="{fw}" height="{fh * .38}" rx="8" fill="#7C7D82"/>')

    # walls
    for r in rooms:
        x, y, w, h = P(r["x"]), P(r["y"]), L(r["w"]), L(r["h"])
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#3B4252" stroke-width="{wall}"/>')
    bx0, by0 = P(min(r["x"] for r in rooms)), P(min(r["y"] for r in rooms))
    out.append(f'<rect x="{bx0}" y="{by0}" width="{L(maxx)}" height="{L(maxy)}" fill="none" stroke="#2E3440" stroke-width="{outer}"/>')

    # doors and windows (level 2+)
    def seg(r, side, a0, a1):
        x, y, w, h = r["x"], r["y"], r["w"], r["h"]
        if side == "n": return P(x + a0), P(y), P(x + a1), P(y)
        if side == "s": return P(x + a0), P(y + h), P(x + a1), P(y + h)
        if side == "w": return P(x), P(y + a0), P(x), P(y + a1)
        return P(x + w), P(y + a0), P(x + w), P(y + a1)

    for r in rooms:
        rc = cfg["rooms"][r["id"]]
        for win in r.get("windows", []):
            x1, y1, x2, y2 = seg(r, win["wall"], win["from"], win["to"])
            if a.level >= 2:
                out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#DCE7EE" stroke-width="{outer + 2}"/>')
                out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#8FB3C9" stroke-width="2"/>')
            if win.get("cover"):
                rc.setdefault("covers", []).append({"entity": win["cover"], "name": win.get("name", "Window"),
                                                    "at": [round(x1), round(y1), round(x2), round(y2)]})
        if a.level >= 2:
            for d in r.get("doors", []):
                width = d.get("width", 0.9)
                x1, y1, x2, y2 = seg(r, d["wall"], d["at"] - width / 2, d["at"] + width / 2)
                out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#F4F5F7" stroke-width="{outer + 2}"/>')
                rad = L(width)
                if d["wall"] in ("n", "s"):
                    sweep = 1 if d["wall"] == "n" else 0
                    dy = rad if d["wall"] == "n" else -rad
                    out.append(f'<path d="M{x1} {y1} L{x1} {y1 + dy} A{rad} {rad} 0 0 {sweep} {x2} {y2}" fill="none" stroke="#4C566A" stroke-opacity=".45" stroke-width="1.5"/>')
                else:
                    sweep = 0 if d["wall"] == "w" else 1
                    dx = rad if d["wall"] == "w" else -rad
                    out.append(f'<path d="M{x1} {y1} L{x1 + dx} {y1} A{rad} {rad} 0 0 {sweep} {x2} {y2}" fill="none" stroke="#4C566A" stroke-opacity=".45" stroke-width="1.5"/>')
        lamps = {lp["entity"]: [P(lp["x"]), P(lp["y"]), L(lp.get("r", max(r["w"], r["h"]) * 0.7))] for lp in r.get("lamps", [])}
        if lamps:
            rc["lamps"] = lamps
    out.append("</svg>")

    os.makedirs(a.out_dir, exist_ok=True)
    with open(os.path.join(a.out_dir, "plan.svg"), "w") as f:
        f.write("\n".join(out))
    with open(os.path.join(a.out_dir, "plan-config.json"), "w") as f:
        json.dump(cfg, f, indent=2)
    print(f"plan.svg {W}x{H} (level {a.level}), plan-config.json with {len(cfg['rooms'])} rooms")


if __name__ == "__main__":
    main()
