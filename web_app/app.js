/* ==========================================================================
   國中＋高中英文單字領土大地圖 × 跨裝置雙龍對戰 × 40人爬梯混戰 v7 — Core Engine
   - Unified 16-bit Pixel Territory World Map:
     • JH Realm: 14 Theme Towns + 15th Central Wrong-Book Citadel (2,005 words)
     • HS Star-Continent: 16 Theme Towns + 17th Central HS Wrong-Book Citadel (4,162 words)
     • Grand Total: 6,167 words (100% example sentences!) + 255 light images
   - Cross-Device 2P Duel (PeerJS WebRTC + QR) & 35–40P Climbing Ladder Royale
   - Vocabulary Knowledge Lab: Synonyms, Confusables, Curated HS Etymology
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_PROGRESS_KEY = "jh_vocab_progress_v2";
  const LEGACY_PROGRESS_KEY = "jh_vocab_progress_v1";
  const STORAGE_CUSTOM_DB_KEY = "jh_vocab_custom_db_v2";
  const STORAGE_SOUND_KEY = "jh_vocab_sound_v1";

  const THEMES = [
    { name: "飲食與餐具", icon: "🍎" },
    { name: "動物與自然", icon: "🐳" },
    { name: "交通與場所", icon: "🚌" },
    { name: "居家與衣物", icon: "🏠" },
    { name: "校園與職業", icon: "🎓" },
    { name: "身體與健康", icon: "💪" },
    { name: "運動與休閒", icon: "🏀" },
    { name: "人物與家庭", icon: "👨‍👩‍👧" },
    { name: "時間與度量", icon: "⏰" },
    { name: "特質與顏色", icon: "🎨" },
    { name: "常用動詞", icon: "🏃" },
    { name: "常用名詞", icon: "💡" },
    { name: "常用形容詞與副詞", icon: "✨" },
    { name: "文法功能詞", icon: "🔗" },
  ];

  // 14 JH Theme Towns + 15th Central Wrong-Book Citadel (5x3 pixel continent)
  const MAP_TOWNS_JH = [
    // Row 1
    { id: "t1",  theme: "飲食與餐具",       name: "豐收食鎮",   icon: "🍖", xPct: 13, yPct: 21 },
    { id: "t2",  theme: "人物與家庭",       name: "晨曦家園",   icon: "🏡", xPct: 32, yPct: 17 },
    { id: "t3",  theme: "居家與衣物",       name: "暖爐織村",   icon: "🛋️", xPct: 50, yPct: 20 },
    { id: "t4",  theme: "校園與職業",       name: "學苑白城",   icon: "🎓", xPct: 69, yPct: 17 },
    { id: "t5",  theme: "身體與健康",       name: "聖泉醫鎮",   icon: "🩺", xPct: 87, yPct: 22 },
    // Row 2 (Center = Wrong-Book Citadel!)
    { id: "t6",  theme: "動物與自然",       name: "翡翠森境",   icon: "🌿", xPct: 12, yPct: 51 },
    { id: "t7",  theme: "特質與顏色",       name: "虹彩畫港",   icon: "🎨", xPct: 31, yPct: 48 },
    { id: "wrong_citadel", theme: null,    name: "錯題黑堡",   icon: "⚔️", xPct: 50, yPct: 51, isWrongCitadel: true },
    { id: "t8",  theme: "交通與場所",       name: "銀軌商都",   icon: "🚆", xPct: 69, yPct: 48 },
    { id: "t9",  theme: "運動與休閒",       name: "微風競技谷", icon: "⚽", xPct: 88, yPct: 52 },
    // Row 3
    { id: "t10", theme: "時間與度量",       name: "時鐘塔鎮",   icon: "⏰", xPct: 13, yPct: 80 },
    { id: "t11", theme: "常用名詞",         name: "萬物工坊",   icon: "📦", xPct: 32, yPct: 84 },
    { id: "t12", theme: "常用形容詞與副詞", name: "星語幻鎮",   icon: "✨", xPct: 50, yPct: 81 },
    { id: "t13", theme: "常用動詞",         name: "烈焰戰堡",   icon: "🔥", xPct: 69, yPct: 84 },
    { id: "t14", theme: "文法功能詞",       name: "語法王城",   icon: "📜", xPct: 87, yPct: 79 },
  ];

  // 16 High-School Theme Towns + 17th Central HS Wrong-Book Citadel (4,162 HS words, Lv1–Lv6)
  const MAP_TOWNS_HS = [
    // Row 1
    { id: "hs1",  theme: "自然與生態", name: "翡翠星森",   icon: "🌿", xPct: 14, yPct: 16, isHS: true },
    { id: "hs2",  theme: "科技與資訊", name: "量子機城",   icon: "🤖", xPct: 38, yPct: 14, isHS: true },
    { id: "hs3",  theme: "醫療與生理", name: "生命聖殿",   icon: "🩺", xPct: 62, yPct: 16, isHS: true },
    { id: "hs4",  theme: "經濟與商業", name: "黃金商港",   icon: "💰", xPct: 86, yPct: 15, isHS: true },
    // Row 2 (Inner 2 nudged cleanly outward for central citadel clearance)
    { id: "hs5",  theme: "政治與法律", name: "正義議會城", icon: "⚖️", xPct: 13, yPct: 38, isHS: true },
    { id: "hs6",  theme: "社會與人際", name: "群星廣場",   icon: "🤝", xPct: 34, yPct: 35, isHS: true },
    { id: "hs7",  theme: "文化與藝術", name: "繆思劇院",   icon: "🎭", xPct: 66, yPct: 35, isHS: true },
    { id: "hs8",  theme: "教育與學術", name: "極光書院",   icon: "📚", xPct: 87, yPct: 38, isHS: true },
    // Row 3 (Inner 2 nudged cleanly outward for central citadel clearance)
    { id: "hs9",  theme: "生活與物品", name: "工藝器坊",   icon: "🏺", xPct: 14, yPct: 62, isHS: true },
    { id: "hs10", theme: "交通與探索", name: "星際航港",   icon: "🚀", xPct: 34, yPct: 65, isHS: true },
    { id: "hs11", theme: "心理與情感", name: "心靈幻塔",   icon: "💫", xPct: 66, yPct: 65, isHS: true },
    { id: "hs12", theme: "動作與行為", name: "疾風武館",   icon: "⚔️", xPct: 86, yPct: 62, isHS: true },
    // Row 4
    { id: "hs13", theme: "變化與處理", name: "煉金熔爐",   icon: "🔥", xPct: 13, yPct: 85, isHS: true },
    { id: "hs14", theme: "品格與評價", name: "榮耀高塔",   icon: "👑", xPct: 37, yPct: 84, isHS: true },
    { id: "hs15", theme: "狀態與規模", name: "時空觀測站", icon: "⏳", xPct: 63, yPct: 85, isHS: true },
    { id: "hs16", theme: "邏輯與副詞", name: "星語中樞",   icon: "🔮", xPct: 87, yPct: 84, isHS: true },
    // 17th Central Node: High-School Wrong-Book Citadel
    { id: "hs_wrong_citadel", theme: null, name: "星界錯題黑堡", icon: "🌌", xPct: 50, yPct: 50, isHS: true, isWrongCitadel: true },
  ];

  const HS_THEMES = MAP_TOWNS_HS.filter((t) => !t.isWrongCitadel).map((t) => ({ name: t.theme, icon: t.icon, townName: t.name }));

  const BOSS_TIERS = [
    { tier: 1, name: "暗影魔將",       bossHp: 480, atkSec: 11.5, bossDmg: 65, guardRate: 0,    desc: "初階紅方先鋒（無格擋）" },
    { tier: 2, name: "黑炎騎士",       bossHp: 600, atkSec: 10.5, bossDmg: 75, guardRate: 0,    desc: "進階紅方騎士（攻擊加速）" },
    { tier: 3, name: "熔岩魔王",       bossHp: 740, atkSec: 9.6,  bossDmg: 85, guardRate: 0.28, desc: "🛡️ 拉鋸格擋覺醒（殘血開啟六角魔盾）" },
    { tier: 4, name: "蒼穹魔龍",       bossHp: 880, atkSec: 8.8,  bossDmg: 95, guardRate: 0.34, desc: "🛡️ 霸主魔龍（高頻攻擊＋34%格擋）" },
    { tier: 5, name: "星界詞王終極體", bossHp: 960, atkSec: 8.4,  bossDmg: 105, guardRate: 0.36, desc: "🌌 高中純英秘境終極魔王（36%格擋）" },
  ];

  function getDynamicBossSpec(conqueredCount, isHS, hsConqueredCount = 0) {
    if (isHS) {
      let tierIdx = 2;
      if (hsConqueredCount >= 10) tierIdx = 4;
      else if (hsConqueredCount >= 4) tierIdx = 3;
      const b = BOSS_TIERS[tierIdx];
      return {
        tier: b.tier, bossName: b.name,
        bossHp: b.bossHp + Math.min(160, hsConqueredCount * 10),
        atkSec: Math.max(7.8, b.atkSec - Math.min(0.8, hsConqueredCount * 0.05)),
        bossDmg: b.bossDmg, clozeRatio: 1.0,
        hasGuard: true, guardRate: Math.max(0.28, b.guardRate), desc: b.desc,
      };
    }
    let tierIdx = 0;
    if (conqueredCount >= 11) tierIdx = 3;
    else if (conqueredCount >= 7) tierIdx = 2;
    else if (conqueredCount >= 3) tierIdx = 1;
    const b = BOSS_TIERS[tierIdx];
    return {
      tier: b.tier, bossName: b.name,
      bossHp: b.bossHp, atkSec: b.atkSec, bossDmg: b.bossDmg,
      clozeRatio: 0.6,
      hasGuard: b.guardRate > 0, guardRate: b.guardRate, desc: b.desc,
    };
  }

  function getTerritoryNode(nodeId) {
    return MAP_TOWNS_JH.find((n) => n.id === nodeId) || MAP_TOWNS_HS.find((n) => n.id === nodeId) || MAP_TOWNS_JH[0];
  }

  function isHsWord(w) {
    return !!w && (w.tier === "高中秘境" || Number(w.hs_level) >= 1 || Number(w.floor) >= 21);
  }

  function matchesHsLevelFilter(w, lvFilter) {
    const lv = Number(w.hs_level) || 2;
    if (!lvFilter || lvFilter === "all") return true;
    if (lvFilter === "1-3") return lv >= 1 && lv <= 3;
    if (lvFilter === "4") return lv === 4;
    if (lvFilter === "5-6") return lv >= 5 && lv <= 6;
    return String(lv) === String(lvFilter);
  }

  const RANKS = [
    { lvl: 1, name: "見習領主", avatar: "🛡️" },
    { lvl: 2, name: "邊境騎兵", avatar: "📘" },
    { lvl: 4, name: "會考先鋒", avatar: "🧭" },
    { lvl: 6, name: "破邪將軍", avatar: "🦊" },
    { lvl: 9, name: "屠龍統帥", avatar: "🦉" },
    { lvl: 12, name: "大陸霸主", avatar: "👑" },
    { lvl: 16, name: "星界詞王", avatar: "🐉" },
  ];

  const BADGES = [
    { id: "first_town", ico: "🏰", name: "首座領土插旗", desc: "擊敗魔王並將第 1 座城鎮翻藍" },
    { id: "half_continent", ico: "🗺️", name: "半壁江山", desc: "成功佔領 7 座國中主題城鎮" },
    { id: "all_jh_towns", ico: "👑", name: "大陸統一霸主", desc: "將全部 14 座國中主題城鎮翻成我方色" },
    { id: "citadel_pure", ico: "✨", name: "國中黑堡淨化", desc: "清空國中錯題黑堡並轉化為我方藍堡" },
    { id: "hs_first", ico: "🌌", name: "星界領土先鋒", desc: "成功佔領任一座高中星界城鎮" },
    { id: "hs_master", ico: "🌠", name: "星界詞王霸主", desc: "全數佔領 16 座星界高中主題城鎮" },
    { id: "hs_citadel_pure", ico: "🔮", name: "星界黑堡淨化", desc: "清空高中星界錯題黑堡並轉化為我方藍堡" },
    { id: "shield_breaker", ico: "☄️", name: "破盾聖劍", desc: "在單人魔王戰施放 200% 必中大招" },
    { id: "combo_10", ico: "💥", name: "十連擊無雙", desc: "單戰達成 10 連擊不中斷" },
    { id: "wrong_killer", ico: "🎯", name: "錯題終結者", desc: "讓 1 個錯題連對 3 次自動移出" },
    { id: "wrong_killer_5", ico: "🛡️", name: "弱點淨化師", desc: "累計讓 5 個錯題畢業" },
    { id: "streak_3", ico: "📅", name: "領土保衛官", desc: "連續 3 天出征保級不失土" },
    { id: "battle_first", ico: "🔥", name: "雙龍競技者", desc: "完成 1 場雙人像素雙龍對戰" },
    { id: "ult_blast", ico: "⚡", name: "超級烈焰", desc: "在雙人對戰施放 200% 必中大招" },
  ];

  const CLOZE_IRREGULARS = {
    be: ["am", "is", "are", "was", "were", "been"], have: ["has", "had"], do: ["does", "did", "done"],
    go: ["goes", "went", "gone"], sing: ["sang", "sung"], eat: ["ate", "eaten"], drink: ["drank", "drunk"],
    buy: ["bought"], bring: ["brought"], take: ["took", "taken"], make: ["made"], see: ["saw", "seen"],
    write: ["wrote", "written"], speak: ["spoke", "spoken"], give: ["gave", "given"], come: ["came"],
    run: ["ran"], swim: ["swam", "swum"], win: ["won"], lose: ["lost"], wear: ["wore", "worn"],
    fly: ["flew", "flown"], grow: ["grew", "grown"], tell: ["told"], find: ["found"], feel: ["felt"],
    leave: ["left"], keep: ["kept"], think: ["thought"], know: ["knew", "known"], lay: ["laid"],
    beat: ["beaten"], shoot: ["shot"], sweep: ["swept"], steal: ["stole", "stolen"],
    begin: ["began", "begun"], far: ["farther", "further", "farthest", "furthest"],
    hide: ["hid", "hidden"], hold: ["held"], leaf: ["leaves"], little: ["less", "least"],
    much: ["more", "most"], pay: ["paid"], say: ["said"], sit: ["sat"], teach: ["taught"],
    child: ["children"], tooth: ["teeth"], foot: ["feet"], mouse: ["mice"],
  };

  function resolveImageUrl(imageFile) {
    if (!imageFile) return "";
    if (imageFile.startsWith("data:") || imageFile.startsWith("http") || imageFile.startsWith("../")) return imageFile;
    return "../" + imageFile;
  }

  function todayDateStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function diffCalendarDays(fromStr, toStr) {
    if (!fromStr || !toStr) return 0;
    const [y1, m1, d1] = fromStr.split("-").map(Number);
    const [y2, m2, d2] = toStr.split("-").map(Number);
    return Math.floor((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  }

  // ---------- Sound FX ----------
  let soundEnabled = localStorage.getItem(STORAGE_SOUND_KEY) !== "off";
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function playTone(freqs, dur = 0.12, type = "sine", vol = 0.14) {
    if (!soundEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + idx * 0.075);
      gain.gain.setValueAtTime(vol, now + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + dur + 0.02);
    });
  }

  const SFX = {
    correct: () => playTone([523.25, 659.25, 783.99], 0.11, "triangle", 0.13),
    wrong: () => playTone([210, 165], 0.15, "sawtooth", 0.08),
    flip: () => playTone([440], 0.06, "sine", 0.07),
    fire: () => playTone([320, 480, 660, 220], 0.18, "sawtooth", 0.14),
    ult: () => playTone([220, 330, 523, 784, 1046], 0.24, "sawtooth", 0.16),
    misfire: () => playTone([180, 130, 95], 0.14, "triangle", 0.1),
    block: () => playTone([880, 1174], 0.14, "square", 0.1),
    bossHit: () => playTone([160, 110], 0.2, "sawtooth", 0.13),
    retreat: () => playTone([440, 392, 349, 523, 659, 784], 0.16, "triangle", 0.14),
    win: () => playTone([523.25, 659.25, 783.99, 1046.5], 0.18, "triangle", 0.16),
    badge: () => playTone([587.33, 739.99, 880, 1174.66], 0.16, "sine", 0.14),
  };

  function speakText(text) {
    if (!text) return;
    if (!("speechSynthesis" in window)) { showToast("此瀏覽器不支援語音朗讀功能"); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\([^)]*\)/g, "").replace(/\//g, ", "));
    u.lang = "en-US";
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  }

  // ---------- State & Databases ----------
  function defaultProgress() {
    return {
      xp: 0,
      conqueredThemes: [],   // Conquered JH theme names (out of 14)
      conqueredHS: [],       // Conquered HS theme town IDs ('hs1'..'hs16')
      lastChallengeDate: "",
      lastDecayCheckedDate: "",
      streakDays: 0,
      masteredIds: [],
      wrongBank: {},         // JH Wrong-Book Citadel
      hsWrongBank: {},       // HS Star-Continent Wrong-Book Citadel (v7)
      graduatedCount: 0,
      hsGraduatedCount: 0,
      quizzesCompleted: 0,
      battlesCompleted: 0,
      bestCombo: 0,
      cardsFlipped: 0,
      badges: [],
    };
  }

  let progress = loadProgress();
  let vocabDB = loadVocabDB();
  const hsExtraDB = Array.isArray(window.HS_EXTRA_DATA) ? window.HS_EXTRA_DATA.map((x) => ({ ...x })) : [];
  let vocabById = new Map();
  rebuildIndex();
  migrateWrongBanks();

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (raw) {
        const p = Object.assign(defaultProgress(), JSON.parse(raw));
        if (!Array.isArray(p.conqueredThemes)) p.conqueredThemes = [];
        if (!Array.isArray(p.conqueredHS)) p.conqueredHS = [];
        if (!p.wrongBank || typeof p.wrongBank !== "object") p.wrongBank = {};
        if (!p.hsWrongBank || typeof p.hsWrongBank !== "object") p.hsWrongBank = {};
        // Keep only valid HS theme town IDs ('hs1'..'hs16')
        const validHsIds = new Set(MAP_TOWNS_HS.filter((t) => !t.isWrongCitadel).map((t) => t.id));
        p.conqueredHS = p.conqueredHS.filter((id) => validHsIds.has(id));
        return p;
      }
      const v1Raw = localStorage.getItem(LEGACY_PROGRESS_KEY);
      if (v1Raw) {
        const v1 = JSON.parse(v1Raw);
        return Object.assign(defaultProgress(), {
          xp: v1.xp || 0,
          masteredIds: v1.masteredIds || [],
          wrongBank: v1.wrongBank || {},
          graduatedCount: v1.graduatedCount || 0,
        });
      }
    } catch {}
    return defaultProgress();
  }

  function migrateWrongBanks() {
    let moved = false;
    Object.keys(progress.wrongBank || {}).forEach((id) => {
      const w = vocabById.get(String(id));
      if (w && isHsWord(w)) {
        if (!progress.hsWrongBank[id]) progress.hsWrongBank[id] = progress.wrongBank[id];
        delete progress.wrongBank[id];
        moved = true;
      }
    });
    if (moved) localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
  }

  function saveProgress() {
    localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    renderHeaderStats();
  }

  function loadVocabDB() {
    try {
      const custom = localStorage.getItem(STORAGE_CUSTOM_DB_KEY);
      if (custom) {
        const parsed = JSON.parse(custom);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return Array.isArray(window.VOCAB_DATA) ? window.VOCAB_DATA.map((x) => ({ ...x })) : [];
  }

  function saveCustomDB() {
    localStorage.setItem(STORAGE_CUSTOM_DB_KEY, JSON.stringify(vocabDB));
    rebuildIndex();
  }

  function rebuildIndex() {
    vocabById = new Map();
    vocabDB.forEach((w) => vocabById.set(String(w.id), w));
    hsExtraDB.forEach((w) => vocabById.set(String(w.id), w));
  }

  // Daily inactivity decay: Boss reclaims 1 conquered town per skipped calendar day!
  let decayNoticeMsg = "";
  function evaluateDailyDecay() {
    const today = todayDateStr();
    if (!progress.lastChallengeDate) return;
    if (progress.lastDecayCheckedDate === today) return;

    const gap = diffCalendarDays(progress.lastChallengeDate, today);
    if (gap >= 2) {
      const missed = gap - 1;
      const lostNames = [];
      for (let i = 0; i < missed && progress.conqueredThemes.length > 0; i++) {
        const lostTheme = progress.conqueredThemes.pop();
        const node = MAP_TOWNS_JH.find((t) => t.theme === lostTheme);
        lostNames.push(node ? node.name : lostTheme);
      }
      progress.streakDays = 0;
      progress.lastDecayCheckedDate = today;
      if (lostNames.length) {
        decayNoticeMsg = `⏳ 你已有 ${missed} 天未出征，紅方魔王趁虛而入奪回 ${lostNames.length} 座我方城鎮（${lostNames.join("、")}）！快來討伐奪回領土！`;
      }
      saveProgress();
    } else {
      progress.lastDecayCheckedDate = today;
      saveProgress();
    }
  }

  function recordDailyCheckIn() {
    const today = todayDateStr();
    if (progress.lastChallengeDate === today) return;
    const gap = diffCalendarDays(progress.lastChallengeDate, today);
    progress.streakDays = gap === 1 ? (progress.streakDays || 0) + 1 : 1;
    progress.lastChallengeDate = today;
    progress.lastDecayCheckedDate = today;
    decayNoticeMsg = "";
    if (progress.streakDays >= 3) unlockBadge("streak_3");
  }

  function xpToLevel(xp) {
    let lvl = 1; let rem = xp;
    while (rem >= lvl * 180 + 20) { rem -= lvl * 180 + 20; lvl++; }
    return { lvl, into: rem, needed: lvl * 180 + 20 };
  }

  function getRank(lvl) {
    let r = RANKS[0];
    for (const c of RANKS) if (lvl >= c.lvl) r = c;
    return r;
  }

  function addXP(amount) {
    if (amount <= 0) return;
    const before = xpToLevel(progress.xp).lvl;
    progress.xp += amount;
    const after = xpToLevel(progress.xp).lvl;
    if (after > before) { showToast(`🎉 升級啦！目前等級 Lv.${after}！`, "badge"); SFX.badge(); }
  }

  function unlockBadge(id) {
    if (progress.badges.includes(id)) return false;
    const b = BADGES.find((x) => x.id === id);
    if (!b) return false;
    progress.badges.push(id);
    showToast(`🏅 解鎖成就：${b.ico} ${b.name}`, "badge");
    SFX.badge();
    return true;
  }

  function checkAutoBadges() {
    const jhDone = progress.conqueredThemes || [];
    const hsDone = progress.conqueredHS || [];
    if (jhDone.length >= 1) unlockBadge("first_town");
    if (jhDone.length >= 7) unlockBadge("half_continent");
    if (jhDone.length >= 14) unlockBadge("all_jh_towns");
    if (progress.graduatedCount >= 1 && Object.keys(progress.wrongBank).length === 0) unlockBadge("citadel_pure");
    if (hsDone.length >= 1) unlockBadge("hs_first");
    if (hsDone.length >= 16) unlockBadge("hs_master");
    if ((progress.hsGraduatedCount || 0) >= 1 && Object.keys(progress.hsWrongBank).length === 0) unlockBadge("hs_citadel_pure");
    if (progress.bestCombo >= 10) unlockBadge("combo_10");
    if (progress.graduatedCount >= 1) unlockBadge("wrong_killer");
    if (progress.graduatedCount >= 5) unlockBadge("wrong_killer_5");
    if (progress.streakDays >= 3) unlockBadge("streak_3");
    if (progress.battlesCompleted >= 1) unlockBadge("battle_first");
  }

  function markMastered(wordId) {
    const k = String(wordId);
    if (!progress.masteredIds.includes(k)) progress.masteredIds.push(k);
  }

  function getWrongBankForWord(wordId) {
    const w = vocabById.get(String(wordId));
    return isHsWord(w) ? progress.hsWrongBank : progress.wrongBank;
  }

  function getWrongBankByRealm(realm) {
    return realm === "hs" ? progress.hsWrongBank : progress.wrongBank;
  }

  function recordMistake(wordId, sourceTag = "單人") {
    const k = String(wordId);
    const bank = getWrongBankForWord(k);
    const cur = bank[k] || { wrongCount: 0, streak: 0 };
    cur.wrongCount += 1; cur.streak = 0; cur.lastSeen = Date.now(); cur.source = sourceTag;
    bank[k] = cur;
  }

  function recordCorrectForWrongBank(wordId) {
    const k = String(wordId);
    const isHS = isHsWord(vocabById.get(k));
    const bank = isHS ? progress.hsWrongBank : progress.wrongBank;
    if (!bank[k]) return { inBank: false, streak: 0, graduated: false, isHS };
    bank[k].streak += 1;
    bank[k].lastSeen = Date.now();
    const st = bank[k].streak;
    if (st >= 3) {
      delete bank[k];
      progress.graduatedCount += 1;
      if (isHS) progress.hsGraduatedCount = (progress.hsGraduatedCount || 0) + 1;
      markMastered(wordId);
      return { inBank: true, streak: 3, graduated: true, isHS };
    }
    return { inBank: true, streak: st, graduated: false, isHS };
  }

  // ---------- Compact Error Review Helpers (Single, 2P & Cross-Device) ----------
  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function formatQuestionPlain(q) {
    if (!q || !q.target) return "";
    if (q.qType === "cloze" && q.clozeHtml) {
      return q.clozeHtml.replace(/<span[^>]*class="cloze-blank"[^>]*>.*?<\/span>/gi, "____").replace(/<[^>]+>/g, "").trim();
    }
    if (q.qType === "context_meaning" && q.target.example_en) {
      return `${q.target.example_en}（問 ${q.target.word} 詞義）`;
    }
    if (q.qType === "zh_to_en") return `🀄 看中選英：「${q.target.zh}」`;
    if (q.qType === "en_to_zh") return `🔤 看英選中：${q.target.word}`;
    if (q.qType === "img_to_en") return `🖼️ 看圖選英（${q.target.zh}）`;
    if (q.qType === "en_to_img") return `🖼️ 看英選圖：${q.target.word}`;
    return `${q.qTypeLabel}：${q.target.word}`;
  }

  function buildErrorRecord(q, chosenIdx, playerTag = "") {
    const chosenOpt = chosenIdx >= 0 && q.options[chosenIdx] ? q.options[chosenIdx] : null;
    const correctOpt = q.options[q.correctIdx];
    const fmtOpt = (opt) => {
      if (!opt) return "⏰ 未作答（超時）";
      if (opt.image) return opt.word || opt.label || "圖片選項";
      return opt.label || "";
    };
    return {
      word: q.target,
      promptText: formatQuestionPlain(q),
      chosenLabel: fmtOpt(chosenOpt),
      correctLabel: fmtOpt(correctOpt),
      playerTag,
    };
  }

  function renderErrorCardHtml(rec, idx, prefix) {
    const w = rec.word;
    const realmTag = isHsWord(w) ? `<span class="pill pill-theme" style="font-size:0.7rem;padding:1px 6px;">🌌 星界</span>` : "";
    const knowHint = window.VocabLab && typeof window.VocabLab.getMiniKnowledgeHtml === "function"
      ? window.VocabLab.getMiniKnowledgeHtml(w.word)
      : "";
    return `
      <div class="err-review-card">
        <div class="err-rc-top">
          <div>
            ${realmTag}
            <span class="err-rc-word">${escapeHtml(w.word)}</span>
            <span class="muted-text">(${escapeHtml(w.pos)})</span>
            <span class="err-rc-zh">${escapeHtml(w.zh)}</span>
          </div>
          <button class="btn btn-ghost btn-xs" data-speak-err="${prefix}-${idx}" type="button">🔊</button>
        </div>
        <div class="err-rc-q">題目：${escapeHtml(rec.promptText)}</div>
        <div class="err-rc-compare">
          <span class="err-rc-wrong">❌ 你選：${escapeHtml(rec.chosenLabel)}</span>
          <span class="muted-text">VS</span>
          <span class="err-rc-right">✅ 正解：${escapeHtml(rec.correctLabel)}</span>
        </div>
        ${knowHint}
      </div>`;
  }

  function renderSingleErrorSummary(containerEl, wrongRecords) {
    if (!wrongRecords.length) {
      containerEl.innerHTML = `<div class="err-perfect-box">🎉 本場零失誤！全題精準擊殺，沒有任何錯題！</div>`;
      return;
    }
    const hasHS = wrongRecords.some((r) => isHsWord(r.word));
    const hasJH = wrongRecords.some((r) => !isHsWord(r.word));
    const destText = hasHS && hasJH ? "國中＆星界錯題黑堡" : hasHS ? "星界錯題黑堡" : "國中錯題黑堡";
    containerEl.innerHTML = `
      <div class="err-summary-head">
        <h4>📌 本場錯題復盤（共 ${wrongRecords.length} 題）</h4>
        <span class="err-auto-tag">⚔️ 已自動收錄至「${destText}」</span>
      </div>
      ${wrongRecords.map((r, i) => renderErrorCardHtml(r, i, "sp")).join("")}`;
    containerEl.querySelectorAll("[data-speak-err]").forEach((btn) => {
      const idx = parseInt(btn.dataset.speakErr.split("-")[1], 10);
      btn.addEventListener("click", () => speakText(wrongRecords[idx].word.example_en || wrongRecords[idx].word.word));
    });
  }

  function renderTwoPlayerErrorSummary(containerEl, p1Name, p1Wrong, p2Name, p2Wrong) {
    const total = p1Wrong.length + p2Wrong.length;
    if (total === 0) {
      containerEl.innerHTML = `<div class="err-perfect-box">🎉 本場雙方零失誤！兩位龍騎士都太強啦！</div>`;
      return;
    }
    containerEl.innerHTML = `
      <div class="err-summary-head">
        <h4>📌 雙方錯題復盤（共 ${total} 題）</h4>
        <span class="err-auto-tag">⚔️ 答錯單字已依國中／高中自動分流至對應「錯題黑堡」</span>
      </div>
      <div class="br-wrong-columns">
        <div class="br-wrong-col p1">
          <h4>🔥 ${escapeHtml(p1Name)} 錯題（${p1Wrong.length} 題）</h4>
          ${p1Wrong.length ? p1Wrong.map((r, i) => renderErrorCardHtml(r, i, "p1")).join("") : `<div class="err-perfect-box">✨ 零失誤！</div>`}
        </div>
        <div class="br-wrong-col p2">
          <h4>⚡ ${escapeHtml(p2Name)} 錯題（${p2Wrong.length} 題）</h4>
          ${p2Wrong.length ? p2Wrong.map((r, i) => renderErrorCardHtml(r, i, "p2")).join("") : `<div class="err-perfect-box">✨ 零失誤！</div>`}
        </div>
      </div>`;
    containerEl.querySelectorAll("[data-speak-err]").forEach((btn) => {
      const [who, iStr] = btn.dataset.speakErr.split("-");
      const rec = (who === "p1" ? p1Wrong : p2Wrong)[parseInt(iStr, 10)];
      if (rec) btn.addEventListener("click", () => speakText(rec.word.example_en || rec.word.word));
    });
  }

  function showToast(msg, kind = "") {
    const box = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast " + kind;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.25s"; setTimeout(() => el.remove(), 260); }, 2900);
  }

  // ---------- Navigation & Pixel Territory Map State ----------
  let currentView = "ladder";
  let ladderSubView = "hub"; // hub | flashcards | boss | wrong_drill | result
  let mapRealm = "jh";       // 'jh' (14 themes + wrong citadel) | 'hs' (16 themes + HS wrong citadel)
  let selectedNodeId = "t1";
  let selectedHsLevel = "all"; // 'all' | '1-3' | '4' | '5-6'
  let territoryMap = null;

  function ensureTerritoryMap() {
    if (!territoryMap && typeof window.PixelTerritoryMap === "function") {
      const cvs = document.getElementById("territory-map-canvas");
      if (cvs) territoryMap = new window.PixelTerritoryMap(cvs);
    }
    return territoryMap;
  }

  function switchView(viewName) {
    stopWrongTimer();
    stopBossBattleLoop();
    stopBattleLoop();
    if (viewName !== "ladder" && territoryMap) territoryMap.stop();
    if (currentView === "royale" && viewName !== "royale" && window.RoyaleLadder?.onLeaveView) {
      window.RoyaleLadder.onLeaveView();
    }
    if (currentView === "battle" && viewName !== "battle" && window.NetMultiplayer?.onLeaveBattleView) {
      window.NetMultiplayer.onLeaveBattleView();
    }
    currentView = viewName;

    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById("view-" + viewName)?.classList.add("active");
    document.querySelectorAll(".nav-tab").forEach((t) => t.classList.toggle("active", t.dataset.view === viewName));

    if (viewName === "ladder") { showLadderSubView("hub"); renderMapHub(); }
    else if (viewName === "battle") { showBattlePanel("setup"); updateBattleScopeUI(); window.NetMultiplayer?.onEnterBattleView?.(); }
    else if (viewName === "royale") { window.RoyaleLadder?.onEnterView?.(); }
    else if (viewName === "lab") { window.VocabLab?.onEnterView?.(); }
    else if (viewName === "manager") { renderManagerTable(); }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showLadderSubView(which) {
    ladderSubView = which;
    document.getElementById("ladder-hub").classList.toggle("hidden", which !== "hub");
    document.getElementById("ladder-flashcards").classList.toggle("hidden", which !== "flashcards");
    document.getElementById("boss-play").classList.toggle("hidden", which !== "boss");
    document.getElementById("ladder-play").classList.toggle("hidden", which !== "wrong_drill");
    document.getElementById("ladder-result").classList.toggle("hidden", which !== "result");
    if (which !== "hub" && territoryMap) territoryMap.stop();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function populateSelects() {
    const floorOpts = [
      `<option value="all">全部詞庫（國中 2,005 ＋ 高中 4,162）</option>`,
      `<optgroup label="📘 國中 14 主題城鎮">`,
      ...MAP_TOWNS_JH.filter((t) => !t.isWrongCitadel).map((t) => `<option value="theme:${t.theme}">${t.icon} ${t.name}（${t.theme}）</option>`),
      `</optgroup>`,
      `<optgroup label="🎚️ 高中 Level 1–6 分級">`,
      ...[1, 2, 3, 4, 5, 6].map((lv) => {
        const cnt = hsExtraDB.filter((w) => Number(w.hs_level) === lv).length;
        return `<option value="hslv:${lv}">🌌 高中 Level ${lv}（${cnt} 字）</option>`;
      }),
      `</optgroup>`,
      `<optgroup label="🏰 高中 16 主題星界城鎮">`,
      ...MAP_TOWNS_HS.filter((t) => !t.isWrongCitadel).map((t) => `<option value="hstheme:${t.theme}">${t.icon} ${t.name}（${t.theme}）</option>`),
      `</optgroup>`,
    ].join("");
    ["fc-floor", "mgr-floor"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = floorOpts;
    });

    const themeOpts = [
      `<option value="all">全部主題（國中 14 ＋ 高中 16）</option>`,
      `<optgroup label="📘 國中 14 主題">`,
      ...THEMES.map((t) => `<option value="jh:${t.name}">${t.icon} ${t.name}</option>`),
      `</optgroup>`,
      `<optgroup label="🌌 高中 16 主題">`,
      ...HS_THEMES.map((t) => `<option value="hs:${t.name}">${t.icon} ${t.name}（${t.townName}）</option>`),
      `</optgroup>`,
    ].join("");
    ["fc-theme", "mgr-theme"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = themeOpts;
    });

    const wfTheme = document.getElementById("wf-theme");
    if (wfTheme) wfTheme.innerHTML = THEMES.map((t) => `<option value="${t.name}">${t.icon} ${t.name}</option>`).join("");
  }

  function renderHeaderStats() {
    const { lvl } = xpToLevel(progress.xp);
    const jhWrongCnt = Object.keys(progress.wrongBank).length;
    const hsWrongCnt = Object.keys(progress.hsWrongBank).length;
    const jhBlue = progress.conqueredThemes.length + (jhWrongCnt === 0 ? 1 : 0);
    const hsBlue = progress.conqueredHS.length + (hsWrongCnt === 0 ? 1 : 0);
    document.getElementById("hdr-floor").textContent = mapRealm === "hs"
      ? `${hsBlue} / 17 星界`
      : `${jhBlue} / 15 領土`;
    document.getElementById("hdr-level").textContent = lvl;
    document.getElementById("hdr-xp").textContent = progress.xp;
    document.getElementById("btn-sound-toggle").textContent = soundEnabled ? "🔊" : "🔇";
  }

  // ---------- Render Unified 16-bit Pixel Territory World Map Hub (v7) ----------
  function renderMapHub() {
    renderHeaderStats();
    const { lvl, into, needed } = xpToLevel(progress.xp);
    const rank = getRank(lvl);
    const masteredSet = new Set(progress.masteredIds);
    const wrongCount = Object.keys(progress.wrongBank).length;
    const hsWrongCount = Object.keys(progress.hsWrongBank).length;
    const today = todayDateStr();
    const checkedToday = progress.lastChallengeDate === today;

    const decayEl = document.getElementById("decay-banner");
    if (decayNoticeMsg) {
      document.getElementById("decay-banner-text").textContent = decayNoticeMsg;
      decayEl.classList.remove("hidden");
    } else decayEl.classList.add("hidden");

    const isHS = mapRealm === "hs";
    const activeNodesRaw = isHS ? MAP_TOWNS_HS : MAP_TOWNS_JH;
    if (!activeNodesRaw.some((n) => n.id === selectedNodeId)) {
      selectedNodeId = activeNodesRaw[0].id;
    }

    // Build real-time faction ownership for every node on current map
    const mapNodes = activeNodesRaw.map((n) => {
      let conquered = false;
      if (n.isWrongCitadel) conquered = (n.isHS ? hsWrongCount : wrongCount) === 0;
      else if (n.isHS) conquered = progress.conqueredHS.includes(n.id);
      else conquered = progress.conqueredThemes.includes(n.theme);
      return { ...n, conquered };
    });

    const totalTerr = mapNodes.length;
    const blueCnt = mapNodes.filter((n) => n.conquered).length;
    const redCnt = totalTerr - blueCnt;
    const bluePct = Math.round((blueCnt / totalTerr) * 100);
    const hsBlueTotal = progress.conqueredHS.length + (hsWrongCount === 0 ? 1 : 0);

    // 1. Update Top Territory Bar & Realm Toggle Button
    document.getElementById("ter-player-cnt").textContent = `${blueCnt} / ${totalTerr}`;
    document.getElementById("ter-boss-cnt").textContent = `${redCnt} / ${totalTerr}`;
    document.getElementById("ter-realm-title").textContent = isHS
      ? `🌌 星界高中 16 鎮 ＋ 星界錯題黑堡（${hsExtraDB.length.toLocaleString()} 字 · Lv1–Lv6）`
      : `🗺️ 國中 14 主題城鎮 ＋ 錯題黑堡（${vocabDB.length.toLocaleString()} 字）`;
    document.getElementById("ter-blue-fill").style.width = `${bluePct}%`;
    document.getElementById("ter-red-fill").style.width = `${100 - bluePct}%`;
    document.getElementById("ter-seam").style.left = `${Math.max(4, Math.min(96, bluePct))}%`;

    const realmBtn = document.getElementById("btn-toggle-realm");
    realmBtn.classList.toggle("is-hs", isHS);
    realmBtn.textContent = isHS
      ? "🗺️ 返回國中 14+1 鎮大地圖"
      : `🌌 切換星界高中 16+1 鎮 (${hsBlueTotal}/17)`;

    // Dynamic Boss Strength indicator
    const bossSpec = getDynamicBossSpec(progress.conqueredThemes.length, isHS, progress.conqueredHS.length);
    document.getElementById("map-boss-tier-badge").textContent =
      `👿 ${bossSpec.bossName} Lv.${bossSpec.tier}${bossSpec.hasGuard ? " · 🛡️格擋覺醒" : ""}`;

    // 2. Render 16-bit Pixel Territory Canvas + Interactive Overlay Pins
    const mapEngine = ensureTerritoryMap();
    if (mapEngine) {
      mapEngine.setState({ mode: mapRealm, nodes: mapNodes, selectedId: selectedNodeId });
      mapEngine.start();
    }

    const pinsLayer = document.getElementById("map-pins-layer");
    pinsLayer.innerHTML = mapNodes.map((n) => {
      const selCls = n.id === selectedNodeId ? "is-selected" : "";
      const facCls = n.conquered ? "is-blue" : "is-red";
      const citCls = n.isWrongCitadel ? "is-wrong-citadel" : "";
      const cCnt = n.isHS ? hsWrongCount : wrongCount;
      const badgeHtml = n.isWrongCitadel
        ? (cCnt > 0 ? `<span class="map-pin-badge">${cCnt}</span>` : `<span class="map-pin-badge">清</span>`)
        : "";
      return `
        <button class="map-pin-btn ${facCls} ${citCls} ${selCls}" data-node-id="${n.id}"
          style="left:${n.xPct}%;top:${n.yPct}%;" type="button"
          title="${n.name}${n.theme ? `（${n.theme}）` : ""}｜${n.conquered ? "我方佔領" : "魔王紅方佔領"}">
          <span class="map-pin-hit" aria-hidden="true"></span>
          <span class="map-pin-label"><span class="pin-ico">${n.icon}</span>${n.name}${badgeHtml}</span>
        </button>`;
    }).join("");

    pinsLayer.querySelectorAll("[data-node-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedNodeId = btn.dataset.nodeId;
        renderMapHub();
      });
      btn.addEventListener("mouseenter", () => { if (mapEngine) mapEngine.setHover(btn.dataset.nodeId); });
      btn.addEventListener("mouseleave", () => { if (mapEngine) mapEngine.setHover(null); });
    });

    // 3. Render Selected Town Focus Dock
    const focusNode = mapNodes.find((n) => n.id === selectedNodeId) || mapNodes[0];
    const facPill = document.getElementById("mfd-faction-pill");
    const townNameEl = document.getElementById("mfd-town-name");
    const metaEl = document.getElementById("mfd-meta-tag");
    const descEl = document.getElementById("mfd-desc");
    const hsLvRow = document.getElementById("mfd-hs-level-row");
    const fightBtn = document.getElementById("btn-start-ladder");
    const fcBtn = document.getElementById("btn-open-fc");

    facPill.className = `mfd-faction-pill ${focusNode.conquered ? "blue" : "red"}`;
    if (hsLvRow) hsLvRow.classList.toggle("hidden", !focusNode.isHS || !!focusNode.isWrongCitadel);

    if (focusNode.isWrongCitadel) {
      const citIsHS = !!focusNode.isHS;
      const cCount = citIsHS ? hsWrongCount : wrongCount;
      const citLabel = citIsHS ? "🌌 星界錯題黑堡" : "⚔️ 錯題黑堡";
      const scopeHint = citIsHS ? "自動收錄高中星界單人・雙人・混戰答錯單字" : "自動收錄國中單人・雙人・混戰答錯單字";
      facPill.textContent = focusNode.conquered ? "🔵 我方淨化佔領" : "🔴 魔王紅方盤據";
      townNameEl.textContent = `${citLabel}（${scopeHint}）`;
      metaEl.textContent = cCount > 0 ? `尚有 ${cCount} 個待清剿錯題` : `錯題已全數清空 ✨`;
      descEl.textContent = cCount > 0
        ? `在${citLabel}特訓中，將每個錯題連續答對 3 次即可自動畢業；全部清空後黑堡立刻翻轉為我方藍色領土！`
        : `目前零錯題，${citLabel}由我方藍旗守護中！去攻打其他紅方城鎮吧！`;
      fightBtn.textContent = cCount > 0 ? `⚔️ 清剿${citIsHS ? "星界" : ""}黑堡 (${cCount} 題)` : `✨ 黑堡已淨化`;
      fightBtn.disabled = cCount === 0;
      fcBtn.textContent = citIsHS ? "🃏 複習高中錯題字卡" : "🃏 複習國中錯題字卡";
    } else if (focusNode.isHS) {
      fightBtn.disabled = false;
      const townAll = hsExtraDB.filter((w) => w.theme === focusNode.theme);
      const c13 = townAll.filter((w) => matchesHsLevelFilter(w, "1-3")).length;
      const c4 = townAll.filter((w) => matchesHsLevelFilter(w, "4")).length;
      const c56 = townAll.filter((w) => matchesHsLevelFilter(w, "5-6")).length;

      if (hsLvRow) {
        const chipLabels = {
          all: `全部 Lv1–6 (${townAll.length})`,
          "1-3": `基礎 Lv1–3 (${c13})`,
          "4": `核心 Lv4 (${c4})`,
          "5-6": `進階 Lv5–6 (${c56})`,
        };
        hsLvRow.querySelectorAll(".hs-lv-chip").forEach((chip) => {
          const v = chip.dataset.hslv;
          chip.classList.toggle("active", v === selectedHsLevel);
          if (chipLabels[v]) chip.textContent = chipLabels[v];
        });
      }

      const pool = townAll.filter((w) => matchesHsLevelFilter(w, selectedHsLevel));
      const activePool = pool.length >= 4 ? pool : townAll;
      const done = activePool.filter((w) => masteredSet.has(String(w.id))).length;
      const pct = activePool.length ? Math.round((done / activePool.length) * 100) : 0;
      const imgCnt = activePool.filter((w) => !!w.image_file).length;
      const bSpec = getDynamicBossSpec(progress.conqueredThemes.length, true, progress.conqueredHS.length);
      const lvTag = selectedHsLevel === "all" ? "全 Lv1–6" : `Lv${selectedHsLevel}`;

      facPill.textContent = focusNode.conquered ? "🔵 星界已佔領（可重戰）" : "🔴 星界魔王盤據";
      townNameEl.textContent = `${focusNode.icon} ${focusNode.name}（${focusNode.theme}）`;
      metaEl.textContent = `${activePool.length} 字 (${lvTag}) · 🖼️${imgCnt} 圖 · 掌握 ${pct}%`;
      descEl.textContent = `駐守魔王：${bSpec.bossName}（HP ${bSpec.bossHp} · 100% 純英克漏＋意象插圖 · 🛡️具拉鋸格擋）｜勝出即插旗翻藍，點上方按鈕可切換出戰級別！`;
      fightBtn.textContent = focusNode.conquered ? `⚔️ 重戰 ${focusNode.name}` : `⚔️ 討伐 ${focusNode.name}`;
      fcBtn.textContent = "🃏 本鎮單字卡";
    } else {
      fightBtn.disabled = false;
      const pool = vocabDB.filter((w) => w.theme === focusNode.theme);
      const done = pool.filter((w) => masteredSet.has(String(w.id))).length;
      const pct = pool.length ? Math.round((done / pool.length) * 100) : 0;
      const imgCnt = pool.filter((w) => !!w.image_file).length;
      const bSpec = getDynamicBossSpec(progress.conqueredThemes.length, false, 0);

      facPill.textContent = focusNode.conquered ? "🔵 我方佔領（可重戰）" : "🔴 魔王紅方佔領";
      townNameEl.textContent = `${focusNode.icon} ${focusNode.name}（${focusNode.theme}）`;
      metaEl.textContent = `${pool.length} 字 · 🖼️${imgCnt} 圖 · 掌握 ${pct}%`;
      descEl.textContent = `駐守魔王：${bSpec.bossName}（HP ${bSpec.bossHp} · 克漏字 ${Math.round(bSpec.clozeRatio * 100)}%${bSpec.hasGuard ? " · 🛡️具拉鋸格擋" : ""}）｜勝出即插旗翻藍，戰敗不影響已佔領領土！`;
      fightBtn.textContent = focusNode.conquered ? `⚔️ 重戰 ${focusNode.name}` : `⚔️ 討伐 ${focusNode.name}`;
      fcBtn.textContent = "🃏 本鎮單字卡";
    }

    // 4. Bottom Compact Stats Strip & Insights Drawer
    document.getElementById("stat-conquered").textContent = `${progress.conqueredThemes.length} / 14`;
    document.getElementById("stat-hs-conquered").textContent = `${progress.conqueredHS.length} / 16`;
    const activeWrongCnt = isHS ? hsWrongCount : wrongCount;
    const totalWrongCnt = wrongCount + hsWrongCount;
    document.getElementById("stat-wrong-citadel").textContent = totalWrongCnt > 0
      ? `國${wrongCount} / 高${hsWrongCount} 🔴`
      : `雙堡淨化 🔵`;
    document.getElementById("stat-mastered").textContent = masteredSet.size;
    document.getElementById("stat-streak-days").textContent = `${progress.streakDays || 0} 天`;
    document.getElementById("stat-badges").textContent = `${progress.badges.length}/${BADGES.length}`;

    document.getElementById("hub-wrong-count").textContent = wrongCount;
    const hsHubCntEl = document.getElementById("hub-hs-wrong-count");
    if (hsHubCntEl) hsHubCntEl.textContent = hsWrongCount;
    const checkChip = document.getElementById("chip-checkin");
    checkChip.textContent = checkedToday ? "✅ 今日已出征保級" : "⚠️ 今日尚未出征（缺席 1 天將失守 1 鎮）";
    checkChip.className = "pill " + (checkedToday ? "pill-green" : "pill-orange");

    document.getElementById("profile-avatar").textContent = rank.avatar;
    document.getElementById("profile-rank-name").textContent = rank.name;
    document.getElementById("profile-level").textContent = lvl;
    document.getElementById("profile-xp-fill").style.width = `${Math.round((into / needed) * 100)}%`;
    document.getElementById("profile-xp-caption").textContent = `${into} / ${needed} XP 升至 Lv.${lvl + 1}`;

    renderWrongBookPanel();
    renderThemesAndBadges(masteredSet);
  }

  function renderWrongBookPanel() {
    const jhKeys = Object.keys(progress.wrongBank);
    const hsKeys = Object.keys(progress.hsWrongBank);
    const sumEl = document.getElementById("wrong-book-summary");
    const listEl = document.getElementById("wrong-book-list");
    if (!jhKeys.length && !hsKeys.length) {
      sumEl.textContent = "目前國中＆星界錯題黑堡皆已清空！";
      listEl.innerHTML = `<span class="muted-text">單人討伐、雙人對戰或 40 人混戰答錯的單字會依國中／高中自動分流收錄，連續答對 3 次即自動畢業移出。</span>`;
      return;
    }
    sumEl.textContent = `國中黑堡 ${jhKeys.length} 題 · 星界高中黑堡 ${hsKeys.length} 題（累計已畢業 ${progress.graduatedCount} 字）`;
    const renderChips = (keys, bank, badge) => keys.map((id) => {
      const w = vocabById.get(id);
      if (!w) return "";
      const st = bank[id].streak || 0;
      return `<span class="wrong-chip">${badge}${escapeHtml(w.word)}（${escapeHtml(w.zh)}）<span class="streak-dots">連對 ${st}/3</span></span>`;
    }).join("");
    listEl.innerHTML = renderChips(jhKeys, progress.wrongBank, "📘 ") + renderChips(hsKeys, progress.hsWrongBank, "🌌 ");
  }

  function renderThemesAndBadges(masteredSet) {
    document.getElementById("themes-grid").innerHTML = THEMES.map((t) => {
      const words = vocabDB.filter((w) => w.theme === t.name);
      const basic = words.filter((w) => w.tier === "初階");
      const adv = words.filter((w) => w.tier === "進階");
      const bDone = basic.filter((w) => masteredSet.has(String(w.id))).length;
      const aDone = adv.filter((w) => masteredSet.has(String(w.id))).length;
      const bPct = basic.length ? Math.round((bDone / basic.length) * 100) : 0;
      const aPct = adv.length ? Math.round((aDone / adv.length) * 100) : 0;
      return `
        <div class="theme-card">
          <div class="theme-head"><div class="theme-icon">${t.icon}</div><div><div class="theme-name">${t.name}</div><div class="theme-count">${words.length} 字</div></div></div>
          <div>
            <div class="tbar-meta"><span>初階常考</span><span>${bDone}/${basic.length} (${bPct}%)</span></div>
            <div class="tbar-track"><div class="tbar-fill-basic" style="width:${bPct}%"></div></div>
            <div class="tbar-meta"><span>進階字彙</span><span>${aDone}/${adv.length} (${aPct}%)</span></div>
            <div class="tbar-track"><div class="tbar-fill-adv" style="width:${aPct}%"></div></div>
          </div>
        </div>`;
    }).join("");

    document.getElementById("badges-grid").innerHTML = BADGES.map((b) => {
      const unlocked = progress.badges.includes(b.id);
      return `<div class="badge-card ${unlocked ? "unlocked" : ""}"><div class="badge-ico">${b.ico}</div><div class="badge-info"><strong>${b.name} ${unlocked ? "✓" : ""}</strong><small>${b.desc}</small></div></div>`;
    }).join("");
  }

  // ---------- Flashcards Subview (Includes 255 Light Illustrations + Knowledge Lab Links!) ----------
  let fcDeck = [];
  let fcIdx = 0;

  function matchesFloorFilter(w, fl) {
    if (!fl || fl === "all") return true;
    if (fl.startsWith("theme:")) return !isHsWord(w) && w.theme === fl.slice(6);
    if (fl.startsWith("hslv:")) return isHsWord(w) && String(w.hs_level) === fl.slice(5);
    if (fl.startsWith("hstheme:")) return isHsWord(w) && w.theme === fl.slice(8);
    return String(w.floor) === fl;
  }

  function matchesThemeFilter(w, theme) {
    if (!theme || theme === "all") return true;
    if (theme.startsWith("jh:")) return !isHsWord(w) && w.theme === theme.slice(3);
    if (theme.startsWith("hs:")) return isHsWord(w) && w.theme === theme.slice(3);
    return w.theme === theme;
  }

  function refreshFlashcardDeck() {
    const fl = document.getElementById("fc-floor").value;
    const theme = document.getElementById("fc-theme").value;
    const filter = document.getElementById("fc-filter").value;
    const q = document.getElementById("fc-search").value.trim().toLowerCase();

    const allWords = [...vocabDB, ...hsExtraDB];
    let list = allWords.filter((w) => matchesFloorFilter(w, fl) && matchesThemeFilter(w, theme));
    if (filter === "images_only") list = list.filter((w) => !!w.image_file);
    else if (filter === "curated_only") list = list.filter((w) => w.example_source === "精修");
    else if (filter === "wrong_only") list = list.filter((w) => !!progress.wrongBank[String(w.id)]);
    else if (filter === "hs_wrong_only") list = list.filter((w) => !!progress.hsWrongBank[String(w.id)]);
    else if (filter === "all_wrong") list = list.filter((w) => !!progress.wrongBank[String(w.id)] || !!progress.hsWrongBank[String(w.id)]);
    if (q) list = list.filter((w) => w.word.toLowerCase().includes(q) || w.zh.toLowerCase().includes(q));

    if (filter === "priority") {
      list.sort((a, b) => {
        const sA = (a.image_file ? 1000 : 0) + (a.example_source === "精修" ? 200 : 0) + (a.exam_freq || 0);
        const sB = (b.image_file ? 1000 : 0) + (b.example_source === "精修" ? 200 : 0) + (b.exam_freq || 0);
        return sB - sA;
      });
    } else {
      list.sort((a, b) => (a.floor - b.floor) || ((b.exam_freq || 0) - (a.exam_freq || 0)));
    }
    fcDeck = list;
    fcIdx = 0;
    renderCurrentFlashcard();
  }

  function renderCurrentFlashcard() {
    document.getElementById("fc-card").classList.remove("flipped");
    const knowEl = document.getElementById("fc-knowledge-panel");
    if (!fcDeck.length) {
      document.getElementById("fc-counter").textContent = "0 / 0";
      document.getElementById("fc-word").textContent = "找不到符合的單字";
      document.getElementById("fc-pos").textContent = "請切換城鎮或篩選條件";
      document.getElementById("fc-visual-box").classList.add("no-img");
      if (knowEl) { knowEl.innerHTML = ""; knowEl.classList.add("hidden"); }
      return;
    }
    const w = fcDeck[fcIdx];
    const mastered = progress.masteredIds.includes(String(w.id));
    const wrongInfo = getWrongBankForWord(w.id)[String(w.id)];
    const hsFlag = isHsWord(w);
    const townNode = hsFlag
      ? MAP_TOWNS_HS.find((t) => t.theme === w.theme)
      : MAP_TOWNS_JH.find((t) => t.theme === w.theme);
    const badgeLabel = townNode ? `${townNode.icon} ${townNode.name}` : (w.theme || "單字");
    const shortCode = hsFlag ? `高中 Lv.${w.hs_level}` : (townNode ? townNode.name : (w.theme || "單字"));

    document.getElementById("fc-counter").textContent = `${fcIdx + 1} / ${fcDeck.length}`;
    document.getElementById("fc-floor-badge").textContent = badgeLabel;
    document.getElementById("fc-theme-badge").textContent = w.theme;
    document.getElementById("fc-freq-badge").textContent = hsFlag ? `高中 Level ${w.hs_level}` : w.exam_freq > 0 ? `近10年會考 ${w.exam_freq} 次` : "國中進階字";

    const vBox = document.getElementById("fc-visual-box");
    const imgEl = document.getElementById("fc-img");
    if (w.image_file) { imgEl.src = resolveImageUrl(w.image_file); imgEl.alt = w.word; vBox.classList.remove("no-img"); }
    else vBox.classList.add("no-img");

    document.getElementById("fc-word").textContent = w.word;
    document.getElementById("fc-pos").textContent = w.pos || "";

    document.getElementById("fc-back-floor").textContent = shortCode;
    document.getElementById("fc-back-word-mini").textContent = `${w.word} (${w.pos || ""})`;
    const mPill = document.getElementById("fc-mastery-pill");
    if (wrongInfo) { mPill.textContent = `${hsFlag ? "星界" : ""}錯題庫 (${wrongInfo.streak}/3)`; mPill.className = "pill pill-red"; }
    else if (mastered) { mPill.textContent = "已熟悉 ✓"; mPill.className = "pill pill-green"; }
    else { mPill.textContent = "學習中"; mPill.className = "pill pill-muted"; }

    document.getElementById("fc-zh").textContent = w.zh;
    const collEl = document.getElementById("fc-collocation");
    if (w.collocation) { collEl.textContent = "💡 常見搭配：" + w.collocation; collEl.classList.remove("hidden"); }
    else collEl.classList.add("hidden");

    const exBox = document.getElementById("fc-example-box");
    if (w.example_en) {
      exBox.classList.remove("hidden");
      document.getElementById("fc-example-en").textContent = w.example_en;
      document.getElementById("fc-example-zh").textContent = w.example_zh || "（精選真實語境原句）";
    } else exBox.classList.add("hidden");

    // v7 Knowledge Enrichment panel (Synonyms / Confusables / HS Etymology)
    if (knowEl && window.VocabLab && typeof window.VocabLab.renderFlashcardKnowledge === "function") {
      window.VocabLab.renderFlashcardKnowledge(w, knowEl);
    }
  }

  function flipFlashcard() {
    if (!fcDeck.length) return;
    const flipped = document.getElementById("fc-card").classList.toggle("flipped");
    SFX.flip();
    if (flipped) { progress.cardsFlipped += 1; saveProgress(); }
  }

  // ---------- Question Builder (Zero Chinese Hints in Single Player + HS Image Assist!) ----------
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeRegExp(str) { return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function makeClozeSentence(word, sentence) {
    const base = word.split("/")[0].replace(/\([^)]*\)/g, "").trim().toLowerCase();
    const stem = base.length > 3 ? base.replace(/[ey]$/, "") : base;
    const extras = CLOZE_IRREGULARS[base] || [];
    const altParts = [`${escapeRegExp(base)}[a-z]{0,4}`, `${escapeRegExp(stem)}[a-z]{0,5}`, ...extras.map(escapeRegExp)];
    const rx = new RegExp(`(?<![a-z])(${altParts.join("|")})(?![a-z])`, "i");
    if (rx.test(sentence)) {
      return {
        html: sentence.replace(rx, `<span class="cloze-blank">______</span>`),
        highlighted: sentence.replace(rx, `<span class="highlight-word">$1</span>`),
        matched: true,
      };
    }
    return { html: sentence, highlighted: sentence, matched: false };
  }

  function pickDistractors(target, pool, count, requireImage = false, preferSamePos = false) {
    const cands = pool.filter(
      (w) => w.id !== target.id && w.zh !== target.zh && w.word.toLowerCase() !== target.word.toLowerCase() && (!requireImage || !!w.image_file)
    );
    const tPos = (target.pos || "").split("/")[0];
    const samePos = preferSamePos ? shuffle(cands.filter((w) => (w.pos || "").split("/")[0] === tPos)) : [];
    const sameTheme = shuffle(cands.filter((w) => w.theme === target.theme));
    const nearFloor = shuffle(cands.filter((w) => Math.abs((w.floor || 1) - (target.floor || 1)) <= 3));
    const rest = shuffle(cands);
    const merged = []; const seen = new Set();
    for (const grp of [samePos, sameTheme, nearFloor, rest]) {
      for (const item of grp) {
        if (!seen.has(item.id)) { seen.add(item.id); merged.push(item); }
        if (merged.length >= count) return merged;
      }
    }
    return merged.slice(0, count);
  }

  function buildQuestion(target, wantSentence, forceClozeOnly = false, poolOverride = null) {
    const pool = poolOverride || (isHsWord(target) ? hsExtraDB : vocabDB);
    const hasImg = !!target.image_file;
    const imgCount = pool.filter((w) => !!w.image_file).length;
    const clozeInfo = target.example_en ? makeClozeSentence(target.word, target.example_en) : { matched: false };

    let qType = "en_to_zh";
    if ((forceClozeOnly || wantSentence) && clozeInfo.matched) {
      qType = forceClozeOnly || Math.random() < 0.88 ? "cloze" : "context_meaning";
    } else if (hasImg && Math.random() < 0.65) {
      qType = imgCount >= 4 && Math.random() < 0.42 ? "en_to_img" : "img_to_en";
    } else {
      qType = Math.random() < 0.52 ? "en_to_zh" : "zh_to_en";
    }

    const needImgOpts = qType === "en_to_img";
    const distractors = pickDistractors(target, pool, 3, needImgOpts, qType === "cloze");
    const allOpts = shuffle([target, ...distractors]);

    const options = allOpts.map((w) => ({
      id: w.id,
      isCorrect: w.id === target.id,
      label: qType === "en_to_zh" || qType === "context_meaning" ? w.zh : w.word,
      sub: qType === "zh_to_en" || qType === "img_to_en" || qType === "cloze" ? w.pos : "",
      image: needImgOpts ? resolveImageUrl(w.image_file) : "",
    }));

    const typeLabels = {
      img_to_en: "🖼️ 看圖選英",
      en_to_img: "🖼️ 看英選圖",
      en_to_zh: "🔤 看英選中",
      zh_to_en: "🀄 看中選英",
      cloze: hasImg ? "🖼️ 圖文克漏字" : "📝 純英克漏字",
      context_meaning: "💬 例句語境用法",
    };

    return {
      target, qType, isSentenceQ: qType === "cloze" || qType === "context_meaning",
      qTypeLabel: typeLabels[qType],
      clozeHtml: clozeInfo.html || "",
      highlightedHtml: clozeInfo.highlighted || target.example_en || "",
      options,
      correctIdx: options.findIndex((o) => o.isCorrect),
    };
  }

  // Zero Chinese hint line; shows lightweight visual illustration (255 images!) when available
  function renderPromptHTML(q, compact = false) {
    const imgHtml = q.target.image_file
      ? `<div class="qp-img-wrap" style="${compact ? "width:96px;height:96px;" : "width:140px;height:140px;"}"><img src="${resolveImageUrl(q.target.image_file)}" alt="意象插圖" /></div>`
      : "";

    if (q.qType === "img_to_en") return `<div class="qp-instruction">Choose the matching English word</div>${imgHtml}`;
    if (q.qType === "en_to_img") return `<div class="qp-instruction">Choose the matching picture</div><div class="qp-main-word">${q.target.word}</div><div class="qp-sub-pos">${q.target.pos}</div>`;
    if (q.qType === "zh_to_en") return `<div class="qp-instruction">選出對應的英文單字</div>${imgHtml}<div class="qp-main-word">${q.target.zh}</div><div class="qp-sub-pos">${q.target.pos}</div>`;
    if (q.qType === "cloze") {
      // Visual-memory boost: show lightweight illustration alongside pure-English cloze when word has an image!
      return `<div class="qp-instruction">Fill in the blank using English context</div>${imgHtml}<div class="qp-sentence">${q.clozeHtml}</div>`;
    }
    if (q.qType === "context_meaning") {
      return `<div class="qp-instruction">依例句語境，選出畫線單字最恰當的意思</div><div class="qp-sentence">${q.highlightedHtml}</div><div class="qp-sub-pos">Target: <strong>${q.target.word}</strong> (${q.target.pos})</div>`;
    }
    return `<div class="qp-instruction">選出正確的中文釋義</div>${imgHtml}<div class="qp-main-word">${q.target.word}</div><div class="qp-sub-pos">${q.target.pos}</div>`;
  }

  // ---------- SINGLE-PLAYER REAL-TIME PIXEL BOSS BATTLE (14 JH + 16 HS TOWNS!) ----------
  let sb = null; // single-player boss battle state
  let sbTickId = null;
  let bossArena = null;

  function ensureBossArena() {
    if (!bossArena && typeof window.PixelBossArena === "function") {
      const cvs = document.getElementById("boss-canvas");
      if (cvs) bossArena = new window.PixelBossArena(cvs);
    }
    return bossArena;
  }

  function stopBossBattleLoop() {
    if (sbTickId) { clearInterval(sbTickId); sbTickId = null; }
    if (sb && sb.cooldownTimer) { clearTimeout(sb.cooldownTimer); sb.cooldownTimer = null; }
    if (bossArena) bossArena.stop();
  }

  function startTownBossBattle(nodeId) {
    const node = getTerritoryNode(nodeId);
    if (node.isWrongCitadel) { startWrongBookDrill(node.isHS ? "hs" : "jh"); return; }

    const isHS = !!node.isHS;
    let pool = [];
    let lvSuffix = "";
    if (isHS) {
      const townAll = hsExtraDB.filter((w) => w.theme === node.theme);
      const filtered = townAll.filter((w) => matchesHsLevelFilter(w, selectedHsLevel));
      pool = filtered.length >= 4 ? filtered : townAll;
      if (selectedHsLevel !== "all" && filtered.length >= 4) lvSuffix = ` · Lv${selectedHsLevel}`;
    } else {
      pool = vocabDB.filter((w) => w.theme === node.theme);
    }
    if (pool.length < 4) { showToast("此城鎮單字數不足"); return; }

    const bSpec = getDynamicBossSpec(progress.conqueredThemes.length, isHS, progress.conqueredHS.length);
    const info = {
      nodeId: node.id,
      icon: node.icon,
      name: node.name,
      theme: node.theme,
      lvSuffix,
      isHS,
      floor: node.floor || 1,
      ...bSpec,
    };

    stopBossBattleLoop();
    const heroMaxHp = 500;
    sb = {
      info,
      pool,
      heroHp: heroMaxHp,
      heroMaxHp,
      bossHp: info.bossHp,
      bossMaxHp: info.bossHp,
      energy: 0,
      combo: 0,
      maxCombo: 0,
      correct: 0,
      wrong: 0,
      bossAtkElapsed: 0,
      bossAtkInterval: info.atkSec,
      locked: false,
      cooldownTimer: null,
      finished: false,
      startTs: Date.now(),
      lastTickTs: performance.now(),
      lastWordId: null,
      currentQ: null,
      history: [],
      wrongRecords: [],
      graduatedWords: [],
      slashes: 0,
      ults: 0,
      bossBlocks: 0,
    };

    document.getElementById("sb-town-pill").textContent = `${info.icon} ${info.name}（${info.theme}${info.lvSuffix}）`;
    document.getElementById("sb-boss-name").textContent = `👿 ${info.bossName} Lv.${info.tier}`;
    document.getElementById("sb-hero-hp-max").textContent = heroMaxHp;
    document.getElementById("sb-boss-hp-max").textContent = info.bossHp;
    document.getElementById("sb-feed").textContent = info.hasGuard
      ? `⚔️ ${info.bossName}鎮守此城！血量低於 60% 會觸發六角魔盾格擋，請善用 200% 必中破盾大招！`
      : `⚔️ ${info.bossName}現身！答對 +25% 能量並擊退魔王倒數條，滿 100% 按 [E] 斬擊、200% 按 [Q] 放大招！`;

    showLadderSubView("boss");
    const arena = ensureBossArena();
    if (arena) {
      arena.reset(info.tier);
      arena.start();
    }

    drawBossQuestion();
    updateSingleBossHUD();

    sbTickId = setInterval(() => {
      if (!sb || sb.finished) return;
      const now = performance.now();
      const dt = Math.min(0.2, (now - sb.lastTickTs) / 1000);
      sb.lastTickTs = now;

      sb.bossAtkElapsed += dt;
      if (sb.bossAtkElapsed >= sb.bossAtkInterval) {
        sb.bossAtkElapsed = 0;
        executeBossFixedAttack();
      }
      updateBossTimerHUD();
    }, 80);
  }

  function drawBossQuestion() {
    const s = sb;
    if (!s || s.finished) return;
    const wantSent = Math.random() < s.info.clozeRatio;
    let cands = s.pool;
    if (wantSent) {
      const withEx = s.pool.filter((w) => !!w.example_en && makeClozeSentence(w.word, w.example_en).matched);
      if (withEx.length) cands = withEx;
    }
    let word = cands[Math.floor(Math.random() * cands.length)];
    for (let i = 0; i < 6 && word.id === s.lastWordId; i++) {
      word = cands[Math.floor(Math.random() * cands.length)];
    }
    s.lastWordId = word.id;
    s.currentQ = buildQuestion(word, wantSent, s.info.isHS || (s.info.tier >= 3 && wantSent), s.info.isHS ? hsExtraDB : vocabDB);

    const q = s.currentQ;
    document.getElementById("sb-qtype-pill").textContent = q.qTypeLabel;
    const wbBanner = document.getElementById("sb-wrong-streak-bar");
    const wbEntry = getWrongBankForWord(q.target.id)[String(q.target.id)];
    if (wbEntry) {
      wbBanner.textContent = `🎯 ${s.info.isHS ? "星界" : ""}錯題黑堡單字｜目前連續答對：${wbEntry.streak} / 3（連對 3 次自動移出！）`;
      wbBanner.classList.remove("hidden");
    } else wbBanner.classList.add("hidden");

    document.getElementById("sb-prompt-area").innerHTML = renderPromptHTML(q, false);

    const keys = ["A", "B", "C", "D"];
    const optGrid = document.getElementById("sb-options-grid");
    optGrid.innerHTML = q.options
      .map((opt, idx) =>
        opt.image
          ? `<button class="opt-btn opt-img-card" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><img src="${opt.image}" alt="選項 ${keys[idx]}" /></button>`
          : `<button class="opt-btn" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><span>${opt.label}${opt.sub ? ` <small style="color:var(--ink-muted)">(${opt.sub})</small>` : ""}</span></button>`
      )
      .join("");

    optGrid.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleBossQuizAnswer(parseInt(btn.dataset.opt, 10)));
    });
  }

  function updateBossTimerHUD() {
    const s = sb;
    if (!s) return;
    const ratio = Math.min(1, s.bossAtkElapsed / s.bossAtkInterval);
    const rem = Math.max(0, s.bossAtkInterval - s.bossAtkElapsed);
    document.getElementById("sb-boss-atk-lbl").textContent = `⏱️ 魔王攻擊倒數：${rem.toFixed(1)}s`;
    document.getElementById("sb-boss-atk-fill").style.width = `${ratio * 100}%`;

    const guardActive = s.info.hasGuard && s.bossHp / s.bossMaxHp < 0.6;
    document.getElementById("sb-boss-guard-pill").classList.toggle("hidden", !guardActive);
    if (bossArena) bossArena.syncState(s.energy, ratio, guardActive);
  }

  function updateSingleBossHUD() {
    const s = sb;
    if (!s) return;
    document.getElementById("sb-hero-hp").textContent = s.heroHp;
    document.getElementById("sb-boss-hp").textContent = s.bossHp;
    document.getElementById("sb-hero-hp-fill").style.width = `${Math.max(0, (s.heroHp / s.heroMaxHp) * 100)}%`;
    document.getElementById("sb-boss-hp-fill").style.width = `${Math.max(0, (s.bossHp / s.bossMaxHp) * 100)}%`;

    document.getElementById("sb-energy-txt").textContent = `${s.energy}% / 200%`;
    const eFill = document.getElementById("sb-energy-fill");
    eFill.style.width = `${(s.energy / 200) * 100}%`;
    eFill.classList.toggle("maxed", s.energy >= 200);

    document.getElementById("sb-slash-btn").disabled = s.energy < 100 || s.finished;
    document.getElementById("sb-ult-btn").disabled = s.energy < 200 || s.finished;

    const total = s.correct + s.wrong;
    const acc = total ? Math.round((s.correct / total) * 100) : 100;
    document.getElementById("sb-acc-pill").textContent = `正確率 ${acc}% (${s.correct}/${total})`;

    const cEl = document.getElementById("sb-combo-badge");
    if (s.combo >= 2) { cEl.textContent = `🔥 ${s.combo} 連擊`; cEl.classList.remove("hidden"); }
    else cEl.classList.add("hidden");

    updateBossTimerHUD();
  }

  function executeBossFixedAttack() {
    const s = sb;
    if (!s || s.finished) return;
    const dmg = s.info.bossDmg;
    s.heroHp = Math.max(0, s.heroHp - dmg);
    SFX.bossHit();
    if (bossArena) bossArena.triggerBossAttack(dmg);
    document.getElementById("sb-feed").textContent = `💥 【魔王反擊】${s.info.bossName}倒數結束發動魔力衝擊，勇者受到 -${dmg} HP 傷害！`;
    updateSingleBossHUD();

    if (s.heroHp <= 0) {
      s.finished = true;
      if (bossArena) bossArena.triggerHeroDefeat();
      SFX.wrong();
      setTimeout(() => finishTownBossBattle(false), 1250);
    }
  }

  function handleBossQuizAnswer(chosenIdx) {
    const s = sb;
    if (!s || s.finished || s.locked || !s.currentQ) return;
    s.locked = true;

    const q = s.currentQ;
    const isRight = chosenIdx === q.correctIdx;
    const statusEl = document.getElementById("sb-status");

    document.querySelectorAll("#sb-options-grid .opt-btn").forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correctIdx) btn.classList.add("correct");
      else if (i === chosenIdx && !isRight) btn.classList.add("wrong");
    });

    if (isRight) {
      SFX.correct();
      s.correct += 1;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      if (s.combo > progress.bestCombo) progress.bestCombo = s.combo;
      s.energy = Math.min(200, s.energy + 25);
      s.bossAtkElapsed = Math.max(0, s.bossAtkElapsed - s.bossAtkInterval * 0.28);

      const wb = recordCorrectForWrongBank(q.target.id);
      if (!wb.inBank) markMastered(q.target.id);
      if (wb.graduated) { s.graduatedWords.push(q.target); SFX.badge(); }

      statusEl.className = "bp-status";
      statusEl.textContent = s.energy >= 200
        ? "☄️ 能量 200% MAX！按 [Q] 或點按鈕施放必中破盾聖劍！"
        : s.energy >= 100
          ? "⚔️ 能量就緒！按 [E] 烈焰斬擊，或繼續集到 200% 破盾大招！"
          : `✅ 答對！能量 +25% 並擊退魔王攻擊條！${wb.graduated ? " 🎉 錯題畢業！" : ""}`;

      s.history.push({ word: q.target, isRight: true });
      updateSingleBossHUD();
      saveProgress();

      s.cooldownTimer = setTimeout(() => {
        if (!sb || sb.finished) return;
        s.locked = false;
        drawBossQuestion();
      }, 280);
    } else {
      SFX.wrong();
      s.wrong += 1;
      s.combo = 0;
      s.energy = Math.max(0, s.energy - 20);
      recordMistake(q.target.id, s.info.isHS ? "高中單人" : "單人");
      s.wrongRecords.push(buildErrorRecord(q, chosenIdx, "單人"));
      statusEl.className = "bp-status cooldown";
      statusEl.textContent = `❌ 答錯（正解：${q.target.word} ${q.target.zh}）能量 -20% · 已收錄${s.info.isHS ? "星界" : ""}錯題黑堡`;
      document.getElementById("sb-quiz-card").classList.add("shake");
      setTimeout(() => document.getElementById("sb-quiz-card").classList.remove("shake"), 280);

      s.history.push({ word: q.target, isRight: false });
      updateSingleBossHUD();
      saveProgress();

      s.cooldownTimer = setTimeout(() => {
        if (!sb || sb.finished) return;
        s.locked = false;
        statusEl.className = "bp-status";
        statusEl.textContent = "按鍵 1–4 或 A–D 作答 ｜ E 烈焰斬擊 ｜ Q 必中破盾大招";
        drawBossQuestion();
      }, 1000);
    }
  }

  function launchHeroAttack(isUltimate) {
    const s = sb;
    if (!s || s.finished) return;
    const feed = document.getElementById("sb-feed");

    if (isUltimate) {
      if (s.energy < 200) return;
      s.energy = 0;
      s.ults += 1;
      const dmg = s.combo >= 5 ? 320 : 280;
      s.bossHp = Math.max(0, s.bossHp - dmg);
      s.bossAtkElapsed = Math.max(0, s.bossAtkElapsed - s.bossAtkInterval * 0.5);
      SFX.ult();
      unlockBadge("shield_breaker");
      if (bossArena) bossArena.triggerHeroUltimate(dmg);
      feed.textContent = `☄️ 【破盾必中聖劍】無視所有護盾格擋，對${s.info.bossName}造成 ${dmg} 點毀滅重擊！`;
    } else {
      if (s.energy < 100) return;
      s.energy -= 100;
      s.slashes += 1;

      const inTugGuardZone = s.info.hasGuard && s.bossHp / s.bossMaxHp < 0.6;
      if (inTugGuardZone && Math.random() < s.info.guardRate) {
        s.bossBlocks += 1;
        SFX.block();
        if (bossArena) bossArena.triggerBossGuard();
        feed.textContent = `🛡️ 【魔王格擋】${s.info.bossName}在拉鋸戰中舉起六角光盾彈開了普通斬擊！快存滿 200% 施放必中破盾大招！`;
      } else {
        const crit = s.combo >= 5;
        const dmg = crit ? 160 : 120;
        s.bossHp = Math.max(0, s.bossHp - dmg);
        SFX.fire();
        if (bossArena) bossArena.triggerHeroSlash(dmg, crit);
        feed.textContent = `${crit ? "💥 【連擊暴擊斬】" : "⚔️ 【烈焰斬擊命中】"}重創${s.info.bossName} -${dmg} HP！`;
      }
    }

    updateSingleBossHUD();

    if (s.bossHp <= 0) {
      s.finished = true;
      SFX.retreat();
      if (bossArena) bossArena.triggerBossRetreat();
      feed.textContent = `🎉 ${s.info.bossName}敗退撤離！${s.info.name}重現光明！`;
      setTimeout(() => finishTownBossBattle(true), 1450);
    }
  }

  function finishTownBossBattle(bossDefeated) {
    const s = sb;
    if (!s) return;
    stopBossBattleLoop();

    const total = Math.max(1, s.correct + s.wrong);
    const acc = Math.round((s.correct / total) * 100);
    const elapsedSec = Math.max(1, Math.floor((Date.now() - s.startTs) / 1000));
    const xpGain = bossDefeated ? Math.max(50, s.correct * 8 + 35) : Math.max(15, s.correct * 4);

    recordDailyCheckIn();
    progress.quizzesCompleted += 1;

    const moveEl = document.getElementById("res-floor-move");
    const dlgEl = document.getElementById("res-boss-dialogue");
    moveEl.className = "floor-movement-banner";
    dlgEl.classList.remove("hidden");

    const conquered = bossDefeated && acc >= 50;
    if (conquered) {
      if (s.info.isHS) {
        if (!progress.conqueredHS.includes(s.info.nodeId)) progress.conqueredHS.push(s.info.nodeId);
        const hsNow = progress.conqueredHS.length;
        moveEl.classList.add("skip");
        moveEl.textContent = hsNow === 16
          ? `👑 星界高中全制霸！你已將全部 16 座高中主題城鎮翻成我方藍方！`
          : `🔵 星界城鎮插旗成功！「${s.info.name}」已翻轉為我方藍色領土（星界進度 ${hsNow}/16）！`;
        dlgEl.textContent = `👿 ${s.info.bossName}：「可惡……連星界城鎮『${s.info.name}』都被你攻陷了！」`;
      } else {
        if (!progress.conqueredThemes.includes(s.info.theme)) progress.conqueredThemes.push(s.info.theme);
        const nowCnt = progress.conqueredThemes.length;
        const nextBoss = getDynamicBossSpec(nowCnt, false, 0);
        moveEl.classList.add("skip");
        moveEl.textContent = nowCnt === 14
          ? `👑 全大陸統一！你已將全部 14 座主題城鎮翻成我方藍方！`
          : `🔵 領土佔領成功！「${s.info.name}」翻轉為我方藍色（目前佔領 ${nowCnt}/14 鎮）！`;
        dlgEl.textContent = nowCnt >= 7 && !s.info.hasGuard
          ? `👿 ${s.info.bossName}：「哼，已佔領半壁江山了嗎？剩餘紅方領土將進化為【${nextBoss.bossName}】並覺醒六角魔盾格擋！」`
          : `👿 ${s.info.bossName}：「算你厲害！我先撤退至其餘紅方據點重整旗鼓，有種把全地圖都翻藍吧！」`;
      }
    } else {
      moveEl.classList.add("drop");
      moveEl.textContent = bossDefeated
        ? `🔴 雖然擊倒魔王，但答對率 ${acc}% < 50%，「${s.info.name}」仍由紅方守住（已佔領的其他藍方領土不受影響）！`
        : `🔴 討伐失利！「${s.info.name}」仍由紅方魔王佔領（已佔領的其他藍方領土不受影響），整裝再戰吧！`;
      dlgEl.textContent = acc >= 75
        ? `👿 ${s.info.bossName}：「答對率雖高，但出招太慢啦！『${s.info.name}』的魔能倒數可不等人，加快節奏再來攻城！」`
        : `👿 ${s.info.bossName}：「哈哈！失誤的單字我都送進中央『${s.info.isHS ? "星界錯題黑堡" : "錯題黑堡"}』啦，先清完弱點再來挑戰我吧！」`;
    }

    addXP(xpGain);
    checkAutoBadges();
    saveProgress();

    document.getElementById("res-trophy").textContent = conquered ? "🏰" : "🛡️";
    document.getElementById("res-title").textContent = conquered ? `成功佔領「${s.info.name}」！` : "攻城失利・整裝再戰";
    document.getElementById("res-subtitle").textContent = `斬擊 ${s.slashes} 次 · 破盾大招 ${s.ults} 次 · 魔王格擋 ${s.bossBlocks} 次 · 連續保級 ${progress.streakDays} 天`;
    document.getElementById("res-acc").textContent = acc + "%";
    document.getElementById("res-score").textContent = `${s.correct}/${s.correct + s.wrong}`;
    document.getElementById("res-speed").textContent = `${Math.floor(elapsedSec / 60)}:${String(elapsedSec % 60).padStart(2, "0")}`;
    document.getElementById("res-xp").textContent = "+" + xpGain;

    const gradBox = document.getElementById("res-graduated-box");
    if (s.graduatedWords.length) {
      gradBox.textContent = `🎓 錯題畢業（連對 3 次移出錯題黑堡）：${s.graduatedWords.map((w) => w.word).join(", ")}`;
      gradBox.classList.remove("hidden");
    } else gradBox.classList.add("hidden");

    renderSingleErrorSummary(document.getElementById("res-review-list"), s.wrongRecords);

    const nextBtn = document.getElementById("btn-ladder-next-run");
    let nextNodeId = s.info.nodeId;
    if (conquered) {
      const list = (s.info.isHS ? MAP_TOWNS_HS : MAP_TOWNS_JH).filter((t) => !t.isWrongCitadel);
      const redOne = list.find((t) => s.info.isHS ? !progress.conqueredHS.includes(t.id) : !progress.conqueredThemes.includes(t.theme));
      if (redOne) nextNodeId = redOne.id;
    }
    const nextNode = getTerritoryNode(nextNodeId);
    selectedNodeId = nextNode.id;
    nextBtn.dataset.nodeId = nextNode.id;
    nextBtn.textContent = conquered ? `⚔️ 進軍紅方據點：${nextNode.name}` : `⚔️ 再次討伐 ${nextNode.name}`;

    const wrongBtn = document.getElementById("btn-quiz-review-wrong");
    const targetRealm = s.info.isHS ? "hs" : "jh";
    const realmWrongCnt = Object.keys(getWrongBankByRealm(targetRealm)).length;
    wrongBtn.dataset.realm = targetRealm;
    wrongBtn.textContent = s.info.isHS ? `🌌 特訓星界錯題黑堡 (${realmWrongCnt})` : `🎯 特訓國中錯題黑堡 (${realmWrongCnt})`;
    wrongBtn.classList.toggle("hidden", realmWrongCnt === 0);
    showLadderSubView("result");
  }

  // ---------- WRONG-BOOK QUICK DRILL (JH & HS Independent Citadels, 3-Streak Auto-Remove) ----------
  let wrongQuiz = null;
  let wrongTimerId = null;

  function stopWrongTimer() {
    if (wrongTimerId) { clearInterval(wrongTimerId); wrongTimerId = null; }
  }

  function startWrongBookDrill(realm = "jh") {
    const r = realm === "hs" ? "hs" : "jh";
    const bank = getWrongBankByRealm(r);
    const ids = Object.keys(bank);
    const pool = shuffle(ids.map((id) => vocabById.get(id)).filter(Boolean));
    if (!pool.length) {
      showToast(r === "hs" ? "🌌 星界錯題黑堡已淨化！快去星界攻打紅方城鎮吧 🔵" : "⚔️ 國中錯題黑堡已淨化！快去大地圖攻打紅方城鎮吧 🔵");
      return;
    }

    const questions = pool.slice(0, 10).map((w) => buildQuestion(w, !!w.example_en && (r === "hs" || Math.random() < 0.7), r === "hs", r === "hs" ? hsExtraDB : vocabDB));
    wrongQuiz = {
      realm: r,
      questions, idx: 0, score: 0, combo: 0, maxCombo: 0, correctCount: 0,
      timeLimit: 15, timeLeft: 15, answered: false, startTs: 0, history: [], wrongRecords: [], graduatedWords: [],
    };
    const stageBadge = document.getElementById("quiz-stage-badge");
    if (stageBadge) stageBadge.textContent = r === "hs" ? "🌌 星界錯題黑堡清剿" : "⚔️ 國中錯題黑堡清剿";
    showLadderSubView("wrong_drill");
    renderWrongQuestion();
  }

  function renderWrongQuestion() {
    stopWrongTimer();
    const s = wrongQuiz;
    const q = s.questions[s.idx];
    s.answered = false;
    s.timeLimit = q.isSentenceQ ? 15 : 10;
    s.timeLeft = s.timeLimit;
    s.startTs = performance.now();

    document.getElementById("quiz-progress-text").textContent = `第 ${s.idx + 1} / ${s.questions.length} 題`;
    document.getElementById("quiz-type-badge").textContent = q.qTypeLabel;
    document.getElementById("quiz-score").textContent = s.score;

    const bank = getWrongBankByRealm(s.realm);
    const wbEntry = bank[String(q.target.id)];
    const wbBar = document.getElementById("quiz-wrong-streak-bar");
    const citName = s.realm === "hs" ? "🌌 星界錯題黑堡" : "⚔️ 錯題黑堡";
    if (wbEntry) { wbBar.textContent = `${citName}清剿｜目前連對進度：${wbEntry.streak} / 3（達 3 次自動移出！）`; wbBar.classList.remove("hidden"); }
    else wbBar.classList.add("hidden");

    document.getElementById("quiz-prompt-area").innerHTML = renderPromptHTML(q, false);
    const keys = ["A", "B", "C", "D"];
    const grid = document.getElementById("quiz-options-grid");
    grid.innerHTML = q.options.map((opt, idx) =>
      opt.image
        ? `<button class="opt-btn opt-img-card" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><img src="${opt.image}" alt="選項 ${keys[idx]}" /></button>`
        : `<button class="opt-btn" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><span>${opt.label}${opt.sub ? ` <small style="color:var(--ink-muted)">(${opt.sub})</small>` : ""}</span></button>`
    ).join("");
    grid.querySelectorAll(".opt-btn").forEach((b) => b.addEventListener("click", () => handleWrongDrillAnswer(parseInt(b.dataset.opt, 10))));

    document.getElementById("quiz-feedback").classList.add("hidden");
    updateTimerBar("quiz-timer-fill", "quiz-timer-label", s.timeLeft, s.timeLimit);
    wrongTimerId = setInterval(() => {
      const el = (performance.now() - s.startTs) / 1000;
      s.timeLeft = Math.max(0, s.timeLimit - el);
      updateTimerBar("quiz-timer-fill", "quiz-timer-label", s.timeLeft, s.timeLimit);
      if (s.timeLeft <= 0) handleWrongDrillAnswer(-1);
    }, 60);
  }

  function updateTimerBar(fillId, labelId, left, limit) {
    const fill = document.getElementById(fillId);
    const lbl = document.getElementById(labelId);
    const pct = Math.max(0, Math.min(100, (left / limit) * 100));
    fill.style.width = pct + "%";
    fill.classList.remove("warn", "danger");
    if (pct < 25) fill.classList.add("danger");
    else if (pct < 50) fill.classList.add("warn");
    lbl.textContent = left.toFixed(1) + "s";
  }

  function handleWrongDrillAnswer(chosenIdx) {
    const s = wrongQuiz;
    if (!s || s.answered) return;
    s.answered = true;
    stopWrongTimer();
    const q = s.questions[s.idx];
    const isRight = chosenIdx === q.correctIdx;

    document.querySelectorAll("#quiz-options-grid .opt-btn").forEach((b, i) => {
      b.disabled = true;
      if (i === q.correctIdx) b.classList.add("correct");
      else if (i === chosenIdx && !isRight) b.classList.add("wrong");
    });

    const fb = document.getElementById("quiz-feedback");
    const citName = s.realm === "hs" ? "星界錯題黑堡" : "錯題黑堡";
    fb.classList.remove("hidden", "ok", "bad");
    if (isRight) {
      SFX.correct();
      s.correctCount++; s.combo++; s.score += 100;
      const wb = recordCorrectForWrongBank(q.target.id);
      if (wb.graduated) { s.graduatedWords.push(q.target); SFX.badge(); }
      fb.classList.add("ok");
      document.getElementById("quiz-fb-main").textContent = wb.graduated
        ? `🎉 連續答對 3 次！已將「${q.target.word}」移出${citName}！`
        : `✅ 答對！目前錯題連對進度 ${wb.streak} / 3`;
    } else {
      SFX.wrong();
      s.combo = 0; s.score = Math.max(0, s.score - 30);
      recordMistake(q.target.id, citName);
      s.wrongRecords.push(buildErrorRecord(q, chosenIdx, citName));
      fb.classList.add("bad");
      document.getElementById("quiz-fb-main").textContent = chosenIdx === -1
        ? `⏰ 時間到！正解：${q.target.word}（${q.target.zh}）`
        : `❌ 答錯（連對歸零）｜ 正解：${q.target.word}（${q.target.zh}）`;
    }
    document.getElementById("quiz-score").textContent = s.score;
    document.getElementById("quiz-fb-extra").innerHTML =
      (q.target.example_en ? `解析：<strong>${q.target.example_en}</strong> ${q.target.example_zh || ""}` : "") +
      ` <button class="btn btn-ghost btn-xs" id="fb-speak-btn" type="button" style="margin-left:6px;">🔊 發音</button>`;
    document.getElementById("fb-speak-btn").addEventListener("click", () => speakText(q.target.example_en || q.target.word));
    s.history.push({ word: q.target, isRight });
    checkAutoBadges();
    saveProgress();
  }

  function finishWrongDrill() {
    const s = wrongQuiz;
    const isHS = s.realm === "hs";
    const citName = isHS ? "星界錯題黑堡" : "錯題黑堡";
    recordDailyCheckIn();
    const acc = Math.round((s.correctCount / s.questions.length) * 100);
    const xp = Math.max(25, s.correctCount * 10);
    addXP(xp); checkAutoBadges(); saveProgress(); SFX.win();

    const remCnt = Object.keys(getWrongBankByRealm(s.realm)).length;
    document.getElementById("res-trophy").textContent = remCnt === 0 ? "🔵" : "🎯";
    document.getElementById("res-title").textContent = remCnt === 0 ? `${citName}淨化成功！` : `${citName}清剿完成！`;
    const moveEl = document.getElementById("res-floor-move");
    moveEl.className = "floor-movement-banner" + (remCnt === 0 ? " skip" : "");
    moveEl.textContent = remCnt === 0
      ? `🔵 錯題全數清空！中央「${citName}」已翻轉為我方藍方領土！`
      : `⚔️ 今日已打卡保級 · ${citName}尚餘 ${remCnt} 題（清空即翻藍！）`;
    document.getElementById("res-boss-dialogue").classList.add("hidden");
    document.getElementById("res-subtitle").textContent = `本場答對率 ${acc}%`;
    document.getElementById("res-acc").textContent = acc + "%";
    document.getElementById("res-score").textContent = `${s.correctCount}/${s.questions.length}`;
    document.getElementById("res-speed").textContent = "清剿";
    document.getElementById("res-xp").textContent = "+" + xp;

    const gradBox = document.getElementById("res-graduated-box");
    if (s.graduatedWords.length) { gradBox.textContent = `🎓 錯題畢業（連對 3 次移出）：${s.graduatedWords.map((w) => w.word).join(", ")}`; gradBox.classList.remove("hidden"); }
    else gradBox.classList.add("hidden");

    renderSingleErrorSummary(document.getElementById("res-review-list"), s.wrongRecords);

    const nextBtn = document.getElementById("btn-ladder-next-run");
    const townList = (isHS ? MAP_TOWNS_HS : MAP_TOWNS_JH).filter((t) => !t.isWrongCitadel);
    const redTown = townList.find((t) => isHS ? !progress.conqueredHS.includes(t.id) : !progress.conqueredThemes.includes(t.theme)) || townList[0];
    nextBtn.dataset.nodeId = redTown.id;
    nextBtn.textContent = `⚔️ 出征討伐 ${redTown.name}`;

    const wrongBtn = document.getElementById("btn-quiz-review-wrong");
    wrongBtn.dataset.realm = s.realm;
    wrongBtn.textContent = isHS ? `🌌 繼續清剿星界黑堡 (${remCnt})` : `🎯 繼續清剿國中黑堡 (${remCnt})`;
    wrongBtn.classList.toggle("hidden", remCnt === 0);
    showLadderSubView("result");
  }

  // ---------- TWO-PLAYER 16-BIT PIXEL TWIN-DRAGON DUEL ----------
  let battle = null;
  let battleClockId = null;
  let dragonArena = null;

  function ensureDragonArena() {
    if (!dragonArena && typeof window.PixelDragonArena === "function") {
      const cvs = document.getElementById("dragon-canvas");
      if (cvs) dragonArena = new window.PixelDragonArena(cvs);
    }
    return dragonArena;
  }

  function showBattlePanel(which) {
    document.getElementById("battle-setup").classList.toggle("hidden", which !== "setup");
    document.getElementById("battle-play").classList.toggle("hidden", which !== "play");
    document.getElementById("battle-result").classList.toggle("hidden", which !== "result");
  }

  function stopBattleLoop() {
    if (battleClockId) { clearInterval(battleClockId); battleClockId = null; }
    if (dragonArena) dragonArena.stop();
    if (battle) [1, 2].forEach((pid) => { if (battle.players[pid].cooldownTimer) clearTimeout(battle.players[pid].cooldownTimer); });
  }

  function applyBattleLayout(layout) {
    const stage = document.getElementById("battle-stage");
    stage.classList.remove("layout-desktop", "layout-tablet");
    stage.classList.add(layout === "tablet" ? "layout-tablet" : "layout-desktop");
    if (battle) battle.layout = layout;
  }

  function applyVisualStyle(style) {
    const track = document.getElementById("clash-visual-track");
    const core = document.getElementById("clash-core");
    const btn = document.getElementById("btn-toggle-visual");
    track.classList.toggle("style-tug", style === "tug");
    track.classList.toggle("style-fire", style !== "tug");
    core.textContent = style === "tug" ? "🪢" : "🔥";
    btn.textContent = style === "tug" ? "🔥 切換雙龍對噴" : "🪢 切換拔河視覺";
    if (battle) battle.visualStyle = style;
    if (dragonArena) dragonArena.setVisualStyle(style);
  }

  function getBattlePoolAndMeta() {
    const scopeType = document.getElementById("b-scope-type")?.value || "jh_all";
    const scopeDetail = document.getElementById("b-scope-detail")?.value || "";
    const difficulty = document.getElementById("b-difficulty")?.value || "advanced";

    let pool = [];
    let distractorPool = vocabDB;
    let scopeLabel = "國中全範圍";

    if (scopeType === "jh_all") {
      pool = vocabDB.slice();
      distractorPool = vocabDB;
      scopeLabel = "📘 國中全範圍";
    } else if (scopeType === "jh_theme") {
      const th = scopeDetail || THEMES[0].name;
      pool = vocabDB.filter((w) => w.theme === th);
      distractorPool = vocabDB;
      scopeLabel = `🏘️ 國中・${th}`;
    } else if (scopeType === "hs_all") {
      pool = hsExtraDB.slice();
      distractorPool = hsExtraDB;
      scopeLabel = "🌌 高中全範圍 (Lv1–6)";
    } else if (scopeType === "hs_level") {
      const lv = scopeDetail || "4";
      if (lv === "all_1_3") {
        pool = hsExtraDB.filter((w) => Number(w.hs_level) >= 1 && Number(w.hs_level) <= 3);
        scopeLabel = "🎚️ 高中 Lv1–Lv3 基礎";
      } else if (lv === "all_5_6") {
        pool = hsExtraDB.filter((w) => Number(w.hs_level) >= 5 && Number(w.hs_level) <= 6);
        scopeLabel = "🎚️ 高中 Lv5–Lv6 進階";
      } else {
        pool = hsExtraDB.filter((w) => String(w.hs_level) === String(lv));
        scopeLabel = `🎚️ 高中 Level ${lv}`;
      }
      distractorPool = hsExtraDB;
    } else if (scopeType === "hs_theme") {
      const th = scopeDetail || HS_THEMES[0].name;
      const town = MAP_TOWNS_HS.find((t) => t.theme === th);
      pool = hsExtraDB.filter((w) => w.theme === th);
      distractorPool = hsExtraDB;
      scopeLabel = `🏰 高中・${town ? town.name : th}（${th}）`;
    } else {
      pool = [...vocabDB, ...hsExtraDB];
      distractorPool = pool;
      scopeLabel = "🔥 國高中全混大亂鬥";
    }

    const diffMap = {
      basic:      { label: "初階（30%克漏＋插圖）", clozeRatio: 0.30, forceClozeOnly: false },
      advanced:   { label: "進階（75%克漏＋插圖）", clozeRatio: 0.75, forceClozeOnly: false },
      pure_cloze: { label: "魔鬼純英（100%無中文克漏）", clozeRatio: 1.0, forceClozeOnly: true },
    };
    const dSpec = diffMap[difficulty] || diffMap.advanced;

    return {
      pool,
      distractorPool,
      scopeType,
      scopeDetail,
      scopeLabel,
      difficulty,
      diffLabel: dSpec.label,
      clozeRatio: dSpec.clozeRatio,
      forceClozeOnly: dSpec.forceClozeOnly,
    };
  }

  function updateBattleScopeUI() {
    const scopeSel = document.getElementById("b-scope-type");
    const wrap = document.getElementById("b-scope-detail-wrap");
    const lbl = document.getElementById("b-scope-detail-lbl");
    const detailSel = document.getElementById("b-scope-detail");
    if (!scopeSel || !wrap || !detailSel) return;

    const st = scopeSel.value;
    const prevVal = detailSel.value;

    if (st === "jh_theme") {
      wrap.classList.remove("hidden");
      lbl.textContent = "選擇國中主題（14 選 1）";
      detailSel.innerHTML = THEMES.map((t) => {
        const cnt = vocabDB.filter((w) => w.theme === t.name).length;
        return `<option value="${t.name}">${t.icon} ${t.name}（${cnt} 字）</option>`;
      }).join("");
      if ([...detailSel.options].some((o) => o.value === prevVal)) detailSel.value = prevVal;
    } else if (st === "hs_level") {
      wrap.classList.remove("hidden");
      lbl.textContent = "選擇高中級別（Lv1–Lv6）";
      const c13 = hsExtraDB.filter((w) => w.hs_level >= 1 && w.hs_level <= 3).length;
      const c56 = hsExtraDB.filter((w) => w.hs_level >= 5 && w.hs_level <= 6).length;
      const lvOpts = [
        `<option value="all_1_3">🟢 基礎混合 Lv1–Lv3（${c13} 字）</option>`,
        ...[1, 2, 3, 4, 5, 6].map((lv) => {
          const cnt = hsExtraDB.filter((w) => Number(w.hs_level) === lv).length;
          const tag = lv === 4 ? "・學測核心" : lv >= 5 ? "・高階挑戰" : "・基礎銜接";
          return `<option value="${lv}">Level ${lv}${tag}（${cnt} 字）</option>`;
        }),
        `<option value="all_5_6">🔥 進階混合 Lv5–Lv6（${c56} 字）</option>`,
      ];
      detailSel.innerHTML = lvOpts.join("");
      if ([...detailSel.options].some((o) => o.value === prevVal)) detailSel.value = prevVal;
      else detailSel.value = "4";
    } else if (st === "hs_theme") {
      wrap.classList.remove("hidden");
      lbl.textContent = "選擇高中主題（16 選 1）";
      detailSel.innerHTML = MAP_TOWNS_HS.filter((t) => !t.isWrongCitadel).map((t) => {
        const cnt = hsExtraDB.filter((w) => w.theme === t.theme).length;
        return `<option value="${t.theme}">${t.icon} ${t.name}｜${t.theme}（${cnt} 字）</option>`;
      }).join("");
      if ([...detailSel.options].some((o) => o.value === prevVal)) detailSel.value = prevVal;
    } else {
      wrap.classList.add("hidden");
    }

    updateBattleScopeSummary();
  }

  function updateBattleScopeSummary() {
    const sumEl = document.getElementById("b-scope-summary");
    if (!sumEl) return;
    const meta = getBattlePoolAndMeta();
    const imgCnt = meta.pool.filter((w) => !!w.image_file).length;
    sumEl.textContent = `📚 目前題庫：${meta.scopeLabel}（共 ${meta.pool.length.toLocaleString()} 字・含 ${imgCnt} 張插圖）｜出題：${meta.diffLabel}`;
  }

  function drawIndependentQuestion(pid) {
    const b = battle; const pool = b.pool; const p = b.players[pid];
    let word = pool[Math.floor(Math.random() * pool.length)];
    for (let i = 0; i < 6 && word.id === p.lastWordId; i++) word = pool[Math.floor(Math.random() * pool.length)];
    p.lastWordId = word.id;
    const wantSent = Math.random() < b.clozeRatio;
    const dPool = isHsWord(word) ? hsExtraDB : (b.distractorPool || vocabDB);
    p.currentQ = buildQuestion(word, wantSent, b.forceClozeOnly || (b.difficulty === "advanced" && wantSent), dPool);

    const q = p.currentQ;
    const keys = pid === 1 ? ["A", "S", "D", "F"] : ["J", "K", "L", ";"];
    document.getElementById(`b-p${pid}-qtype`).textContent = q.qTypeLabel;
    document.getElementById(`b-p${pid}-prompt`).innerHTML = renderPromptHTML(q, true);

    const optBox = document.getElementById(`b-p${pid}-options`);
    optBox.innerHTML = q.options.map((opt, idx) =>
      opt.image
        ? `<button class="opt-btn opt-img-card" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><img src="${opt.image}" alt="選項 ${keys[idx]}" /></button>`
        : `<button class="opt-btn" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><span>${opt.label}</span></button>`
    ).join("");
    optBox.querySelectorAll(".opt-btn").forEach((btn) => btn.addEventListener("click", () => handleBattleAnswer(pid, parseInt(btn.dataset.opt, 10))));
  }

  function updateBattleHUD() {
    const b = battle; const p1 = b.players[1]; const p2 = b.players[2];
    document.getElementById("b-hp-p1-val").textContent = p1.hp;
    document.getElementById("b-hp-p2-val").textContent = p2.hp;
    document.getElementById("b-hp-p1-fill").style.width = `${Math.max(0, (p1.hp / b.maxHp) * 100)}%`;
    document.getElementById("b-hp-p2-fill").style.width = `${Math.max(0, (p2.hp / b.maxHp) * 100)}%`;

    const totalHp = p1.hp + p2.hp || 1;
    const leftPct = Math.max(12, Math.min(88, (p1.hp / totalHp) * 100 + (p1.correct - p2.correct) * 1.4));
    document.getElementById("clash-beam-left").style.width = `${leftPct}%`;
    document.getElementById("clash-beam-right").style.width = `${100 - leftPct}%`;
    document.getElementById("clash-core").style.left = `${leftPct}%`;
    document.getElementById("b-p1-hits-lbl").textContent = `答對 ${p1.correct} 題`;
    document.getElementById("b-p2-hits-lbl").textContent = `答對 ${p2.correct} 題`;
    if (dragonArena) dragonArena.syncState(p1.energy, p1.hp / b.maxHp, p2.energy, p2.hp / b.maxHp, leftPct);

    [1, 2].forEach((pid) => {
      const p = b.players[pid];
      document.getElementById(`b-p${pid}-energy-txt`).textContent = `${p.energy}% / 200%`;
      const eFill = document.getElementById(`b-p${pid}-energy-fill`);
      eFill.style.width = `${(p.energy / 200) * 100}%`;
      eFill.classList.toggle("maxed", p.energy >= 200);
      document.getElementById(`b-p${pid}-fire-btn`).disabled = p.energy < 100 || b.finished;
      document.getElementById(`b-p${pid}-ult-btn`).disabled = p.energy < 200 || b.finished;
      const cEl = document.getElementById(`b-p${pid}-combo`);
      if (p.combo >= 2) { cEl.textContent = `🔥${p.combo}`; cEl.classList.remove("hidden"); }
      else cEl.classList.add("hidden");
    });
  }

  function triggerClashFX(cls, text) {
    const ov = document.getElementById("clash-fx-overlay");
    ov.className = "fx-overlay"; void ov.offsetWidth; ov.textContent = text; ov.classList.add(cls);
  }

  function startBattle() {
    const p1Name = document.getElementById("b-p1-name").value.trim() || "赤焰戰士";
    const p2Name = document.getElementById("b-p2-name").value.trim() || "蒼穹龍騎";
    const maxHp = parseInt(document.getElementById("b-hp-preset").value, 10) || 1500;
    const visualStyle = document.getElementById("b-visual-style").value;
    const layout = document.getElementById("b-layout").value;

    const meta = getBattlePoolAndMeta();
    const pool = meta.pool;
    if (pool.length < 8) { showToast("此範圍題庫單字數量不足"); return; }

    stopBattleLoop();
    battle = {
      difficulty: meta.difficulty,
      clozeRatio: meta.clozeRatio,
      forceClozeOnly: meta.forceClozeOnly,
      distractorPool: meta.distractorPool,
      scopeLabel: meta.scopeLabel,
      maxHp, visualStyle, layout, pool, startTs: Date.now(), finished: false,
      players: {
        1: { name: p1Name, hp: maxHp, energy: 0, combo: 0, maxCombo: 0, correct: 0, wrong: 0, fires: 0, misfires: 0, blocked: 0, ults: 0, locked: false, cooldownTimer: null, lastWordId: null, currentQ: null, missedWords: [], wrongRecords: [] },
        2: { name: p2Name, hp: maxHp, energy: 0, combo: 0, maxCombo: 0, correct: 0, wrong: 0, fires: 0, misfires: 0, blocked: 0, ults: 0, locked: false, cooldownTimer: null, lastWordId: null, currentQ: null, missedWords: [], wrongRecords: [] },
      },
    };
    document.getElementById("b-mode-pill").textContent = `${meta.scopeLabel} · ${meta.diffLabel}`;
    document.getElementById("b-hp-p1-name").textContent = "🔥 " + p1Name;
    document.getElementById("b-hp-p2-name").textContent = "⚡ " + p2Name;
    document.getElementById("b-hp-p1-max").textContent = maxHp;
    document.getElementById("b-hp-p2-max").textContent = maxHp;
    document.getElementById("b-p1-label").textContent = p1Name;
    document.getElementById("b-p2-label").textContent = p2Name;
    document.getElementById("battle-feed").textContent = "🐉 像素雙龍對決開始！答對 5 題滿 100% 噴火，存滿 200% 轟出必中超級烈焰！";

    showBattlePanel("play");
    const arena = ensureDragonArena();
    if (arena) { arena.reset(); arena.setVisualStyle(visualStyle); arena.start(); }
    applyBattleLayout(layout);
    applyVisualStyle(visualStyle);
    drawIndependentQuestion(1);
    drawIndependentQuestion(2);
    updateBattleHUD();

    battleClockId = setInterval(() => {
      if (!battle || battle.finished) return;
      const sec = Math.floor((Date.now() - battle.startTs) / 1000);
      document.getElementById("b-clock-pill").textContent = `⏱️ ${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
    }, 500);
  }

  function handleBattleAnswer(pid, chosenIdx) {
    const b = battle; if (!b || b.finished) return;
    const p = b.players[pid]; if (p.locked || !p.currentQ) return;
    const q = p.currentQ; const isRight = chosenIdx === q.correctIdx;
    const statusEl = document.getElementById(`b-p${pid}-status`);
    p.locked = true;
    document.querySelectorAll(`#b-p${pid}-options .opt-btn`).forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correctIdx) btn.classList.add("correct");
      else if (i === chosenIdx && !isRight) btn.classList.add("wrong");
    });

    if (isRight) {
      SFX.correct(); p.correct += 1; p.combo += 1;
      if (p.combo > p.maxCombo) p.maxCombo = p.combo;
      p.energy = Math.min(200, p.energy + 20);
      statusEl.className = "bp-status";
      statusEl.textContent = p.energy >= 200 ? "☄️ 能量 200% MAX！立即放必中大招！" : p.energy >= 100 ? "🔥 噴火就緒！可噴火或憋 200%！" : `✅ 答對！能量 +20%（${p.energy}%）`;
      updateBattleHUD();
      p.cooldownTimer = setTimeout(() => { if (!battle || battle.finished) return; p.locked = false; drawIndependentQuestion(pid); }, 240);
    } else {
      SFX.wrong(); p.wrong += 1; p.combo = 0; p.energy = Math.max(0, p.energy - 20);
      const tag = pid === 1 ? "P1" : "P2";
      p.missedWords.push(q.target);
      p.wrongRecords.push(buildErrorRecord(q, chosenIdx, tag));
      recordMistake(q.target.id, tag);
      saveProgress();
      statusEl.className = "bp-status cooldown";
      statusEl.textContent = `❌ 答錯（正解：${q.target.word}）能量 -20% · 已收錄錯題黑堡`;
      document.getElementById(`b-p${pid}-pane`).classList.add("shake");
      setTimeout(() => document.getElementById(`b-p${pid}-pane`).classList.remove("shake"), 280);
      updateBattleHUD();
      p.cooldownTimer = setTimeout(() => {
        if (!battle || battle.finished) return;
        p.locked = false; statusEl.className = "bp-status";
        statusEl.textContent = pid === 1 ? "鍵盤 A / S / D / F 或點擊作答" : "鍵盤 J / K / L / ; 或點擊作答";
        drawIndependentQuestion(pid);
      }, 1200);
    }
  }

  function launchFireAttack(pid, isUltimate) {
    const b = battle; if (!b || b.finished) return;
    const atk = b.players[pid]; const def = b.players[pid === 1 ? 2 : 1];
    const feed = document.getElementById("battle-feed");

    if (isUltimate) {
      if (atk.energy < 200) return;
      atk.energy = 0; atk.ults += 1;
      const dmg = atk.combo >= 5 ? 320 : 280;
      def.hp = Math.max(0, def.hp - dmg);
      SFX.ult(); unlockBadge("ult_blast");
      if (dragonArena) dragonArena.triggerUltimate(pid, dmg);
      triggerClashFX("fx-ult", `☄️ ${atk.name} 必中超級烈焰！狂轟 -${dmg} HP！`);
      feed.textContent = `☄️ 【必中大招】${atk.name} 釋放 200% 超級烈焰！無視格擋與啞火，重創 ${def.name} -${dmg} HP！`;
    } else {
      if (atk.energy < 100) return;
      atk.energy -= 100; atk.fires += 1;
      const roll = Math.random();
      if (roll < 0.15) {
        atk.misfires += 1; SFX.misfire();
        if (dragonArena) dragonArena.triggerMisfire(pid);
        triggerClashFX("fx-misfire", `💨 啞火！${atk.name} 噴出一團黑煙！`);
        feed.textContent = `💨 【啞火】${atk.name} 的巨龍噴火咳嗽冒黑煙，造成 0 點傷害！`;
      } else if (roll < 0.35) {
        def.blocked += 1; SFX.block();
        if (dragonArena) dragonArena.triggerBlock(pid);
        triggerClashFX("fx-block", `🛡️ 完美格擋！${def.name} 展開能量護盾！`);
        feed.textContent = `🛡️ 【完美格擋】${def.name} 的巨龍展開六角能量護盾，彈開了火球！`;
      } else {
        const crit = atk.combo >= 5; const dmg = crit ? 160 : 120;
        def.hp = Math.max(0, def.hp - dmg); SFX.fire();
        if (dragonArena) dragonArena.triggerFireHit(pid, dmg, crit);
        triggerClashFX(pid === 1 ? "fx-fire-p1" : "fx-fire-p2", `${crit ? "💥 暴擊噴火！" : "🔥 噴火命中！"} ${def.name} -${dmg} HP！`);
        feed.textContent = `${crit ? "💥 【連擊暴擊】" : "🔥 【噴火命中】"}${atk.name} 吐出烈焰重擊 ${def.name}，扣減 ${dmg} HP！`;
      }
    }
    updateBattleHUD();
    if (def.hp <= 0) {
      b.finished = true;
      if (dragonArena) dragonArena.triggerKO(pid);
      SFX.win();
      setTimeout(() => finishBattle(pid, true), 1350);
    }
  }

  function finishBattle(winnerId = null, alreadyMarked = false) {
    const b = battle; if (!b || (b.finished && !alreadyMarked)) return;
    b.finished = true; stopBattleLoop(); if (!alreadyMarked) SFX.win();
    const p1 = b.players[1]; const p2 = b.players[2];
    const sec = Math.max(1, Math.floor((Date.now() - b.startTs) / 1000));
    if (!winnerId) winnerId = p1.hp > p2.hp ? 1 : p2.hp > p1.hp ? 2 : 0;

    progress.battlesCompleted += 1; addXP(60); checkAutoBadges(); saveProgress();
    document.getElementById("br-winner-title").textContent = winnerId === 1 ? `👑 ${p1.name} K.O. 獲勝！` : winnerId === 2 ? `👑 ${p2.name} K.O. 獲勝！` : "🤝 勢均力敵・平手！";
    document.getElementById("br-subtitle").textContent = `對戰耗時 ${Math.floor(sec / 60)} 分 ${sec % 60} 秒 · 獲得 +60 經驗值`;
    document.getElementById("br-p1-card").classList.toggle("winner", winnerId === 1);
    document.getElementById("br-p2-card").classList.toggle("winner", winnerId === 2);

    const fmt = (p) => {
      const t = p.correct + p.wrong; const a = t ? Math.round((p.correct / t) * 100) : 0;
      return `答對 ${p.correct}/${t}（${a}%）· 最高 ${p.maxCombo} 連擊<br/>🔥 噴火 ${p.fires}（💨啞火 ${p.misfires}）· ☄️大招 ${p.ults} · 🛡️格擋 ${p.blocked}`;
    };
    document.getElementById("br-p1-name").textContent = "🔥 " + p1.name;
    document.getElementById("br-p1-hp").textContent = `${p1.hp} / ${b.maxHp} HP`;
    document.getElementById("br-p1-stats").innerHTML = fmt(p1);
    document.getElementById("br-p2-name").textContent = "⚡ " + p2.name;
    document.getElementById("br-p2-hp").textContent = `${p2.hp} / ${b.maxHp} HP`;
    document.getElementById("br-p2-stats").innerHTML = fmt(p2);

    renderTwoPlayerErrorSummary(document.getElementById("br-review-list"), p1.name, p1.wrongRecords, p2.name, p2.wrongRecords);
    showBattlePanel("result");
  }

  // ---------- VOCABULARY MANAGER (2,005 JH + 4,162 HS Words & 255 Images!) ----------
  let mgrPage = 1;
  const MGR_PAGE_SIZE = 40;

  function getManagerFiltered() {
    const fl = document.getElementById("mgr-floor").value;
    const theme = document.getElementById("mgr-theme").value;
    const imgF = document.getElementById("mgr-img-filter").value;
    const q = document.getElementById("mgr-search").value.trim().toLowerCase();
    const combined = [...vocabDB, ...hsExtraDB];
    return combined.filter((w) => {
      if (!matchesFloorFilter(w, fl)) return false;
      if (!matchesThemeFilter(w, theme)) return false;
      if (imgF === "has_img" && !w.image_file) return false;
      if (imgF === "needs_img" && !(w.needs_image === "Y" && !w.image_file)) return false;
      if (imgF === "curated" && w.example_source !== "精修") return false;
      if (q && !`${w.word} ${w.zh} ${w.example_en || ""} ${w.collocation || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function renderManagerTable() {
    const rows = getManagerFiltered();
    const totalPages = Math.max(1, Math.ceil(rows.length / MGR_PAGE_SIZE));
    if (mgrPage > totalPages) mgrPage = totalPages;
    const pageRows = rows.slice((mgrPage - 1) * MGR_PAGE_SIZE, mgrPage * MGR_PAGE_SIZE);

    document.getElementById("mgr-count-info").textContent = `顯示 ${rows.length.toLocaleString()} 筆（國中 ${vocabDB.length.toLocaleString()} 字＋高中 ${hsExtraDB.length.toLocaleString()} 字＝共 ${(vocabDB.length + hsExtraDB.length).toLocaleString()} 字）`;
    document.getElementById("mgr-page-info").textContent = `${mgrPage} / ${totalPages}`;

    const tbody = document.getElementById("mgr-tbody");
    tbody.innerHTML = pageRows.map((w) => {
      const imgCell = w.image_file
        ? `<img class="tbl-thumb" src="${resolveImageUrl(w.image_file)}" alt="${w.word}" loading="lazy" />`
        : `<div class="tbl-no-img">${w.needs_image === "Y" ? "待補" : "—"}</div>`;
      const isHS = isHsWord(w);
      return `
        <tr>
          <td>${imgCell}</td>
          <td><span class="tbl-word">${w.word}</span><span class="tbl-pos">${w.pos || ""}</span></td>
          <td><strong>${w.zh}</strong></td>
          <td>
            <span class="pill ${isHS ? "pill-theme" : w.floor <= 10 ? "pill-green" : "pill-blue"}">${isHS ? "高中 Lv." + w.hs_level : w.floor + "階"}</span>
            <div class="muted-text" style="font-size:0.74rem;margin-top:2px;">${isHS ? "星界高中" : "會考 " + (w.exam_freq || 0) + " 次"}</div>
          </td>
          <td>${w.theme}</td>
          <td class="tbl-example">${w.example_en ? `<div>${w.example_en}</div>` : `<span style="color:var(--ink-light)">尚無例句</span>`}${w.example_zh ? `<div style="color:var(--ink-light)">${w.example_zh}</div>` : ""}</td>
          <td>
            <div class="tbl-actions">
              <button class="btn btn-ghost btn-xs" data-speak="${w.word.replace(/"/g, "&quot;")}" type="button">🔊</button>
              ${isHS ? "" : `<button class="btn btn-soft btn-xs" data-edit="${w.id}" type="button">編輯</button><button class="btn btn-danger-soft btn-xs" data-del="${w.id}" type="button">刪除</button>`}
            </div>
          </td>
        </tr>`;
    }).join("");

    tbody.querySelectorAll("[data-speak]").forEach((b) => b.addEventListener("click", () => speakText(b.dataset.speak)));
    tbody.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => openWordModal(vocabById.get(String(b.dataset.edit)))));
    tbody.querySelectorAll("[data-del]").forEach((b) => {
      b.addEventListener("click", () => {
        const w = vocabById.get(String(b.dataset.del));
        if (!w || !confirm(`確定要刪除單字「${w.word}（${w.zh}）」嗎？`)) return;
        vocabDB = vocabDB.filter((x) => String(x.id) !== String(w.id));
        saveCustomDB(); renderManagerTable(); showToast(`已刪除 ${w.word}`);
      });
    });
  }

  function openWordModal(wordObj = null) {
    document.getElementById("modal-title").textContent = wordObj ? `編輯單字：${wordObj.word}` : "新增單字";
    document.getElementById("wf-id").value = wordObj ? wordObj.id : "";
    document.getElementById("wf-word").value = wordObj ? wordObj.word : "";
    document.getElementById("wf-pos").value = wordObj ? wordObj.pos || "n." : "n.";
    document.getElementById("wf-zh").value = wordObj ? wordObj.zh : "";
    document.getElementById("wf-theme").value = wordObj ? wordObj.theme : THEMES[0].name;
    document.getElementById("wf-floor").value = wordObj ? wordObj.floor || 5 : 5;
    document.getElementById("wf-freq").value = wordObj ? wordObj.exam_freq || 0 : 0;
    document.getElementById("wf-needs-img").value = wordObj ? wordObj.needs_image || "N" : "Y";
    document.getElementById("wf-example-en").value = wordObj ? wordObj.example_en || "" : "";
    document.getElementById("wf-example-zh").value = wordObj ? wordObj.example_zh || "" : "";
    document.getElementById("wf-collocation").value = wordObj ? wordObj.collocation || "" : "";
    document.getElementById("wf-image-file").value = wordObj ? wordObj.image_file || "" : "";
    updateModalImgPreview(wordObj ? wordObj.image_file : "");
    document.getElementById("word-modal").classList.remove("hidden");
  }

  function updateModalImgPreview(src) {
    const box = document.getElementById("wf-img-preview");
    if (src) { box.innerHTML = `<img src="${resolveImageUrl(src)}" alt="預覽圖" />`; box.classList.remove("hidden"); }
    else { box.innerHTML = ""; box.classList.add("hidden"); }
  }

  function parseCSVText(text) {
    const rows = []; let cur = []; let val = ""; let inQ = false;
    const clean = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQ) { if (ch === '"' && clean[i + 1] === '"') { val += '"'; i++; } else if (ch === '"') inQ = false; else val += ch; }
      else {
        if (ch === '"') inQ = true;
        else if (ch === ",") { cur.push(val); val = ""; }
        else if (ch === "\n" || ch === "\r") { if (ch === "\r" && clean[i + 1] === "\n") i++; cur.push(val); if (cur.some((c) => c.trim() !== "")) rows.push(cur); cur = []; val = ""; }
        else val += ch;
      }
    }
    if (val || cur.length) { cur.push(val); if (cur.some((c) => c.trim() !== "")) rows.push(cur); }
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim());
    return rows.slice(1).map((r, idx) => {
      const obj = {}; headers.forEach((h, i) => (obj[h] = (r[i] || "").trim()));
      const word = obj.word || obj["英文"] || ""; const zh = obj.zh || obj["中文"] || "";
      const freq = parseInt(obj.exam_freq || "0", 10) || 0;
      const fl = Math.max(1, Math.min(20, parseInt(obj.floor || (freq >= 1 ? "5" : "15"), 10) || 5));
      return {
        id: parseInt(obj.id || String(idx + 1), 10) || idx + 1, word,
        slug: word.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""),
        pos: obj.pos || "n.", zh, tier: obj.tier || (freq >= 1 ? "初階" : "進階"),
        floor: fl, curriculum_level: obj.curriculum_level || "基本", theme: obj.theme || "常用名詞",
        sub_topic: obj.sub_topic || "", exam_freq: freq,
        needs_image: (obj.needs_image || (obj.image_file ? "Y" : "N")).toUpperCase(),
        image_file: obj.image_file || "", example_en: obj.example_en || "", example_zh: obj.example_zh || "",
        collocation: obj.collocation || "", example_source: obj.example_source || (obj.example_en ? "自訂" : "待補"), image_prompt: obj.image_prompt || "",
      };
    }).filter((x) => x.word && x.zh);
  }

  function exportVocabCSV() {
    const fields = ["id", "word", "pos", "zh", "tier", "floor", "curriculum_level", "theme", "sub_topic", "exam_freq", "needs_image", "image_file", "example_en", "example_zh", "collocation", "example_source", "image_prompt"];
    const esc = (v) => { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const lines = [fields.join(","), ...vocabDB.map((w) => fields.map((f) => esc(w[f])).join(","))];
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "vocab_master.csv"; a.click();
    showToast("已匯出 vocab_master.csv", "success");
  }

  // ---------- Keyboard Shortcuts ----------
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
    const k = e.key.toLowerCase();

    if (currentView === "ladder" && ladderSubView === "flashcards") {
      if (e.code === "Space") { e.preventDefault(); flipFlashcard(); }
      else if (e.key === "ArrowRight" && fcDeck.length) { fcIdx = (fcIdx + 1) % fcDeck.length; renderCurrentFlashcard(); }
      else if (e.key === "ArrowLeft" && fcDeck.length) { fcIdx = (fcIdx - 1 + fcDeck.length) % fcDeck.length; renderCurrentFlashcard(); }
      else if (k === "s" && fcDeck[fcIdx]) speakText(fcDeck[fcIdx].word);
      return;
    }

    if (currentView === "ladder" && ladderSubView === "boss" && sb && !sb.finished) {
      const map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
      if (k in map) { e.preventDefault(); handleBossQuizAnswer(map[k]); }
      else if (k === "e") { e.preventDefault(); launchHeroAttack(false); }
      else if (k === "q") { e.preventDefault(); launchHeroAttack(true); }
      return;
    }

    if (currentView === "ladder" && ladderSubView === "wrong_drill" && wrongQuiz) {
      const map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
      if (!wrongQuiz.answered && k in map) handleWrongDrillAnswer(map[k]);
      else if (wrongQuiz.answered && (e.key === "Enter" || e.code === "Space")) { e.preventDefault(); document.getElementById("btn-quiz-next").click(); }
      return;
    }

    if (currentView === "battle" && battle && !battle.finished && !document.getElementById("battle-play").classList.contains("hidden")) {
      const p1Opt = { a: 0, s: 1, d: 2, f: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
      const p2Opt = { j: 0, k: 1, l: 2, ";": 3 };
      if (k in p1Opt) { e.preventDefault(); handleBattleAnswer(1, p1Opt[k]); }
      else if (k in p2Opt) { e.preventDefault(); handleBattleAnswer(2, p2Opt[k]); }
      else if (k === "e") { e.preventDefault(); launchFireAttack(1, false); }
      else if (k === "q") { e.preventDefault(); launchFireAttack(1, true); }
      else if (k === "i") { e.preventDefault(); launchFireAttack(2, false); }
      else if (k === "o") { e.preventDefault(); launchFireAttack(2, true); }
    }
  });

  // ---------- Event Wiring ----------
  function bindEvents() {
    document.getElementById("nav-brand").addEventListener("click", () => switchView("ladder"));
    document.querySelectorAll(".nav-tab").forEach((t) => t.addEventListener("click", () => switchView(t.dataset.view)));

    document.getElementById("btn-sound-toggle").addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem(STORAGE_SOUND_KEY, soundEnabled ? "on" : "off");
      renderHeaderStats();
      showToast(soundEnabled ? "🔊 音效已開啟" : "🔇 音效已靜音");
    });

    document.getElementById("btn-dismiss-decay").addEventListener("click", () => {
      decayNoticeMsg = "";
      document.getElementById("decay-banner").classList.add("hidden");
    });

    // Map Hub & Realm Toggle buttons
    document.getElementById("btn-toggle-realm").addEventListener("click", () => {
      mapRealm = mapRealm === "jh" ? "hs" : "jh";
      selectedNodeId = mapRealm === "hs" ? "hs1" : "t1";
      renderMapHub();
    });
    document.querySelectorAll("#mfd-hs-level-row .hs-lv-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        selectedHsLevel = chip.dataset.hslv || "all";
        renderMapHub();
      });
    });
    document.getElementById("btn-start-ladder").addEventListener("click", () => startTownBossBattle(selectedNodeId));
    document.getElementById("btn-start-wrong-train").addEventListener("click", () => startWrongBookDrill("jh"));
    document.getElementById("btn-start-hs-wrong-train")?.addEventListener("click", () => startWrongBookDrill("hs"));
    document.getElementById("btn-open-fc").addEventListener("click", () => {
      const node = getTerritoryNode(selectedNodeId);
      if (node.isWrongCitadel) {
        document.getElementById("fc-floor").value = "all";
        document.getElementById("fc-theme").value = "all";
        document.getElementById("fc-filter").value = node.isHS ? "hs_wrong_only" : "wrong_only";
      } else if (node.isHS) {
        document.getElementById("fc-floor").value = `hstheme:${node.theme}`;
        document.getElementById("fc-theme").value = "all";
        document.getElementById("fc-filter").value = "priority";
      } else {
        document.getElementById("fc-floor").value = `theme:${node.theme}`;
        document.getElementById("fc-theme").value = "all";
        document.getElementById("fc-filter").value = "priority";
      }
      showLadderSubView("flashcards");
      refreshFlashcardDeck();
    });
    document.getElementById("btn-fc-back").addEventListener("click", () => { showLadderSubView("hub"); renderMapHub(); });

    document.getElementById("btn-toggle-insights").addEventListener("click", (e) => {
      const dr = document.getElementById("insights-drawer");
      const open = dr.classList.toggle("hidden") === false;
      e.currentTarget.textContent = open ? "📊 收合詳細統計" : "📊 成就與詳細統計";
    });

    document.getElementById("btn-export-progress").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "vocab_adventure_progress_v7.json"; a.click();
      showToast("已下載進度備份檔", "success");
    });
    document.getElementById("input-import-progress").addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { progress = Object.assign(defaultProgress(), JSON.parse(r.result)); migrateWrongBanks(); saveProgress(); renderMapHub(); showToast("進度還原成功！", "success"); } catch { showToast("備份檔格式錯誤"); } };
      r.readAsText(f); e.target.value = "";
    });

    // Single-Player Boss Battle controls
    document.getElementById("btn-quit-boss").addEventListener("click", () => { stopBossBattleLoop(); showLadderSubView("hub"); renderMapHub(); });
    document.getElementById("sb-slash-btn").addEventListener("click", () => launchHeroAttack(false));
    document.getElementById("sb-ult-btn").addEventListener("click", () => launchHeroAttack(true));

    // Wrong-Book Drill controls
    document.getElementById("btn-quit-quiz").addEventListener("click", () => { stopWrongTimer(); showLadderSubView("hub"); renderMapHub(); });
    document.getElementById("btn-quiz-next").addEventListener("click", () => {
      if (!wrongQuiz) return;
      wrongQuiz.idx += 1;
      if (wrongQuiz.idx >= wrongQuiz.questions.length) finishWrongDrill();
      else renderWrongQuestion();
    });

    // Result actions
    document.getElementById("btn-ladder-next-run").addEventListener("click", (e) => {
      const nid = e.currentTarget.dataset.nodeId || selectedNodeId || "t1";
      startTownBossBattle(nid);
    });
    document.getElementById("btn-quiz-review-wrong").addEventListener("click", (e) => {
      startWrongBookDrill(e.currentTarget.dataset.realm || "jh");
    });
    document.getElementById("btn-ladder-back-hub").addEventListener("click", () => { showLadderSubView("hub"); renderMapHub(); });

    // Flashcards
    ["fc-floor", "fc-theme", "fc-filter"].forEach((id) => document.getElementById(id).addEventListener("change", refreshFlashcardDeck));
    document.getElementById("fc-search").addEventListener("input", refreshFlashcardDeck);
    document.getElementById("fc-shuffle").addEventListener("click", () => { fcDeck = shuffle(fcDeck); fcIdx = 0; renderCurrentFlashcard(); });
    document.getElementById("fc-scene").addEventListener("click", (e) => { if (!e.target.closest("button")) flipFlashcard(); });
    document.getElementById("fc-speak-word").addEventListener("click", (e) => { e.stopPropagation(); if (fcDeck[fcIdx]) speakText(fcDeck[fcIdx].word); });
    document.getElementById("fc-speak-example").addEventListener("click", (e) => { e.stopPropagation(); if (fcDeck[fcIdx]?.example_en) speakText(fcDeck[fcIdx].example_en); });
    document.getElementById("fc-prev").addEventListener("click", () => { if (!fcDeck.length) return; fcIdx = (fcIdx - 1 + fcDeck.length) % fcDeck.length; renderCurrentFlashcard(); });
    document.getElementById("fc-next").addEventListener("click", () => { if (!fcDeck.length) return; fcIdx = (fcIdx + 1) % fcDeck.length; renderCurrentFlashcard(); });
    document.getElementById("fc-mark-mastered").addEventListener("click", () => {
      if (!fcDeck[fcIdx]) return;
      const w = fcDeck[fcIdx]; markMastered(w.id); addXP(5); checkAutoBadges(); saveProgress(); SFX.correct();
      showToast(`✅ 已掌握「${w.word}」(+5 XP)`, "success");
      fcIdx = (fcIdx + 1) % fcDeck.length; renderCurrentFlashcard();
    });
    document.getElementById("fc-add-wrong").addEventListener("click", () => {
      if (!fcDeck[fcIdx]) return;
      const w = fcDeck[fcIdx];
      recordMistake(w.id, "字卡"); saveProgress();
      showToast(`📌 已將「${w.word}」加入${isHsWord(w) ? "星界" : "國中"}錯題黑堡`);
      renderCurrentFlashcard();
    });

    // 2P Battle Two-Tier Scope Selector & Duel Controls
    document.getElementById("b-scope-type")?.addEventListener("change", updateBattleScopeUI);
    document.getElementById("b-scope-detail")?.addEventListener("change", updateBattleScopeSummary);
    document.getElementById("b-difficulty")?.addEventListener("change", updateBattleScopeSummary);
    document.getElementById("btn-start-battle").addEventListener("click", startBattle);
    document.getElementById("btn-quit-battle").addEventListener("click", () => {
      if (window.NetMultiplayer?.isOnlineBattleActive?.()) window.NetMultiplayer.quitOnlineBattle();
      else finishBattle(null, false);
    });
    document.getElementById("btn-toggle-visual").addEventListener("click", () => {
      if (window.NetMultiplayer?.isOnlineBattleActive?.()) { window.NetMultiplayer.toggleVisualStyle(); return; }
      if (battle) applyVisualStyle(battle.visualStyle === "tug" ? "fire" : "tug");
    });
    document.getElementById("btn-toggle-battle-layout").addEventListener("click", () => {
      if (!battle) return;
      const next = battle.layout === "tablet" ? "desktop" : "tablet";
      applyBattleLayout(next);
      showToast(next === "tablet" ? "📱 已切換平板上下對向（上方 180°）" : "💻 已切換電腦左右分割");
    });
    document.getElementById("b-p1-fire-btn").addEventListener("click", () => launchFireAttack(1, false));
    document.getElementById("b-p1-ult-btn").addEventListener("click", () => launchFireAttack(1, true));
    document.getElementById("b-p2-fire-btn").addEventListener("click", () => launchFireAttack(2, false));
    document.getElementById("b-p2-ult-btn").addEventListener("click", () => launchFireAttack(2, true));
    document.getElementById("btn-battle-rematch").addEventListener("click", () => {
      if (window.NetMultiplayer?.wasLastBattleOnline?.()) window.NetMultiplayer.requestRematch();
      else startBattle();
    });
    document.getElementById("btn-battle-back").addEventListener("click", () => {
      window.NetMultiplayer?.leaveOnlineRoom?.();
      showBattlePanel("setup");
      updateBattleScopeUI();
    });

    // Manager
    ["mgr-floor", "mgr-theme", "mgr-img-filter"].forEach((id) => document.getElementById(id).addEventListener("change", () => { mgrPage = 1; renderManagerTable(); }));
    document.getElementById("mgr-search").addEventListener("input", () => { mgrPage = 1; renderManagerTable(); });
    document.getElementById("mgr-prev-page").addEventListener("click", () => { if (mgrPage > 1) { mgrPage--; renderManagerTable(); } });
    document.getElementById("mgr-next-page").addEventListener("click", () => { mgrPage++; renderManagerTable(); });
    document.getElementById("mgr-add-btn").addEventListener("click", () => openWordModal(null));
    document.getElementById("mgr-export-csv").addEventListener("click", exportVocabCSV);
    document.getElementById("mgr-import-csv").addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { const p = parseCSVText(r.result); if (!p.length) { showToast("CSV 格式不符"); return; } vocabDB = p; saveCustomDB(); mgrPage = 1; renderManagerTable(); showToast(`✅ 成功匯入 ${p.length} 筆！`, "success"); };
      r.readAsText(f); e.target.value = "";
    });
    document.getElementById("mgr-reset-db").addEventListener("click", () => {
      if (!confirm("要還原成專案內建的 2,005 國中單字庫嗎？（不影響冒險進度）")) return;
      localStorage.removeItem(STORAGE_CUSTOM_DB_KEY); vocabDB = loadVocabDB(); rebuildIndex(); renderManagerTable(); showToast("已還原內建單字庫");
    });

    // Modal
    document.getElementById("modal-close").addEventListener("click", () => document.getElementById("word-modal").classList.add("hidden"));
    document.getElementById("wf-cancel").addEventListener("click", () => document.getElementById("word-modal").classList.add("hidden"));
    document.getElementById("wf-image-file").addEventListener("input", (e) => updateModalImgPreview(e.target.value.trim()));
    document.getElementById("wf-image-upload").addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { document.getElementById("wf-image-file").value = r.result; updateModalImgPreview(r.result); }; r.readAsDataURL(f); e.target.value = "";
    });
    document.getElementById("word-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("wf-id").value;
      const word = document.getElementById("wf-word").value.trim(); const zh = document.getElementById("wf-zh").value.trim();
      if (!word || !zh) return;
      const fl = Math.max(1, Math.min(20, parseInt(document.getElementById("wf-floor").value, 10) || 5));
      const freq = parseInt(document.getElementById("wf-freq").value, 10) || 0;
      const entry = {
        id: editId ? parseInt(editId, 10) : Math.max(0, ...vocabDB.map((w) => Number(w.id) || 0)) + 1,
        word, slug: word.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""),
        pos: document.getElementById("wf-pos").value.trim() || "n.", zh,
        tier: freq >= 1 ? "初階" : "進階", floor: fl, curriculum_level: "自訂",
        theme: document.getElementById("wf-theme").value, sub_topic: "", exam_freq: freq,
        needs_image: document.getElementById("wf-needs-img").value, image_file: document.getElementById("wf-image-file").value.trim(),
        example_en: document.getElementById("wf-example-en").value.trim(), example_zh: document.getElementById("wf-example-zh").value.trim(),
        collocation: document.getElementById("wf-collocation").value.trim(), example_source: document.getElementById("wf-example-en").value.trim() ? "自訂" : "待補", image_prompt: "",
      };
      if (editId) { const idx = vocabDB.findIndex((w) => String(w.id) === String(editId)); if (idx >= 0) vocabDB[idx] = { ...vocabDB[idx], ...entry }; }
      else vocabDB.unshift(entry);
      saveCustomDB(); document.getElementById("word-modal").classList.add("hidden"); renderManagerTable(); showToast(`💾 已儲存單字「${word}」`, "success");
    });
  }

  function openFlashcardForWord(wordStr) {
    if (!wordStr) return;
    const key = String(wordStr).toLowerCase().trim();
    const allWords = [...vocabDB, ...hsExtraDB];
    const found = allWords.find((w) => w.word.toLowerCase() === key) ||
      allWords.find((w) => w.word.toLowerCase().split("/")[0].trim() === key);
    if (!found) { showToast(`找不到「${wordStr}」單字卡`); return; }
    switchView("ladder");
    document.getElementById("fc-floor").value = "all";
    document.getElementById("fc-theme").value = "all";
    document.getElementById("fc-filter").value = "all";
    document.getElementById("fc-search").value = found.word;
    showLadderSubView("flashcards");
    refreshFlashcardDeck();
    const idx = fcDeck.findIndex((w) => String(w.id) === String(found.id));
    if (idx >= 0) { fcIdx = idx; renderCurrentFlashcard(); }
  }

  // ---------- Expose Shared Bridge for v7 Modules ----------
  window.VocabEngine = {
    getVocabDB: () => vocabDB,
    getHsExtraDB: () => hsExtraDB,
    getAllWords: () => [...vocabDB, ...hsExtraDB],
    getWordById: (id) => vocabById.get(String(id)),
    getProgress: () => progress,
    THEMES,
    HS_THEMES,
    MAP_TOWNS_JH,
    MAP_TOWNS_HS,
    isHsWord,
    resolveImageUrl,
    escapeHtml,
    shuffle,
    makeClozeSentence,
    pickDistractors,
    buildQuestion,
    renderPromptHTML,
    buildErrorRecord,
    renderErrorCardHtml,
    renderSingleErrorSummary,
    renderTwoPlayerErrorSummary,
    getBattlePoolAndMeta,
    ensureDragonArena,
    showBattlePanel,
    applyVisualStyle,
    triggerClashFX,
    recordMistake,
    recordCorrectForWrongBank,
    markMastered,
    addXP,
    unlockBadge,
    checkAutoBadges,
    saveProgress,
    renderMapHub,
    switchView,
    openFlashcardForWord,
    SFX,
    speakText,
    showToast,
  };

  // ---------- Boot ----------
  populateSelects();
  evaluateDailyDecay();
  bindEvents();
  updateBattleScopeUI();
  renderMapHub();
})();
