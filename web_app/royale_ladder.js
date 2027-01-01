/* ==========================================================================
   v7 35–40 Player Classroom Climbing Ladder Battle Royale (🏆 多人爬梯混戰)
   - PeerJS Star-Topology (Host supports 40+ peers, ~350ms throttled sync)
   - 16-bit Pixel Sky-Tower Climbing Ladder Canvas + Live FX (⚡/🛡️/☄️)
   - Adaptive Rank-Weighted Question Dispatch (Top 30% / Mid 40% / Bottom 30%)
   - Speed + Difficulty Weighted Scoring & Energy Attack / Defense Skills
   - Teacher Big-Screen Spectator Console + One-Click Fill to 40 AI Bots
   ========================================================================== */
(function () {
  "use strict";

  const E = () => window.VocabEngine;
  const N = () => window.NetMultiplayer;

  const MAX_PLAYERS = 40;
  const BOT_NAMES = [
    "阿明", "小晴", "凱文", "子軒", "品妍", "宇辰", "思妤", "柏翰",
    "怡君", "冠廷", "語彤", "承恩", "佩珊", "家豪", "詠晴", "昱翔",
    "心怡", "俊傑", "羽涵", "宥廷", "詩涵", "哲瑋", "采潔", "柏睿",
    "晏寧", "秉謙", "宜蓁", "奕廷", "芷晴", "浩宇", "欣穎", "智翔",
    "千尋", "彥廷", "郁婷", "翔宇", "書華", "韋廷", "佳穎", "宗翰",
  ];
  const AVATAR_COLORS = [
    "#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6",
    "#EC4899", "#06B6D4", "#F97316", "#6366F1", "#14B8A6",
  ];

  /* ------------------------------------------------------------------------
     16-bit Pixel Climbing Ladder Canvas Renderer
     ------------------------------------------------------------------------ */
  class PixelRoyaleLadder {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.W = canvas.width;
      this.H = canvas.height;
      this.raf = null;
      this.t = 0;
      this.players = [];
      this.localId = null;
      this.goalScore = 400;
      this.fxList = []; // { kind: 'lightning'|'shield'|'shockwave', x, y, life, maxLife, label }
    }

    setState(players, localId, goalScore) {
      this.players = players || [];
      this.localId = localId;
      this.goalScore = Math.max(120, goalScore || 400);
    }

    addFx(kind, targetRankIdx, label = "") {
      this.fxList.push({
        kind,
        targetRankIdx: Math.max(0, targetRankIdx || 0),
        label,
        life: 0,
        maxLife: kind === "shockwave" ? 65 : 46,
      });
    }

    start() {
      if (this.raf) return;
      const tick = () => {
        this.t += 1;
        this.draw();
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }

    stop() {
      if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    }

    draw() {
      const ctx = this.ctx;
      const W = this.W, H = this.H;
      ctx.imageSmoothingEnabled = false;

      // Sky gradient (night zenith -> twilight -> emerald foothills)
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0F172A");
      grad.addColorStop(0.45, "#1E293B");
      grad.addColorStop(0.85, "#1E3A5F");
      grad.addColorStop(1, "#14532D");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Twinkling pixel stars
      for (let i = 0; i < 34; i++) {
        const sx = (i * 97 + 19) % W;
        const sy = (i * 53 + 11) % (H * 0.65);
        const blink = ((this.t + i * 11) % 60) < 42;
        ctx.fillStyle = blink ? "rgba(255,255,255,0.75)" : "rgba(148,163,184,0.25)";
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Drifting pixel clouds
      ctx.fillStyle = "rgba(255,255,255,0.09)";
      for (let c = 0; c < 4; c++) {
        const cx = ((c * 145 + this.t * (0.18 + c * 0.05)) % (W + 80)) - 40;
        const cy = 48 + c * 62;
        ctx.fillRect(cx, cy, 42, 8);
        ctx.fillRect(cx + 8, cy - 6, 26, 6);
      }

      // Summit Platform & Crown Flag
      const topY = 30;
      const botY = H - 24;
      const spanY = botY - topY;
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(26, topY - 4, W - 52, 4);
      ctx.fillStyle = "#FEF3C7";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`👑 登頂目標 ${this.goalScore} 分`, W / 2, topY - 10);

      // Draw 6 vertical pixel ladders (lanes)
      const laneCount = 6;
      const marginX = 48;
      const laneGap = (W - marginX * 2) / (laneCount - 1);
      for (let l = 0; l < laneCount; l++) {
        const lx = Math.round(marginX + l * laneGap);
        ctx.fillStyle = "rgba(148,163,184,0.28)";
        ctx.fillRect(lx - 8, topY, 3, spanY);
        ctx.fillRect(lx + 5, topY, 3, spanY);
        for (let ry = topY + 12; ry < botY; ry += 16) {
          ctx.fillStyle = "rgba(203,213,225,0.24)";
          ctx.fillRect(lx - 6, ry, 12, 2);
        }
      }

      // Altitude ruler markers on left
      ctx.fillStyle = "rgba(203,213,225,0.55)";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "left";
      for (let pct = 0; pct <= 100; pct += 25) {
        const y = Math.round(botY - (pct / 100) * spanY);
        ctx.fillText(`${pct}%`, 6, y + 3);
      }

      // Determine visible climbers: Top 12 + always include local player
      const sorted = this.players;
      const maxLeader = Math.max(this.goalScore, sorted[0]?.score || 100);
      const visible = [];
      const seenIds = new Set();
      sorted.slice(0, 12).forEach((p, idx) => { visible.push({ p, rank: idx + 1 }); seenIds.add(p.id); });
      if (this.localId && !seenIds.has(this.localId)) {
        const myIdx = sorted.findIndex((p) => p.id === this.localId);
        if (myIdx >= 0) visible.push({ p: sorted[myIdx], rank: myIdx + 1 });
      }

      // Draw from lowest visible to highest so leaders appear on top
      const coordsByRank = new Map();
      visible.slice().reverse().forEach(({ p, rank }) => {
        const ratio = Math.max(0, Math.min(1, p.score / maxLeader));
        const lane = (p.laneIdx ?? ((rank - 1) % laneCount)) % laneCount;
        const x = Math.round(marginX + lane * laneGap);
        const bob = Math.sin(this.t * 0.16 + rank) * 1.6;
        const y = Math.round(botY - ratio * spanY + bob);
        coordsByRank.set(rank - 1, { x, y });

        const isMe = p.id === this.localId;
        // Highlight aura for local player or Top 3
        if (isMe) {
          ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
          ctx.beginPath(); ctx.arc(x, y - 6, 15 + Math.sin(this.t * 0.2) * 2, 0, Math.PI * 2); ctx.fill();
        }

        // Shield bubble if player has shields > 0
        if (p.shields > 0) {
          ctx.strokeStyle = "#38BDF8";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y - 6, 13, 0, Math.PI * 2); ctx.stroke();
        }

        // 16-bit Pixel Knight Climber Sprite
        const col = p.color || AVATAR_COLORS[rank % AVATAR_COLORS.length];
        // Head
        ctx.fillStyle = "#FDE68A";
        ctx.fillRect(x - 4, y - 14, 8, 6);
        // Helmet / Crown for top 3
        ctx.fillStyle = rank === 1 ? "#FACC15" : rank === 2 ? "#E2E8F0" : rank === 3 ? "#FB923C" : col;
        ctx.fillRect(x - 5, y - 16, 10, 3);
        if (rank <= 3) {
          ctx.fillRect(x - 4, y - 18, 2, 2);
          ctx.fillRect(x - 1, y - 19, 2, 3);
          ctx.fillRect(x + 2, y - 18, 2, 2);
        }
        // Body armor
        ctx.fillStyle = col;
        ctx.fillRect(x - 5, y - 8, 10, 7);
        // Arms/Legs climbing animation
        const step = Math.floor((this.t + rank * 7) / 10) % 2;
        ctx.fillStyle = "#1E293B";
        ctx.fillRect(x - 4, y - 1, 3, step ? 4 : 2);
        ctx.fillRect(x + 1, y - 1, 3, step ? 2 : 4);

        // Name & Rank pill
        const shortName = (p.name || "").slice(0, 5);
        const tag = `#${rank} ${shortName}`;
        ctx.font = isMe ? "bold 10px sans-serif" : "9px sans-serif";
        const tw = ctx.measureText(tag).width + 8;
        ctx.fillStyle = isMe ? "rgba(250,204,21,0.92)" : "rgba(15,23,42,0.82)";
        ctx.fillRect(Math.round(x - tw / 2), y + 5, Math.round(tw), 13);
        ctx.fillStyle = isMe ? "#0F172A" : "#F8FAFC";
        ctx.textAlign = "center";
        ctx.fillText(tag, x, y + 14);
      });

      // Draw active FX overlays (Lightning, Shield Flash, Top-3 Shockwave)
      for (let i = this.fxList.length - 1; i >= 0; i--) {
        const fx = this.fxList[i];
        fx.life += 1;
        const alpha = Math.max(0, 1 - fx.life / fx.maxLife);
        if (fx.kind === "shockwave") {
          const r = 18 + fx.life * 4.5;
          ctx.strokeStyle = `rgba(249, 115, 22, ${alpha})`;
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(W / 2, topY + 34, r, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
          ctx.font = "bold 13px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(fx.label || "☄️ 全場衝擊波命中前三強！", W / 2, topY + 38 - fx.life * 0.3);
        } else {
          const pt = coordsByRank.get(fx.targetRankIdx) || { x: W / 2, y: topY + 60 };
          if (fx.kind === "lightning") {
            ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(pt.x - 10, 0);
            ctx.lineTo(pt.x + 8, pt.y * 0.45);
            ctx.lineTo(pt.x - 6, pt.y * 0.72);
            ctx.lineTo(pt.x, pt.y - 6);
            ctx.stroke();
            ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
            ctx.font = "bold 11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(fx.label || "⚡ -28", pt.x, pt.y - 22 - fx.life * 0.4);
          } else if (fx.kind === "shield") {
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(pt.x, pt.y - 6, 16 + fx.life * 0.4, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`;
            ctx.font = "bold 11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(fx.label || "🛡️ 護盾展開", pt.x, pt.y - 22 - fx.life * 0.3);
          }
        }
        if (fx.life >= fx.maxLife) this.fxList.splice(i, 1);
      }

      // Ground grass strip
      ctx.fillStyle = "#16A34A";
      ctx.fillRect(0, H - 14, W, 14);
      ctx.fillStyle = "#22C55E";
      ctx.fillRect(0, H - 14, W, 3);
    }
  }

  /* ------------------------------------------------------------------------
     35–40P Royale State & Star-Topology Host/Guest Controller
     ------------------------------------------------------------------------ */
  let ladderCanvas = null;
  let peer40 = null;
  let hostConns = new Map(); // peerId -> DataConnection (host only)
  let guestConn = null;      // DataConnection to host (guest only)
  let role = "host";         // 'host' | 'guest'
  let spectatorMode = false;
  let roomCode = "";
  let localId = "host";
  let matchState = null;     // live match state
  let tickTimerId = null;
  let broadcastTimerId = null;
  let botTimerId = null;
  let lobbyPlayers = [];     // { id, name, isBot, color, laneIdx }

  function ensureLadderCanvas() {
    if (!ladderCanvas) {
      const cvs = document.getElementById("royale-ladder-canvas");
      if (cvs) ladderCanvas = new PixelRoyaleLadder(cvs);
    }
    return ladderCanvas;
  }

  function showRoyalePanel(which) {
    document.getElementById("royale-setup")?.classList.toggle("hidden", which !== "setup");
    document.getElementById("royale-play")?.classList.toggle("hidden", which !== "play");
    document.getElementById("royale-result")?.classList.toggle("hidden", which !== "result");
  }

  function stopRoyaleLoops() {
    if (tickTimerId) { clearInterval(tickTimerId); tickTimerId = null; }
    if (broadcastTimerId) { clearInterval(broadcastTimerId); broadcastTimerId = null; }
    if (botTimerId) { clearInterval(botTimerId); botTimerId = null; }
    if (matchState?.cooldownTimer) clearTimeout(matchState.cooldownTimer);
    if (ladderCanvas) ladderCanvas.stop();
  }

  function cleanupRoyaleNetwork() {
    stopRoyaleLoops();
    hostConns.forEach((c) => { try { c.close(); } catch {} });
    hostConns.clear();
    try { guestConn?.close(); } catch {}
    try { peer40?.destroy(); } catch {}
    guestConn = null;
    peer40 = null;
    roomCode = "";
    lobbyPlayers = [];
    matchState = null;
  }

  function setRoyaleStatus(msg, kind = "info") {
    const el = document.getElementById("royale-conn-status");
    if (!el) return;
    el.textContent = msg;
    el.className = `net-status-pill ${kind}`;
  }

  function populateRoyaleScopes() {
    const sel = document.getElementById("r-scope");
    if (!sel || sel.options.length > 0) return;
    const opts = [
      `<option value="jh_all">📘 國中全範圍（2,005 字）</option>`,
      `<option value="hs_all">🌌 高中全範圍（4,162 字）</option>`,
      `<option value="all_mix">🔥 國高中全混大亂鬥（6,167 字）</option>`,
      `<optgroup label="🎚️ 高中分級">`,
      `<option value="hs_lv:1-3">🟢 高中 Lv1–Lv3 基礎</option>`,
      `<option value="hs_lv:4">⚡ 高中 Level 4 核心</option>`,
      `<option value="hs_lv:5-6">🔥 高中 Lv5–Lv6 進階</option>`,
      `</optgroup>`,
      `<optgroup label="🏘️ 國中 14 主題">`,
      ...E().THEMES.map((t) => `<option value="jh_th:${t.name}">${t.icon} 國中・${t.name}</option>`),
      `</optgroup>`,
      `<optgroup label="🏰 高中 16 主題">`,
      ...E().HS_THEMES.map((t) => `<option value="hs_th:${t.name}">${t.icon} 高中・${t.townName}（${t.name}）</option>`),
      `</optgroup>`,
    ];
    sel.innerHTML = opts.join("");
  }

  function getRoyalePool(scopeVal) {
    const vocabDB = E().getVocabDB();
    const hsDB = E().getHsExtraDB();
    if (scopeVal === "hs_all") return { pool: hsDB, dPool: hsDB, label: "🌌 高中全範圍" };
    if (scopeVal === "all_mix") { const mix = [...vocabDB, ...hsDB]; return { pool: mix, dPool: mix, label: "🔥 國高中全混" }; }
    if (scopeVal.startsWith("hs_lv:")) {
      const lv = scopeVal.slice(6);
      let p = hsDB;
      if (lv === "1-3") p = hsDB.filter((w) => w.hs_level >= 1 && w.hs_level <= 3);
      else if (lv === "4") p = hsDB.filter((w) => Number(w.hs_level) === 4);
      else if (lv === "5-6") p = hsDB.filter((w) => w.hs_level >= 5 && w.hs_level <= 6);
      return { pool: p.length >= 8 ? p : hsDB, dPool: hsDB, label: `🎚️ 高中 Lv${lv}` };
    }
    if (scopeVal.startsWith("jh_th:")) {
      const th = scopeVal.slice(6);
      return { pool: vocabDB.filter((w) => w.theme === th), dPool: vocabDB, label: `📘 國中・${th}` };
    }
    if (scopeVal.startsWith("hs_th:")) {
      const th = scopeVal.slice(6);
      return { pool: hsDB.filter((w) => w.theme === th), dPool: hsDB, label: `🌌 高中・${th}` };
    }
    return { pool: vocabDB, dPool: vocabDB, label: "📘 國中全範圍" };
  }

  function renderLobbyRoster() {
    const cntEl = document.getElementById("royale-roster-count");
    const listEl = document.getElementById("royale-roster-list");
    if (cntEl) cntEl.textContent = `${lobbyPlayers.length} / ${MAX_PLAYERS} 人`;
    if (listEl) {
      listEl.innerHTML = lobbyPlayers.map((p, idx) =>
        `<span class="roster-chip ${p.isBot ? "is-bot" : "is-human"}" style="border-color:${p.color}">${p.isBot ? "🤖" : "🧑"} ${idx + 1}. ${E().escapeHtml(p.name)}</span>`
      ).join("");
    }
    const startBtn = document.getElementById("btn-royale-start");
    if (startBtn) startBtn.disabled = lobbyPlayers.length < 2;
  }

  function addHostPlayerIfNeeded() {
    const nick = document.getElementById("r-host-nick")?.value.trim() || "帶頭衝鋒者";
    spectatorMode = document.getElementById("r-host-role")?.value === "spectator";
    lobbyPlayers = lobbyPlayers.filter((p) => p.id !== "host");
    if (!spectatorMode) {
      lobbyPlayers.unshift({ id: "host", name: nick, isBot: false, color: "#FACC15", laneIdx: 0 });
    }
    renderLobbyRoster();
  }

  function hostCreateRoyaleRoom() {
    cleanupRoyaleNetwork();
    role = "host";
    localId = "host";
    roomCode = N().generateRoomCode(6);
    addHostPlayerIfNeeded();

    const joinUrl = N().buildJoinUrl("join40p", roomCode);
    document.getElementById("royale-code-display").textContent = roomCode;
    document.getElementById("royale-qr-wrap").innerHTML = N().QRGen.toSvg(joinUrl, 162);
    document.getElementById("royale-share-link").value = joinUrl;
    document.getElementById("royale-host-lobby").classList.remove("hidden");
    setRoyaleStatus("⏳ 正在建立 40 人連線大廳…", "warn");

    const res = N().createPeer(N().ROOM_PREFIX_40P + roomCode);
    if (res.error) {
      setRoyaleStatus(`⚠️ ${res.error}（可直接按下方「補滿 40 人 AI」立即單機開打！）`, "warn");
      return;
    }
    peer40 = res.peer;
    peer40.on("open", () => {
      setRoyaleStatus(`✅ 大廳 ${roomCode} 已開啟！最多支援 ${MAX_PLAYERS} 名學生掃 QR 加入，也可補滿 AI 機器人！`, "ok");
    });
    peer40.on("connection", (conn) => {
      conn.on("data", (msg) => handleHostRoyaleMsg(conn, msg));
      conn.on("close", () => {
        hostConns.delete(conn.peer);
        if (!matchState) {
          lobbyPlayers = lobbyPlayers.filter((p) => p.id !== conn.peer);
          renderLobbyRoster();
          broadcastLobbyRoster();
        }
      });
    });
    peer40.on("error", (err) => {
      setRoyaleStatus(`⚠️ 訊號連線提示：${err.type || err.message}（可改按下方「補滿 40 人 AI」直接體驗！）`, "warn");
    });
  }

  function fillAiBots(targetTotal = MAX_PLAYERS) {
    if (role !== "host") return;
    if (!roomCode) hostCreateRoyaleRoom();
    addHostPlayerIfNeeded();
    let botIdx = lobbyPlayers.filter((p) => p.isBot).length;
    while (lobbyPlayers.length < targetTotal) {
      const base = BOT_NAMES[botIdx % BOT_NAMES.length];
      const suffix = botIdx >= BOT_NAMES.length ? ` ${Math.floor(botIdx / BOT_NAMES.length) + 1}` : "";
      lobbyPlayers.push({
        id: `bot_${botIdx + 1}`,
        name: `${base}${suffix}`,
        isBot: true,
        color: AVATAR_COLORS[lobbyPlayers.length % AVATAR_COLORS.length],
        laneIdx: lobbyPlayers.length % 6,
        skill: 0.45 + Math.random() * 0.46, // varied speed & accuracy
      });
      botIdx++;
    }
    renderLobbyRoster();
    broadcastLobbyRoster();
    E().showToast(`🤖 已補滿至 ${lobbyPlayers.length} 位參賽者！隨時可以開戰！`, "success");
  }

  function broadcastLobbyRoster() {
    const payload = { type: "lobby_update", players: lobbyPlayers.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, color: p.color })) };
    hostConns.forEach((c) => { if (c.open) { try { c.send(payload); } catch {} } });
  }

  function guestJoinRoyaleRoom(codeOverride = "") {
    cleanupRoyaleNetwork();
    const code = (codeOverride || document.getElementById("r-join-code")?.value || "").trim().toUpperCase();
    if (code.length < 4) { E().showToast("請輸入 6 碼房間代碼"); return; }
    const nick = document.getElementById("r-guest-nick")?.value.trim() || "熱血爬梯手";
    role = "guest";
    spectatorMode = false;
    roomCode = code;

    document.getElementById("royale-guest-wait").classList.remove("hidden");
    document.getElementById("royale-guest-wait-text").textContent = `⏳ 正在連線至混戰大廳 ${code}…`;

    const res = N().createPeer();
    if (res.error) {
      document.getElementById("royale-guest-wait-text").textContent = `⚠️ ${res.error}`;
      return;
    }
    peer40 = res.peer;
    peer40.on("open", (myId) => {
      localId = myId;
      guestConn = peer40.connect(N().ROOM_PREFIX_40P + code, { reliable: true });
      guestConn.on("open", () => {
        guestConn.send({ type: "join", id: myId, name: nick });
        document.getElementById("royale-guest-wait-text").textContent = `✅ 已加入混戰大廳 ${code}（暱稱：${nick}）！等待老師／房主按下開始…`;
      });
      guestConn.on("data", (msg) => handleGuestRoyaleMsg(msg));
      guestConn.on("close", () => {
        if (matchState && !matchState.finished) E().showToast("⚠️ 與房主連線中斷");
      });
    });
    peer40.on("error", (err) => {
      document.getElementById("royale-guest-wait-text").textContent = `❌ 找不到大廳 ${code}（${err.type || err.message}）`;
    });
  }

  function handleHostRoyaleMsg(conn, msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "join") {
      if (lobbyPlayers.length >= MAX_PLAYERS) {
        conn.send({ type: "room_full" });
        return;
      }
      hostConns.set(conn.peer, conn);
      const nick = String(msg.name || "學生騎士").slice(0, 14);
      const exists = lobbyPlayers.some((p) => p.id === conn.peer);
      if (!exists) {
        lobbyPlayers.push({
          id: conn.peer,
          name: nick,
          isBot: false,
          color: AVATAR_COLORS[lobbyPlayers.length % AVATAR_COLORS.length],
          laneIdx: lobbyPlayers.length % 6,
        });
      }
      renderLobbyRoster();
      broadcastLobbyRoster();
    } else if (msg.type === "answer_delta") {
      if (!matchState || matchState.finished) return;
      const p = matchState.byId.get(conn.peer);
      if (!p) return;
      p.score = Math.max(0, p.score + (msg.scoreDelta || 0));
      p.correct += msg.isRight ? 1 : 0;
      p.wrong += msg.isRight ? 0 : 1;
      p.energy = Math.max(0, Math.min(200, msg.energy ?? p.energy));
      sortRoyaleBoard();
      checkGoalWinner();
    } else if (msg.type === "use_skill") {
      if (!matchState || matchState.finished) return;
      applyRoyaleSkillOnHost(conn.peer, msg.skill);
    }
  }

  function handleGuestRoyaleMsg(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "room_full") {
      document.getElementById("royale-guest-wait-text").textContent = "❌ 房間已滿（上限 40 人）";
    } else if (msg.type === "lobby_update") {
      document.getElementById("royale-guest-wait-text").textContent =
        `✅ 已在大廳 ${roomCode} 就位！目前已集結 ${msg.players.length} / ${MAX_PLAYERS} 人，等待開戰…`;
    } else if (msg.type === "royale_start") {
      startGuestMatch(msg.config, msg.players);
    } else if (msg.type === "royale_sync") {
      if (!matchState) return;
      matchState.sorted = msg.board;
      matchState.byId = new Map(msg.board.map((p) => [p.id, p]));
      matchState.timeLeft = msg.timeLeft;
      if (msg.ticker && msg.ticker.length) matchState.ticker = msg.ticker;
      if (msg.fx) {
        const cvs = ensureLadderCanvas();
        msg.fx.forEach((f) => cvs?.addFx(f.kind, f.rankIdx, f.label));
      }
      renderRoyaleHUD();
    } else if (msg.type === "royale_end") {
      finishRoyaleMatch(msg.board);
    }
  }

  /* ------------------------------------------------------------------------
     Adaptive Rank-Weighted Question Dispatch (Core Pedagogy & Game Balance)
     ------------------------------------------------------------------------ */
  function getAdaptiveZone(rankIdx, total, elapsedSec, spread) {
    // Opening phase (first 25s or close scores): balanced random mix
    if (elapsedSec < 25 || spread < 25 || total < 3) {
      return { id: "open", label: "⚖️ 開局隨機混戰區", clozeW: 0.40, ctxW: 0.20, easyW: 0.40 };
    }
    const pct = (rankIdx + 1) / total;
    if (pct <= 0.30) {
      return { id: "top", label: "👑 上位高難挑戰區（75% 克漏高分）", clozeW: 0.75, ctxW: 0.15, easyW: 0.10 };
    }
    if (pct <= 0.70) {
      return { id: "mid", label: "⚔️ 中段均衡爬梯區", clozeW: 0.45, ctxW: 0.20, easyW: 0.35 };
    }
    return { id: "bot", label: "🚀 下位追趕衝刺區（70% 基礎速衝能量）", clozeW: 0.15, ctxW: 0.15, easyW: 0.70 };
  }

  function buildAdaptiveRoyaleQuestion(pool, dPool, zone, lastWordId) {
    const roll = Math.random();
    let tier = "easy"; // easy | context | cloze
    if (roll < zone.clozeW) tier = "cloze";
    else if (roll < zone.clozeW + zone.ctxW) tier = "context";

    let cands = pool;
    if (tier !== "easy") {
      const withEx = pool.filter((w) => !!w.example_en && E().makeClozeSentence(w.word, w.example_en).matched);
      if (withEx.length >= 4) cands = withEx;
    }
    let word = cands[Math.floor(Math.random() * cands.length)];
    for (let i = 0; i < 6 && word.id === lastWordId; i++) word = cands[Math.floor(Math.random() * cands.length)];

    const wantSent = tier !== "easy";
    const forceCloze = tier === "cloze";
    const q = E().buildQuestion(word, wantSent, forceCloze, E().isHsWord(word) ? E().getHsExtraDB() : dPool);
    // Classify true question difficulty for scoring
    const diffTier = q.qType === "cloze" ? "cloze" : q.qType === "context_meaning" ? "context" : "easy";
    const scoreRange = diffTier === "cloze" ? [26, 38] : diffTier === "context" ? [18, 26] : [10, 16];
    q.diffTier = diffTier;
    q.scoreRange = scoreRange;
    q.zoneLabel = zone.label;
    return q;
  }

  function computeRoyaleScore(diffTier, elapsedSec) {
    const fastRatio = Math.max(0, Math.min(1, 1 - elapsedSec / 10));
    if (diffTier === "cloze") return Math.round(26 + fastRatio * 12);     // 26–38 pts
    if (diffTier === "context") return Math.round(18 + fastRatio * 8);    // 18–26 pts
    return Math.round(10 + fastRatio * 6);                                // 10–16 pts
  }

  /* ------------------------------------------------------------------------
     Match Lifecycle (Host & Guest)
     ------------------------------------------------------------------------ */
  function startHostMatch() {
    if (lobbyPlayers.length < 2) { E().showToast("至少需要 2 位參賽者（可按一鍵補滿 AI）"); return; }
    addHostPlayerIfNeeded();
    const scopeVal = document.getElementById("r-scope")?.value || "jh_all";
    const modeVal = document.getElementById("r-goal")?.value || "time_180";
    const { pool, dPool, label } = getRoyalePool(scopeVal);
    const isRace = modeVal === "race_400";
    const durationSec = isRace ? 600 : parseInt(modeVal.replace("time_", ""), 10) || 180;
    const goalScore = isRace ? 400 : Math.round(durationSec * 2.2);

    const cfg = { scopeVal, scopeLabel: label, isRace, durationSec, goalScore };
    const players = lobbyPlayers.map((p, i) => ({
      id: p.id, name: p.name, isBot: !!p.isBot, color: p.color, laneIdx: i % 6,
      skill: p.skill || 0.7,
      score: 0, energy: 0, shields: 0, correct: 0, wrong: 0, combo: 0,
      attacksLanded: 0, shieldsBlocked: 0,
    }));

    hostConns.forEach((c) => {
      if (c.open) { try { c.send({ type: "royale_start", config: cfg, players }); } catch {} }
    });

    initMatchRuntime(cfg, players, pool, dPool, true);
  }

  function startGuestMatch(cfg, players) {
    const { pool, dPool } = getRoyalePool(cfg.scopeVal);
    initMatchRuntime(cfg, players, pool, dPool, false);
  }

  function initMatchRuntime(cfg, players, pool, dPool, isHostAuthority) {
    stopRoyaleLoops();
    const byId = new Map(players.map((p) => [p.id, p]));
    matchState = {
      cfg, pool, dPool, isHostAuthority,
      sorted: players.slice(),
      byId,
      startTs: Date.now(),
      timeLeft: cfg.durationSec,
      finished: false,
      locked: false,
      cooldownTimer: null,
      lastWordId: null,
      currentQ: null,
      qStartTs: performance.now(),
      personalWrong: [],
      ticker: [`🚀 爬梯混戰開跑！共 ${players.length} 位騎士爭奪登頂王座！`],
      pendingFx: [],
    };

    document.getElementById("r-mode-pill").textContent = `${cfg.scopeLabel} · ${players.length} 人混戰`;
    document.getElementById("royale-play-grid")?.classList.toggle("spectator-mode", spectatorMode);
    document.getElementById("royale-player-panel")?.classList.toggle("hidden", spectatorMode);
    document.getElementById("royale-spectator-banner")?.classList.toggle("hidden", !spectatorMode);

    showRoyalePanel("play");
    const cvs = ensureLadderCanvas();
    if (cvs) { cvs.setState(matchState.sorted, spectatorMode ? null : localId, cfg.goalScore); cvs.start(); }

    if (!spectatorMode) drawRoyaleQuestion();
    renderRoyaleHUD();

    // Main 1-second clock loop (Host authoritative)
    if (isHostAuthority) {
      tickTimerId = setInterval(() => {
        if (!matchState || matchState.finished) return;
        matchState.timeLeft = Math.max(0, matchState.timeLeft - 1);
        renderRoyaleHUD();
        if (matchState.timeLeft <= 0) {
          endMatchAsHost();
        }
      }, 1000);

      // Throttled 350ms state broadcast to up to 40 connected peers
      broadcastTimerId = setInterval(() => {
        if (!matchState || matchState.finished) return;
        if (hostConns.size > 0) {
          const payload = {
            type: "royale_sync",
            board: matchState.sorted.map((p) => ({
              id: p.id, name: p.name, isBot: p.isBot, color: p.color, laneIdx: p.laneIdx,
              score: p.score, energy: p.energy, shields: p.shields, correct: p.correct, wrong: p.wrong,
              attacksLanded: p.attacksLanded, shieldsBlocked: p.shieldsBlocked,
            })),
            timeLeft: matchState.timeLeft,
            ticker: matchState.ticker.slice(0, 6),
            fx: matchState.pendingFx.splice(0),
          };
          hostConns.forEach((c) => { if (c.open) { try { c.send(payload); } catch {} } });
        } else {
          matchState.pendingFx.length = 0;
        }
      }, 350);

      // Realistic AI Bots climbing & using ⚡/🛡️/☄️ skills!
      botTimerId = setInterval(() => {
        if (!matchState || matchState.finished) return;
        const bots = matchState.sorted.filter((p) => p.isBot);
        if (!bots.length) return;
        const elapsedSec = (Date.now() - matchState.startTs) / 1000;
        const spread = (matchState.sorted[0]?.score || 0) - (matchState.sorted[matchState.sorted.length - 1]?.score || 0);

        // Pick 3–6 bots per 700ms tick to act smoothly
        const batch = Math.min(bots.length, Math.max(2, Math.ceil(bots.length * 0.14)));
        for (let k = 0; k < batch; k++) {
          const bot = bots[Math.floor(Math.random() * bots.length)];
          const rankIdx = matchState.sorted.indexOf(bot);
          const zone = getAdaptiveZone(rankIdx, matchState.sorted.length, elapsedSec, spread);
          const rightProb = Math.min(0.88, Math.max(0.42, bot.skill - (zone.id === "top" ? 0.08 : 0)));
          if (Math.random() < rightProb) {
            const diffRoll = Math.random();
            const tier = diffRoll < zone.clozeW ? "cloze" : diffRoll < zone.clozeW + zone.ctxW ? "context" : "easy";
            const pts = computeRoyaleScore(tier, 2 + Math.random() * 5.5);
            bot.score += pts;
            bot.correct += 1;
            bot.energy = Math.min(200, bot.energy + 25);

            // Bots use skills strategically!
            if (bot.energy >= 200 && rankIdx >= 3 && Math.random() < 0.6) {
              applyRoyaleSkillOnHost(bot.id, "shockwave");
            } else if (bot.energy >= 100 && Math.random() < 0.35) {
              if (rankIdx <= 4 && bot.shields < 2) applyRoyaleSkillOnHost(bot.id, "shield");
              else if (rankIdx >= 1) applyRoyaleSkillOnHost(bot.id, "lightning");
            }
          } else {
            bot.wrong += 1;
            bot.score = Math.max(0, bot.score - 8);
            bot.energy = Math.max(0, bot.energy - 15);
          }
        }
        sortRoyaleBoard();
        renderRoyaleHUD();
        checkGoalWinner();
      }, 750);
    }
  }

  function sortRoyaleBoard() {
    if (!matchState) return;
    matchState.sorted.sort((a, b) => (b.score - a.score) || (b.correct - a.correct));
  }

  function pushTicker(msg) {
    if (!matchState) return;
    matchState.ticker.unshift(msg);
    if (matchState.ticker.length > 10) matchState.ticker.length = 10;
  }

  function recordFx(kind, rankIdx, label) {
    const cvs = ensureLadderCanvas();
    cvs?.addFx(kind, rankIdx, label);
    if (matchState) matchState.pendingFx.push({ kind, rankIdx, label });
  }

  function applyRoyaleSkillOnHost(actorId, skill) {
    const m = matchState;
    if (!m || m.finished) return;
    sortRoyaleBoard();
    const actor = m.byId.get(actorId);
    if (!actor) return;
    const myRank = m.sorted.indexOf(actor);

    if (skill === "shield") {
      if (actor.energy < 100) return;
      actor.energy -= 100;
      actor.shields = Math.min(2, (actor.shields || 0) + 1);
      pushTicker(`🛡️ ${actor.name}（#${myRank + 1}）展開防禦護盾（現有 ${actor.shields} 層）！`);
      recordFx("shield", myRank, `🛡️ ${actor.name}`);
      if (actorId === localId) E().SFX.block();
    } else if (skill === "lightning") {
      if (actor.energy < 100) return;
      if (myRank <= 0) {
        // Already #1 -> convert to shield automatically so energy isn't wasted!
        actor.energy -= 100;
        actor.shields = Math.min(2, (actor.shields || 0) + 1);
        pushTicker(`🛡️ 榜首 ${actor.name} 展開王者防禦護盾！`);
        recordFx("shield", 0, "🛡️ 王者護盾");
        if (actorId === localId) E().SFX.block();
      } else {
        actor.energy -= 100;
        const minTarget = Math.max(0, myRank - 3);
        const targetIdx = minTarget + Math.floor(Math.random() * (myRank - minTarget));
        const target = m.sorted[targetIdx];
        if (target) {
          if (target.shields > 0) {
            target.shields -= 1;
            target.shieldsBlocked = (target.shieldsBlocked || 0) + 1;
            pushTicker(`🛡️ ${target.name} 的防禦護盾彈開了 ${actor.name} 的⚡雷擊！`);
            recordFx("shield", targetIdx, "🛡️ 格擋成功！");
            if (actorId === localId || target.id === localId) E().SFX.block();
          } else {
            target.score = Math.max(0, target.score - 28);
            actor.attacksLanded = (actor.attacksLanded || 0) + 1;
            pushTicker(`⚡ ${actor.name} 雷擊上位者 ${target.name}（#${targetIdx + 1}）-28 分！`);
            recordFx("lightning", targetIdx, `⚡ -28`);
            if (actorId === localId) E().SFX.fire();
            else if (target.id === localId) E().SFX.bossHit();
          }
        }
      }
    } else if (skill === "shockwave") {
      if (actor.energy < 200) return;
      actor.energy = 0;
      const victims = m.sorted.slice(0, 3).filter((p) => p.id !== actor.id);
      victims.forEach((v) => {
        v.score = Math.max(0, v.score - 32);
        actor.attacksLanded = (actor.attacksLanded || 0) + 1;
      });
      const names = victims.map((v) => v.name).join("、") || "領先群";
      pushTicker(`☄️ ${actor.name} 釋放 200% 全場衝擊波！無視護盾重創前三強（${names}）-32 分！`);
      recordFx("shockwave", 0, `☄️ ${actor.name} 衝擊波！`);
      if (actorId === localId) E().SFX.ult();
    }

    sortRoyaleBoard();
    renderRoyaleHUD();
  }

  function checkGoalWinner() {
    if (!matchState || matchState.finished || !matchState.cfg.isRace) return;
    if ((matchState.sorted[0]?.score || 0) >= matchState.cfg.goalScore) {
      endMatchAsHost();
    }
  }

  function endMatchAsHost() {
    if (!matchState || matchState.finished) return;
    matchState.finished = true;
    sortRoyaleBoard();
    const board = matchState.sorted.slice();
    hostConns.forEach((c) => { if (c.open) { try { c.send({ type: "royale_end", board }); } catch {} } });
    finishRoyaleMatch(board);
  }

  function drawRoyaleQuestion() {
    const m = matchState;
    if (!m || m.finished || spectatorMode) return;
    const me = m.byId.get(localId);
    const myRank = Math.max(0, m.sorted.findIndex((p) => p.id === localId));
    const elapsedSec = (Date.now() - m.startTs) / 1000;
    const spread = (m.sorted[0]?.score || 0) - (m.sorted[m.sorted.length - 1]?.score || 0);
    const zone = getAdaptiveZone(myRank, m.sorted.length, elapsedSec, spread);

    m.currentQ = buildAdaptiveRoyaleQuestion(m.pool, m.dPool, zone, m.lastWordId);
    m.lastWordId = m.currentQ.target.id;
    m.qStartTs = performance.now();

    const q = m.currentQ;
    document.getElementById("r-zone-pill").textContent = q.zoneLabel;
    document.getElementById("r-qtype-pill").textContent = `${q.qTypeLabel}（+${q.scoreRange[0]}~${q.scoreRange[1]}分）`;
    document.getElementById("r-prompt-area").innerHTML = E().renderPromptHTML(q, true);

    const keys = ["A", "B", "C", "D"];
    const box = document.getElementById("r-options-grid");
    box.innerHTML = q.options.map((opt, idx) =>
      opt.image
        ? `<button class="opt-btn opt-img-card" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><img src="${opt.image}" alt="選項 ${keys[idx]}" /></button>`
        : `<button class="opt-btn" data-opt="${idx}" type="button"><span class="opt-key">${keys[idx]}</span><span>${opt.label}${opt.sub ? ` <small style="color:var(--ink-muted)">(${opt.sub})</small>` : ""}</span></button>`
    ).join("");
    box.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleRoyaleAnswer(parseInt(btn.dataset.opt, 10)));
    });
  }

  function handleRoyaleAnswer(chosenIdx) {
    const m = matchState;
    if (!m || m.finished || m.locked || !m.currentQ || spectatorMode) return;
    m.locked = true;
    const q = m.currentQ;
    const isRight = chosenIdx === q.correctIdx;
    const elapsed = (performance.now() - m.qStartTs) / 1000;
    const me = m.byId.get(localId);
    const statusEl = document.getElementById("r-answer-status");

    document.querySelectorAll("#r-options-grid .opt-btn").forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correctIdx) btn.classList.add("correct");
      else if (i === chosenIdx && !isRight) btn.classList.add("wrong");
    });

    let scoreDelta = 0;
    if (isRight) {
      E().SFX.correct();
      scoreDelta = computeRoyaleScore(q.diffTier, elapsed);
      if (me) {
        me.score += scoreDelta;
        me.correct += 1;
        me.combo = (me.combo || 0) + 1;
        me.energy = Math.min(200, me.energy + 25);
      }
      statusEl.className = "bp-status";
      statusEl.textContent = `✅ +${scoreDelta} 分（${elapsed.toFixed(1)}s 速答）· 能量 +25%！`;
    } else {
      E().SFX.wrong();
      scoreDelta = -8;
      if (me) {
        me.score = Math.max(0, me.score - 8);
        me.wrong += 1;
        me.combo = 0;
        me.energy = Math.max(0, me.energy - 15);
      }
      m.personalWrong.push(E().buildErrorRecord(q, chosenIdx, "40人混戰"));
      E().recordMistake(q.target.id, "40人混戰");
      E().saveProgress();
      statusEl.className = "bp-status cooldown";
      statusEl.textContent = `❌ 答錯 -8 分（正解：${q.target.word} ${q.target.zh}）· 已收錄錯題黑堡`;
    }

    if (m.isHostAuthority) {
      sortRoyaleBoard();
      checkGoalWinner();
    } else if (guestConn?.open) {
      guestConn.send({ type: "answer_delta", scoreDelta, isRight, energy: me?.energy || 0 });
    }
    renderRoyaleHUD();

    m.cooldownTimer = setTimeout(() => {
      if (!matchState || matchState.finished) return;
      m.locked = false;
      drawRoyaleQuestion();
    }, isRight ? 240 : 950);
  }

  function triggerLocalRoyaleSkill(skill) {
    const m = matchState;
    if (!m || m.finished || spectatorMode) return;
    const me = m.byId.get(localId);
    if (!me) return;
    if (skill === "shockwave" && me.energy < 200) return;
    if ((skill === "lightning" || skill === "shield") && me.energy < 100) return;

    if (m.isHostAuthority) {
      applyRoyaleSkillOnHost(localId, skill);
    } else if (guestConn?.open) {
      guestConn.send({ type: "use_skill", skill });
      me.energy = skill === "shockwave" ? 0 : Math.max(0, me.energy - 100);
      renderRoyaleHUD();
    }
  }

  function renderRoyaleHUD() {
    const m = matchState;
    if (!m) return;
    const mm = String(Math.floor(m.timeLeft / 60)).padStart(2, "0");
    const ss = String(m.timeLeft % 60).padStart(2, "0");
    document.getElementById("r-clock-pill").textContent = m.cfg.isRace
      ? `🏁 登頂目標 ${m.cfg.goalScore} 分 · 剩 ${mm}:${ss}`
      : `⏱️ 剩餘 ${mm}:${ss}`;

    const cvs = ensureLadderCanvas();
    if (cvs) cvs.setState(m.sorted, spectatorMode ? null : localId, m.cfg.goalScore);

    // Live Attack / Defense Ticker
    const tickEl = document.getElementById("r-live-ticker");
    if (tickEl) {
      tickEl.innerHTML = m.ticker.slice(0, 4).map((t) => `<div class="ticker-line">${E().escapeHtml(t)}</div>`).join("");
    }

    // Ranked Leaderboard Table (Shows full 40 in spectator mode, top 15 + self in player mode)
    const lbEl = document.getElementById("r-leaderboard-list");
    if (lbEl) {
      const limit = spectatorMode ? 40 : 12;
      const rows = m.sorted.slice(0, limit).map((p, idx) => {
        const isMe = !spectatorMode && p.id === localId;
        const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
        const sh = p.shields > 0 ? ` <span class="sh-tag">🛡️×${p.shields}</span>` : "";
        return `<div class="r-lb-row ${isMe ? "is-me" : ""}"><span class="r-lb-rank">${medal}</span><span class="r-lb-name">${p.isBot ? "🤖" : "🧑"} ${E().escapeHtml(p.name)}${sh}</span><span class="r-lb-score">${p.score} 分</span></div>`;
      }).join("");
      lbEl.innerHTML = rows;
    }

    // Personal Stats & Energy Skills
    if (!spectatorMode) {
      const me = m.byId.get(localId);
      const myRank = m.sorted.findIndex((p) => p.id === localId) + 1;
      if (me) {
        document.getElementById("r-my-rank").textContent = `#${myRank || "-"} / ${m.sorted.length}`;
        document.getElementById("r-my-score").textContent = `${me.score} 分`;
        document.getElementById("r-my-shields").textContent = `🛡️ ×${me.shields || 0}`;
        document.getElementById("r-energy-txt").textContent = `${me.energy}% / 200%`;
        const eFill = document.getElementById("r-energy-fill");
        eFill.style.width = `${(me.energy / 200) * 100}%`;
        eFill.classList.toggle("maxed", me.energy >= 200);
        document.getElementById("btn-r-skill-lightning").disabled = me.energy < 100 || m.finished;
        document.getElementById("btn-r-skill-shield").disabled = me.energy < 100 || m.finished;
        document.getElementById("btn-r-skill-shockwave").disabled = me.energy < 200 || m.finished;
      }
    }
  }

  function finishRoyaleMatch(finalBoard) {
    const m = matchState;
    stopRoyaleLoops();
    const board = (finalBoard || m?.sorted || []).slice().sort((a, b) => b.score - a.score);
    const podium = board.slice(0, 3);
    E().SFX.win();

    if (!spectatorMode) {
      const myIdx = board.findIndex((p) => p.id === localId);
      const xpGain = myIdx === 0 ? 120 : myIdx < 3 ? 90 : 50;
      E().addXP(xpGain);
      E().checkAutoBadges();
      E().saveProgress();
      document.getElementById("rr-subtitle").textContent =
        myIdx >= 0 ? `你在 ${board.length} 人大混戰中勇奪第 ${myIdx + 1} 名（${board[myIdx].score} 分）· 獲得 +${xpGain} XP！` : `本場 ${board.length} 人爬梯混戰圓滿結束！`;
    } else {
      document.getElementById("rr-subtitle").textContent = `🖥️ 老師大螢幕觀戰結算｜共 ${board.length} 位學生完成爬梯混戰！`;
    }

    const podEl = document.getElementById("rr-podium");
    if (podEl) {
      const medals = ["🥇 冠軍", "🥈 亞軍", "🥉 季軍"];
      podEl.innerHTML = podium.map((p, i) => `
        <div class="podium-card rank-${i + 1}">
          <div class="podium-medal">${medals[i]}</div>
          <strong>${E().escapeHtml(p.name)}</strong>
          <div class="podium-score">${p.score} 分</div>
          <small>答對 ${p.correct} 題 · ⚡命中 ${p.attacksLanded || 0} · 🛡️格擋 ${p.shieldsBlocked || 0}</small>
        </div>`).join("");
    }

    const fullEl = document.getElementById("rr-full-board");
    if (fullEl) {
      fullEl.innerHTML = board.map((p, i) => {
        const isMe = !spectatorMode && p.id === localId;
        return `<div class="r-lb-row ${isMe ? "is-me" : ""}"><span class="r-lb-rank">#${i + 1}</span><span class="r-lb-name">${p.isBot ? "🤖" : "🧑"} ${E().escapeHtml(p.name)}</span><span class="r-lb-meta">對 ${p.correct} / 錯 ${p.wrong} · ⚡${p.attacksLanded || 0} · 🛡️${p.shieldsBlocked || 0}</span><span class="r-lb-score">${p.score} 分</span></div>`;
      }).join("");
    }

    const revEl = document.getElementById("rr-review-list");
    if (revEl) {
      if (spectatorMode) revEl.innerHTML = "";
      else E().renderSingleErrorSummary(revEl, m?.personalWrong || []);
    }

    showRoyalePanel("result");
  }

  /* ------------------------------------------------------------------------
     Event Binding & Deep Link (?join40p=XXXXXX)
     ------------------------------------------------------------------------ */
  function setRoyaleRoleTab(tab) {
    const isHost = tab === "host";
    document.getElementById("btn-rtab-host")?.classList.toggle("active", isHost);
    document.getElementById("btn-rtab-guest")?.classList.toggle("active", !isHost);
    document.getElementById("royale-host-card")?.classList.toggle("hidden", !isHost);
    document.getElementById("royale-guest-card")?.classList.toggle("hidden", isHost);
  }

  function bindRoyaleEvents() {
    populateRoyaleScopes();
    document.getElementById("btn-rtab-host")?.addEventListener("click", () => setRoyaleRoleTab("host"));
    document.getElementById("btn-rtab-guest")?.addEventListener("click", () => setRoyaleRoleTab("guest"));
    document.getElementById("r-host-role")?.addEventListener("change", () => { if (roomCode) addHostPlayerIfNeeded(); });
    document.getElementById("btn-royale-create")?.addEventListener("click", hostCreateRoyaleRoom);
    document.getElementById("btn-royale-fill-ai")?.addEventListener("click", () => fillAiBots(MAX_PLAYERS));
    document.getElementById("btn-royale-fill-10")?.addEventListener("click", () => fillAiBots(Math.min(MAX_PLAYERS, Math.max(lobbyPlayers.length + 10, 10))));
    document.getElementById("btn-royale-start")?.addEventListener("click", startHostMatch);
    document.getElementById("btn-royale-join")?.addEventListener("click", () => guestJoinRoyaleRoom());
    document.getElementById("btn-royale-copy-link")?.addEventListener("click", () => {
      const inp = document.getElementById("royale-share-link");
      if (!inp || !inp.value) return;
      navigator.clipboard?.writeText(inp.value).then(() => E().showToast("📋 已複製 40 人混戰邀請連結！", "success")).catch(() => {
        inp.select(); document.execCommand("copy"); E().showToast("📋 已複製邀請連結！", "success");
      });
    });

    document.getElementById("btn-r-skill-lightning")?.addEventListener("click", () => triggerLocalRoyaleSkill("lightning"));
    document.getElementById("btn-r-skill-shield")?.addEventListener("click", () => triggerLocalRoyaleSkill("shield"));
    document.getElementById("btn-r-skill-shockwave")?.addEventListener("click", () => triggerLocalRoyaleSkill("shockwave"));
    document.getElementById("btn-royale-quit")?.addEventListener("click", () => {
      if (matchState?.isHostAuthority) endMatchAsHost();
      else finishRoyaleMatch(matchState?.sorted || []);
    });
    document.getElementById("btn-royale-again")?.addEventListener("click", () => {
      showRoyalePanel("setup");
      if (role === "host" && lobbyPlayers.length >= 2) renderLobbyRoster();
    });
    document.getElementById("btn-royale-back")?.addEventListener("click", () => {
      cleanupRoyaleNetwork();
      document.getElementById("royale-host-lobby")?.classList.add("hidden");
      document.getElementById("royale-guest-wait")?.classList.add("hidden");
      showRoyalePanel("setup");
    });

    // Keyboard shortcuts for Royale Player Arena
    document.addEventListener("keydown", (e) => {
      if (!matchState || matchState.finished || spectatorMode) return;
      if (document.getElementById("view-royale")?.classList.contains("active") === false) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
      const k = e.key.toLowerCase();
      const map = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
      if (k in map) { e.preventDefault(); handleRoyaleAnswer(map[k]); }
      else if (k === "e") { e.preventDefault(); triggerLocalRoyaleSkill("lightning"); }
      else if (k === "r") { e.preventDefault(); triggerLocalRoyaleSkill("shield"); }
      else if (k === "q") { e.preventDefault(); triggerLocalRoyaleSkill("shockwave"); }
    });
  }

  function checkDeepLink() {
    const params = new URLSearchParams(window.location.search);
    const j40 = params.get("join40p");
    if (j40) {
      E().switchView("royale");
      setRoyaleRoleTab("guest");
      const inp = document.getElementById("r-join-code");
      if (inp) inp.value = j40.toUpperCase();
      guestJoinRoyaleRoom(j40.toUpperCase());
    }
  }

  window.RoyaleLadder = {
    onEnterView: () => {
      populateRoyaleScopes();
      if (!matchState || matchState.finished) showRoyalePanel("setup");
    },
    onLeaveView: () => {
      if (matchState && !matchState.finished) stopRoyaleLoops();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { bindRoyaleEvents(); checkDeepLink(); });
  } else {
    bindRoyaleEvents();
    checkDeepLink();
  }
})();
