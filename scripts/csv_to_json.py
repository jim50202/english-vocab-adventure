#!/usr/bin/env python3
"""
Convert database/vocab_master.csv + database/highschool_extra.csv
-> database/vocab.json, database/highschool_extra.json, & web_app/data/vocab_data.js.
Usage:
    python3 scripts/csv_to_json.py
"""
import csv
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MASTER_CSV = os.path.join(ROOT, "database", "vocab_master.csv")
HS_CSV = os.path.join(ROOT, "database", "highschool_extra.csv")
IMG_DIR = os.path.join(ROOT, "images")
OUT_JSON = os.path.join(ROOT, "database", "vocab.json")
OUT_HS_JSON = os.path.join(ROOT, "database", "highschool_extra.json")
OUT_JS = os.path.join(ROOT, "web_app", "data", "vocab_data.js")


def slugify(word: str) -> str:
    base = word.strip().lower().split("/")[0]
    base = re.sub(r"\([^)]*\)", "", base).strip()
    return re.sub(r"[^a-z0-9]+", "_", base).strip("_")


def detect_image(slug: str, existing: str) -> str:
    if existing and os.path.exists(os.path.join(ROOT, existing)):
        return existing
    for ext in (".png", ".jpg", ".jpeg", ".webp", ".svg"):
        rel = f"images/{slug}{ext}"
        if os.path.exists(os.path.join(ROOT, rel)):
            return rel
    return existing or ""


def load_jh():
    items = []
    with open(MASTER_CSV, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for idx, row in enumerate(reader, start=1):
            word = (row.get("word") or "").strip()
            zh = (row.get("zh") or "").strip()
            if not word or not zh:
                continue
            slug = slugify(word)
            wid = int(row.get("id") or idx)
            freq = int(row.get("exam_freq") or 0)
            floor = max(1, min(20, int(row.get("floor") or (5 if freq >= 1 else 15))))
            tier = (row.get("tier") or ("初階" if freq >= 1 else "進階")).strip()
            img_file = detect_image(slug, (row.get("image_file") or "").strip())
            items.append({
                "id": wid,
                "word": word,
                "slug": slug,
                "pos": (row.get("pos") or "n.").strip(),
                "zh": zh,
                "tier": tier,
                "floor": floor,
                "curriculum_level": (row.get("curriculum_level") or "基本").strip(),
                "theme": (row.get("theme") or "常用名詞").strip(),
                "sub_topic": (row.get("sub_topic") or "").strip(),
                "exam_freq": freq,
                "needs_image": (row.get("needs_image") or ("Y" if img_file else "N")).strip().upper(),
                "image_file": img_file,
                "example_en": (row.get("example_en") or "").strip(),
                "example_zh": (row.get("example_zh") or "").strip(),
                "collocation": (row.get("collocation") or "").strip(),
                "example_source": (row.get("example_source") or ("自訂" if row.get("example_en") else "待補")).strip(),
                "image_prompt": (row.get("image_prompt") or "").strip(),
            })
    return items


def load_hs():
    if not os.path.exists(HS_CSV):
        return []
    items = []
    with open(HS_CSV, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for idx, row in enumerate(reader, start=3001):
            word = (row.get("word") or "").strip()
            zh = (row.get("zh") or "").strip()
            if not word or not zh:
                continue
            hs_lv = max(1, min(6, int(row.get("hs_level") or 2)))
            fl = int(row.get("floor") or (20 + hs_lv))
            slug = slugify(word)
            img_file = (row.get("image_file") or "").strip()
            if img_file and not img_file.startswith("images/"):
                img_file = f"images/{img_file}"
            if img_file and not os.path.exists(os.path.join(ROOT, img_file)):
                img_file = ""
            if not img_file:
                cand = os.path.join(IMG_DIR, f"hs_{slug}.svg")
                if os.path.exists(cand):
                    img_file = f"images/hs_{slug}.svg"
            theme_val = (row.get("theme") or "").strip() or f"高中第{hs_lv}級"
            items.append({
                "id": int(row.get("id") or idx),
                "word": word,
                "slug": slug,
                "pos": (row.get("pos") or "n.").strip(),
                "zh": zh,
                "tier": "高中秘境",
                "floor": fl,
                "ex_stage": (row.get("ex_stage") or f"Lv{hs_lv}").strip(),
                "hs_level": hs_lv,
                "curriculum_level": f"高中第{hs_lv}級",
                "theme": theme_val,
                "sub_topic": f"高中第{hs_lv}級",
                "exam_freq": 0,
                "needs_image": "Y" if img_file else "N",
                "image_file": img_file,
                "example_en": (row.get("example_en") or "").strip(),
                "example_zh": (row.get("example_zh") or "").strip(),
                "collocation": (row.get("collocation") or "").strip(),
                "example_source": "精修",
                "image_prompt": "",
            })
    return items


def load_knowledge():
    syn_csv = os.path.join(ROOT, "database", "synonym_groups.csv")
    conf_csv = os.path.join(ROOT, "database", "confusable_words.csv")
    etym_csv = os.path.join(ROOT, "database", "hs_etymology.csv")
    syns, confs, etyms = [], [], []
    if os.path.exists(syn_csv):
        with open(syn_csv, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                syns.append({
                    "group_id": r["group_id"],
                    "category": r["category"],
                    "title": r["title"],
                    "icon": r["icon"],
                    "nuance_overview": r["nuance_overview"],
                    "words": json.loads(r["words_json"]),
                })
    if os.path.exists(conf_csv):
        with open(conf_csv, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                confs.append({
                    "pair_id": r["pair_id"],
                    "category": r["category"],
                    "words": r["words"],
                    "trap_type": r["trap_type"],
                    "memory_tip": r["memory_tip"],
                    "items": json.loads(r["items_json"]),
                })
    if os.path.exists(etym_csv):
        with open(etym_csv, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                etyms.append({
                    "word": r["word"],
                    "id": int(r["id"]),
                    "hs_level": int(r["hs_level"]),
                    "theme": r["theme"],
                    "zh": r["zh"],
                    "root_family": r["root_family"],
                    "breakdown": r["breakdown"],
                    "parts": json.loads(r["parts_json"]),
                    "origin_lang": r["origin_lang"],
                    "origin_story": r["origin_story"],
                })
    return syns, confs, etyms


def main():
    jh_items = load_jh()
    hs_items = load_hs()
    syns, confs, etyms = load_knowledge()

    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    os.makedirs(os.path.dirname(OUT_JS), exist_ok=True)

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(jh_items, f, ensure_ascii=False, indent=2)
    with open(OUT_HS_JSON, "w", encoding="utf-8") as f:
        json.dump(hs_items, f, ensure_ascii=False, indent=2)

    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated from vocab_master.csv & highschool_extra.csv by scripts/csv_to_json.py\n")
        f.write("window.VOCAB_DATA = ")
        json.dump(jh_items, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\nwindow.HS_EXTRA_DATA = ")
        json.dump(hs_items, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    out_know_js = os.path.join(ROOT, "web_app", "data", "knowledge_data.js")
    with open(out_know_js, "w", encoding="utf-8") as f:
        f.write("// Auto-generated from synonym_groups.csv, confusable_words.csv & hs_etymology.csv\n")
        f.write("window.SYNONYM_GROUPS = ")
        json.dump(syns, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\nwindow.CONFUSABLE_WORDS = ")
        json.dump(confs, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\nwindow.HS_ETYMOLOGY = ")
        json.dump(etyms, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    print(f"Sync complete! JH={len(jh_items)}, HS={len(hs_items)}, SYN={len(syns)}, CONF={len(confs)}, ETYM={len(etyms)}")


if __name__ == "__main__":
    main()
