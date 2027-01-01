#!/usr/bin/env python3
"""
Upgrade database/vocab_master.csv to v2:
- Assigns 20-floor difficulty rank (`floor` 1..20, ~100 words/floor)
  based on curriculum level (基本 -> 其他常用), 10-year CAP frequency desc, and word length asc.
- Merges 400 new handcrafted sentences for Floors 11-20.
"""
import csv
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from curated_upper_11_15 import CURATED_11_15
from curated_upper_16_20 import CURATED_16_20

MASTER_CSV = os.path.join(ROOT, "database", "vocab_master.csv")

CSV_FIELDS = [
    "id",
    "word",
    "pos",
    "zh",
    "tier",
    "floor",
    "curriculum_level",
    "theme",
    "sub_topic",
    "exam_freq",
    "needs_image",
    "image_file",
    "example_en",
    "example_zh",
    "collocation",
    "example_source",
    "image_prompt",
]


def main():
    upper_map = {}
    upper_map.update(CURATED_11_15)
    upper_map.update(CURATED_16_20)

    with open(MASTER_CSV, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    # Compute 20-floor difficulty ranking (1 = easiest, 20 = hardest)
    def diff_key(r):
        curr = 1 if (r.get("curriculum_level") or "").strip() == "基本" else 0
        freq = int(r.get("exam_freq") or 0)
        w = (r.get("word") or "").strip()
        return (-curr, -freq, len(w), w.lower())

    ordered = sorted(rows, key=diff_key)
    floor_by_id = {}
    for idx, r in enumerate(ordered):
        fl = min(20, idx // 100 + 1)
        floor_by_id[r["id"]] = fl

    added_curated = 0
    for r in rows:
        r["floor"] = str(floor_by_id[r["id"]])
        w_low = (r.get("word") or "").strip().lower()
        base_low = w_low.split("/")[0].split("(")[0].strip()
        if r.get("example_source") != "精修":
            hit = upper_map.get(w_low) or upper_map.get(base_low)
            if hit:
                r["example_en"], r["example_zh"], r["collocation"] = hit
                r["example_source"] = "精修"
                added_curated += 1

    with open(MASTER_CSV, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=CSV_FIELDS)
        writer.writeheader()
        for r in rows:
            writer.writerow({k: r.get(k, "") for k in CSV_FIELDS})

    print(f"Upgraded {len(rows)} rows with floor 1-20; added {added_curated} new curated sentences!")
    # Per-floor sentence coverage check
    for fl in range(1, 21):
        fl_rows = [r for r in rows if int(r["floor"]) == fl]
        ex_cnt = sum(1 for r in fl_rows if r.get("example_en"))
        cur_cnt = sum(1 for r in fl_rows if r.get("example_source") == "精修")
        img_cnt = sum(1 for r in fl_rows if r.get("image_file"))
        print(f"  F{fl:02d} (n={len(fl_rows):3d}): examples={ex_cnt:3d} (curated={cur_cnt:2d}), images={img_cnt:2d}")


if __name__ == "__main__":
    main()
