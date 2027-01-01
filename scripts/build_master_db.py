#!/usr/bin/env python3
"""
Merge base_vocab.json + curated_sentences.py + images/ folder into
database/vocab_master.csv (UTF-8 BOM for clean Excel/Google Sheets editing),
then invoke csv_to_json.py to build database/vocab.json and web_app/data/vocab_data.js.
"""
import csv
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from curated_sentences import CURATED

BASE_JSON = os.path.join(ROOT, "database", "base_vocab.json")
IMAGES_DIR = os.path.join(ROOT, "images")
MASTER_CSV = os.path.join(ROOT, "database", "vocab_master.csv")

CSV_FIELDS = [
    "id",
    "word",
    "pos",
    "zh",
    "tier",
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


def find_image_for_slug(slug: str) -> str:
    for ext in (".png", ".jpg", ".jpeg", ".webp", ".svg"):
        fname = f"{slug}{ext}"
        if os.path.exists(os.path.join(IMAGES_DIR, fname)):
            return f"images/{fname}"
    return ""


def main():
    with open(BASE_JSON, encoding="utf-8") as f:
        records = json.load(f)

    curated_hits = 0
    image_hits = 0
    exam_hits = 0

    for rec in records:
        w_low = rec["word"].strip().lower()
        slug = rec["slug"]

        # Match curated sentence by exact lowercase word or slug
        cur = CURATED.get(w_low) or CURATED.get(slug)
        if cur:
            rec["example_en"], rec["example_zh"], rec["collocation"] = cur
            rec["example_source"] = "精修"
            curated_hits += 1
        elif rec["example_en"]:
            exam_hits += 1

        # Match generated/custom image file
        img = find_image_for_slug(slug)
        if img:
            rec["image_file"] = img
            rec["needs_image"] = "Y"
            image_hits += 1

    # Write UTF-8 with BOM CSV so Excel & Google Sheets display Traditional Chinese cleanly
    with open(MASTER_CSV, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=CSV_FIELDS)
        writer.writeheader()
        for rec in records:
            writer.writerow({k: rec.get(k, "") for k in CSV_FIELDS})

    print(f"Wrote {len(records)} rows to {MASTER_CSV}")
    print(f"  Curated sentences (精修): {curated_hits}")
    print(f"  Exam-extracted sentences (考古題): {exam_hits}")
    print(f"  Attached images: {image_hits}")


if __name__ == "__main__":
    main()
