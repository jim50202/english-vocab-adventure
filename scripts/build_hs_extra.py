#!/usr/bin/env python3
"""Generate database/highschool_extra.csv (UTF-8 BOM) from curated_highschool_extra.py."""
import csv
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from curated_highschool_extra import HS_EXTRA

OUT_CSV = os.path.join(ROOT, "database", "highschool_extra.csv")
FIELDS = ["id", "ex_stage", "floor", "hs_level", "word", "pos", "zh", "example_en", "example_zh", "collocation"]


def main():
    rows = []
    wid = 3001
    for floor in sorted(HS_EXTRA.keys()):
        ex_idx = floor - 20
        hs_lv = ex_idx + 1  # EX1->L2 ... EX5->L6
        for word, pos, zh, ex_en, ex_zh, coll in HS_EXTRA[floor]:
            rows.append({
                "id": wid,
                "ex_stage": f"EX{ex_idx}",
                "floor": floor,
                "hs_level": hs_lv,
                "word": word,
                "pos": pos,
                "zh": zh,
                "example_en": ex_en,
                "example_zh": ex_zh,
                "collocation": coll,
            })
            wid += 1

    with open(OUT_CSV, "w", encoding="utf-8-sig", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=FIELDS)
        wr.writeheader()
        wr.writerows(rows)
    print(f"Wrote {len(rows)} EX1-EX5 high-school rows to {OUT_CSV}")


if __name__ == "__main__":
    main()
