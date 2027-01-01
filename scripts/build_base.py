#!/usr/bin/env python3
"""
Step 1: Parse 2000_sheet.csv, 2000.txt, and exam10y.txt to build the structured
base dataset with 14 consolidated themes, accurate CAP 10-year exam frequencies
(including irregular forms), parts of speech, concrete-image classification,
and extracted real exam sentences.
"""
import csv
import json
import os
import re
import unicodedata
from collections import Counter, defaultdict

SHEET_PATH = "/tmp/vocab_inspect/2000_sheet.csv"
TXT_PATH = "/tmp/vocab_inspect/2000.txt"
EXAM_PATH = "/tmp/vocab_inspect/exam10y.txt"
OUT_BASE = "/home/antigravity/junior-high-vocab/database/base_vocab.json"

# Irregular forms map for accurate frequency counting in 10-year CAP exams
IRREGULARS = {
    "be": ["am", "is", "are", "was", "were", "been", "being"],
    "have": ["has", "had", "having"],
    "do": ["does", "did", "done", "doing"],
    "go": ["goes", "went", "gone", "going"],
    "get": ["gets", "got", "gotten", "getting"],
    "make": ["makes", "made", "making"],
    "take": ["takes", "took", "taken", "taking"],
    "come": ["comes", "came", "coming"],
    "see": ["sees", "saw", "seen", "seeing"],
    "know": ["knows", "knew", "known"],
    "think": ["thinks", "thought", "thinking"],
    "give": ["gives", "gave", "given", "giving"],
    "find": ["finds", "found", "finding"],
    "tell": ["tells", "told", "telling"],
    "say": ["says", "said", "saying"],
    "buy": ["buys", "bought", "buying"],
    "bring": ["brings", "brought", "bringing"],
    "eat": ["eats", "ate", "eaten", "eating"],
    "drink": ["drinks", "drank", "drunk", "drinking"],
    "write": ["writes", "wrote", "written", "writing"],
    "speak": ["speaks", "spoke", "spoken", "speaking"],
    "break": ["breaks", "broke", "broken", "breaking"],
    "choose": ["chooses", "chose", "chosen", "choosing"],
    "drive": ["drives", "drove", "driven", "driving"],
    "fly": ["flies", "flew", "flown", "flying"],
    "grow": ["grows", "grew", "grown", "growing"],
    "hear": ["hears", "heard", "hearing"],
    "hold": ["holds", "held", "holding"],
    "keep": ["keeps", "kept", "keeping"],
    "leave": ["leaves", "left", "leaving"],
    "feel": ["feels", "felt", "feeling"],
    "meet": ["meets", "met", "meeting"],
    "pay": ["pays", "paid", "paying"],
    "run": ["runs", "ran", "running"],
    "ride": ["rides", "rode", "ridden", "riding"],
    "sing": ["sings", "sang", "sung", "singing"],
    "sit": ["sits", "sat", "sitting"],
    "send": ["sends", "sent", "sending"],
    "sleep": ["sleeps", "slept", "sleeping"],
    "sell": ["sells", "sold", "selling"],
    "spend": ["spends", "spent", "spending"],
    "stand": ["stands", "stood", "standing"],
    "swim": ["swims", "swam", "swum", "swimming"],
    "teach": ["teaches", "taught", "teaching"],
    "throw": ["throws", "threw", "thrown", "throwing"],
    "understand": ["understands", "understood", "understanding"],
    "wake": ["wakes", "woke", "woken", "waking"],
    "win": ["wins", "won", "winning"],
    "wear": ["wears", "wore", "worn", "wearing"],
    "begin": ["begins", "began", "begun", "beginning"],
    "become": ["becomes", "became", "becoming"],
    "build": ["builds", "built", "building"],
    "catch": ["catches", "caught", "catching"],
    "draw": ["draws", "drew", "drawn", "drawing"],
    "fall": ["falls", "fell", "fallen", "falling"],
    "fight": ["fights", "fought", "fighting"],
    "forget": ["forgets", "forgot", "forgotten", "forgetting"],
    "hide": ["hides", "hid", "hidden", "hiding"],
    "lead": ["leads", "led", "leading"],
    "lend": ["lends", "lent", "lending"],
    "lose": ["loses", "lost", "losing"],
    "mean": ["means", "meant", "meaning"],
    "rise": ["rises", "rose", "risen", "rising"],
    "shake": ["shakes", "shook", "shaken", "shaking"],
    "shine": ["shines", "shone", "shining"],
    "shoot": ["shoots", "shot", "shooting"],
    "show": ["shows", "showed", "shown", "showing"],
    "steal": ["steals", "stole", "stolen", "stealing"],
    "strike": ["strikes", "struck", "striking"],
    "sweep": ["sweeps", "swept", "sweeping"],
    "tear": ["tears", "tore", "torn", "tearing"],
    "bite": ["bites", "bit", "bitten", "biting"],
    "blow": ["blows", "blew", "blown", "blowing"],
    "burn": ["burns", "burned", "burnt", "burning"],
    "dig": ["digs", "dug", "digging"],
    "feed": ["feeds", "fed", "feeding"],
    "freeze": ["freezes", "froze", "frozen", "freezing"],
    "hang": ["hangs", "hung", "hanging"],
    "lie": ["lies", "lay", "lain", "lying", "lied"],
    "ring": ["rings", "rang", "rung", "ringing"],
    "sink": ["sinks", "sank", "sunk", "sinking"],
    "slide": ["slides", "slid", "sliding"],
    "stick": ["sticks", "stuck", "sticking"],
    "child": ["children"],
    "man": ["men"],
    "woman": ["women"],
    "person": ["people", "persons"],
    "tooth": ["teeth"],
    "foot": ["feet"],
    "mouse": ["mice"],
    "goose": ["geese"],
    "knife": ["knives"],
    "leaf": ["leaves"],
    "life": ["lives"],
    "wife": ["wives"],
    "wolf": ["wolves"],
    "shelf": ["shelves"],
    "good": ["better", "best"],
    "bad": ["worse", "worst"],
    "little": ["less", "least"],
    "much": ["more", "most"],
    "many": ["more", "most"],
    "far": ["farther", "farthest", "further", "furthest"],
}

# 14 Consolidated Themes mapping (priority order for compound tags)
ATOMIC_TO_THEME = {
    "人物": "人物與家庭",
    "家庭": "人物與家庭",
    "稱謂": "人物與家庭",
    "學校": "校園與職業",
    "職業": "校園與職業",
    "語言": "校園與職業",
    "身體部位": "身體與健康",
    "健康": "身體與健康",
    "食物與飲料": "飲食與餐具",
    "餐具": "飲食與餐具",
    "房屋與居家": "居家與衣物",
    "衣物與配件": "居家與衣物",
    "動物與昆蟲": "動物與自然",
    "天氣與自然": "動物與自然",
    "地理": "動物與自然",
    "國家與地區": "動物與自然",
    "交通": "交通與場所",
    "地點與場所": "交通與場所",
    "運動與嗜好": "運動與休閒",
    "節日": "運動與休閒",
    "時間": "時間與度量",
    "數字": "時間與度量",
    "尺寸與度量": "時間與度量",
    "金錢": "時間與度量",
    "個人特質": "特質與顏色",
    "顏色": "特質與顏色",
    "其他動詞": "常用動詞",
    "其他名詞": "常用名詞",
    "其他形容詞": "常用形容詞與副詞",
    "其他副詞": "常用形容詞與副詞",
    "介系詞": "文法功能詞",
    "代名詞": "文法功能詞",
    "連接詞": "文法功能詞",
    "疑問詞": "文法功能詞",
    "Be 動詞與助動詞": "文法功能詞",
    "冠詞與限定詞": "文法功能詞",
    "感嘆詞": "文法功能詞",
}

# Themes where concrete visual nouns predominate
VISUAL_THEMES = {
    "食物與飲料", "餐具", "動物與昆蟲", "衣物與配件", "房屋與居家",
    "身體部位", "交通", "地點與場所", "職業", "運動與嗜好",
    "天氣與自然", "顏色", "地理", "人物", "家庭", "節日",
}

# Abstract words inside otherwise visual themes that shouldn't be flagged as needs_image
NON_VISUAL_OVERRIDES = {
    "address", "age", "name", "grade", "subject", "lesson", "class", "history",
    "math", "science", "music", "english", "chinese", "language", "habit",
    "hobby", "health", "pain", "fever", "headache", "cold", "flu", "sore",
    "healthy", "sick", "ill", "well", "better", "fine", "tired", "weak",
    "strong", "alive", "dead", "die", "hurt", "cure", "care", "rest",
    "breakfast", "lunch", "dinner", "meal", "supper", "taste", "delicious",
    "sweet", "sour", "bitter", "yummy", "fresh", "hungry", "thirsty", "full",
    "weather", "temperature", "climate", "season", "nature", "environment",
    "energy", "air", "wind", "warm", "hot", "cool", "dry", "wet", "sunny",
    "cloudy", "rainy", "windy", "snowy", "foggy", "dark", "bright", "clear",
    "north", "south", "east", "west", "area", "place", "world", "earth",
    "country", "nation", "foreign", "abroad", "local", "public", "private",
    "space", "room", "floor", "size", "shape", "weight", "height", "price",
    "cost", "cheap", "expensive", "free", "rich", "poor", "job", "work",
    "business", "career", "service", "experience", "skill", "ability",
    "sport", "game", "match", "race", "win", "lose", "play", "practice",
    "exercise", "team", "rule", "score", "point", "fun", "enjoy", "interest",
    "holiday", "vacation", "festival", "party", "celebrate", "gift", "present",
    "trip", "travel", "tour", "journey", "visit", "way", "trip", "traffic",
    "safe", "dangerous", "fast", "slow", "early", "late", "away", "near", "far",
    "here", "there", "home", "life", "member", "relative", "friend", "enemy",
    "guest", "host", "neighbor", "stranger", "owner", "leader", "member",
    "human", "person", "people", "public", "crowd", "group", "couple",
}

# Concrete visual words in "其他名詞" or "學校" that definitely have clear imagery
VISUAL_WORDS_EXTRA = {
    "book", "pen", "pencil", "eraser", "ruler", "notebook", "backpack", "desk",
    "chair", "blackboard", "chalk", "dictionary", "library", "classroom", "school",
    "computer", "camera", "phone", "cellphone", "smartphone", "clock", "watch",
    "umbrella", "key", "wallet", "bag", "box", "bottle", "cup", "glass", "gift",
    "balloon", "candle", "flag", "map", "letter", "postcard", "stamp", "ticket",
    "newspaper", "magazine", "picture", "photo", "painting", "guitar", "piano",
    "violin", "drum", "robot", "toy", "doll", "kite", "bicycle", "bike", "car",
    "bus", "train", "airplane", "plane", "ship", "boat", "subway", "taxi", "truck",
    "motorcycle", "scooter", "ambulance", "fire", "bridge", "castle", "tower",
    "bridge", "bench", "lamp", "light", "mirror", "bed", "sofa", "table", "window",
    "door", "kitchen", "bathroom", "bedroom", "garden", "park", "zoo", "museum",
    "hospital", "bank", "post office", "supermarket", "restaurant", "bakery",
    "bookstore", "church", "temple", "theater", "movie", "beach", "island",
    "mountain", "river", "lake", "ocean", "sea", "forest", "tree", "flower",
    "grass", "leaf", "sun", "moon", "star", "cloud", "rain", "snow", "rainbow",
    "apple", "banana", "orange", "grape", "strawberry", "watermelon", "peach",
    "lemon", "tomato", "potato", "carrot", "corn", "bread", "cake", "cookie",
    "pizza", "hamburger", "sandwich", "noodle", "rice", "egg", "cheese", "butter",
    "milk", "coffee", "tea", "juice", "water", "ice cream", "chocolate", "candy",
    "soup", "salad", "chicken", "beef", "pork", "fish", "shrimp", "dog", "cat",
    "bird", "rabbit", "bear", "lion", "tiger", "elephant", "monkey", "panda",
    "giraffe", "zebra", "horse", "cow", "pig", "sheep", "duck", "frog", "turtle",
    "snake", "butterfly", "bee", "ant", "spider", "whale", "dolphin", "shark",
    "penguin", "owl", "eagle", "doctor", "nurse", "teacher", "student", "police",
    "firefighter", "cook", "chef", "baker", "farmer", "driver", "pilot", "singer",
    "dancer", "artist", "painter", "writer", "actor", "dentist", "engineer",
    "scientist", "basketball", "baseball", "soccer", "tennis", "badminton",
    "volleyball", "swimming", "running", "bicycle", "hat", "cap", "shirt",
    "t-shirt", "coat", "jacket", "sweater", "dress", "skirt", "pants", "jeans",
    "shorts", "shoes", "boots", "socks", "gloves", "scarf", "glasses", "sunglasses",
    "ring", "necklace", "watch", "belt", "eye", "ear", "nose", "mouth", "hand",
    "foot", "arm", "leg", "head", "hair", "tooth", "heart", "finger", "knee",
}


def map_theme(raw_topic: str) -> str:
    parts = [p.strip() for p in raw_topic.split("、") if p.strip()]
    # Prefer concrete/non-"其他" topic when compound
    for p in parts:
        if not p.startswith("其他") and p in ATOMIC_TO_THEME:
            return ATOMIC_TO_THEME[p]
    for p in parts:
        if p in ATOMIC_TO_THEME:
            return ATOMIC_TO_THEME[p]
    return "常用名詞"


def parse_pos_from_txt(txt_path: str) -> dict:
    """Extract word -> POS mapping from 2000.txt."""
    with open(txt_path, encoding="utf-8-sig") as f:
        raw = unicodedata.normalize("NFKC", f.read())
    # Remove page footers
    raw = re.sub(r"題練 TestLearn.*?/ 26", " ", raw)
    pos_map = {}
    # Match entries like: word (optional 進) pos.
    pattern = re.compile(
        r"([A-Za-z][A-Za-z0-9'./\-\s]{0,28}?)\s*(?:進\s*)?"
        r"\b(n\.|v\.|adj\.|adv\.|prep\.|conj\.|pron\.|det\.|aux\.|int\.|art\.|num\.)"
    )
    for m in pattern.finditer(raw):
        w = m.group(1).strip().lower()
        p = m.group(2).strip()
        # Clean stray Chinese/newline prefixes
        w = re.sub(r"^[^a-z]+", "", w).strip()
        # Keep only plausible words (at most 3 tokens)
        if not w or len(w.split()) > 3 or len(w) > 28:
            continue
        # If there are multiple English words because previous entry had English in parens,
        # take the trailing valid phrase
        if w not in pos_map:
            pos_map[w] = p
        elif p not in pos_map[w].split("/"):
            if len(pos_map[w].split("/")) < 2:
                pos_map[w] = pos_map[w] + "/" + p
    return pos_map


def infer_pos(word: str, raw_topic: str, zh: str, pos_map: dict) -> str:
    w_low = word.strip().lower()
    base = w_low.split("/")[0].split("(")[0].strip()
    if w_low in pos_map:
        return pos_map[w_low]
    if base in pos_map:
        return pos_map[base]
    # Fallback by topic / Chinese cue
    if "其他動詞" in raw_topic or "Be 動詞與助動詞" in raw_topic:
        return "v."
    if "其他形容詞" in raw_topic or "顏色" in raw_topic:
        return "adj."
    if "其他副詞" in raw_topic:
        return "adv."
    if "介系詞" in raw_topic:
        return "prep."
    if "連接詞" in raw_topic:
        return "conj."
    if "代名詞" in raw_topic:
        return "pron."
    if "冠詞與限定詞" in raw_topic:
        return "det."
    if "感嘆詞" in raw_topic:
        return "int."
    if "疑問詞" in raw_topic:
        return "pron./adv."
    if "數字" in raw_topic:
        return "num."
    if "個人特質" in raw_topic:
        return "adj." if zh.endswith("的") else "n."
    if zh.endswith("的") or "…的" in zh:
        return "adj."
    if zh.endswith("地"):
        return "adv."
    return "n."


def word_variants(word: str) -> list:
    """Return lowercase surface forms for accurate CAP exam matching."""
    w = word.strip().lower()
    # Strip parenthetical notes like (be) or (a)
    w_clean = re.sub(r"\([^)]*\)", "", w).strip()
    forms = set()
    for part in re.split(r"[/,]", w_clean):
        p = part.strip()
        if not p:
            continue
        forms.add(p)
        if " " not in p and p.isalpha() and len(p) >= 2:
            if p in IRREGULARS:
                forms.update(IRREGULARS[p])
            forms.add(p + "s")
            forms.add(p + "es")
            forms.add(p + "ed")
            forms.add(p + "ing")
            if p.endswith("e") and len(p) > 2:
                forms.add(p + "d")
                forms.add(p[:-1] + "ing")
                forms.add(p + "r")
                forms.add(p + "st")
            if p.endswith("y") and len(p) > 2 and p[-2] not in "aeiou":
                forms.add(p[:-1] + "ies")
                forms.add(p[:-1] + "ied")
                forms.add(p[:-1] + "ier")
                forms.add(p[:-1] + "iest")
            forms.add(p + "er")
            forms.add(p + "est")
    return sorted(forms)


def extract_clean_exam_sentences(exam_path: str) -> list:
    """Extract clean, standalone English sentences from exam10y.txt."""
    with open(exam_path, encoding="utf-8-sig", errors="ignore") as f:
        text = f.read()
    # Normalize quotes & spaces
    text = text.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    # Remove Chinese headers and choice blocks (A)...(D)...
    lines = text.splitlines()
    clean_chunks = []
    for ln in lines:
        s = ln.strip()
        if not s:
            continue
        # Skip Chinese lines or pure option lines
        if re.search(r"[\u4e00-\u9fff]", s):
            continue
        if re.match(r"^\([A-D]\)", s):
            continue
        # Strip leading question numbers like "12. "
        s = re.sub(r"^\d{1,2}\.\s*", "", s)
        # Skip lines that still have multiple-choice blanks (two+ consecutive spaces inside sentence)
        if re.search(r"_{2,}", s) or re.search(r"[A-Za-z]\s{2,}[a-z]", s):
            continue
        if "(A)" in s or "(B)" in s:
            continue
        # Split into sentences
        for sent in re.split(r"(?<=[.!?])\s+", s):
            sent = re.sub(r"\s+", " ", sent).strip()
            # Filter speaker labels like "Chris: ..." -> keep if short & clear
            words = sent.split()
            if 6 <= len(words) <= 22 and sent[0].isupper() and sent[-1] in ".!?":
                # Avoid lines with weird symbols or incomplete dialogue
                if not re.search(r"[\[\]{}|@#$%^&*_=<>]", sent):
                    clean_chunks.append(sent)
    # Deduplicate preserving order
    seen = set()
    out = []
    for s in clean_chunks:
        if s not in seen:
            seen.add(s)
            out.append(s)
    return out


def slugify_word(word: str) -> str:
    base = word.strip().lower().split("/")[0]
    base = re.sub(r"\([^)]*\)", "", base).strip()
    base = re.sub(r"[^a-z0-9]+", "_", base).strip("_")
    return base


def should_need_image(word: str, pos: str, raw_topic: str, theme: str) -> bool:
    base = word.strip().lower().split("/")[0].split("(")[0].strip()
    if base in VISUAL_WORDS_EXTRA:
        return True
    if base in NON_VISUAL_OVERRIDES:
        return False
    # Only nouns/colors/clear concrete items
    primary_pos = pos.split("/")[0]
    if primary_pos not in ("n.", "adj."):
        return False
    if primary_pos == "adj." and "顏色" not in raw_topic:
        return False
    parts = [p.strip() for p in raw_topic.split("、")]
    if any(p in VISUAL_THEMES for p in parts):
        # Skip pronouns, months, days, abstract labels
        if base in {"monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
                    "january", "february", "march", "april", "may", "june", "july", "august",
                    "september", "october", "november", "december", "spring", "summer", "autumn",
                    "fall", "winter", "mr.", "mrs.", "ms.", "miss", "dr.", "sir", "madam"}:
            return False
        return True
    return False


def main():
    pos_map = parse_pos_from_txt(TXT_PATH)
    with open(EXAM_PATH, encoding="utf-8-sig", errors="ignore") as f:
        exam_raw = f.read().lower()
    exam_tokens = Counter(re.findall(r"[a-z]+(?:'[a-z]+)?", exam_raw))
    exam_sentences = extract_clean_exam_sentences(EXAM_PATH)
    print(f"Extracted {len(exam_sentences)} clean standalone exam sentences.")

    # Index exam sentences by lowercase word token for fast lookup
    sent_index = defaultdict(list)
    for idx, sent in enumerate(exam_sentences):
        toks = set(re.findall(r"[a-z]+", sent.lower()))
        for t in toks:
            if len(sent_index[t]) < 5:
                sent_index[t].append(sent)

    with open(SHEET_PATH, encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    records = []
    theme_counts = Counter()
    tier_counts = Counter()
    image_counts = Counter()

    for r in rows:
        wid = int(r["#"].strip())
        word = r["英文"].strip()
        zh = r["中文"].strip()
        curr_level = r["級別"].strip()
        raw_topic = r["主題（課綱表三）"].strip()
        theme = map_theme(raw_topic)
        pos = infer_pos(word, raw_topic, zh, pos_map)

        # Count 10-year CAP frequency
        forms = word_variants(word)
        freq = 0
        for fm in forms:
            if " " in fm:
                freq += len(re.findall(r"\b" + re.escape(fm) + r"\b", exam_raw))
            else:
                freq += exam_tokens.get(fm, 0)

        tier = "初階" if freq >= 1 else "進階"
        needs_img = should_need_image(word, pos, raw_topic, theme)
        slug = slugify_word(word)
        img_prompt = (
            f"Cute flat warm educational storybook illustration of '{word}' ({zh}), "
            f"centered single clear subject, soft solid pastel background, clean vector shapes, "
            f"friendly junior-high flashcard style, no text, no letters, no watermark"
            if needs_img else ""
        )

        # Find a clean real CAP exam sentence if available
        exam_sent = ""
        if freq >= 1:
            for fm in forms:
                if " " not in fm and fm in sent_index:
                    # Prefer sentence length 8-15 words
                    cands = sorted(sent_index[fm], key=lambda s: abs(len(s.split()) - 11))
                    exam_sent = cands[0]
                    break

        rec = {
            "id": wid,
            "word": word,
            "slug": slug,
            "pos": pos,
            "zh": zh,
            "tier": tier,
            "curriculum_level": curr_level,
            "theme": theme,
            "sub_topic": raw_topic,
            "exam_freq": freq,
            "needs_image": "Y" if needs_img else "N",
            "image_file": "",
            "image_prompt": img_prompt,
            "example_en": exam_sent,
            "example_zh": "",
            "collocation": "",
            "example_source": "考古題" if exam_sent else "待補",
        }
        records.append(rec)
        theme_counts[theme] += 1
        tier_counts[tier] += 1
        image_counts[rec["needs_image"]] += 1

    with open(OUT_BASE, "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False, indent=2)

    print(f"Saved {len(records)} records to {OUT_BASE}")
    print("Tier counts:", dict(tier_counts))
    print("Needs image:", dict(image_counts))
    print("14 Themes distribution:")
    for t, c in theme_counts.most_common():
        print(f"  {t}: {c}")


if __name__ == "__main__":
    main()
