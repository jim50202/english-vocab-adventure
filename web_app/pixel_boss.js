/* ==========================================================================
   16-bit Pixel Hero vs 5-Form Evolving Nemesis Boss (60fps Canvas Engine)
   Left:  Pixel Hero Knight (sword & shield, flame slash, 200% Sacred Nova)
   Right: Evolving Nemesis Overlord across 5 Kingdoms:
          1. 綠野王國 (1-5)  : 暗影魔將 (Shadow General)
          2. 銀月王國 (6-10) : 黑炎騎士 (Darkflame Knight)
          3. 炎山王國 (11-15): 熔岩魔王 (Magma Overlord)
          4. 蒼穹王國 (16-20): 蒼穹魔龍 (Sky Dread Dragon)
          5. 星界秘境 (EX1-5): 星界詞王終極體 (Astral Word Emperor)
   Includes: Fixed-interval Boss Attacks, High-tier Hex Shield Block,
             200% Shield-Breaking Ultimate, and Boss Retreat Smoke Animation!
   ========================================================================== */
(function (global) {
  "use strict";

  const VW = 360;
  const VH = 126;

  // 16x16 Hero Knight facing RIGHT
  const HERO_IDLE = [
    ".....KKKK.......",
    "....KRRRRK......",
    "...KRRKKSSK.....",
    "...KKKSSSSSK....",
    "....KSSWKWK.....",
    "....KSSSSSK.....",
    "...KBBKKBBK.KK..",
    "..KBBBGGGBKKSSK.",
    "..KBBGGGGGKSSK..",
    "..KBKGGGGGKSSK..",
    "..KKKBBBBBK.K...",
    "....KBBBBK......",
    "....KBBKBBK.....",
    "....KSSKSSK.....",
    "...KDDDKDDDK....",
    "...KKKKKKKKK....",
  ];

  const HERO_ATTACK = [
    ".....KKKK.......",
    "....KRRRRK......",
    "...KRRKKSSK.....",
    "...KKKSSSSSK....",
    "....KSSWKWK..KK.",
    "....KSSSSSK.KFFK",
    "...KBBKKBBKKFFK.",
    "..KBBBGGGBKFFK..",
    "..KBBGGGGGKKK...",
    "..KBKBBBBBK.....",
    "..KKKBBBBK......",
    "....KBBKBBK.....",
    "...KBBK..KBBK...",
    "...KSSK..KSSK...",
    "..KDDDK..KDDDK..",
    "..KKKKK..KKKKK..",
  ];

  // 18x16 Nemesis Boss facing LEFT (recolored & crown-enhanced across 5 evolutions!)
  const BOSS_A = [
    "..KK..........KK..",
    ".KHHK..KKKK..KHHK.",
    "..KHHKK1111KKHHK..",
    "...KK11222211KK...",
    "...K1122112211K...",
    "..K111E1111E111K..",
    "..K111111111111K..",
    ".K44113333331144K.",
    "K454K13333331K454K",
    "K454K11333311K454K",
    ".K4K.K111111K.K4K.",
    "..K..K112211K..K..",
    "....K111KK111K....",
    "....K11K..K11K....",
    "...KHHHK..KHHHK...",
    "...KKKKK..KKKKK...",
  ];

  const BOSS_B = [
    ".KK............KK.",
    "KHHK...KKKK...KHHK",
    ".KHHKK111111KKHHK.",
    "..KK1122222211KK..",
    "..K112211112211K..",
    ".K111E111111E111K.",
    ".K11111FFFF11111K.",
    "K454K13333331K454K",
    "K4554K133331K4554K",
    ".K44K.K1111K.K44K.",
    "..KK..K1111K..KK..",
    ".....K112211K.....",
    "....K111KK111K....",
    "....K11K..K11K....",
    "...KHHHK..KHHHK...",
    "...KKKKK..KKKKK...",
  ];

  const HERO_PAL = {
    K: "#1E1B2E",
    R: "#EF4444",
    S: "#E2E8F0",
    W: "#FFFFFF",
    B: "#2563EB",
    G: "#FACC15",
    D: "#78350F",
    F: "#FDE047",
  };

  // 5 Evolved Boss Palettes & Matching Kingdom Arena Backdrops
  const KINGDOM_THEMES = {
    1: {
      sky: ["#162624", "#1F3A32", "#294D3F"],
      ground: "#3D4F34",
      trim: "#65A30D",
      bossPal: { K: "#190F24", "1": "#581C87", "2": "#9333EA", "3": "#C084FC", "4": "#3B0764", "5": "#7E22CE", H: "#E2E8F0", E: "#EF4444", F: "#F43F5E" },
      orbColor: "#A855F7",
    },
    2: {
      sky: ["#111827", "#1E293B", "#2A3B52"],
      ground: "#334155",
      trim: "#60A5FA",
      bossPal: { K: "#090D16", "1": "#1E293B", "2": "#475569", "3": "#38BDF8", "4": "#0F172A", "5": "#1D4ED8", H: "#BAE6FD", E: "#38BDF8", F: "#7DD3FC" },
      orbColor: "#38BDF8",
    },
    3: {
      sky: ["#261010", "#3D1814", "#542218"],
      ground: "#45231B",
      trim: "#F97316",
      bossPal: { K: "#1C0A05", "1": "#7C2D12", "2": "#EA580C", "3": "#FACC15", "4": "#431407", "5": "#DC2626", H: "#FDE047", E: "#FEF08A", F: "#FB923C" },
      orbColor: "#F97316",
    },
    4: {
      sky: ["#141A33", "#1E2B52", "#2C4278"],
      ground: "#3A4E7A",
      trim: "#38BDF8",
      bossPal: { K: "#0E1028", "1": "#312E81", "2": "#6366F1", "3": "#38BDF8", "4": "#1E1B4B", "5": "#4F46E5", H: "#FDE047", E: "#FDE047", F: "#60A5FA" },
      orbColor: "#818CF8",
    },
    5: {
      sky: ["#120B24", "#211240", "#321A5E"],
      ground: "#3B2259",
      trim: "#FACC15",
      bossPal: { K: "#12071F", "1": "#6D28D9", "2": "#A855F7", "3": "#FACC15", "4": "#4C1D95", "5": "#F59E0B", H: "#FEF08A", E: "#FFFFFF", F: "#FDE047" },
      orbColor: "#FACC15",
    },
  };

  const STARS = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 53 + 11) % VW,
    y: (i * 23 + 7) % 58,
    p: i * 0.8,
  }));

  class PixelBossArena {
    constructor(canvas) {
      this.canvas = canvas;
      this.canvas.width = VW;
      this.canvas.height = VH;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;

      this.running = false;
      this.rafId = null;
      this.lastTime = 0;
      this.time = 0;
      this.kingdom = 1;
      this.shakeTimer = 0;
      this.shakeMag = 0;
      this.dimTimer = 0;
      this.liberatedGlow = 0;

      this.reset(1);
    }

    reset(kingdom = 1) {
      this.kingdom = Math.max(1, Math.min(5, kingdom));
      this.shakeTimer = 0;
      this.dimTimer = 0;
      this.liberatedGlow = 0;
      this.hero = { x: 44, y: 52, offsetX: 0, energy: 0, atkTimer: 0, hurtTimer: 0, ko: false, victory: false };
      this.boss = { x: VW - 102, y: 48, offsetX: 0, atkTimer: 0, hurtTimer: 0, retreating: false, retreatX: 0, shieldActive: false, chargeRatio: 0 };
      this.projectiles = [];
      this.beams = [];
      this.shields = [];
      this.particles = [];
      this.popups = [];
      this.banner = null;
    }

    syncState(heroEnergy, bossChargeRatio, bossShieldReady) {
      this.hero.energy = heroEnergy;
      this.boss.chargeRatio = bossChargeRatio;
      this.boss.shieldActive = bossShieldReady;
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    setBanner(text, color, dur = 0.95) {
      this.banner = { text, color, life: dur, maxLife: dur };
    }

    spawnPopup(x, y, text, color, big = false) {
      this.popups.push({ x, y, text, color, big, life: 1.0, maxLife: 1.0 });
    }

    spawnBurst(x, y, col, count = 18) {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 25 + Math.random() * 82;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 14,
          size: 2 + Math.floor(Math.random() * 3),
          color: i % 3 === 0 ? "#FFFFFF" : col,
          life: 0.42 + Math.random() * 0.35,
        });
      }
    }

    // ---- Combat Triggers ----
    triggerHeroSlash(dmg, isCrit) {
      this.hero.atkTimer = 0.48;
      this.hero.offsetX = 14;
      this.projectiles.push({
        fromHero: true,
        x: this.hero.x + 48,
        y: this.hero.y + 22,
        targetX: this.boss.x + 22,
        speed: 380,
        outcome: "hit",
        dmg,
        isCrit,
      });
      this.setBanner(isCrit ? "CRITICAL SLASH!!" : "FLAME SLASH!", "#FACC15", 0.9);
    }

    triggerBossGuard() {
      this.hero.atkTimer = 0.45;
      this.hero.offsetX = 12;
      const sx = this.boss.x - 10;
      this.projectiles.push({
        fromHero: true,
        x: this.hero.x + 48,
        y: this.hero.y + 22,
        targetX: sx,
        speed: 380,
        outcome: "block",
        dmg: 0,
        isCrit: false,
      });
      this.shields.push({ x: sx, y: this.boss.y + 24, life: 0.95 });
    }

    triggerHeroUltimate(dmg) {
      this.hero.atkTimer = 1.0;
      this.hero.offsetX = 16;
      this.dimTimer = 0.95;
      this.shakeTimer = 0.6;
      this.shakeMag = 5;
      this.beams.push({ x1: this.hero.x + 46, x2: this.boss.x + 30, y: this.hero.y + 22, life: 0.9, maxLife: 0.9 });
      this.boss.hurtTimer = 0.68;
      this.boss.offsetX = 14;
      this.spawnBurst(this.boss.x + 26, this.boss.y + 22, "#FDE047", 34);
      this.spawnPopup(this.boss.x + 26, this.boss.y - 4, `-${dmg}!!`, "#FDE047", true);
      this.setBanner("SACRED NOVA!! (破盾必中)", "#FDE047", 1.15);
    }

    triggerBossAttack(dmg) {
      this.boss.atkTimer = 0.55;
      this.boss.offsetX = -12;
      const theme = KINGDOM_THEMES[this.kingdom];
      this.projectiles.push({
        fromHero: false,
        x: this.boss.x + 4,
        y: this.boss.y + 24,
        targetX: this.hero.x + 28,
        speed: -340,
        outcome: "hit_hero",
        dmg,
        color: theme.orbColor,
      });
      this.setBanner("OVERLORD STRIKE!", "#F87171", 0.85);
    }

    triggerBossRetreat() {
      this.boss.retreating = true;
      this.hero.victory = true;
      this.liberatedGlow = 1.0;
      this.shakeTimer = 0.4;
      this.shakeMag = 3.5;
      this.setBanner("TOWN LIBERATED! 魔王敗退!", "#4ADE80", 2.4);
      // Smoke bomb + golden liberation confetti
      for (let i = 0; i < 20; i++) {
        this.particles.push({
          x: this.boss.x + 24 + (Math.random() - 0.5) * 26,
          y: this.boss.y + 26 + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 45,
          vy: -15 - Math.random() * 35,
          size: 4 + Math.floor(Math.random() * 4),
          color: i % 2 === 0 ? "#94A3B8" : "#A855F7",
          life: 0.9,
        });
      }
      for (let i = 0; i < 32; i++) {
        this.particles.push({
          x: Math.random() * VW,
          y: -8 - Math.random() * 36,
          vx: (Math.random() - 0.5) * 35,
          vy: 35 + Math.random() * 40,
          size: 3,
          color: ["#FDE047", "#4ADE80", "#38BDF8", "#F97316"][i % 4],
          life: 2.2,
        });
      }
      this.spawnPopup(this.boss.x + 24, this.boss.y - 6, "RETREAT!!", "#E9D5FF", true);
    }

    triggerHeroDefeat() {
      this.hero.ko = true;
      this.shakeTimer = 0.45;
      this.shakeMag = 4;
      this.setBanner("DEFEATED... 據點失守!", "#F87171", 2.0);
    }

    update(dt) {
      this.time += dt;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.dimTimer > 0) this.dimTimer = Math.max(0, this.dimTimer - dt);
      if (this.banner) {
        this.banner.life -= dt;
        if (this.banner.life <= 0) this.banner = null;
      }

      if (this.hero.atkTimer > 0) this.hero.atkTimer = Math.max(0, this.hero.atkTimer - dt);
      if (this.hero.hurtTimer > 0) this.hero.hurtTimer = Math.max(0, this.hero.hurtTimer - dt);
      this.hero.offsetX *= Math.pow(0.02, dt);

      if (this.boss.atkTimer > 0) this.boss.atkTimer = Math.max(0, this.boss.atkTimer - dt);
      if (this.boss.hurtTimer > 0) this.boss.hurtTimer = Math.max(0, this.boss.hurtTimer - dt);
      this.boss.offsetX *= Math.pow(0.02, dt);

      if (this.boss.retreating) {
        this.boss.retreatX += 165 * dt;
        if (Math.random() < 0.45 && this.boss.retreatX < 140) {
          this.particles.push({
            x: this.boss.x + this.boss.retreatX + 16,
            y: this.boss.y + 30,
            vx: -25,
            vy: -12,
            size: 4,
            color: "#CBD5E1",
            life: 0.45,
          });
        }
      }

      // Hero energy sparks
      if (!this.hero.ko && this.hero.energy >= 100 && Math.random() < (this.hero.energy >= 200 ? 0.5 : 0.22)) {
        this.particles.push({
          x: this.hero.x + 8 + Math.random() * 34,
          y: this.hero.y + 44,
          vx: (Math.random() - 0.5) * 14,
          vy: -24 - Math.random() * 24,
          size: this.hero.energy >= 200 ? 3 : 2,
          color: this.hero.energy >= 200 ? "#FDE047" : "#FB923C",
          life: 0.45,
        });
      }

      // Projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.x += pr.speed * dt;
        this.particles.push({
          x: pr.x,
          y: pr.y + (Math.random() - 0.5) * 6,
          vx: -pr.speed * 0.1,
          vy: (Math.random() - 0.5) * 14,
          size: 3,
          color: pr.fromHero ? "#FACC15" : (pr.color || "#A855F7"),
          life: 0.2,
        });
        const hit = pr.speed > 0 ? pr.x >= pr.targetX : pr.x <= pr.targetX;
        if (hit) {
          if (pr.outcome === "hit") {
            this.boss.hurtTimer = 0.4;
            this.boss.offsetX = 10;
            this.shakeTimer = 0.24;
            this.shakeMag = pr.isCrit ? 4 : 2.5;
            this.spawnBurst(pr.targetX, pr.y, "#F97316", pr.isCrit ? 24 : 16);
            this.spawnPopup(pr.targetX, this.boss.y - 2, `-${pr.dmg}${pr.isCrit ? "!" : ""}`, pr.isCrit ? "#FDE047" : "#FCA5A5", pr.isCrit);
          } else if (pr.outcome === "block") {
            this.spawnBurst(pr.targetX, pr.y, "#38BDF8", 16);
            this.spawnPopup(pr.targetX, this.boss.y - 4, "GUARD!", "#7DD3FC");
            this.setBanner("BOSS GUARD!! (需200%破盾)", "#7DD3FC", 0.95);
          } else if (pr.outcome === "hit_hero") {
            this.hero.hurtTimer = 0.42;
            this.hero.offsetX = -10;
            this.shakeTimer = 0.25;
            this.shakeMag = 3;
            this.spawnBurst(pr.targetX, pr.y, pr.color || "#EF4444", 16);
            this.spawnPopup(pr.targetX, this.hero.y - 2, `-${pr.dmg}`, "#FCA5A5");
          }
          this.projectiles.splice(i, 1);
        }
      }

      for (let i = this.beams.length - 1; i >= 0; i--) { this.beams[i].life -= dt; if (this.beams[i].life <= 0) this.beams.splice(i, 1); }
      for (let i = this.shields.length - 1; i >= 0; i--) { this.shields[i].life -= dt; if (this.shields[i].life <= 0) this.shields.splice(i, 1); }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const po = this.popups[i]; po.y -= 22 * dt; po.life -= dt;
        if (po.life <= 0) this.popups.splice(i, 1);
      }
    }

    drawSprite(grid, pal, x, y, scale, flashWhite, collapsed) {
      const ctx = this.ctx;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          const ch = grid[r][c];
          if (ch === ".") continue;
          ctx.fillStyle = flashWhite ? "#FFFFFF" : (pal[ch] || "#FFFFFF");
          if (collapsed) {
            ctx.fillRect(Math.round(x + c * scale), Math.round(y + 22 + r * (scale * 0.55)), scale, Math.ceil(scale * 0.6));
          } else {
            ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), scale, scale);
          }
        }
      }
    }

    draw() {
      const ctx = this.ctx;
      const th = KINGDOM_THEMES[this.kingdom];
      ctx.save();
      if (this.shakeTimer > 0) {
        ctx.translate(Math.round((Math.random() - 0.5) * 2 * this.shakeMag), Math.round((Math.random() - 0.5) * 2 * this.shakeMag));
      }

      // Sky layers
      ctx.fillStyle = th.sky[0]; ctx.fillRect(0, 0, VW, 36);
      ctx.fillStyle = th.sky[1]; ctx.fillRect(0, 36, VW, 34);
      ctx.fillStyle = th.sky[2]; ctx.fillRect(0, 70, VW, 30);

      if (this.liberatedGlow > 0) {
        ctx.fillStyle = "rgba(253, 224, 71, 0.18)";
        ctx.fillRect(0, 0, VW, VH);
      }

      // Stars
      STARS.forEach((s) => {
        const b = Math.sin(this.time * 3 + s.p) > 0.25;
        ctx.fillStyle = b ? "#FFF7CC" : "rgba(255,255,255,0.35)";
        ctx.fillRect(s.x, s.y, b ? 2 : 1, b ? 2 : 1);
      });

      // Pixel town silhouette in background
      ctx.fillStyle = "rgba(15, 10, 22, 0.45)";
      ctx.fillRect(28, 72, 22, 28); ctx.fillRect(54, 80, 18, 20);
      ctx.fillRect(292, 66, 26, 34); ctx.fillRect(322, 76, 20, 24);
      // Warm castle windows
      ctx.fillStyle = this.liberatedGlow > 0 ? "#FDE047" : "#F59E0B";
      ctx.fillRect(34, 80, 4, 5); ctx.fillRect(42, 80, 4, 5);
      ctx.fillRect(300, 76, 4, 5); ctx.fillRect(308, 76, 4, 5);

      // Ground
      ctx.fillStyle = th.ground; ctx.fillRect(0, 100, VW, 26);
      ctx.fillStyle = th.trim; ctx.fillRect(0, 100, VW, 3);
      for (let tx = 0; tx < VW; tx += 20) {
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.fillRect(tx, 103, 2, 23);
      }

      if (this.dimTimer > 0) {
        ctx.fillStyle = "rgba(6, 4, 15, 0.48)";
        ctx.fillRect(0, 0, VW, VH);
      }

      // Draw Hero Knight
      const hBob = this.hero.ko ? 0 : Math.round(Math.sin(this.time * 5) * 1.5);
      const hHop = this.hero.victory ? -Math.abs(Math.round(Math.sin(this.time * 10) * 8)) : 0;
      const hx = this.hero.x + this.hero.offsetX;
      const hy = this.hero.y + hBob + hHop;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(Math.round(hx + 4), 98, 40, 5);
      if (!this.hero.ko && this.hero.energy >= 200) {
        ctx.fillStyle = Math.sin(this.time * 15) > 0 ? "rgba(253,224,71,0.34)" : "rgba(253,224,71,0.18)";
        ctx.fillRect(Math.round(hx - 4), Math.round(hy - 4), 56, 54);
      }
      const hFlash = this.hero.hurtTimer > 0 && Math.floor(this.time * 28) % 2 === 0;
      this.drawSprite(this.hero.atkTimer > 0 ? HERO_ATTACK : HERO_IDLE, HERO_PAL, hx, hy, 3, hFlash, this.hero.ko);

      if (this.hero.ko) {
        for (let s = 0; s < 3; s++) {
          const a = this.time * 5 + (s * Math.PI * 2) / 3;
          ctx.fillStyle = "#FDE047";
          ctx.fillRect(Math.round(hx + 22 + Math.cos(a) * 14), Math.round(hy + 16 + Math.sin(a) * 4), 4, 4);
        }
      }

      // Draw Evolving Boss (unless retreated completely offscreen)
      const bx = this.boss.x + this.boss.offsetX + this.boss.retreatX;
      if (bx < VW + 20) {
        const bBob = Math.round(Math.sin(this.time * 4 + 1) * 2.5);
        const by = this.boss.y + bBob;
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(Math.round(bx + 6), 98, 46, 5);

        // High-tier Guard Aura indicator when Boss HP < 60% and shield mechanic is active!
        if (this.boss.shieldActive && !this.boss.retreating) {
          ctx.fillStyle = Math.sin(this.time * 8) > 0 ? "rgba(56, 189, 248, 0.25)" : "rgba(56, 189, 248, 0.12)";
          ctx.fillRect(Math.round(bx - 5), Math.round(by + 4), 6, 42);
        }

        // Boss Attack Warning Pulse when countdown > 80%
        if (this.boss.chargeRatio > 0.8 && !this.boss.retreating) {
          ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
          ctx.fillRect(Math.round(bx - 3), Math.round(by - 3), 60, 56);
        }

        const bSprite = this.boss.atkTimer > 0 || Math.floor(this.time * 3.5) % 2 === 1 ? BOSS_B : BOSS_A;
        const bFlash = this.boss.hurtTimer > 0 && Math.floor(this.time * 28) % 2 === 0;
        this.drawSprite(bSprite, th.bossPal, bx, by, 3, bFlash, false);
      }

      // Draw Sacred Nova Beams
      this.beams.forEach((bm) => {
        const h = Math.max(4, Math.round(26 * (bm.life / bm.maxLife)));
        ctx.fillStyle = "#F59E0B"; ctx.fillRect(bm.x1, Math.round(bm.y - h / 2 - 4), bm.x2 - bm.x1, h + 8);
        ctx.fillStyle = "#FDE047"; ctx.fillRect(bm.x1, Math.round(bm.y - h / 2), bm.x2 - bm.x1, h);
        ctx.fillStyle = "#FFFFFF"; ctx.fillRect(bm.x1, Math.round(bm.y - h / 4), bm.x2 - bm.x1, Math.max(2, Math.round(h / 2)));
      });

      // Draw Projectiles
      this.projectiles.forEach((pr) => {
        const px = Math.round(pr.x);
        const py = Math.round(pr.y);
        if (pr.fromHero) {
          // Crescent Flame Slash
          ctx.fillStyle = "#EA580C"; ctx.fillRect(px - 6, py - 10, 10, 20);
          ctx.fillStyle = "#FACC15"; ctx.fillRect(px - 3, py - 8, 8, 16);
          ctx.fillStyle = "#FFFFFF"; ctx.fillRect(px, py - 5, 4, 10);
        } else {
          // Dark Overlord Orb
          ctx.fillStyle = "#1E1B4B"; ctx.fillRect(px - 7, py - 7, 14, 14);
          ctx.fillStyle = pr.color || "#A855F7"; ctx.fillRect(px - 5, py - 5, 10, 10);
          ctx.fillStyle = "#FFFFFF"; ctx.fillRect(px - 2, py - 2, 4, 4);
        }
      });

      // Draw Boss Hex Shields
      this.shields.forEach((sh) => {
        ctx.fillStyle = "rgba(56, 189, 248, 0.42)"; ctx.fillRect(Math.round(sh.x - 4), Math.round(sh.y - 24), 10, 48);
        ctx.fillStyle = "#E0F2FE"; ctx.fillRect(Math.round(sh.x - 1), Math.round(sh.y - 22), 4, 44);
        ctx.fillStyle = "#FDE047"; ctx.fillRect(Math.round(sh.x - 3), Math.round(sh.y - 10), 8, 3);
        ctx.fillRect(Math.round(sh.x - 3), Math.round(sh.y + 8), 8, 3);
      });

      // Particles & Popups
      this.particles.forEach((pt) => { ctx.fillStyle = pt.color; ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size); });
      this.popups.forEach((po) => {
        ctx.font = po.big ? "900 15px 'Nunito', monospace" : "900 12px 'Nunito', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#120B18"; ctx.fillText(po.text, Math.round(po.x) + 1, Math.round(po.y) + 1);
        ctx.fillStyle = po.color; ctx.fillText(po.text, Math.round(po.x), Math.round(po.y));
      });

      if (this.banner) {
        ctx.font = "900 14px 'Nunito', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#120B18"; ctx.fillText(this.banner.text, VW / 2 + 1, 21);
        ctx.fillStyle = this.banner.color; ctx.fillText(this.banner.text, VW / 2, 20);
      }
      ctx.restore();
    }
  }

  global.PixelBossArena = PixelBossArena;
})(window);
