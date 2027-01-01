/* ==========================================================================
   v7 Cross-Device Networking (PeerJS WebRTC + Pure-JS QR SVG Encoder)
   & Cross-Device 2-Player Twin-Dragon Duel Controller
   ========================================================================== */
(function () {
  "use strict";

  const ROOM_PREFIX_2P = "agv7-2p-";
  const ROOM_PREFIX_40P = "agv7-40p-";
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  function generateRoomCode(len = 6) {
    let out = "";
    for (let i = 0; i < len; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  function buildJoinUrl(paramName, code) {
    const base = window.location.href.split("?")[0].split("#")[0];
    return `${base}?${paramName}=${encodeURIComponent(code)}`;
  }

  /* ------------------------------------------------------------------------
     Zero-Dependency Genuine QR Code SVG Generator (Versions 1–8, ECC-L, Byte)
     Works 100% offline & on GitHub Pages without any external image requests.
     ------------------------------------------------------------------------ */
  const QRGen = (function () {
    const EXP = new Uint8Array(512);
    const LOG = new Uint8Array(256);
    for (let i = 0, x = 1; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

    function gfMul(a, b) {
      return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
    }

    function rsGenPoly(deg) {
      let poly = [1];
      for (let i = 0; i < deg; i++) {
        const next = new Array(poly.length + 1).fill(0);
        for (let j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], EXP[i]);
        }
        poly = next;
      }
      return poly;
    }

    function rsRemainder(data, ecLen) {
      const gen = rsGenPoly(ecLen);
      const res = new Uint8Array(ecLen);
      for (let i = 0; i < data.length; i++) {
        const factor = data[i] ^ res[0];
        res.copyWithin(0, 1);
        res[ecLen - 1] = 0;
        if (factor !== 0) {
          for (let j = 0; j < ecLen; j++) res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
      return res;
    }

    // Version table for ECC Level L: [ver, size, dataCodewords, ecPerBlock, numBlocks, alignCenters]
    const VERSIONS = [
      [1, 21, 19, 7, 1, []],
      [2, 25, 34, 10, 1, [6, 18]],
      [3, 29, 55, 15, 1, [6, 22]],
      [4, 33, 80, 20, 1, [6, 26]],
      [5, 37, 108, 26, 1, [6, 30]],
      [6, 41, 136, 18, 2, [6, 34]],
      [7, 45, 156, 20, 2, [6, 22, 38]],
      [8, 49, 194, 24, 2, [6, 24, 42]],
      [9, 53, 230, 30, 2, [6, 26, 46]],
    ];

    function utf8Bytes(str) {
      if (typeof TextEncoder !== "undefined") return Array.from(new TextEncoder().encode(str));
      const out = [];
      for (let i = 0; i < str.length; i++) out.push(str.charCodeAt(i) & 0xff);
      return out;
    }

    function encodeMatrix(text) {
      const bytes = utf8Bytes(text);
      let spec = VERSIONS[VERSIONS.length - 1];
      for (const v of VERSIONS) {
        if (bytes.length + 2 <= v[2]) { spec = v; break; }
      }
      const [ver, size, dataCap, ecPerBlock, numBlocks, alignPos] = spec;
      const clampedBytes = bytes.slice(0, dataCap - 2);

      // Build bit stream: mode 0100 (byte), length (8 bits for v1..v9), payload, terminator
      const bits = [];
      const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
      pushBits(0b0100, 4);
      pushBits(clampedBytes.length, 8);
      clampedBytes.forEach((b) => pushBits(b, 8));
      pushBits(0, Math.min(4, dataCap * 8 - bits.length));
      while (bits.length % 8 !== 0) bits.push(0);

      const dataCW = [];
      for (let i = 0; i < bits.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        dataCW.push(b);
      }
      const pads = [0xec, 0x11];
      let pi = 0;
      while (dataCW.length < dataCap) { dataCW.push(pads[pi & 1]); pi++; }

      // Split into blocks & compute Reed-Solomon ECC
      const blockLen = Math.floor(dataCap / numBlocks);
      const dataBlocks = [];
      const ecBlocks = [];
      for (let b = 0; b < numBlocks; b++) {
        const slice = dataCW.slice(b * blockLen, (b + 1) * blockLen);
        dataBlocks.push(slice);
        ecBlocks.push(rsRemainder(slice, ecPerBlock));
      }

      const finalCW = [];
      for (let i = 0; i < blockLen; i++) for (let b = 0; b < numBlocks; b++) finalCW.push(dataBlocks[b][i]);
      for (let i = 0; i < ecPerBlock; i++) for (let b = 0; b < numBlocks; b++) finalCW.push(ecBlocks[b][i]);

      const modules = Array.from({ length: size }, () => new Int8Array(size)); // 0=empty, 1=dark, -1=light
      const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

      function setMod(r, c, dark, func = true) {
        if (r < 0 || c < 0 || r >= size || c >= size) return;
        modules[r][c] = dark ? 1 : -1;
        if (func) isFunc[r][c] = 1;
      }

      function drawFinder(r0, c0) {
        for (let dr = -1; dr <= 7; dr++) {
          for (let dc = -1; dc <= 7; dc++) {
            const r = r0 + dr, c = c0 + dc;
            if (r < 0 || c < 0 || r >= size || c >= size) continue;
            const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
            const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
            const center = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
            setMod(r, c, inOuter && (border || center), true);
          }
        }
      }

      drawFinder(0, 0);
      drawFinder(0, size - 7);
      drawFinder(size - 7, 0);

      // Timing patterns
      for (let i = 8; i < size - 8; i++) {
        setMod(6, i, i % 2 === 0, true);
        setMod(i, 6, i % 2 === 0, true);
      }

      // Alignment patterns
      for (const r of alignPos) {
        for (const c of alignPos) {
          if (isFunc[r][c]) continue;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
              setMod(r + dr, c + dc, dark, true);
            }
          }
        }
      }

      // Reserve format info + dark module
      for (let i = 0; i < 9; i++) {
        if (!isFunc[8][i]) setMod(8, i, false, true);
        if (!isFunc[i][8]) setMod(i, 8, false, true);
      }
      for (let i = 0; i < 8; i++) {
        setMod(8, size - 1 - i, false, true);
        setMod(size - 1 - i, 8, false, true);
      }
      setMod(size - 8, 8, true, true);

      // Version info for ver >= 7
      if (ver >= 7) {
        let rem = ver;
        for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
        const vBits = (ver << 12) | rem;
        for (let i = 0; i < 18; i++) {
          const bit = ((vBits >> i) & 1) === 1;
          const a = size - 11 + (i % 3), b = Math.floor(i / 3);
          setMod(a, b, bit, true);
          setMod(b, a, bit, true);
        }
      }

      // Place data bits with mask 0 ((r + c) % 2 === 0)
      let bitIdx = 0;
      const totalBits = finalCW.length * 8;
      let upward = true;
      for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let i = 0; i < size; i++) {
          const row = upward ? size - 1 - i : i;
          for (let dx = 0; dx < 2; dx++) {
            const c = col - dx;
            if (isFunc[row][c]) continue;
            let bit = false;
            if (bitIdx < totalBits) {
              bit = ((finalCW[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            if ((row + c) % 2 === 0) bit = !bit;
            modules[row][c] = bit ? 1 : -1;
          }
        }
        upward = !upward;
      }

      // Write format info for ECC-L (01) + Mask 0 (000) -> 01000 -> BCH = 0x77c4
      const fmt = 0x77c4;
      for (let i = 0; i <= 5; i++) setMod(8, i, ((fmt >> (14 - i)) & 1) === 1, true);
      setMod(8, 7, ((fmt >> 8) & 1) === 1, true);
      setMod(8, 8, ((fmt >> 7) & 1) === 1, true);
      setMod(7, 8, ((fmt >> 6) & 1) === 1, true);
      for (let i = 9; i < 15; i++) setMod(14 - i, 8, ((fmt >> (14 - i)) & 1) === 1, true);

      for (let i = 0; i < 8; i++) setMod(size - 1 - i, 8, ((fmt >> (14 - i)) & 1) === 1, true);
      for (let i = 8; i < 15; i++) setMod(8, size - 15 + i, ((fmt >> (14 - i)) & 1) === 1, true);

      return modules;
    }

    function toSvg(text, px = 168) {
      const m = encodeMatrix(text);
      const n = m.length;
      const quiet = 3;
      const total = n + quiet * 2;
      let path = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (m[r][c] === 1) path += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
      return `<svg class="qr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="房間 QR Code"><rect width="${total}" height="${total}" fill="#FFFFFF" rx="1.5"/><path d="${path}" fill="#0F172A"/></svg>`;
    }

    return { toSvg };
  })();

  /* ------------------------------------------------------------------------
     PeerJS Connection Helper (Graceful Offline / Sandbox Handling)
     ------------------------------------------------------------------------ */
  function createPeer(id = undefined) {
    if (typeof window.Peer !== "function") {
      return { error: "PeerJS 函式庫尚未載入（若為離線環境請改用「同機對戰」或「AI 模擬對戰」；部署於 GitHub Pages 後即可直接跨裝置連線）" };
    }
    try {
      const peer = id ? new window.Peer(id, { debug: 0 }) : new window.Peer({ debug: 0 });
      return { peer };
    } catch (err) {
      return { error: `無法建立 WebRTC 節點：${err.message || err}` };
    }
  }

  /* ------------------------------------------------------------------------
     Cross-Device 2-Player Twin-Dragon Duel Controller
     ------------------------------------------------------------------------ */
  const E = () => window.VocabEngine;

  let battleMode = "local"; // 'local' | 'online'
  let peer2p = null;
  let conn2p = null;
  let role2p = null; // 'host' | 'guest' | 'sim'
  let roomCode2p = "";
  let hostName2p = "赤焰房主";
  let guestName2p = "蒼穹挑戰者";
  let onlineBattle = null;
  let onlineClockId = null;
  let aiSimTimerId = null;
  let lastBattleWasOnline = false;

  function set2pMode(mode) {
    battleMode = mode === "online" ? "online" : "local";
    document.getElementById("btn-bmode-local")?.classList.toggle("active", battleMode === "local");
    document.getElementById("btn-bmode-online")?.classList.toggle("active", battleMode === "online");
    document.getElementById("battle-local-players")?.classList.toggle("hidden", battleMode !== "local");
    document.getElementById("battle-local-footer")?.classList.toggle("hidden", battleMode !== "local");
    document.getElementById("battle-online-box")?.classList.toggle("hidden", battleMode !== "online");
    const layoutGroup = document.getElementById("b-layout")?.closest(".field-group");
    if (layoutGroup) layoutGroup.classList.toggle("hidden", battleMode === "online");
  }

  function cleanup2pNetwork(keepRoomUI = false) {
    if (onlineClockId) { clearInterval(onlineClockId); onlineClockId = null; }
    if (aiSimTimerId) { clearInterval(aiSimTimerId); aiSimTimerId = null; }
    if (onlineBattle && onlineBattle.cooldownTimer) clearTimeout(onlineBattle.cooldownTimer);
    try { conn2p?.close(); } catch {}
    try { peer2p?.destroy(); } catch {}
    conn2p = null;
    peer2p = null;
    if (!keepRoomUI) {
      role2p = null;
      roomCode2p = "";
      onlineBattle = null;
      document.getElementById("b2p-room-live")?.classList.add("hidden");
      document.getElementById("b2p-lobby-actions")?.classList.remove("hidden");
    }
  }

  function setOnlineStatus(msg, kind = "info") {
    const el = document.getElementById("b2p-conn-status");
    if (!el) return;
    el.textContent = msg;
    el.className = `net-status-pill ${kind}`;
  }

  function render2pRoomCard(code, isReady) {
    const url = buildJoinUrl("join2p", code);
    document.getElementById("b2p-code-display").textContent = code;
    document.getElementById("b2p-qr-wrap").innerHTML = QRGen.toSvg(url, 162);
    const linkInput = document.getElementById("b2p-share-link");
    if (linkInput) linkInput.value = url;
    document.getElementById("b2p-room-live").classList.remove("hidden");
    document.getElementById("b2p-lobby-actions").classList.add("hidden");
    const startBtn = document.getElementById("btn-b2p-host-start");
    if (startBtn) startBtn.disabled = !isReady;
  }

  function hostCreate2pRoom() {
    cleanup2pNetwork(false);
    hostName2p = document.getElementById("b-online-nick")?.value.trim() || "赤焰房主";
    roomCode2p = generateRoomCode(6);
    role2p = "host";
    render2pRoomCard(roomCode2p, false);
    setOnlineStatus("⏳ 正在連線至 PeerJS 訊號伺服器建立房間…", "warn");

    const res = createPeer(ROOM_PREFIX_2P + roomCode2p);
    if (res.error) {
      setOnlineStatus(`⚠️ ${res.error}`, "warn");
      return;
    }
    peer2p = res.peer;
    peer2p.on("open", () => {
      setOnlineStatus(`✅ 房間 ${roomCode2p} 已就緒！請對手掃描 QR Code 或輸入房號加入`, "ok");
    });
    peer2p.on("connection", (conn) => {
      if (conn2p && conn2p.open) { conn.close(); return; }
      conn2p = conn;
      bind2pDataChannel(conn);
    });
    peer2p.on("error", (err) => {
      setOnlineStatus(`⚠️ 連線提示：${err.type || err.message}（若無法連外網可使用下方「AI 模擬跨裝置體驗」）`, "warn");
    });
  }

  function guestJoin2pRoom(codeOverride = "") {
    cleanup2pNetwork(false);
    const raw = (codeOverride || document.getElementById("b2p-join-code")?.value || "").trim().toUpperCase();
    if (raw.length < 4) { E().showToast("請輸入 6 碼房間代碼"); return; }
    guestName2p = document.getElementById("b-online-nick")?.value.trim() || "蒼穹挑戰者";
    roomCode2p = raw;
    role2p = "guest";

    document.getElementById("b2p-room-live").classList.remove("hidden");
    document.getElementById("b2p-lobby-actions").classList.add("hidden");
    document.getElementById("b2p-code-display").textContent = raw;
    document.getElementById("b2p-qr-wrap").innerHTML = QRGen.toSvg(buildJoinUrl("join2p", raw), 140);
    document.getElementById("b2p-share-link").value = buildJoinUrl("join2p", raw);
    const startBtn = document.getElementById("btn-b2p-host-start");
    if (startBtn) { startBtn.disabled = true; startBtn.textContent = "⏳ 等待房主開戰…"; }

    setOnlineStatus(`⏳ 正在連線至房間 ${raw}…`, "warn");
    const res = createPeer();
    if (res.error) { setOnlineStatus(`⚠️ ${res.error}`, "warn"); return; }
    peer2p = res.peer;
    peer2p.on("open", () => {
      conn2p = peer2p.connect(ROOM_PREFIX_2P + raw, { reliable: true });
      bind2pDataChannel(conn2p);
    });
    peer2p.on("error", (err) => {
      setOnlineStatus(`❌ 找不到房間 ${raw} 或網路受限（${err.type || err.message}）`, "err");
    });
  }

  function send2p(msg) {
    if (conn2p && conn2p.open) {
      try { conn2p.send(msg); } catch {}
    }
  }

  function bind2pDataChannel(conn) {
    conn.on("open", () => {
      if (role2p === "guest") {
        send2p({ type: "hello", name: guestName2p });
        setOnlineStatus(`✅ 已連上房間 ${roomCode2p}！等待房主按下開戰…`, "ok");
      }
    });
    conn.on("data", (msg) => handle2pMessage(msg));
    conn.on("close", () => {
      if (onlineBattle && !onlineBattle.finished) {
        E().showToast("⚠️ 對手已斷線，提前結算本場對戰");
        finishOnlineBattle(role2p === "host" ? 1 : 2);
      } else {
        setOnlineStatus("⚠️ 連線已中斷", "warn");
        const startBtn = document.getElementById("btn-b2p-host-start");
        if (startBtn) startBtn.disabled = true;
      }
    });
  }

  function handle2pMessage(msg) {
    if (!msg || typeof msg !== "object") return;
    if (role2p === "host") {
      if (msg.type === "hello") {
        guestName2p = String(msg.name || "蒼穹挑戰者").slice(0, 14);
        setOnlineStatus(`🎮 對手「${guestName2p}」已進入房間！點擊下方開戰！`, "ok");
        const startBtn = document.getElementById("btn-b2p-host-start");
        if (startBtn) { startBtn.disabled = false; startBtn.textContent = `⚔️ 與 ${guestName2p} 開戰！`; }
        send2p({ type: "welcome", hostName: hostName2p });
      } else if (msg.type === "p2_progress") {
        if (!onlineBattle || onlineBattle.finished) return;
        const p2 = onlineBattle.players[2];
        p2.energy = msg.energy;
        p2.correct = msg.correct;
        p2.wrong = msg.wrong;
        p2.combo = msg.combo;
        p2.maxCombo = Math.max(p2.maxCombo, msg.combo);
        if (msg.wrongRec) p2.wrongRecords.push(msg.wrongRec);
        syncOnlineBattleHUD();
        broadcast2pState();
      } else if (msg.type === "p2_attack") {
        if (!onlineBattle || onlineBattle.finished) return;
        resolveOnlineAttack(2, !!msg.isUltimate);
      } else if (msg.type === "request_rematch") {
        E().showToast("🔄 對手請求再戰一場！立即重新開戰！", "success");
        startOnlineBattleAsHost();
      }
    } else if (role2p === "guest") {
      if (msg.type === "welcome") {
        hostName2p = String(msg.hostName || "赤焰房主").slice(0, 14);
        setOnlineStatus(`✅ 已進入「${hostName2p}」的房間！等待房主開戰…`, "ok");
      } else if (msg.type === "match_start") {
        startOnlineBattleAsGuest(msg.config);
      } else if (msg.type === "state_sync") {
        applyStateSyncOnGuest(msg);
      } else if (msg.type === "fx_event") {
        play2pFxEvent(msg);
      } else if (msg.type === "match_end") {
        finishOnlineBattle(msg.winnerId, msg.p1Wrong, msg.p2Wrong);
      }
    }
  }

  function buildOnlineConfig() {
    const meta = E().getBattlePoolAndMeta();
    return {
      scopeType: meta.scopeType,
      scopeDetail: meta.scopeDetail,
      scopeLabel: meta.scopeLabel,
      difficulty: meta.difficulty,
      diffLabel: meta.diffLabel,
      clozeRatio: meta.clozeRatio,
      forceClozeOnly: meta.forceClozeOnly,
      maxHp: parseInt(document.getElementById("b-hp-preset")?.value, 10) || 1500,
      visualStyle: document.getElementById("b-visual-style")?.value || "fire",
      p1Name: hostName2p,
      p2Name: guestName2p,
    };
  }

  function resolvePoolFromConfig(cfg) {
    const vocabDB = E().getVocabDB();
    const hsExtraDB = E().getHsExtraDB();
    let pool = vocabDB;
    let distractorPool = vocabDB;
    if (cfg.scopeType === "jh_theme") {
      pool = vocabDB.filter((w) => w.theme === cfg.scopeDetail);
    } else if (cfg.scopeType === "hs_all") {
      pool = hsExtraDB; distractorPool = hsExtraDB;
    } else if (cfg.scopeType === "hs_level") {
      distractorPool = hsExtraDB;
      if (cfg.scopeDetail === "all_1_3") pool = hsExtraDB.filter((w) => w.hs_level >= 1 && w.hs_level <= 3);
      else if (cfg.scopeDetail === "all_5_6") pool = hsExtraDB.filter((w) => w.hs_level >= 5 && w.hs_level <= 6);
      else pool = hsExtraDB.filter((w) => String(w.hs_level) === String(cfg.scopeDetail));
    } else if (cfg.scopeType === "hs_theme") {
      pool = hsExtraDB.filter((w) => w.theme === cfg.scopeDetail); distractorPool = hsExtraDB;
    } else if (cfg.scopeType === "all_mix") {
      pool = [...vocabDB, ...hsExtraDB]; distractorPool = pool;
    }
    return { pool: pool.length >= 4 ? pool : vocabDB, distractorPool };
  }

  function initOnlineBattleState(cfg, localPid, isSimAI = false) {
    if (onlineClockId) { clearInterval(onlineClockId); onlineClockId = null; }
    if (aiSimTimerId) { clearInterval(aiSimTimerId); aiSimTimerId = null; }
    const { pool, distractorPool } = resolvePoolFromConfig(cfg);
    lastBattleWasOnline = true;
    onlineBattle = {
      cfg,
      localPid,
      isSimAI,
      pool,
      distractorPool,
      maxHp: cfg.maxHp,
      visualStyle: cfg.visualStyle,
      startTs: Date.now(),
      finished: false,
      locked: false,
      cooldownTimer: null,
      lastWordId: null,
      currentQ: null,
      players: {
        1: { name: cfg.p1Name, hp: cfg.maxHp, energy: 0, combo: 0, maxCombo: 0, correct: 0, wrong: 0, fires: 0, misfires: 0, blocked: 0, ults: 0, wrongRecords: [] },
        2: { name: cfg.p2Name, hp: cfg.maxHp, energy: 0, combo: 0, maxCombo: 0, correct: 0, wrong: 0, fires: 0, misfires: 0, blocked: 0, ults: 0, wrongRecords: [] },
      },
    };

    document.getElementById("b-mode-pill").textContent = `🌐 跨裝置連線 · ${cfg.scopeLabel}`;
    document.getElementById("b-hp-p1-name").textContent = "🔥 " + cfg.p1Name + (localPid === 1 ? " (你)" : "");
    document.getElementById("b-hp-p2-name").textContent = "⚡ " + cfg.p2Name + (localPid === 2 ? " (你)" : "");
    document.getElementById("b-hp-p1-max").textContent = cfg.maxHp;
    document.getElementById("b-hp-p2-max").textContent = cfg.maxHp;
    document.getElementById("battle-feed").textContent = isSimAI
      ? "🤖 跨裝置單畫面模式（AI 龍騎士連線模擬中）！你的專屬答題區在下方，滿 100% 噴火、200% 放必中大招！"
      : "🌐 跨裝置雙龍對戰開打！每人各自用自己的裝置答題，畫面即時同步雙龍噴火！";

    // Switch battle-stage to online single-pane mode!
    const stage = document.getElementById("battle-stage");
    stage.classList.add("online-single-mode");
    document.getElementById("b-p1-pane").classList.toggle("hidden", localPid !== 1);
    document.getElementById("b-p2-pane").classList.toggle("hidden", localPid !== 2);
    document.getElementById("btn-toggle-battle-layout")?.classList.add("hidden");

    const oppBar = document.getElementById("b-online-opp-bar");
    if (oppBar) oppBar.classList.remove("hidden");

    E().showBattlePanel("play");
    const arena = E().ensureDragonArena();
    if (arena) { arena.reset(); arena.setVisualStyle(cfg.visualStyle); arena.start(); }
    E().applyVisualStyle(cfg.visualStyle);

    drawOnlineQuestion();
    syncOnlineBattleHUD();

    onlineClockId = setInterval(() => {
      if (!onlineBattle || onlineBattle.finished) return;
      const sec = Math.floor((Date.now() - onlineBattle.startTs) / 1000);
      document.getElementById("b-clock-pill").textContent = `⏱️ ${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
    }, 500);

    if (isSimAI) {
      aiSimTimerId = setInterval(() => {
        if (!onlineBattle || onlineBattle.finished) return;
        const ai = onlineBattle.players[2];
        if (Math.random() < 0.78) {
          ai.correct += 1;
          ai.combo += 1;
          ai.maxCombo = Math.max(ai.maxCombo, ai.combo);
          ai.energy = Math.min(200, ai.energy + 20);
          if (ai.energy >= 200 || (ai.energy >= 100 && Math.random() < 0.55)) {
            resolveOnlineAttack(2, ai.energy >= 200);
          } else {
            syncOnlineBattleHUD();
          }
        } else {
          ai.wrong += 1;
          ai.combo = 0;
          ai.energy = Math.max(0, ai.energy - 20);
          syncOnlineBattleHUD();
        }
      }, 2400);
    }
  }

  function startOnlineBattleAsHost() {
    const cfg = buildOnlineConfig();
    send2p({ type: "match_start", config: cfg });
    initOnlineBattleState(cfg, 1, false);
  }

  function startOnlineBattleAsGuest(cfg) {
    initOnlineBattleState(cfg, 2, false);
  }

  function startSimOnlineBattle() {
    cleanup2pNetwork(false);
    hostName2p = document.getElementById("b-online-nick")?.value.trim() || "赤焰戰士";
    guestName2p = "🤖 雲端蒼穹龍 (AI)";
    role2p = "sim";
    const cfg = buildOnlineConfig();
    initOnlineBattleState(cfg, 1, true);
  }

  function drawOnlineQuestion() {
    const b = onlineBattle;
    if (!b || b.finished) return;
    const pid = b.localPid;
    let word = b.pool[Math.floor(Math.random() * b.pool.length)];
    for (let i = 0; i < 6 && word.id === b.lastWordId; i++) {
      word = b.pool[Math.floor(Math.random() * b.pool.length)];
    }
    b.lastWordId = word.id;
    const wantSent = Math.random() < b.cfg.clozeRatio;
    const dPool = E().isHsWord(word) ? E().getHsExtraDB() : b.distractorPool;
    b.currentQ = E().buildQuestion(word, wantSent, b.cfg.forceClozeOnly || (b.cfg.difficulty === "advanced" && wantSent), dPool);

    const q = b.currentQ;
    const keys = ["A", "B", "C", "D"];
    document.getElementById(`b-p${pid}-label`).textContent = `${b.players[pid].name}（本機作答區）`;
    document.getElementById(`b-p${pid}-qtype`).textContent = q.qTypeLabel;
    document.getElementById(`b-p${pid}-prompt`).innerHTML = E().renderPromptHTML(q, false);

    const optBox = document.getElementById(`b-p${pid}-options`);
    optBox.innerHTML = q.options.map((opt, idx) =>
      opt.image
        ? `<button class="opt-btn opt-img-card" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><img src="${opt.image}" alt="選項 ${keys[idx]}" /></button>`
        : `<button class="opt-btn" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><span>${opt.label}</span></button>`
    ).join("");
    optBox.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleOnlineAnswer(parseInt(btn.dataset.opt, 10)));
    });
  }

  function handleOnlineAnswer(chosenIdx) {
    const b = onlineBattle;
    if (!b || b.finished || b.locked || !b.currentQ) return;
    const pid = b.localPid;
    const p = b.players[pid];
    const q = b.currentQ;
    const isRight = chosenIdx === q.correctIdx;
    const statusEl = document.getElementById(`b-p${pid}-status`);
    b.locked = true;

    document.querySelectorAll(`#b-p${pid}-options .opt-btn`).forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correctIdx) btn.classList.add("correct");
      else if (i === chosenIdx && !isRight) btn.classList.add("wrong");
    });

    let wrongRec = null;
    if (isRight) {
      E().SFX.correct();
      p.correct += 1;
      p.combo += 1;
      p.maxCombo = Math.max(p.maxCombo, p.combo);
      p.energy = Math.min(200, p.energy + 20);
      statusEl.className = "bp-status";
      statusEl.textContent = p.energy >= 200
        ? "☄️ 能量 200% MAX！立即施放必中超級烈焰！"
        : p.energy >= 100
          ? "🔥 噴火就緒！點擊下方噴火或存到 200%！"
          : `✅ 答對！能量 +20%（${p.energy}%）`;
    } else {
      E().SFX.wrong();
      p.wrong += 1;
      p.combo = 0;
      p.energy = Math.max(0, p.energy - 20);
      wrongRec = E().buildErrorRecord(q, chosenIdx, p.name);
      p.wrongRecords.push(wrongRec);
      E().recordMistake(q.target.id, "跨裝置雙人");
      E().saveProgress();
      statusEl.className = "bp-status cooldown";
      statusEl.textContent = `❌ 答錯（正解：${q.target.word} ${q.target.zh}）能量 -20% · 已自動收錄錯題黑堡`;
      const pane = document.getElementById(`b-p${pid}-pane`);
      pane.classList.add("shake");
      setTimeout(() => pane.classList.remove("shake"), 280);
    }

    syncOnlineBattleHUD();
    if (role2p === "host") broadcast2pState();
    else if (role2p === "guest") {
      send2p({ type: "p2_progress", energy: p.energy, correct: p.correct, wrong: p.wrong, combo: p.combo, wrongRec });
    }

    b.cooldownTimer = setTimeout(() => {
      if (!onlineBattle || onlineBattle.finished) return;
      b.locked = false;
      if (!isRight) {
        statusEl.className = "bp-status";
        statusEl.textContent = "點擊選項或按 A/S/D/F、1–4 作答 ｜ [E] 噴火 ｜ [Q] 200% 大招";
      }
      drawOnlineQuestion();
    }, isRight ? 240 : 1100);
  }

  function triggerLocalOnlineAttack(isUltimate) {
    const b = onlineBattle;
    if (!b || b.finished) return;
    const pid = b.localPid;
    const me = b.players[pid];
    if (isUltimate ? me.energy < 200 : me.energy < 100) return;

    if (role2p === "host" || role2p === "sim") {
      resolveOnlineAttack(pid, isUltimate);
    } else if (role2p === "guest") {
      send2p({ type: "p2_attack", isUltimate });
    }
  }

  function resolveOnlineAttack(atkPid, isUltimate) {
    const b = onlineBattle;
    if (!b || b.finished) return;
    const atk = b.players[atkPid];
    const def = b.players[atkPid === 1 ? 2 : 1];
    let fx = null;

    if (isUltimate) {
      if (atk.energy < 200) return;
      atk.energy = 0; atk.ults += 1;
      const dmg = atk.combo >= 5 ? 320 : 280;
      def.hp = Math.max(0, def.hp - dmg);
      E().unlockBadge("ult_blast");
      fx = { type: "fx_event", kind: "ult", atkPid, dmg, feed: `☄️ 【必中大招】${atk.name} 釋放 200% 超級烈焰！重創 ${def.name} -${dmg} HP！`, fxCls: "fx-ult", fxText: `☄️ ${atk.name} 超級烈焰 -${dmg} HP！` };
    } else {
      if (atk.energy < 100) return;
      atk.energy -= 100; atk.fires += 1;
      const roll = Math.random();
      if (roll < 0.15) {
        atk.misfires += 1;
        fx = { type: "fx_event", kind: "misfire", atkPid, dmg: 0, feed: `💨 【啞火】${atk.name} 的巨龍咳嗽冒黑煙，造成 0 點傷害！`, fxCls: "fx-misfire", fxText: `💨 啞火！${atk.name} 噴出黑煙！` };
      } else if (roll < 0.35) {
        def.blocked += 1;
        fx = { type: "fx_event", kind: "block", atkPid, dmg: 0, feed: `🛡️ 【完美格擋】${def.name} 的巨龍展開六角能量護盾彈開火球！`, fxCls: "fx-block", fxText: `🛡️ ${def.name} 完美格擋！` };
      } else {
        const crit = atk.combo >= 5;
        const dmg = crit ? 160 : 120;
        def.hp = Math.max(0, def.hp - dmg);
        fx = { type: "fx_event", kind: "fire", atkPid, dmg, crit, feed: `${crit ? "💥 【連擊暴擊】" : "🔥 【噴火命中】"}${atk.name} 重擊 ${def.name} -${dmg} HP！`, fxCls: atkPid === 1 ? "fx-fire-p1" : "fx-fire-p2", fxText: `${crit ? "💥 暴擊噴火！" : "🔥 噴火命中！"} ${def.name} -${dmg} HP` };
      }
    }

    play2pFxEvent(fx);
    syncOnlineBattleHUD();
    if (role2p === "host") {
      send2p(fx);
      broadcast2pState();
    }

    if (def.hp <= 0) {
      b.finished = true;
      const arena = E().ensureDragonArena();
      if (arena) arena.triggerKO(atkPid);
      E().SFX.win();
      if (role2p === "host") {
        send2p({ type: "match_end", winnerId: atkPid, p1Wrong: b.players[1].wrongRecords, p2Wrong: b.players[2].wrongRecords });
      }
      setTimeout(() => finishOnlineBattle(atkPid), 1350);
    }
  }

  function play2pFxEvent(fx) {
    if (!fx) return;
    const arena = E().ensureDragonArena();
    if (fx.kind === "ult") { E().SFX.ult(); arena?.triggerUltimate(fx.atkPid, fx.dmg); }
    else if (fx.kind === "misfire") { E().SFX.misfire(); arena?.triggerMisfire(fx.atkPid); }
    else if (fx.kind === "block") { E().SFX.block(); arena?.triggerBlock(fx.atkPid); }
    else if (fx.kind === "fire") { E().SFX.fire(); arena?.triggerFireHit(fx.atkPid, fx.dmg, !!fx.crit); }
    E().triggerClashFX(fx.fxCls, fx.fxText);
    const feed = document.getElementById("battle-feed");
    if (feed) feed.textContent = fx.feed;
  }

  function broadcast2pState() {
    if (role2p !== "host" || !onlineBattle) return;
    const strip = (p) => ({ name: p.name, hp: p.hp, energy: p.energy, combo: p.combo, maxCombo: p.maxCombo, correct: p.correct, wrong: p.wrong, fires: p.fires, misfires: p.misfires, blocked: p.blocked, ults: p.ults });
    send2p({ type: "state_sync", p1: strip(onlineBattle.players[1]), p2: strip(onlineBattle.players[2]) });
  }

  function applyStateSyncOnGuest(msg) {
    if (!onlineBattle) return;
    Object.assign(onlineBattle.players[1], msg.p1);
    const keepWrong = onlineBattle.players[2].wrongRecords;
    Object.assign(onlineBattle.players[2], msg.p2);
    onlineBattle.players[2].wrongRecords = keepWrong;
    syncOnlineBattleHUD();
  }

  function syncOnlineBattleHUD() {
    const b = onlineBattle;
    if (!b) return;
    const p1 = b.players[1], p2 = b.players[2];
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
    const arena = E().ensureDragonArena();
    if (arena) arena.syncState(p1.energy, p1.hp / b.maxHp, p2.energy, p2.hp / b.maxHp, leftPct);

    const pid = b.localPid;
    const me = b.players[pid];
    const opp = b.players[pid === 1 ? 2 : 1];
    document.getElementById(`b-p${pid}-energy-txt`).textContent = `${me.energy}% / 200%`;
    const eFill = document.getElementById(`b-p${pid}-energy-fill`);
    eFill.style.width = `${(me.energy / 200) * 100}%`;
    eFill.classList.toggle("maxed", me.energy >= 200);
    document.getElementById(`b-p${pid}-fire-btn`).disabled = me.energy < 100 || b.finished;
    document.getElementById(`b-p${pid}-ult-btn`).disabled = me.energy < 200 || b.finished;

    const cEl = document.getElementById(`b-p${pid}-combo`);
    if (me.combo >= 2) { cEl.textContent = `🔥${me.combo}`; cEl.classList.remove("hidden"); }
    else cEl.classList.add("hidden");

    const oppBar = document.getElementById("b-online-opp-bar");
    if (oppBar) {
      oppBar.innerHTML = `<span>📡 對手即時狀態：<strong>${E().escapeHtml(opp.name)}</strong></span><span>❤️ ${opp.hp} HP</span><span>⚡ 能量 ${opp.energy}%</span><span>✅ 答對 ${opp.correct} 題</span>`;
    }
  }

  function restoreLocalBattleStage() {
    document.getElementById("battle-stage")?.classList.remove("online-single-mode");
    document.getElementById("b-p1-pane")?.classList.remove("hidden");
    document.getElementById("b-p2-pane")?.classList.remove("hidden");
    document.getElementById("btn-toggle-battle-layout")?.classList.remove("hidden");
    document.getElementById("b-online-opp-bar")?.classList.add("hidden");
  }

  function finishOnlineBattle(winnerId = null, p1WrongOverride = null, p2WrongOverride = null) {
    const b = onlineBattle;
    if (!b) return;
    b.finished = true;
    if (onlineClockId) { clearInterval(onlineClockId); onlineClockId = null; }
    if (aiSimTimerId) { clearInterval(aiSimTimerId); aiSimTimerId = null; }
    if (b.cooldownTimer) clearTimeout(b.cooldownTimer);
    E().ensureDragonArena()?.stop();
    restoreLocalBattleStage();

    const p1 = b.players[1], p2 = b.players[2];
    const sec = Math.max(1, Math.floor((Date.now() - b.startTs) / 1000));
    if (!winnerId) winnerId = p1.hp > p2.hp ? 1 : p2.hp > p1.hp ? 2 : 0;

    const prog = E().getProgress();
    prog.battlesCompleted += 1;
    E().addXP(70);
    E().checkAutoBadges();
    E().saveProgress();
    E().SFX.win();

    document.getElementById("br-winner-title").textContent = winnerId === 1 ? `👑 ${p1.name} K.O. 獲勝！` : winnerId === 2 ? `👑 ${p2.name} K.O. 獲勝！` : "🤝 勢均力敵・平手！";
    document.getElementById("br-subtitle").textContent = `🌐 跨裝置對戰耗時 ${Math.floor(sec / 60)} 分 ${sec % 60} 秒 · 獲得 +70 經驗值`;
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

    E().renderTwoPlayerErrorSummary(
      document.getElementById("br-review-list"),
      p1.name,
      p1WrongOverride || p1.wrongRecords,
      p2.name,
      p2WrongOverride || p2.wrongRecords
    );
    E().showBattlePanel("result");
  }

  function bind2pOnlineEvents() {
    document.getElementById("btn-bmode-local")?.addEventListener("click", () => {
      cleanup2pNetwork(false);
      lastBattleWasOnline = false;
      set2pMode("local");
    });
    document.getElementById("btn-bmode-online")?.addEventListener("click", () => set2pMode("online"));
    document.getElementById("btn-b2p-create")?.addEventListener("click", hostCreate2pRoom);
    document.getElementById("btn-b2p-join")?.addEventListener("click", () => guestJoin2pRoom());
    document.getElementById("btn-b2p-host-start")?.addEventListener("click", startOnlineBattleAsHost);
    document.getElementById("btn-b2p-sim-ai")?.addEventListener("click", startSimOnlineBattle);
    document.getElementById("btn-b2p-leave-room")?.addEventListener("click", () => cleanup2pNetwork(false));
    document.getElementById("btn-b2p-copy-link")?.addEventListener("click", () => {
      const inp = document.getElementById("b2p-share-link");
      if (!inp || !inp.value) return;
      navigator.clipboard?.writeText(inp.value).then(() => E().showToast("📋 已複製跨裝置邀請連結！", "success")).catch(() => {
        inp.select(); document.execCommand("copy"); E().showToast("📋 已複製邀請連結！", "success");
      });
    });

    // Intercept fire/ult button clicks when online 2P is active
    ["b-p1-fire-btn", "b-p2-fire-btn"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", (e) => {
        if (onlineBattle && !onlineBattle.finished) { e.stopImmediatePropagation(); triggerLocalOnlineAttack(false); }
      }, true);
    });
    ["b-p1-ult-btn", "b-p2-ult-btn"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", (e) => {
        if (onlineBattle && !onlineBattle.finished) { e.stopImmediatePropagation(); triggerLocalOnlineAttack(true); }
      }, true);
    });

    // Keyboard support for Online 2P single-pane mode
    document.addEventListener("keydown", (e) => {
      if (!onlineBattle || onlineBattle.finished) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
      const k = e.key.toLowerCase();
      const map = { a: 0, s: 1, d: 2, f: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
      if (k in map) { e.preventDefault(); handleOnlineAnswer(map[k]); }
      else if (k === "e" || k === "i") { e.preventDefault(); triggerLocalOnlineAttack(false); }
      else if (k === "q" || k === "o") { e.preventDefault(); triggerLocalOnlineAttack(true); }
    });
  }

  // Deep-link URL check (?join2p=XXXXXX)
  function checkDeepLink() {
    const params = new URLSearchParams(window.location.search);
    const j2 = params.get("join2p");
    if (j2) {
      E().switchView("battle");
      set2pMode("online");
      const inp = document.getElementById("b2p-join-code");
      if (inp) inp.value = j2.toUpperCase();
      guestJoin2pRoom(j2.toUpperCase());
    }
  }

  window.NetMultiplayer = {
    QRGen,
    ROOM_PREFIX_2P,
    ROOM_PREFIX_40P,
    generateRoomCode,
    buildJoinUrl,
    createPeer,
    isOnlineBattleActive: () => !!(onlineBattle && !onlineBattle.finished),
    wasLastBattleOnline: () => lastBattleWasOnline,
    quitOnlineBattle: () => {
      if (!onlineBattle) return;
      if (role2p === "host") {
        const p1 = onlineBattle.players[1], p2 = onlineBattle.players[2];
        const w = p1.hp > p2.hp ? 1 : p2.hp > p1.hp ? 2 : 0;
        send2p({ type: "match_end", winnerId: w, p1Wrong: p1.wrongRecords, p2Wrong: p2.wrongRecords });
        finishOnlineBattle(w);
      } else {
        finishOnlineBattle(null);
      }
    },
    toggleVisualStyle: () => {
      if (!onlineBattle) return;
      onlineBattle.visualStyle = onlineBattle.visualStyle === "tug" ? "fire" : "tug";
      E().applyVisualStyle(onlineBattle.visualStyle);
    },
    requestRematch: () => {
      if (role2p === "sim") startSimOnlineBattle();
      else if (role2p === "host" && conn2p?.open) startOnlineBattleAsHost();
      else if (role2p === "guest" && conn2p?.open) { send2p({ type: "request_rematch" }); E().showToast("已通知房主再戰一場！"); }
      else { E().showBattlePanel("setup"); set2pMode("online"); }
    },
    leaveOnlineRoom: () => { cleanup2pNetwork(false); restoreLocalBattleStage(); lastBattleWasOnline = false; },
    onEnterBattleView: () => { restoreLocalBattleStage(); },
    onLeaveBattleView: () => {
      if (onlineBattle && !onlineBattle.finished) cleanup2pNetwork(false);
      restoreLocalBattleStage();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { bind2pOnlineEvents(); checkDeepLink(); });
  } else {
    bind2pOnlineEvents();
    checkDeepLink();
  }
})();
