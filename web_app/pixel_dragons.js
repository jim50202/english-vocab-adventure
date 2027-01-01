/* ==========================================================================
   16-bit Pixel Art Twin-Dragon Duel Arena (60fps HTML5 Canvas Engine)
   Left:  Crimson Fire Dragon (P1)
   Right: Azure Storm Dragon  (P2)
   Animations:
   - Wing-flapping idle + energy charge aura (100% embers, 200% golden pulse)
   - Normal Fire Breath projectile + explosion + hit recoil + arcade text
   - Misfire coughing black pixel smoke puffs + "MISFIRE..."
   - Hexagonal Pixel Energy Shield deflection + "PERFECT GUARD!"
   - 200% Unblockable Full-Arena Mega Beam + screen shake + "MEGA FLAME!!"
   - Tug-of-War energy rope mode toggle + K.O. dizzy stars & victory confetti
   ========================================================================== */
(function (global) {
  "use strict";

  // Virtual pixel resolution (upscaled crisply with imageSmoothingEnabled = false)
  const VW = 360;
  const VH = 128;

  // 20x16 pixel art dragon facing RIGHT (P1 = Red Fire, P2 = mirrored Blue Storm)
  // Legend:
  // . transparent, K outline dark, 1 main scale, 2 light scale/highlight,
  // 3 belly/accent, 4 wing dark, 5 wing light, H horn/claw, E eye, F mouth glow
  const DRAGON_WING_UP = [
    "....KK..KK..........",
    "...K45KK45K..KK.....",
    "..K4554455K.KH1K....",
    "..K4555554K.K121KK..",
    "...K45554KKK122121K.",
    "....K444K11121E111K.",
    "....K111112111111KK.",
    "...K1211111111333K..",
    "..K1211111133333K...",
    ".K1211111133333K....",
    "K111K111113333K.....",
    "KK..K11111111K......",
    "....K11KK111K.......",
    "....K1K..K11K.......",
    "...KHHK..KHHK.......",
    "...KKKK..KKKK.......",
  ];

  const DRAGON_WING_DOWN = [
    ".............KK.....",
    "............KH1K....",
    "............K121KK..",
    "...KKKKKK..K122121K.",
    "..K455554KK121E111K.",
    ".K45555554K111111KK.",
    ".K45544554K111333K..",
    "..K44K1111133333K...",
    "..KK12111133333K....",
    ".K121111113333K.....",
    "K111K11111111K......",
    "KK..K11111111K......",
    "....K11KK111K.......",
    "....K1K..K11K.......",
    "...KHHK..KHHK.......",
    "...KKKK..KKKK.......",
  ];

  const DRAGON_ATTACK = [
    "....KK..KK..........",
    "...K45KK45K...KK....",
    "..K4554455K..KH1K...",
    "..K4555554K..K121KK.",
    "...K45554KKK1221E11K",
    "....K444K11121111FFK",
    "....K11111211111FFF.",
    "...K121111111333KFFK",
    "..K1211111133333KKK.",
    ".K1211111133333K....",
    "K111K111113333K.....",
    "KK..K11111111K......",
    "....K11KK111K.......",
    "....K1K..K11K.......",
    "...KHHK..KHHK.......",
    "...KKKK..KKKK.......",
  ];

  const PALETTE_P1 = {
    K: "#2B110E",
    "1": "#DC3B24",
    "2": "#FF6B3D",
    "3": "#FCD34D",
    "4": "#991B1B",
    "5": "#F97316",
    H: "#FEF08A",
    E: "#FFFBEB",
    F: "#FFEA00",
  };

  const PALETTE_P2 = {
    K: "#0B1B36",
    "1": "#2563EB",
    "2": "#38BDF8",
    "3": "#BAE6FD",
    "4": "#1E3A8A",
    "5": "#60A5FA",
    H: "#E0F2FE",
    E: "#FEF08A",
    F: "#7DD3FC",
  };

  const STARS = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 47 + 13) % VW,
    y: (i * 19 + 7) % 52,
    phase: i * 0.7,
  }));

  class PixelDragonArena {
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

      this.visualStyle = "fire"; // 'fire' | 'tug'
      this.tugRatio = 0.5;
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.dimTimer = 0;

      this.dragons = {
        1: this.makeDragonState(1),
        2: this.makeDragonState(2),
      };
      this.projectiles = [];
      this.beams = [];
      this.particles = [];
      this.shields = [];
      this.popups = [];
      this.banner = null;
    }

    makeDragonState(pid) {
      return {
        pid,
        baseX: pid === 1 ? 30 : VW - 30 - 60,
        baseY: 50,
        offsetX: 0,
        offsetY: 0,
        energy: 0,
        hpRatio: 1,
        attackTimer: 0,
        hurtTimer: 0,
        coughTimer: 0,
        ko: false,
        victory: false,
      };
    }

    reset() {
      this.dragons[1] = this.makeDragonState(1);
      this.dragons[2] = this.makeDragonState(2);
      this.projectiles = [];
      this.beams = [];
      this.particles = [];
      this.shields = [];
      this.popups = [];
      this.banner = null;
      this.shakeTimer = 0;
      this.dimTimer = 0;
      this.tugRatio = 0.5;
    }

    setVisualStyle(style) {
      this.visualStyle = style === "tug" ? "tug" : "fire";
    }

    syncState(p1Energy, p1HpRatio, p2Energy, p2HpRatio, tugLeftPct) {
      this.dragons[1].energy = p1Energy;
      this.dragons[1].hpRatio = p1HpRatio;
      this.dragons[2].energy = p2Energy;
      this.dragons[2].hpRatio = p2HpRatio;
      this.tugRatio = Math.max(0.14, Math.min(0.86, tugLeftPct / 100));
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    // ---- Triggerable Combat Animations ----

    triggerFireHit(attackerId, dmg, isCrit) {
      const atk = this.dragons[attackerId];
      const defId = attackerId === 1 ? 2 : 1;
      atk.attackTimer = 0.52;
      atk.offsetX = attackerId === 1 ? 10 : -10;

      const startX = attackerId === 1 ? atk.baseX + 58 : atk.baseX + 2;
      const targetX = defId === 2 ? this.dragons[2].baseX + 18 : this.dragons[1].baseX + 42;
      const y = atk.baseY + 18;

      this.projectiles.push({
        pid: attackerId,
        x: startX,
        y,
        targetX,
        speed: attackerId === 1 ? 370 : -370,
        outcome: "hit",
        dmg,
        isCrit,
        defId,
      });

      this.setBanner(
        isCrit ? "CRITICAL BREATH!!" : "FIRE BREATH!",
        attackerId === 1 ? "#FF8A3D" : "#38BDF8",
        0.95
      );
    }

    triggerMisfire(attackerId) {
      const atk = this.dragons[attackerId];
      atk.coughTimer = 0.65;
      const mouthX = attackerId === 1 ? atk.baseX + 56 : atk.baseX + 4;
      const mouthY = atk.baseY + 18;

      for (let i = 0; i < 16; i++) {
        const dir = attackerId === 1 ? 1 : -1;
        this.particles.push({
          x: mouthX + (Math.random() - 0.5) * 6,
          y: mouthY + (Math.random() - 0.5) * 6,
          vx: dir * (16 + Math.random() * 44),
          vy: -14 - Math.random() * 28,
          size: 3 + Math.floor(Math.random() * 4),
          color: i % 3 === 0 ? "#64748B" : i % 3 === 1 ? "#94A3B8" : "#475569",
          life: 0.65 + Math.random() * 0.35,
          maxLife: 1.0,
        });
      }
      this.spawnPopup(mouthX, mouthY - 12, "PUFF...", "#CBD5E1");
      this.setBanner("MISFIRE...", "#CBD5E1", 0.9);
    }

    triggerBlock(attackerId) {
      const atk = this.dragons[attackerId];
      const defId = attackerId === 1 ? 2 : 1;
      atk.attackTimer = 0.45;
      atk.offsetX = attackerId === 1 ? 8 : -8;

      const startX = attackerId === 1 ? atk.baseX + 58 : atk.baseX + 2;
      const shieldX = defId === 2 ? this.dragons[2].baseX - 8 : this.dragons[1].baseX + 68;
      const y = atk.baseY + 18;

      this.projectiles.push({
        pid: attackerId,
        x: startX,
        y,
        targetX: shieldX,
        speed: attackerId === 1 ? 370 : -370,
        outcome: "block",
        dmg: 0,
        isCrit: false,
        defId,
      });

      this.shields.push({
        pid: defId,
        x: shieldX,
        y: this.dragons[defId].baseY + 24,
        life: 0.95,
        maxLife: 0.95,
      });
    }

    triggerUltimate(attackerId, dmg) {
      const atk = this.dragons[attackerId];
      const defId = attackerId === 1 ? 2 : 1;
      const def = this.dragons[defId];

      atk.attackTimer = 1.05;
      atk.offsetX = attackerId === 1 ? 12 : -12;
      this.dimTimer = 0.95;
      this.shakeTimer = 0.65;
      this.shakeIntensity = 5;

      const startX = attackerId === 1 ? atk.baseX + 54 : atk.baseX + 6;
      const endX = defId === 2 ? def.baseX + 32 : def.baseX + 28;
      const y = atk.baseY + 20;

      this.beams.push({
        pid: attackerId,
        x1: startX,
        x2: endX,
        y,
        life: 0.9,
        maxLife: 0.9,
      });

      // Immediate heavy recoil + massive spark explosion
      def.hurtTimer = 0.7;
      def.offsetX = defId === 2 ? 14 : -14;
      this.spawnExplosion(endX, y, attackerId === 1 ? "#FACC15" : "#7DD3FC", 34);
      this.spawnPopup(endX, def.baseY - 4, `-${dmg}!!`, "#FDE047", true);
      this.setBanner(
        attackerId === 1 ? "MEGA FLAME!!" : "THUNDER NOVA!!",
        "#FACC15",
        1.15
      );
    }

    triggerKO(winnerId) {
      const loserId = winnerId === 1 ? 2 : 1;
      this.dragons[loserId].ko = true;
      this.dragons[winnerId].victory = true;
      this.shakeTimer = 0.5;
      this.shakeIntensity = 4;
      this.setBanner("K.O.!! VICTORY!", "#FDE047", 2.5);
      // Victory pixel confetti
      for (let i = 0; i < 40; i++) {
        this.particles.push({
          x: Math.random() * VW,
          y: -10 - Math.random() * 40,
          vx: (Math.random() - 0.5) * 40,
          vy: 35 + Math.random() * 45,
          size: 3,
          color: ["#FDE047", "#F97316", "#38BDF8", "#4ADE80", "#F472B6"][i % 5],
          life: 2.2,
          maxLife: 2.2,
        });
      }
    }

    setBanner(text, color, duration) {
      this.banner = { text, color, life: duration, maxLife: duration };
    }

    spawnPopup(x, y, text, color, big = false) {
      this.popups.push({ x, y, text, color, big, life: 1.0, maxLife: 1.0 });
    }

    spawnExplosion(x, y, primaryColor, count = 20) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 28 + Math.random() * 88;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 15,
          size: 2 + Math.floor(Math.random() * 3),
          color: i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? primaryColor : "#F97316",
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
        });
      }
    }

    update(dt) {
      this.time += dt;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.dimTimer > 0) this.dimTimer = Math.max(0, this.dimTimer - dt);
      if (this.banner) {
        this.banner.life -= dt;
        if (this.banner.life <= 0) this.banner = null;
      }

      // Update dragons
      [1, 2].forEach((pid) => {
        const d = this.dragons[pid];
        if (d.attackTimer > 0) d.attackTimer = Math.max(0, d.attackTimer - dt);
        if (d.hurtTimer > 0) d.hurtTimer = Math.max(0, d.hurtTimer - dt);
        if (d.coughTimer > 0) d.coughTimer = Math.max(0, d.coughTimer - dt);
        d.offsetX *= Math.pow(0.02, dt);

        // Charge aura sparks when energy >= 100%
        if (!d.ko && d.energy >= 100 && Math.random() < (d.energy >= 200 ? 0.55 : 0.25)) {
          this.particles.push({
            x: d.baseX + 10 + Math.random() * 42,
            y: d.baseY + 42,
            vx: (Math.random() - 0.5) * 14,
            vy: -24 - Math.random() * 28,
            size: d.energy >= 200 ? 3 : 2,
            color: d.energy >= 200 ? "#FDE047" : pid === 1 ? "#FB923C" : "#38BDF8",
            life: 0.5,
            maxLife: 0.5,
          });
        }
      });

      // Update projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.x += pr.speed * dt;
        // Trail particles
        this.particles.push({
          x: pr.x + (Math.random() - 0.5) * 4,
          y: pr.y + (Math.random() - 0.5) * 6,
          vx: -pr.speed * 0.12,
          vy: (Math.random() - 0.5) * 18,
          size: 3,
          color: pr.pid === 1 ? (Math.random() < 0.5 ? "#FACC15" : "#EF4444") : (Math.random() < 0.5 ? "#E0F2FE" : "#38BDF8"),
          life: 0.22,
          maxLife: 0.22,
        });

        const arrived = pr.speed > 0 ? pr.x >= pr.targetX : pr.x <= pr.targetX;
        if (arrived) {
          const def = this.dragons[pr.defId];
          if (pr.outcome === "hit") {
            def.hurtTimer = 0.42;
            def.offsetX = pr.defId === 2 ? 10 : -10;
            this.shakeTimer = 0.26;
            this.shakeIntensity = pr.isCrit ? 4 : 2.5;
            this.spawnExplosion(pr.targetX, pr.y, pr.pid === 1 ? "#F97316" : "#38BDF8", pr.isCrit ? 26 : 18);
            this.spawnPopup(pr.targetX, def.baseY - 2, `-${pr.dmg}${pr.isCrit ? "!" : ""}`, pr.isCrit ? "#FDE047" : "#FCA5A5", pr.isCrit);
          } else if (pr.outcome === "block") {
            this.spawnExplosion(pr.targetX, pr.y, "#38BDF8", 16);
            this.spawnPopup(pr.targetX, def.baseY - 2, "GUARD!", "#7DD3FC");
            this.setBanner("PERFECT GUARD!", "#7DD3FC", 0.9);
          }
          this.projectiles.splice(i, 1);
        }
      }

      // Update beams, shields, particles, popups
      for (let i = this.beams.length - 1; i >= 0; i--) {
        this.beams[i].life -= dt;
        if (this.beams[i].life <= 0) this.beams.splice(i, 1);
      }
      for (let i = this.shields.length - 1; i >= 0; i--) {
        this.shields[i].life -= dt;
        if (this.shields[i].life <= 0) this.shields.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const po = this.popups[i];
        po.y -= 24 * dt;
        po.life -= dt;
        if (po.life <= 0) this.popups.splice(i, 1);
      }
    }

    drawSprite(grid, palette, x, y, scale, flipX, flashWhite, ko) {
      const ctx = this.ctx;
      const cols = grid[0].length;
      const rows = grid.length;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ch = grid[r][c];
          if (ch === ".") continue;
          ctx.fillStyle = flashWhite ? "#FFFFFF" : palette[ch] || "#FFFFFF";
          const drawC = flipX ? cols - 1 - c : c;
          if (ko) {
            // Collapsed flat on ground
            ctx.fillRect(Math.round(x + drawC * scale), Math.round(y + 24 + r * (scale * 0.55)), scale, Math.ceil(scale * 0.6));
          } else {
            ctx.fillRect(Math.round(x + drawC * scale), Math.round(y + r * scale), scale, scale);
          }
        }
      }
    }

    drawBackdrop() {
      const ctx = this.ctx;
      // Layered pixel night sky
      ctx.fillStyle = "#171124";
      ctx.fillRect(0, 0, VW, 36);
      ctx.fillStyle = "#221833";
      ctx.fillRect(0, 36, VW, 34);
      ctx.fillStyle = "#2D1E38";
      ctx.fillRect(0, 70, VW, 30);

      // Twinkling pixel stars
      STARS.forEach((s) => {
        const blink = Math.sin(this.time * 3 + s.phase) > 0.2;
        ctx.fillStyle = blink ? "#FFF7CC" : "#8B7BA8";
        ctx.fillRect(s.x, s.y, blink ? 2 : 1, blink ? 2 : 1);
      });

      // Pixel mountain silhouettes (Volcano left, Frost peaks right)
      ctx.fillStyle = "#26162B";
      const peaks = [
        [0, 100, 48, 56, 96, 100],
        [70, 100, 128, 66, 185, 100],
        [170, 100, 232, 62, 290, 100],
        [262, 100, 315, 52, 360, 100],
      ];
      peaks.forEach(([x1, y1, mx, my, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(mx, my);
        ctx.lineTo(x2, y2);
        ctx.closePath();
        ctx.fill();
      });

      // Stone pixel floor
      ctx.fillStyle = "#3B2D26";
      ctx.fillRect(0, 100, VW, 28);
      ctx.fillStyle = "#524037";
      ctx.fillRect(0, 100, VW, 4);
      for (let tx = 0; tx < VW; tx += 18) {
        ctx.fillStyle = "#2A1F1A";
        ctx.fillRect(tx, 104, 2, 24);
      }
      // Left lava glow strip & right thunder rune strip
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(8, 102, 92, 2);
      ctx.fillStyle = "#38BDF8";
      ctx.fillRect(VW - 100, 102, 92, 2);
    }

    drawTugRope() {
      if (this.visualStyle !== "tug") return;
      const ctx = this.ctx;
      const y = 76;
      const leftX = 86;
      const rightX = VW - 86;
      const knotX = Math.round(leftX + (rightX - leftX) * this.tugRatio);

      // Fiery left segment
      ctx.fillStyle = "#F97316";
      ctx.fillRect(leftX, y - 2, knotX - leftX, 5);
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(leftX, y - 1, knotX - leftX, 2);

      // Electric right segment
      ctx.fillStyle = "#2563EB";
      ctx.fillRect(knotX, y - 2, rightX - knotX, 5);
      ctx.fillStyle = "#7DD3FC";
      ctx.fillRect(knotX, y - 1, rightX - knotX, 2);

      // Pulsing center tug knot
      const pulse = Math.sin(this.time * 12) > 0 ? 1 : 0;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(knotX - 4 - pulse, y - 5 - pulse, 9 + pulse * 2, 11 + pulse * 2);
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(knotX - 2, y - 3, 5, 7);
    }

    draw() {
      const ctx = this.ctx;
      ctx.save();
      if (this.shakeTimer > 0) {
        const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        ctx.translate(Math.round(sx), Math.round(sy));
      }

      this.drawBackdrop();

      if (this.dimTimer > 0) {
        ctx.fillStyle = "rgba(8, 5, 16, 0.48)";
        ctx.fillRect(0, 0, VW, VH);
      }

      this.drawTugRope();

      // Draw both dragons
      const flap = Math.floor(this.time * 4.5) % 2 === 0;
      [1, 2].forEach((pid) => {
        const d = this.dragons[pid];
        const bob = d.ko ? 0 : Math.round(Math.sin(this.time * 5 + pid) * 2);
        const hop = d.victory ? -Math.abs(Math.round(Math.sin(this.time * 10) * 8)) : 0;
        const coughJitter = d.coughTimer > 0 ? Math.round(Math.sin(this.time * 45) * 2) : 0;
        const x = d.baseX + d.offsetX + coughJitter;
        const y = d.baseY + bob + hop;

        // Ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(Math.round(x + 6), 99, 48, 5);

        // 200% Max Charge golden aura glow behind dragon
        if (!d.ko && d.energy >= 200) {
          const glow = Math.sin(this.time * 16) > 0 ? 0.35 : 0.2;
          ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
          ctx.fillRect(Math.round(x - 4), Math.round(y - 4), 68, 56);
        }

        const sprite = d.attackTimer > 0 ? DRAGON_ATTACK : flap ? DRAGON_WING_UP : DRAGON_WING_DOWN;
        const flashWhite = d.hurtTimer > 0 && Math.floor(this.time * 28) % 2 === 0;
        this.drawSprite(sprite, pid === 1 ? PALETTE_P1 : PALETTE_P2, x, y, 3, pid === 2, flashWhite, d.ko);

        // Dizzy K.O. orbiting pixel stars
        if (d.ko) {
          for (let s = 0; s < 3; s++) {
            const a = this.time * 5 + (s * Math.PI * 2) / 3;
            const sx = Math.round(x + 30 + Math.cos(a) * 16);
            const sy = Math.round(y + 18 + Math.sin(a) * 4);
            ctx.fillStyle = "#FDE047";
            ctx.fillRect(sx, sy, 4, 4);
          }
        }
      });

      // Draw Mega Beams (200% Ultimate!)
      this.beams.forEach((bm) => {
        const left = Math.min(bm.x1, bm.x2);
        const width = Math.abs(bm.x2 - bm.x1);
        const ratio = bm.life / bm.maxLife;
        const h = Math.max(4, Math.round(28 * ratio));
        ctx.fillStyle = bm.pid === 1 ? "#DC2626" : "#1D4ED8";
        ctx.fillRect(left, Math.round(bm.y - h / 2 - 4), width, h + 8);
        ctx.fillStyle = bm.pid === 1 ? "#FB923C" : "#38BDF8";
        ctx.fillRect(left, Math.round(bm.y - h / 2), width, h);
        ctx.fillStyle = "#FEF9C3";
        ctx.fillRect(left, Math.round(bm.y - h / 4), width, Math.max(2, Math.round(h / 2)));
      });

      // Draw Projectiles (Pixel Fireball / Plasma Orb)
      this.projectiles.forEach((pr) => {
        const px = Math.round(pr.x);
        const py = Math.round(pr.y);
        ctx.fillStyle = pr.pid === 1 ? "#DC2626" : "#1D4ED8";
        ctx.fillRect(px - 8, py - 6, 16, 12);
        ctx.fillStyle = pr.pid === 1 ? "#F97316" : "#38BDF8";
        ctx.fillRect(px - 6, py - 5, 12, 10);
        ctx.fillStyle = "#FEF08A";
        ctx.fillRect(px - 3, py - 3, 6, 6);
      });

      // Draw Energy Shields (Block!)
      this.shields.forEach((sh) => {
        const alpha = Math.min(1, sh.life / 0.3);
        ctx.fillStyle = `rgba(56, 189, 248, ${0.42 * alpha})`;
        ctx.fillRect(Math.round(sh.x - 4), Math.round(sh.y - 24), 10, 48);
        ctx.fillStyle = `rgba(224, 242, 254, ${0.95 * alpha})`;
        ctx.fillRect(Math.round(sh.x - 1), Math.round(sh.y - 22), 4, 44);
        // Pixel hex accents
        ctx.fillStyle = `rgba(253, 224, 71, ${0.9 * alpha})`;
        ctx.fillRect(Math.round(sh.x - 3), Math.round(sh.y - 12), 8, 3);
        ctx.fillRect(Math.round(sh.x - 3), Math.round(sh.y + 9), 8, 3);
      });

      // Draw Particles
      this.particles.forEach((pt) => {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      });

      // Draw Damage Popups
      this.popups.forEach((po) => {
        ctx.font = po.big ? "900 16px 'Nunito', monospace" : "900 12px 'Nunito', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#140C08";
        ctx.fillText(po.text, Math.round(po.x) + 1, Math.round(po.y) + 1);
        ctx.fillStyle = po.color;
        ctx.fillText(po.text, Math.round(po.x), Math.round(po.y));
      });

      // Draw Retro Arcade Move Banner
      if (this.banner) {
        const b = this.banner;
        const scalePop = b.life > b.maxLife - 0.12 ? 1.12 : 1;
        ctx.save();
        ctx.translate(VW / 2, 22);
        ctx.scale(scalePop, scalePop);
        ctx.font = "900 15px 'Nunito', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#120B18";
        ctx.fillText(b.text, 2, 2);
        ctx.fillText(b.text, -1, 1);
        ctx.fillStyle = b.color;
        ctx.fillText(b.text, 0, 0);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  global.PixelDragonArena = PixelDragonArena;
})(window);
