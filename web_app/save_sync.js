/* ==========================================================================
   v7.1 Multi-Slot Local Profiles & Cross-Device Save Sync (Zero-Backend)
   - Auto-saves & resumes on browser reopen (localStorage + visibilitychange)
   - Multi-slot local profiles for shared tablets / multiple learners
   - Compact Bitmask Save Code (AG7.xxx), Bookmarkable URL (?save=...) & QR SVG
   - Side-by-Side Conflict Comparison Modal: Overwrite vs Save as New Slot
   ========================================================================== */
(function () {
  "use strict";

  const PROFILES_KEY = "jh_vocab_profiles_v71";
  const SAVE_PREFIX = "AG7.";
  const E = () => window.VocabEngine;
  const N = () => window.NetMultiplayer;

  let store = null; // { activeSlotId, slots: [{ id, name, updatedAt, progress }] }
  let pendingImport = null; // { name, progress, fromUrl }

  /* ------------------------------------------------------------------------
     UTF-8 Safe Base64URL Helpers
     ------------------------------------------------------------------------ */
  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(b64u) {
    const pad = b64u.length % 4 === 0 ? "" : "=".repeat(4 - (b64u.length % 4));
    const bin = atob(b64u.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* ------------------------------------------------------------------------
     Compact Bitmask Progress Encoder / Decoder
     ------------------------------------------------------------------------ */
  function encodeSave(slotName, prog, maxWrong = 40, maxMastered = 80) {
    const eng = E();
    const themes = eng.THEMES;
    const hsTowns = eng.MAP_TOWNS_HS.filter((t) => !t.isWrongCitadel);
    const badges = eng.BADGES;

    let tMask = 0;
    (prog.conqueredThemes || []).forEach((th) => {
      const idx = themes.findIndex((x) => x.name === th);
      if (idx >= 0) tMask |= (1 << idx);
    });

    let hMask = 0;
    (prog.conqueredHS || []).forEach((id) => {
      const idx = hsTowns.findIndex((x) => x.id === id);
      if (idx >= 0) hMask |= (1 << idx);
    });

    let bMask = 0;
    (prog.badges || []).forEach((bid) => {
      const idx = badges.findIndex((x) => x.id === bid);
      if (idx >= 0) bMask |= (1 << idx);
    });

    const packBank = (bank) => {
      return Object.entries(bank || {})
        .sort((a, b) => (b[1].lastSeen || 0) - (a[1].lastSeen || 0))
        .slice(0, maxWrong)
        .map(([id, v]) => [Number(id) || id, v.streak || 0]);
    };

    const payload = {
      v: 1,
      n: String(slotName || "勇者").slice(0, 12),
      x: Number(prog.xp) || 0,
      t: tMask,
      h: hMask,
      b: bMask,
      d: (prog.lastChallengeDate || "").replace(/-/g, ""),
      s: Number(prog.streakDays) || 0,
      q: Number(prog.quizzesCompleted) || 0,
      bt: Number(prog.battlesCompleted) || 0,
      bc: Number(prog.bestCombo) || 0,
      g: Number(prog.graduatedCount) || 0,
      hg: Number(prog.hsGraduatedCount) || 0,
    };
    const wArr = packBank(prog.wrongBank);
    const hwArr = packBank(prog.hsWrongBank);
    const mArr = (prog.masteredIds || []).slice(-maxMastered).map((x) => Number(x) || x);
    if (wArr.length) payload.w = wArr;
    if (hwArr.length) payload.hw = hwArr;
    if (mArr.length) payload.m = mArr;

    return SAVE_PREFIX + toBase64Url(JSON.stringify(payload));
  }

  function decodeSave(rawInput) {
    if (!rawInput) return null;
    let code = String(rawInput).trim();
    // Accept full URL containing ?save=...
    if (code.includes("save=")) {
      try {
        const u = new URL(code);
        code = u.searchParams.get("save") || code;
      } catch {
        const m = code.match(/[?&]save=([^&#\s]+)/);
        if (m) code = decodeURIComponent(m[1]);
      }
    }
    if (!code.startsWith(SAVE_PREFIX)) return null;
    try {
      const obj = JSON.parse(fromBase64Url(code.slice(SAVE_PREFIX.length)));
      if (!obj || obj.v !== 1) return null;

      const eng = E();
      const themes = eng.THEMES;
      const hsTowns = eng.MAP_TOWNS_HS.filter((t) => !t.isWrongCitadel);
      const badges = eng.BADGES;

      const prog = eng.defaultProgress();
      prog.xp = Number(obj.x) || 0;
      prog.streakDays = Number(obj.s) || 0;
      prog.quizzesCompleted = Number(obj.q) || 0;
      prog.battlesCompleted = Number(obj.bt) || 0;
      prog.bestCombo = Number(obj.bc) || 0;
      prog.graduatedCount = Number(obj.g) || 0;
      prog.hsGraduatedCount = Number(obj.hg) || 0;

      if (obj.d && String(obj.d).length === 8) {
        const ds = String(obj.d);
        prog.lastChallengeDate = `${ds.slice(0, 4)}-${ds.slice(4, 6)}-${ds.slice(6, 8)}`;
        prog.lastDecayCheckedDate = prog.lastChallengeDate;
      }

      const tMask = Number(obj.t) || 0;
      themes.forEach((th, idx) => { if (tMask & (1 << idx)) prog.conqueredThemes.push(th.name); });

      const hMask = Number(obj.h) || 0;
      hsTowns.forEach((ht, idx) => { if (hMask & (1 << idx)) prog.conqueredHS.push(ht.id); });

      const bMask = Number(obj.b) || 0;
      badges.forEach((bd, idx) => { if (bMask & (1 << idx)) prog.badges.push(bd.id); });

      if (Array.isArray(obj.w)) {
        obj.w.forEach(([id, st]) => { prog.wrongBank[String(id)] = { wrongCount: 1, streak: Number(st) || 0, lastSeen: Date.now() }; });
      }
      if (Array.isArray(obj.hw)) {
        obj.hw.forEach(([id, st]) => { prog.hsWrongBank[String(id)] = { wrongCount: 1, streak: Number(st) || 0, lastSeen: Date.now() }; });
      }
      if (Array.isArray(obj.m)) {
        prog.masteredIds = obj.m.map((id) => String(id));
      }

      return { name: String(obj.n || "繼承勇者").slice(0, 14), progress: prog };
    } catch {
      return null;
    }
  }

  function buildShareBaseUrl() {
    // Prefer clean GitHub Pages root if hosted on github.io, else current page without query/hash
    const clean = window.location.href.split("?")[0].split("#")[0];
    return clean.replace(/\/web_app\/index\.html$/i, "/");
  }

  function buildQrSafeSaveUrl(slotName, prog) {
    const base = buildShareBaseUrl();
    // Try generous limits first, gracefully step down only if > 226 bytes (QR Version 9-L max)
    const tiers = [
      [25, 30, false],
      [15, 10, true],
      [8, 0, true],
      [0, 0, true],
    ];
    for (const [mw, mm, trimmed] of tiers) {
      const code = encodeSave(slotName, prog, mw, mm);
      const url = `${base}?save=${encodeURIComponent(code)}`;
      if (new TextEncoder().encode(url).length <= 226) {
        return { url, code, trimmed };
      }
    }
    const fallbackCode = encodeSave(slotName, prog, 0, 0);
    return { url: `${base}?save=${encodeURIComponent(fallbackCode)}`, code: fallbackCode, trimmed: true };
  }

  /* ------------------------------------------------------------------------
     Multi-Slot Store Persistence
     ------------------------------------------------------------------------ */
  function loadStore() {
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.slots) && parsed.slots.length > 0) {
          if (!parsed.slots.some((s) => s.id === parsed.activeSlotId)) {
            parsed.activeSlotId = parsed.slots[0].id;
          }
          return parsed;
        }
      }
    } catch {}
    // Migrate current progress from app.js into Slot 1
    const curProg = JSON.parse(JSON.stringify(E().getProgress()));
    return {
      activeSlotId: "slot_1",
      slots: [{ id: "slot_1", name: "預設勇者", updatedAt: Date.now(), progress: curProg }],
    };
  }

  function persistStore() {
    if (!store) return;
    try { localStorage.setItem(PROFILES_KEY, JSON.stringify(store)); } catch {}
    updateHeaderProfileChip();
  }

  function getActiveSlot() {
    if (!store) store = loadStore();
    return store.slots.find((s) => s.id === store.activeSlotId) || store.slots[0];
  }

  function syncActiveSlot(liveProg) {
    if (!store) return;
    const slot = getActiveSlot();
    if (!slot) return;
    slot.progress = JSON.parse(JSON.stringify(liveProg));
    slot.updatedAt = Date.now();
    persistStore();
  }

  function hasMeaningfulProgress(p) {
    if (!p) return false;
    return (p.xp || 0) > 0 ||
      (p.conqueredThemes?.length || 0) > 0 ||
      (p.conqueredHS?.length || 0) > 0 ||
      Object.keys(p.wrongBank || {}).length > 0 ||
      Object.keys(p.hsWrongBank || {}).length > 0 ||
      (p.masteredIds?.length || 0) > 0;
  }

  function updateHeaderProfileChip() {
    const slot = getActiveSlot();
    const el = document.getElementById("hdr-profile-name");
    if (el && slot) el.textContent = slot.name;
  }

  function switchSlot(slotId) {
    const target = store.slots.find((s) => s.id === slotId);
    if (!target) return;
    store.activeSlotId = target.id;
    E().replaceProgress(target.progress);
    persistStore();
    renderSaveModal();
    E().showToast(`👤 已切換至「${target.name}」的存檔進度！`, "success");
  }

  function createNewSlot(name, initialProg = null) {
    const cleanName = String(name || "").trim().slice(0, 12) || `勇者 ${store.slots.length + 1}`;
    const newId = "slot_" + Date.now().toString(36);
    const prog = initialProg ? JSON.parse(JSON.stringify(initialProg)) : E().defaultProgress();
    store.slots.push({ id: newId, name: cleanName, updatedAt: Date.now(), progress: prog });
    store.activeSlotId = newId;
    E().replaceProgress(prog);
    persistStore();
    return newId;
  }

  function renameSlot(slotId) {
    const slot = store.slots.find((s) => s.id === slotId);
    if (!slot) return;
    const next = prompt("請輸入新的角色存檔名稱（最多 12 字）：", slot.name);
    if (!next || !next.trim()) return;
    slot.name = next.trim().slice(0, 12);
    slot.updatedAt = Date.now();
    persistStore();
    renderSaveModal();
    E().showToast(`✏️ 已改名為「${slot.name}」`, "success");
  }

  function deleteSlot(slotId) {
    if (store.slots.length <= 1) { E().showToast("至少須保留 1 個角色存檔槽"); return; }
    const slot = store.slots.find((s) => s.id === slotId);
    if (!slot || !confirm(`確定要刪除本機角色「${slot.name}」的存檔嗎？`)) return;
    store.slots = store.slots.filter((s) => s.id !== slotId);
    if (store.activeSlotId === slotId) {
      store.activeSlotId = store.slots[0].id;
      E().replaceProgress(store.slots[0].progress);
    }
    persistStore();
    renderSaveModal();
    E().showToast(`🗑️ 已刪除角色「${slot.name}」`);
  }

  /* ------------------------------------------------------------------------
     Render Save & Cross-Device Sync Modal (#save-modal)
     ------------------------------------------------------------------------ */
  function formatProgressSummaryLines(p) {
    const lvl = E().xpToLevel(p.xp || 0).lvl;
    const jhC = (p.conqueredThemes || []).length;
    const hsC = (p.conqueredHS || []).length;
    const jhW = Object.keys(p.wrongBank || {}).length;
    const hsW = Object.keys(p.hsWrongBank || {}).length;
    const bdg = (p.badges || []).length;
    return { lvl, xp: p.xp || 0, jhC, hsC, jhW, hsW, bdg, mastered: (p.masteredIds || []).length };
  }

  function renderSaveModal() {
    const slot = getActiveSlot();
    const esc = E().escapeHtml;

    // 1. Render Local Slots List
    const listEl = document.getElementById("save-slots-list");
    if (listEl) {
      listEl.innerHTML = store.slots.map((s) => {
        const st = formatProgressSummaryLines(s.progress);
        const active = s.id === store.activeSlotId;
        return `
          <div class="save-slot-card ${active ? "is-active" : ""}">
            <div class="save-slot-main">
              <div class="save-slot-title">
                <strong>${active ? "✅ " : "👤 "}${esc(s.name)}</strong>
                <span class="pill ${active ? "pill-green" : "pill-muted"}">Lv.${st.lvl} · ${st.xp} XP</span>
              </div>
              <div class="save-slot-meta">國中 ${st.jhC}/14 鎮 · 高中 ${st.hsC}/16 鎮 · 錯題 國${st.jhW}/高${st.hsW} · 徽章 ${st.bdg}</div>
            </div>
            <div class="save-slot-btns">
              ${active ? `<span class="pill pill-blue">使用中</span>` : `<button class="btn btn-primary btn-xs" data-slot-use="${s.id}" type="button">切換</button>`}
              <button class="btn btn-ghost btn-xs" data-slot-rename="${s.id}" type="button" title="重新命名">✏️</button>
              ${store.slots.length > 1 ? `<button class="btn btn-danger-soft btn-xs" data-slot-del="${s.id}" type="button" title="刪除存檔槽">🗑️</button>` : ""}
            </div>
          </div>`;
      }).join("");

      listEl.querySelectorAll("[data-slot-use]").forEach((b) => b.addEventListener("click", () => switchSlot(b.dataset.slotUse)));
      listEl.querySelectorAll("[data-slot-rename]").forEach((b) => b.addEventListener("click", () => renameSlot(b.dataset.slotRename)));
      listEl.querySelectorAll("[data-slot-del]").forEach((b) => b.addEventListener("click", () => deleteSlot(b.dataset.slotDel)));
    }

    // 2. Render Live QR Code, Bookmarkable Resume Link & Full Transfer Code
    const fullCode = encodeSave(slot.name, slot.progress, 50, 100);
    const fullUrl = `${buildShareBaseUrl()}?save=${encodeURIComponent(fullCode)}`;
    const qrPack = buildQrSafeSaveUrl(slot.name, slot.progress);

    const qrWrap = document.getElementById("save-qr-wrap");
    if (qrWrap && N()?.QRGen) {
      qrWrap.innerHTML = N().QRGen.toSvg(qrPack.url, 168);
    }
    const qrNote = document.getElementById("save-qr-note");
    if (qrNote) {
      qrNote.textContent = qrPack.trimmed
        ? "※ 你的錯題／熟記清單較龐大，QR Code 已保留核心城鎮與近期錯題；若要 100% 完整搬家請點右側複製連結或下載 JSON。"
        : "用手機相機掃描即可在新裝置／其他瀏覽器直接開啟並接續進度！";
    }

    const linkInp = document.getElementById("save-link-input");
    if (linkInp) linkInp.value = fullUrl;
    const codeInp = document.getElementById("save-code-input");
    if (codeInp) codeInp.value = fullCode;
  }

  function openSaveModal() {
    syncActiveSlot(E().getProgress());
    renderSaveModal();
    document.getElementById("save-modal")?.classList.remove("hidden");
  }

  /* ------------------------------------------------------------------------
     Conflict Comparison Modal (#save-compare-modal)
     ------------------------------------------------------------------------ */
  function renderCompareCard(title, name, prog) {
    const st = formatProgressSummaryLines(prog);
    const esc = E().escapeHtml;
    return `
      <h4>${title}</h4>
      <div class="cmp-name">👤 ${esc(name)}</div>
      <div class="cmp-grid">
        <div><span>等級 / XP</span><strong>Lv.${st.lvl} (${st.xp})</strong></div>
        <div><span>國中佔領</span><strong>${st.jhC} / 14 鎮</strong></div>
        <div><span>高中星界</span><strong>${st.hsC} / 16 鎮</strong></div>
        <div><span>錯題黑堡</span><strong>國 ${st.jhW} / 高 ${st.hsW}</strong></div>
        <div><span>成就徽章</span><strong>${st.bdg} / ${E().BADGES.length}</strong></div>
        <div><span>掌握單字</span><strong>${st.mastered} 字</strong></div>
      </div>`;
  }

  function cleanSaveParamFromUrl() {
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.has("save")) {
        u.searchParams.delete("save");
        window.history.replaceState({}, "", u.toString());
      }
    } catch {}
  }

  function openCompareModal(importName, importProg, fromUrl = false) {
    pendingImport = { name: importName, progress: importProg, fromUrl };
    const curSlot = getActiveSlot();

    document.getElementById("cmp-incoming-card").innerHTML = renderCompareCard("📥 準備繼承的進度", importName, importProg);
    document.getElementById("cmp-local-card").innerHTML = renderCompareCard("💻 本機目前存檔", curSlot.name, curSlot.progress);
    document.getElementById("save-modal")?.classList.add("hidden");
    document.getElementById("save-compare-modal")?.classList.remove("hidden");
  }

  function handleIncomingSaveData(importName, importProg, fromUrl = false) {
    const curSlot = getActiveSlot();
    if (!hasMeaningfulProgress(curSlot.progress)) {
      // Local slot is fresh/empty -> still show clear confirmation OR directly offer clean apply!
      // Showing comparison modal ensures user always sees what they imported and can keep/rename cleanly.
      openCompareModal(importName, importProg, fromUrl);
    } else {
      openCompareModal(importName, importProg, fromUrl);
    }
  }

  function copyInputText(inputId, toastMsg) {
    const inp = document.getElementById(inputId);
    if (!inp || !inp.value) return;
    navigator.clipboard?.writeText(inp.value).then(() => E().showToast(toastMsg, "success")).catch(() => {
      inp.select(); document.execCommand("copy"); E().showToast(toastMsg, "success");
    });
  }

  function bindSaveSyncEvents() {
    document.getElementById("btn-open-save-modal")?.addEventListener("click", openSaveModal);
    document.getElementById("btn-open-save-from-bar")?.addEventListener("click", openSaveModal);
    document.getElementById("save-modal-close")?.addEventListener("click", () => document.getElementById("save-modal")?.classList.add("hidden"));

    document.getElementById("btn-save-add-slot")?.addEventListener("click", () => {
      const name = prompt("請輸入新角色存檔名稱（例如：801-小明）：", `勇者 ${store.slots.length + 1}`);
      if (!name || !name.trim()) return;
      createNewSlot(name.trim());
      renderSaveModal();
      E().showToast(`✨ 已建立並切換至新角色槽「${name.trim().slice(0, 12)}」！`, "success");
    });

    document.getElementById("btn-save-copy-link")?.addEventListener("click", () => {
      copyInputText("save-link-input", "🔗 已複製「專屬續玩連結」！傳到手機或加入書籤即可跨裝置接續！");
    });
    document.getElementById("btn-save-copy-code")?.addEventListener("click", () => {
      copyInputText("save-code-input", "🔑 已複製「進度繼承碼」！可在任何瀏覽器貼上接續！");
    });

    document.getElementById("btn-save-load-code")?.addEventListener("click", () => {
      const raw = document.getElementById("save-import-input")?.value.trim();
      const decoded = decodeSave(raw);
      if (!decoded) {
        E().showToast("❌ 無法辨識此進度繼承碼或連結，請確認完整複製（開頭應為 AG7. 或含 ?save=）");
        return;
      }
      document.getElementById("save-import-input").value = "";
      handleIncomingSaveData(decoded.name, decoded.progress, false);
    });

    document.getElementById("btn-save-json-export")?.addEventListener("click", () => {
      document.getElementById("btn-export-progress")?.click();
    });
    document.getElementById("input-save-json-import")?.addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(r.result);
          handleIncomingSaveData("JSON 備份檔", parsed, false);
        } catch { E().showToast("❌ JSON 備份檔格式不正確"); }
      };
      r.readAsText(f); e.target.value = "";
    });

    // Comparison Modal buttons
    document.getElementById("btn-cmp-overwrite")?.addEventListener("click", () => {
      if (!pendingImport) return;
      const curSlot = getActiveSlot();
      if (pendingImport.name && pendingImport.name !== "JSON 備份檔" && curSlot.name === "預設勇者") {
        curSlot.name = pendingImport.name;
      }
      curSlot.progress = JSON.parse(JSON.stringify(pendingImport.progress));
      curSlot.updatedAt = Date.now();
      E().replaceProgress(curSlot.progress);
      persistStore();
      if (pendingImport.fromUrl) cleanSaveParamFromUrl();
      pendingImport = null;
      document.getElementById("save-compare-modal")?.classList.add("hidden");
      E().showToast(`✅ 已成功接續「${curSlot.name}」的進度！`, "badge");
    });

    document.getElementById("btn-cmp-new-slot")?.addEventListener("click", () => {
      if (!pendingImport) return;
      const slotName = pendingImport.name || `繼承勇者 ${store.slots.length + 1}`;
      createNewSlot(slotName, pendingImport.progress);
      if (pendingImport.fromUrl) cleanSaveParamFromUrl();
      pendingImport = null;
      document.getElementById("save-compare-modal")?.classList.add("hidden");
      E().showToast(`➕ 已另存為新角色槽「${slotName}」並自動切換，原本機進度完整保留！`, "badge");
    });

    const cancelCmp = () => {
      if (pendingImport?.fromUrl) cleanSaveParamFromUrl();
      pendingImport = null;
      document.getElementById("save-compare-modal")?.classList.add("hidden");
    };
    document.getElementById("btn-cmp-cancel")?.addEventListener("click", cancelCmp);
    document.getElementById("cmp-modal-close")?.addEventListener("click", cancelCmp);
  }

  function bootSaveSync() {
    store = loadStore();
    const active = getActiveSlot();
    if (active) {
      // Ensure app.js is synchronized with the active slot on boot
      E().replaceProgress(active.progress);
      updateHeaderProfileChip();
    }
    bindSaveSyncEvents();

    // Check URL for ?save=AG7.xxxx deep-link transfer
    const params = new URLSearchParams(window.location.search);
    const saveParam = params.get("save");
    if (saveParam) {
      const decoded = decodeSave(saveParam);
      if (decoded) {
        handleIncomingSaveData(decoded.name, decoded.progress, true);
        return;
      } else {
        E().showToast("⚠️ 連結中的進度碼格式無效");
        cleanSaveParamFromUrl();
      }
    }

    // Reassure returning players on browser reopen
    if (active && hasMeaningfulProgress(active.progress)) {
      const st = formatProgressSummaryLines(active.progress);
      setTimeout(() => {
        E().showToast(`💾 已自動接續「${active.name}」進度（Lv.${st.lvl} · 國中 ${st.jhC}/14 鎮 · 高中 ${st.hsC}/16 鎮）`, "success");
      }, 450);
    }
  }

  window.SaveSync = {
    syncActiveSlot,
    openSaveModal,
    encodeSave,
    decodeSave,
    handleImportedProgress: (name, prog) => handleIncomingSaveData(name, prog, false),
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootSaveSync);
  } else {
    bootSaveSync();
  }
})();
