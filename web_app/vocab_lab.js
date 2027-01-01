/* ==========================================================================
   v7 Vocabulary Knowledge Lab (📖 辨析與字源)
   - 54 JH+HS Semantic Synonym Groups with Degree/Nuance Ladders
   - 80 JH+HS Confusable Spelling Pairs/Trios with Memory Tips
   - 582 Curated Transparent High-School Etymology & Prefix/Root/Suffix Entries
   - Dual Integration: Dedicated Browsable Lab + 3 Specialized Quizzes + Flashcard/Error-Card Hooks
   ========================================================================== */
(function () {
  "use strict";

  const E = () => window.VocabEngine;

  const SYN = Array.isArray(window.SYNONYM_GROUPS) ? window.SYNONYM_GROUPS : [];
  const CONF = Array.isArray(window.CONFUSABLE_WORDS) ? window.CONFUSABLE_WORDS : [];
  const ETYM = Array.isArray(window.HS_ETYMOLOGY) ? window.HS_ETYMOLOGY : [];

  // Build O(1) word lookup indices
  const synByWord = new Map();
  const confByWord = new Map();
  const etymByWord = new Map();

  function normKey(w) {
    return String(w || "").split("/")[0].replace(/\([^)]*\)/g, "").trim().toLowerCase();
  }

  SYN.forEach((g) => {
    (g.words || []).forEach((item) => {
      const k = normKey(item.word);
      if (!synByWord.has(k)) synByWord.set(k, []);
      synByWord.get(k).push({ group: g, item });
    });
  });

  CONF.forEach((g) => {
    (g.items || []).forEach((item) => {
      const k = normKey(item.word);
      if (!confByWord.has(k)) confByWord.set(k, []);
      confByWord.get(k).push({ group: g, item });
    });
  });

  ETYM.forEach((entry) => {
    const k = normKey(entry.word);
    if (!etymByWord.has(k)) etymByWord.set(k, entry);
  });

  /* ------------------------------------------------------------------------
     1. Flashcard Back & Error Review Card Knowledge Integration
     ------------------------------------------------------------------------ */
  function renderFlashcardKnowledge(wordObj, containerEl) {
    if (!containerEl || !wordObj) return;
    const k = normKey(wordObj.word);
    const etym = etymByWord.get(k);
    const confs = confByWord.get(k) || [];
    const syns = synByWord.get(k) || [];

    if (!etym && !confs.length && !syns.length) {
      containerEl.innerHTML = "";
      containerEl.classList.add("hidden");
      return;
    }

    const esc = E().escapeHtml;
    const blocks = [];

    if (etym) {
      const partsHtml = (etym.parts || []).map((p) => `<span class="etym-part-pill">${esc(p)}</span>`).join(`<span class="etym-plus">＋</span>`);
      blocks.push(`
        <div class="fck-block fck-etym">
          <div class="fck-title">🧩 高中字源拆解 <code>${esc(etym.breakdown)}</code></div>
          <div class="fck-parts">${partsHtml}</div>
          <div class="fck-desc">${esc(etym.origin_story)}</div>
        </div>`);
    }

    if (confs.length) {
      const c = confs[0].group;
      blocks.push(`
        <div class="fck-block fck-conf">
          <div class="fck-title">🔎 易混淆警戒：<strong>${esc(c.words)}</strong>（${esc(c.trap_type)}）</div>
          <div class="fck-desc">${esc(c.memory_tip)}</div>
        </div>`);
    }

    if (syns.length) {
      const s = syns[0];
      const peers = s.group.words.filter((x) => normKey(x.word) !== k).slice(0, 4).map((x) => `${x.word}(${x.zh})`).join(" · ");
      blocks.push(`
        <div class="fck-block fck-syn">
          <div class="fck-title">🎭 ${esc(s.group.icon)} ${esc(s.group.title)}｜<span class="fck-tag">${esc(s.item.tag)}</span></div>
          <div class="fck-desc">${esc(s.item.diff)}${peers ? `<br/><span class="muted-text">同群比較：${esc(peers)}</span>` : ""}</div>
        </div>`);
    }

    containerEl.innerHTML = blocks.join("");
    containerEl.classList.remove("hidden");
  }

  function getMiniKnowledgeHtml(wordStr) {
    const k = normKey(wordStr);
    const esc = E().escapeHtml;
    const hints = [];
    const etym = etymByWord.get(k);
    if (etym) hints.push(`🧩 <strong>${esc(etym.breakdown)}</strong>（${esc((etym.parts || []).join(" + "))}）`);
    const confs = confByWord.get(k);
    if (confs && confs.length) hints.push(`🔎 易混淆：<strong>${esc(confs[0].group.words)}</strong>（${esc(confs[0].group.trap_type)}）`);
    const syns = synByWord.get(k);
    if (syns && syns.length) hints.push(`🎭 同義差異［${esc(syns[0].item.tag)}］：${esc(syns[0].item.diff)}`);
    if (!hints.length) return "";
    return `<div class="err-know-hint">${hints.slice(0, 2).join(" ｜ ")}</div>`;
  }

  /* ------------------------------------------------------------------------
     2. Dedicated Lab Catalog UI (3 Tabs + Search & Category Filters)
     ------------------------------------------------------------------------ */
  let activeLabTab = "syn"; // 'syn' | 'conf' | 'etym'
  let etymPage = 1;
  const ETYM_PAGE_SIZE = 30;

  function populateLabFilters() {
    const synCat = document.getElementById("lab-syn-cat");
    if (synCat && synCat.options.length === 0) {
      const cats = [...new Set(SYN.map((g) => g.category))];
      synCat.innerHTML = `<option value="all">全部語意領域（${SYN.length} 組）</option>` +
        cats.map((c) => `<option value="${c}">${c}（${SYN.filter((g) => g.category === c).length} 組）</option>`).join("");
    }
    const confCat = document.getElementById("lab-conf-cat");
    if (confCat && confCat.options.length === 0) {
      const cats = [...new Set(CONF.map((g) => g.category))];
      confCat.innerHTML = `<option value="all">全部混淆類型（${CONF.length} 組）</option>` +
        cats.map((c) => `<option value="${c}">${c}（${CONF.filter((g) => g.category === c).length} 組）</option>`).join("");
    }
    const etymFam = document.getElementById("lab-etym-fam");
    if (etymFam && etymFam.options.length === 0) {
      const fams = [...new Set(ETYM.map((e) => e.root_family))].sort();
      etymFam.innerHTML = `<option value="all">全部字根／構詞家族（${ETYM.length} 字）</option>` +
        fams.map((f) => `<option value="${f}">${f}（${ETYM.filter((e) => e.root_family === f).length} 字）</option>`).join("");
    }
  }

  function setLabTab(tab) {
    activeLabTab = tab;
    ["syn", "conf", "etym"].forEach((t) => {
      document.getElementById(`btn-lab-tab-${t}`)?.classList.toggle("active", t === tab);
      document.getElementById(`lab-panel-${t}`)?.classList.toggle("hidden", t !== tab);
    });
    document.getElementById("lab-quiz-stage")?.classList.add("hidden");
    document.getElementById("lab-catalog-shell")?.classList.remove("hidden");
    renderActiveLabCatalog();
  }

  function renderActiveLabCatalog() {
    if (activeLabTab === "syn") renderSynCatalog();
    else if (activeLabTab === "conf") renderConfCatalog();
    else renderEtymCatalog();
  }

  function renderSynCatalog() {
    const cat = document.getElementById("lab-syn-cat")?.value || "all";
    const q = (document.getElementById("lab-syn-search")?.value || "").trim().toLowerCase();
    const esc = E().escapeHtml;

    const list = SYN.filter((g) => {
      if (cat !== "all" && g.category !== cat) return false;
      if (!q) return true;
      return g.title.toLowerCase().includes(q) || g.nuance_overview.toLowerCase().includes(q) ||
        g.words.some((w) => w.word.toLowerCase().includes(q) || w.zh.toLowerCase().includes(q) || w.diff.toLowerCase().includes(q));
    });

    document.getElementById("lab-syn-count").textContent = `顯示 ${list.length} / ${SYN.length} 組同義詞群`;
    const grid = document.getElementById("lab-syn-grid");
    if (!list.length) { grid.innerHTML = `<div class="muted-text" style="padding:1rem;">找不到符合關鍵字的同義詞群。</div>`; return; }

    grid.innerHTML = list.map((g) => `
      <article class="lab-card syn-card">
        <div class="lab-card-head">
          <div class="lab-card-title"><span>${esc(g.icon)}</span><strong>${esc(g.title)}</strong></div>
          <span class="pill pill-theme">${esc(g.category)}</span>
        </div>
        <p class="lab-card-overview">${esc(g.nuance_overview)}</p>
        <div class="syn-ladder">
          ${g.words.map((w) => `
            <div class="syn-row">
              <div class="syn-word-col">
                <button class="lab-word-link" data-jump-word="${esc(w.word)}" type="button">${esc(w.word)}</button>
                <span class="muted-text">(${esc(w.pos)})</span>
                <span class="syn-zh">${esc(w.zh)}</span>
                <span class="pill ${w.realm === "高中" ? "pill-theme" : "pill-green"}" style="font-size:0.68rem;padding:1px 6px;">${w.realm === "高中" ? `高中Lv${w.hs_level}` : "國中"}</span>
                <button class="btn btn-ghost btn-xs" data-lab-speak="${esc(w.word)}" type="button">🔊</button>
              </div>
              <div class="syn-diff-col">
                <span class="syn-degree-tag">${esc(w.tag)}</span>
                <span>${esc(w.diff)}</span>
              </div>
            </div>`).join("")}
        </div>
      </article>`).join("");

    bindLabCardButtons(grid);
  }

  function renderConfCatalog() {
    const cat = document.getElementById("lab-conf-cat")?.value || "all";
    const q = (document.getElementById("lab-conf-search")?.value || "").trim().toLowerCase();
    const esc = E().escapeHtml;

    const list = CONF.filter((g) => {
      if (cat !== "all" && g.category !== cat) return false;
      if (!q) return true;
      return g.words.toLowerCase().includes(q) || g.trap_type.toLowerCase().includes(q) || g.memory_tip.toLowerCase().includes(q) ||
        g.items.some((it) => it.zh.toLowerCase().includes(q) || it.note.toLowerCase().includes(q));
    });

    document.getElementById("lab-conf-count").textContent = `顯示 ${list.length} / ${CONF.length} 組易混淆拼字`;
    const grid = document.getElementById("lab-conf-grid");
    if (!list.length) { grid.innerHTML = `<div class="muted-text" style="padding:1rem;">找不到符合條件的易混淆字組。</div>`; return; }

    grid.innerHTML = list.map((g) => `
      <article class="lab-card conf-card">
        <div class="lab-card-head">
          <div class="lab-card-title"><strong>🔎 ${esc(g.words)}</strong></div>
          <span class="pill pill-orange">${esc(g.trap_type)}</span>
        </div>
        <div class="conf-items-row">
          ${g.items.map((it) => `
            <div class="conf-item-box">
              <div class="conf-item-top">
                <button class="lab-word-link" data-jump-word="${esc(it.word)}" type="button">${esc(it.word)}</button>
                <span class="pill ${it.realm === "高中" ? "pill-theme" : "pill-green"}" style="font-size:0.68rem;padding:1px 6px;">${esc(it.realm)}</span>
                <button class="btn btn-ghost btn-xs" data-lab-speak="${esc(it.word)}" type="button">🔊</button>
              </div>
              <div class="conf-item-note">${esc(it.note || it.zh)}</div>
            </div>`).join("")}
        </div>
        <div class="conf-tip-box">💡 ${esc(g.memory_tip)}</div>
      </article>`).join("");

    bindLabCardButtons(grid);
  }

  function renderEtymCatalog() {
    const fam = document.getElementById("lab-etym-fam")?.value || "all";
    const lv = document.getElementById("lab-etym-lv")?.value || "all";
    const q = (document.getElementById("lab-etym-search")?.value || "").trim().toLowerCase();
    const esc = E().escapeHtml;

    const list = ETYM.filter((e) => {
      if (fam !== "all" && e.root_family !== fam) return false;
      if (lv !== "all" && String(e.hs_level) !== lv) return false;
      if (!q) return true;
      return e.word.toLowerCase().includes(q) || e.zh.toLowerCase().includes(q) ||
        e.breakdown.toLowerCase().includes(q) || e.origin_story.toLowerCase().includes(q) ||
        e.root_family.toLowerCase().includes(q);
    });

    const totalPages = Math.max(1, Math.ceil(list.length / ETYM_PAGE_SIZE));
    if (etymPage > totalPages) etymPage = totalPages;
    const pageRows = list.slice((etymPage - 1) * ETYM_PAGE_SIZE, etymPage * ETYM_PAGE_SIZE);

    document.getElementById("lab-etym-count").textContent = `顯示 ${list.length} / ${ETYM.length} 個精選透明可拆解高中單字`;
    document.getElementById("lab-etym-page-info").textContent = `${etymPage} / ${totalPages}`;

    const grid = document.getElementById("lab-etym-grid");
    if (!pageRows.length) { grid.innerHTML = `<div class="muted-text" style="padding:1rem;">找不到符合條件的高中字源單字。</div>`; return; }

    grid.innerHTML = pageRows.map((e) => `
      <article class="lab-card etym-card">
        <div class="lab-card-head">
          <div class="lab-card-title">
            <button class="lab-word-link" data-jump-word="${esc(e.word)}" type="button">${esc(e.word)}</button>
            <span class="syn-zh">${esc(e.zh)}</span>
            <button class="btn btn-ghost btn-xs" data-lab-speak="${esc(e.word)}" type="button">🔊</button>
          </div>
          <span class="pill pill-theme">高中 Lv.${esc(e.hs_level)}</span>
        </div>
        <div class="etym-formula-row">
          <code class="etym-breakdown">${esc(e.breakdown)}</code>
          <span class="etym-origin-pill">${esc(e.origin_lang)}</span>
        </div>
        <div class="fck-parts">
          ${(e.parts || []).map((p) => `<span class="etym-part-pill">${esc(p)}</span>`).join(`<span class="etym-plus">＋</span>`)}
        </div>
        <p class="lab-card-overview" style="margin-top:0.45rem;">📖 ${esc(e.origin_story)}</p>
      </article>`).join("");

    bindLabCardButtons(grid);
  }

  function bindLabCardButtons(container) {
    container.querySelectorAll("[data-lab-speak]").forEach((btn) => {
      btn.addEventListener("click", () => E().speakText(btn.dataset.labSpeak));
    });
    container.querySelectorAll("[data-jump-word]").forEach((btn) => {
      btn.addEventListener("click", () => E().openFlashcardForWord(btn.dataset.jumpWord));
    });
  }

  /* ------------------------------------------------------------------------
     3. Specialized Quizzes (Synonyms / Confusables / HS Etymology)
     ------------------------------------------------------------------------ */
  let labQuiz = null;

  function buildSynQuizQuestions() {
    const groups = E().shuffle(SYN.filter((g) => g.words && g.words.length >= 4)).slice(0, 10);
    return groups.map((g) => {
      const target = g.words[Math.floor(Math.random() * g.words.length)];
      const distractors = E().shuffle(g.words.filter((w) => w.word !== target.word)).slice(0, 3);
      const opts = E().shuffle([target, ...distractors]);
      return {
        mode: "syn",
        badge: `🎭 ${g.title}`,
        prompt: `在「${g.title}」同義群中，哪一個單字最符合以下語氣與細微差異？`,
        clue: `🏷️ ${target.tag}｜${target.diff}（詞性：${target.pos}）`,
        options: opts.map((o) => ({ label: o.word, sub: o.pos, isCorrect: o.word === target.word, wordObj: E().getWordById(o.id) })),
        correctIdx: opts.findIndex((o) => o.word === target.word),
        targetWord: target.word,
        targetId: target.id,
        explain: `✅ <strong>${target.word}</strong>（${target.zh}）：${target.diff}｜${g.nuance_overview}`,
      };
    });
  }

  function buildConfQuizQuestions() {
    const groups = E().shuffle(CONF.filter((g) => g.items && g.items.length >= 2)).slice(0, 10);
    return groups.map((g) => {
      const target = g.items[Math.floor(Math.random() * g.items.length)];
      const sameItems = g.items.filter((x) => x.word !== target.word);
      // Add extra confusable distractors if pair only has 2 items so user always gets 2-4 crisp options
      const extras = sameItems.length >= 3 ? [] : E().shuffle(
        CONF.filter((o) => o.pair_id !== g.pair_id).flatMap((o) => o.items)
      ).filter((x) => x.word !== target.word && !sameItems.some((s) => s.word === x.word)).slice(0, Math.max(0, 3 - sameItems.length));
      const opts = E().shuffle([target, ...sameItems.slice(0, 3), ...extras]).slice(0, 4);
      const fullWord = E().getWordById(target.id);
      const cloze = fullWord?.example_en ? E().makeClozeSentence(fullWord.word, fullWord.example_en) : { matched: false };
      return {
        mode: "conf",
        badge: `🔎 陷阱類型：${g.trap_type}`,
        prompt: cloze.matched
          ? `請小心易混淆拼字（${g.words}），選出最適合填入句子的正確拼法：`
          : `小心易混淆拼字（${g.words}）！哪一個拼法對應以下釋義？`,
        clue: cloze.matched ? cloze.html : `🎯 ${target.note || target.zh}`,
        isHtmlClue: cloze.matched,
        options: opts.map((o) => ({ label: o.word, sub: o.pos || "", isCorrect: o.word === target.word })),
        correctIdx: opts.findIndex((o) => o.word === target.word),
        targetWord: target.word,
        targetId: target.id,
        explain: `✅ <strong>${target.word}</strong>（${target.note || target.zh}）｜💡 ${g.memory_tip}`,
      };
    });
  }

  function buildEtymQuizQuestions() {
    const picked = E().shuffle(ETYM).slice(0, 10);
    return picked.map((e) => {
      const others = E().shuffle(ETYM.filter((x) => x.word !== e.word)).slice(0, 3);
      const opts = E().shuffle([e, ...others]);
      return {
        mode: "etym",
        badge: `🧩 ${e.origin_lang} · 高中 Lv.${e.hs_level}`,
        prompt: `根據以下「字根／字首／字尾」拆解與字源演變，選出對應的高中單字：`,
        clue: `🧩 ${(e.parts || []).join(" ＋ ")}<br/><small style="color:var(--ink-muted)">📖 ${E().escapeHtml(e.origin_story)}</small>`,
        isHtmlClue: true,
        options: opts.map((o) => ({ label: o.word, sub: o.zh, isCorrect: o.word === e.word })),
        correctIdx: opts.findIndex((o) => o.word === e.word),
        targetWord: e.word,
        targetId: e.id,
        explain: `✅ <strong>${e.word}</strong>（${e.zh}）＝ <code>${e.breakdown}</code>｜${e.origin_story}`,
      };
    });
  }

  function startLabQuiz(mode) {
    let qs = [];
    if (mode === "syn") qs = buildSynQuizQuestions();
    else if (mode === "conf") qs = buildConfQuizQuestions();
    else qs = buildEtymQuizQuestions();
    if (!qs.length) { E().showToast("目前沒有足夠題目"); return; }

    const titles = {
      syn: "🎭 同義詞程度辨析特訓",
      conf: "🔎 易混淆拼字排雷戰",
      etym: "🧩 高中字根字源解碼賽",
    };
    labQuiz = { mode, title: titles[mode], questions: qs, idx: 0, correct: 0, answered: false };
    document.getElementById("lab-catalog-shell").classList.add("hidden");
    document.getElementById("lab-quiz-stage").classList.remove("hidden");
    document.getElementById("lq-title").textContent = labQuiz.title;
    renderLabQuizQuestion();
  }

  function renderLabQuizQuestion() {
    const s = labQuiz;
    if (!s) return;
    const q = s.questions[s.idx];
    s.answered = false;

    document.getElementById("lq-progress").textContent = `第 ${s.idx + 1} / ${s.questions.length} 題`;
    document.getElementById("lq-score").textContent = `答對 ${s.correct} 題`;
    document.getElementById("lq-badge").textContent = q.badge;
    document.getElementById("lq-prompt").textContent = q.prompt;
    const clueEl = document.getElementById("lq-clue");
    if (q.isHtmlClue) clueEl.innerHTML = q.clue;
    else clueEl.textContent = q.clue;

    const keys = ["A", "B", "C", "D"];
    const grid = document.getElementById("lq-options");
    grid.innerHTML = q.options.map((opt, i) => `
      <button class="opt-btn" data-lq-opt="${i}" type="button">
        <span class="opt-key">${keys[i]}</span>
        <span><strong>${E().escapeHtml(opt.label)}</strong>${opt.sub && s.mode !== "etym" ? ` <small style="color:var(--ink-muted)">(${E().escapeHtml(opt.sub)})</small>` : ""}</span>
      </button>`).join("");
    grid.querySelectorAll("[data-lq-opt]").forEach((btn) => {
      btn.addEventListener("click", () => answerLabQuiz(parseInt(btn.dataset.lqOpt, 10)));
    });
    document.getElementById("lq-feedback").classList.add("hidden");
  }

  function answerLabQuiz(chosenIdx) {
    const s = labQuiz;
    if (!s || s.answered) return;
    s.answered = true;
    const q = s.questions[s.idx];
    const isRight = chosenIdx === q.correctIdx;

    document.querySelectorAll("#lq-options .opt-btn").forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correctIdx) btn.classList.add("correct");
      else if (i === chosenIdx && !isRight) btn.classList.add("wrong");
    });

    const fb = document.getElementById("lq-feedback");
    fb.classList.remove("hidden", "ok", "bad");
    if (isRight) {
      s.correct += 1;
      E().SFX.correct();
      fb.classList.add("ok");
      document.getElementById("lq-fb-main").textContent = "✅ 精準命中！";
    } else {
      E().SFX.wrong();
      fb.classList.add("bad");
      if (q.targetId) { E().recordMistake(q.targetId, s.title); E().saveProgress(); }
      document.getElementById("lq-fb-main").textContent = `❌ 答錯了！已自動收錄至對應錯題黑堡`;
    }
    document.getElementById("lq-score").textContent = `答對 ${s.correct} 題`;
    document.getElementById("lq-fb-extra").innerHTML = q.explain +
      ` <button class="btn btn-ghost btn-xs" id="lq-speak-ans" type="button" style="margin-left:6px;">🔊 發音</button>`;
    document.getElementById("lq-speak-ans")?.addEventListener("click", () => E().speakText(q.targetWord));
    document.getElementById("btn-lq-next").textContent = s.idx + 1 >= s.questions.length ? "查看成績 🏆" : "下一題 →";
  }

  function nextLabQuizStep() {
    const s = labQuiz;
    if (!s) return;
    s.idx += 1;
    if (s.idx >= s.questions.length) {
      const xp = Math.max(20, s.correct * 8);
      E().addXP(xp);
      E().checkAutoBadges();
      E().saveProgress();
      E().SFX.win();
      E().showToast(`🏆 ${s.title}完成！答對 ${s.correct}/${s.questions.length} 題，獲得 +${xp} XP！`, "badge");
      document.getElementById("lab-quiz-stage").classList.add("hidden");
      document.getElementById("lab-catalog-shell").classList.remove("hidden");
      labQuiz = null;
    } else {
      renderLabQuizQuestion();
    }
  }

  function bindLabEvents() {
    populateLabFilters();
    document.getElementById("btn-lab-tab-syn")?.addEventListener("click", () => setLabTab("syn"));
    document.getElementById("btn-lab-tab-conf")?.addEventListener("click", () => setLabTab("conf"));
    document.getElementById("btn-lab-tab-etym")?.addEventListener("click", () => setLabTab("etym"));

    document.getElementById("lab-syn-cat")?.addEventListener("change", renderSynCatalog);
    document.getElementById("lab-syn-search")?.addEventListener("input", renderSynCatalog);
    document.getElementById("lab-conf-cat")?.addEventListener("change", renderConfCatalog);
    document.getElementById("lab-conf-search")?.addEventListener("input", renderConfCatalog);
    document.getElementById("lab-etym-fam")?.addEventListener("change", () => { etymPage = 1; renderEtymCatalog(); });
    document.getElementById("lab-etym-lv")?.addEventListener("change", () => { etymPage = 1; renderEtymCatalog(); });
    document.getElementById("lab-etym-search")?.addEventListener("input", () => { etymPage = 1; renderEtymCatalog(); });
    document.getElementById("lab-etym-prev")?.addEventListener("click", () => { if (etymPage > 1) { etymPage--; renderEtymCatalog(); } });
    document.getElementById("lab-etym-next")?.addEventListener("click", () => { etymPage++; renderEtymCatalog(); });

    document.getElementById("btn-quiz-syn")?.addEventListener("click", () => startLabQuiz("syn"));
    document.getElementById("btn-quiz-conf")?.addEventListener("click", () => startLabQuiz("conf"));
    document.getElementById("btn-quiz-etym")?.addEventListener("click", () => startLabQuiz("etym"));
    document.getElementById("btn-lq-next")?.addEventListener("click", nextLabQuizStep);
    document.getElementById("btn-lq-quit")?.addEventListener("click", () => {
      labQuiz = null;
      document.getElementById("lab-quiz-stage").classList.add("hidden");
      document.getElementById("lab-catalog-shell").classList.remove("hidden");
    });
  }

  window.VocabLab = {
    renderFlashcardKnowledge,
    getMiniKnowledgeHtml,
    onEnterView: () => {
      populateLabFilters();
      renderActiveLabCatalog();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindLabEvents);
  } else {
    bindLabEvents();
  }
})();
