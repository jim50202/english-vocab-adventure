/* ==========================================================================
   16-bit Pixel-Art Real-Time Territory World Map Engine (v5)
   - Unified 14 Theme Towns + 15th Central Wrong-Book Citadel ('jh' mode)
   - 5 High-School Floating Sky-Islands EX1–EX5 ('hs' mode)
   - Real-time Boss (Red) vs Player (Blue) pixel territory painting, borders,
     animated pixel castles, banners, ocean ripples, and twinkling stars
   ========================================================================== */
(function () {
  "use strict";

  const W = 640;
  const H = 380;
  const TILE = 8; // 80 x 48 logical pixel-art tile grid
  const COLS = Math.ceil(W / TILE);
  const ROWS = Math.ceil(H / TILE);

  // Deterministic pseudo-noise for organic pixel coastlines & borders
  function hash2d(x, y) {
    let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  // Pixel-art fortress sprites (10x9 logical pixels, drawn at 2x = 20x18 px)
  const SPRITE_CASTLE_BLUE = [
    "..B..B..B.",
    "..BBBBBBB.",
    ".WWWWWWWWW",
    ".W.WWWWW.W",
    ".WWWWWWWWW",
    ".WWWDDDWWW",
    ".WWWDDDWWW",
    "GGGGGGGGGG",
    ".GGGGGGGG.",
  ];
  const SPRITE_CASTLE_RED = [
    ".R..RR..R.",
    ".RRRRRRRR.",
    ".KKKKKKKKK",
    ".K.KFFFK.K",
    ".KKKKKKKKK",
    ".KKKFFFKKK",
    ".KKKFFFKKK",
    "DDDDDDDDDD",
    ".DDDDDDDD.",
  ];
  const SPRITE_CITADEL_RED = [
    "R..R..R..R",
    "RRRRRRRRRR",
    ".KKFKKFKK.",
    "KKKKKKKKKK",
    "KKFFFFFKKK",
    "KKFKKKFKKK",
    "KKKKKKKKKK",
    "DDDDDDDDDD",
    ".DDDDDDDD.",
  ];
  const SPRITE_CITADEL_BLUE = [
    "..Y..Y..Y.",
    ".CYYYYYYC.",
    ".CCWWWWCC.",
    "CWWCCCCWWC",
    "CWWWWWWWWC",
    "CWWCCCCWWC",
    ".CCCCCCCC.",
    "BBBBBBBBBB",
    ".BBBBBBBB.",
  ];

  const PALETTE = {
    B: "#2563EB",
    W: "#F8FAFC",
    D: "#1E293B",
    G: "#15803D",
    R: "#EF4444",
    K: "#3F1D2B",
    F: "#FB923C",
    Y: "#FACC15",
    C: "#38BDF8",
  };

  // Neighbor road links (indices into the 15-node JH array)
  const JH_ROADS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [5, 6], [6, 7], [7, 8], [8, 9],
    [10, 11], [11, 12], [12, 13], [13, 14],
    [0, 5], [1, 6], [2, 7], [3, 8], [4, 9],
    [5, 10], [6, 11], [7, 12], [8, 13], [9, 14],
  ];
  const HS_ROADS = [
    // 4x4 Star-Continent stardust bridges + 4 diagonal bridges to 17th Central HS Wrong-Book Citadel (idx 16)
    [0, 1], [1, 2], [2, 3],
    [4, 5], [5, 6], [6, 7],
    [8, 9], [9, 10], [10, 11],
    [12, 13], [13, 14], [14, 15],
    [0, 4], [1, 5], [2, 6], [3, 7],
    [4, 8], [5, 9], [6, 10], [7, 11],
    [8, 12], [9, 13], [10, 14], [11, 15],
    [5, 16], [6, 16], [9, 16], [10, 16],
  ];

  class PixelTerritoryMap {
    constructor(canvas) {
      this.canvas = canvas;
      this.canvas.width = W;
      this.canvas.height = H;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;

      this.mode = "jh"; // 'jh' | 'hs'
      this.nodes = [];  // [{ id, xPct, yPct, conquered, isWrongCitadel }]
      this.selectedId = null;
      this.hoverId = null;

      this._tileOwner = new Int8Array(COLS * ROWS);
      this._landMask = new Uint8Array(COLS * ROWS);
      this._decor = [];
      this._stars = Array.from({ length: 84 }, (_, i) => ({
        x: Math.floor(hash2d(i, 7) * W),
        y: Math.floor(hash2d(i, 19) * H),
        s: hash2d(i, 31) > 0.72 ? 3 : 2,
        ph: hash2d(i, 43) * Math.PI * 2,
      }));
      this._clouds = [
        { x: 60, y: 26, w: 46, spd: 0.12 },
        { x: 310, y: 18, w: 58, spd: 0.08 },
        { x: 510, y: 344, w: 44, spd: 0.1 },
      ];

      this._rafId = null;
      this._tick = 0;
      this._running = false;
    }

    setState({ mode, nodes, selectedId }) {
      const modeChanged = this.mode !== mode || this.nodes.length !== nodes.length;
      this.mode = mode;
      this.nodes = nodes;
      this.selectedId = selectedId;
      if (modeChanged) this._rebuildTerrain();
      this.render();
    }

    setHover(id) {
      this.hoverId = id;
    }

    start() {
      if (this._running) return;
      this._running = true;
      let last = 0;
      const loop = (ts) => {
        if (!this._running) return;
        if (ts - last >= 60) { // ~16fps retro pixel animation
          last = ts;
          this._tick++;
          this.render();
        }
        this._rafId = requestAnimationFrame(loop);
      };
      this._rafId = requestAnimationFrame(loop);
    }

    stop() {
      this._running = false;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    }

    _rebuildTerrain() {
      this._tileOwner.fill(-1);
      this._landMask.fill(0);
      this._decor = [];

      if (!this.nodes.length) return;

      const pts = this.nodes.map((n) => ({
        tx: (n.xPct / 100) * COLS,
        ty: (n.yPct / 100) * ROWS,
      }));

      // Organic continent (JH) or Star-Continent Sky-Mass (HS 16 towns) with Voronoi territories!
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const nx = (c + 0.5) / COLS - 0.5;
          const ny = (r + 0.5) / ROWS - 0.5;
          const ang = Math.atan2(ny, nx);
          const coastNoise =
            Math.sin(ang * 5) * 0.025 +
            Math.cos(ang * 8 + (this.mode === "hs" ? 2.4 : 1.2)) * 0.02 +
            (hash2d(c >> 1, r >> 1) - 0.5) * 0.04;
          const d = Math.pow(Math.abs(nx / 0.465), 4) + Math.pow(Math.abs(ny / 0.455), 4);
          const isLand = d < 1.0 + coastNoise;
          const idx = r * COLS + c;
          if (!isLand) continue;

          this._landMask[idx] = 1;
          let bestI = 0;
          let bestDist = Infinity;
          for (let i = 0; i < pts.length; i++) {
            const dx = c + 0.5 - pts[i].tx;
            const dy = (r + 0.5 - pts[i].ty) * 1.15;
            const wobble = (hash2d(c + i * 13, r + i * 29) - 0.5) * 1.3;
            const dist = Math.hypot(dx, dy) + wobble;
            if (dist < bestDist) {
              bestDist = dist;
              bestI = i;
            }
          }
          this._tileOwner[idx] = bestI;

          if (this.mode === "jh" && bestDist > 3.2 && bestDist < 7.2 && hash2d(c * 3, r * 5) > 0.87) {
            this._decor.push({ c, r, kind: hash2d(c, r) > 0.45 ? "tree" : "hill" });
          }
        }
      }
    }

    _drawSprite(sprite, cx, cy, scale) {
      const ctx = this.ctx;
      const rows = sprite.length;
      const cols = sprite[0].length;
      const ox = Math.round(cx - (cols * scale) / 2);
      const oy = Math.round(cy - (rows * scale) / 2);
      for (let r = 0; r < rows; r++) {
        const line = sprite[r];
        for (let c = 0; c < cols; c++) {
          const ch = line[c];
          if (ch === ".") continue;
          ctx.fillStyle = PALETTE[ch] || "#FFFFFF";
          ctx.fillRect(ox + c * scale, oy + r * scale, scale, scale);
        }
      }
    }

    render() {
      const ctx = this.ctx;
      const t = this._tick;

      if (this.mode === "jh") {
        // 1. Deep cerulean pixel ocean
        ctx.fillStyle = "#1B6B9E";
        ctx.fillRect(0, 0, W, H);
        // Subtle ocean pixel wave sparkles
        ctx.fillStyle = "#2E8BC0";
        for (let y = 12; y < H; y += 22) {
          for (let x = ((y * 17) % 44); x < W; x += 56) {
            const shift = ((t >> 2) + (y >> 3)) % 12;
            ctx.fillRect(x + shift, y, 10, 2);
            ctx.fillRect(x + shift + 12, y + 2, 4, 2);
          }
        }
      } else {
        // 1. Cosmic starfield for HS Floating Sky-Islands
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#0C0A24");
        g.addColorStop(0.55, "#1E164B");
        g.addColorStop(1, "#111A3D");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Twinkling pixel stars
        for (const st of this._stars) {
          const alpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.12 + st.ph));
          ctx.fillStyle = `rgba(224,242,254,${alpha.toFixed(2)})`;
          ctx.fillRect(st.x, st.y, st.s, st.s);
        }
      }

      // 2. Render coastal foam / floating island underside cliffs
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const idx = r * COLS + c;
          if (!this._landMask[idx]) continue;
          const x = c * TILE;
          const y = r * TILE;

          // Check southern water edge for pixel cliff/beach depth
          if (r + 1 < ROWS && !this._landMask[(r + 1) * COLS + c]) {
            if (this.mode === "jh") {
              ctx.fillStyle = "#E7D3A3"; // sandy coast
              ctx.fillRect(x, y + TILE, TILE, 4);
              ctx.fillStyle = "rgba(255,255,255,0.45)";
              ctx.fillRect(x, y + TILE + 4, TILE, 2);
            } else {
              // Floating rock underside
              ctx.fillStyle = "#312E81";
              ctx.fillRect(x, y + TILE, TILE, 7);
              ctx.fillStyle = "#1E1B4B";
              ctx.fillRect(x + 2, y + TILE + 7, TILE - 4, 5);
            }
          }
        }
      }

      // 3. Render Real-Time Faction-Colored Territory Tiles!
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const idx = r * COLS + c;
          if (!this._landMask[idx]) continue;
          const ownerIdx = this._tileOwner[idx];
          const node = this.nodes[ownerIdx];
          if (!node) continue;

          const x = c * TILE;
          const y = r * TILE;
          const checker = (c + r) & 1;

          if (node.isWrongCitadel) {
            if (node.conquered) {
              ctx.fillStyle = checker ? "#0EA5E9" : "#38BDF8"; // Purified Sanctuary Blue
            } else {
              ctx.fillStyle = checker ? "#7F1D1D" : "#991B1B"; // Corrupted Obsidian-Red
            }
          } else if (node.conquered) {
            // Player Blue/Emerald Territory!
            ctx.fillStyle = this.mode === "hs"
              ? (checker ? "#0284C7" : "#0EA5E9")
              : (checker ? "#2563EB" : "#3B82F6");
          } else {
            // Boss Red Territory!
            ctx.fillStyle = this.mode === "hs"
              ? (checker ? "#991B1B" : "#B91C1C")
              : (checker ? "#B91C1C" : "#DC2626");
          }
          ctx.fillRect(x, y, TILE, TILE);

          // Highlight territory borders (between different owners or coastline)
          const isFocus = node.id === this.selectedId || node.id === this.hoverId;
          const sameL = c > 0 && this._tileOwner[idx - 1] === ownerIdx;
          const sameR = c + 1 < COLS && this._tileOwner[idx + 1] === ownerIdx;
          const sameU = r > 0 && this._tileOwner[idx - COLS] === ownerIdx;
          const sameD = r + 1 < ROWS && this._tileOwner[idx + COLS] === ownerIdx;

          if (!sameL || !sameR || !sameU || !sameD) {
            ctx.fillStyle = isFocus
              ? "#FDE047"
              : node.conquered
                ? "rgba(186,230,253,0.65)"
                : "rgba(254,202,202,0.5)";
            const bw = isFocus ? 2 : 1;
            if (!sameL) ctx.fillRect(x, y, bw, TILE);
            if (!sameR) ctx.fillRect(x + TILE - bw, y, bw, TILE);
            if (!sameU) ctx.fillRect(x, y, TILE, bw);
            if (!sameD) ctx.fillRect(x, y + TILE - bw, TILE, bw);
          }
        }
      }

      // 4. Pixel terrain decor (tiny pixel pine trees & hill bumps on JH continent)
      if (this.mode === "jh") {
        for (const d of this._decor) {
          const ownerIdx = this._tileOwner[d.r * COLS + d.c];
          const node = this.nodes[ownerIdx];
          if (!node) continue;
          const px = d.c * TILE + 2;
          const py = d.r * TILE + 2;
          if (d.kind === "tree") {
            ctx.fillStyle = node.conquered ? "#1E3A8A" : "#450A0A";
            ctx.fillRect(px + 1, py, 2, 2);
            ctx.fillRect(px, py + 2, 4, 2);
          } else {
            ctx.fillStyle = node.conquered ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.2)";
            ctx.fillRect(px, py + 2, 4, 2);
          }
        }
      }

      // 5. Pixel Roads / Stardust Bridges connecting strongholds
      const roads = this.mode === "jh" ? JH_ROADS : HS_ROADS;
      ctx.save();
      ctx.lineWidth = 2;
      ctx.setLineDash(this.mode === "jh" ? [4, 4] : [3, 5]);
      for (const [a, b] of roads) {
        const na = this.nodes[a];
        const nb = this.nodes[b];
        if (!na || !nb) continue;
        const bothBlue = na.conquered && nb.conquered;
        ctx.strokeStyle = bothBlue
          ? "rgba(254,240,138,0.85)"
          : this.mode === "hs"
            ? "rgba(192,132,252,0.5)"
            : "rgba(255,251,235,0.45)";
        ctx.beginPath();
        ctx.moveTo((na.xPct / 100) * W, (na.yPct / 100) * H - 6);
        ctx.lineTo((nb.xPct / 100) * W, (nb.yPct / 100) * H - 6);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Pixel Fortress Sprites + Animated Faction Banners for every node
      for (const node of this.nodes) {
        const cx = Math.round((node.xPct / 100) * W);
        const cy = Math.round((node.yPct / 100) * H) - 8;
        const isSel = node.id === this.selectedId;

        // Selection pulsing golden pixel ring
        if (isSel) {
          const pulse = (t & 4) ? 18 : 15;
          ctx.strokeStyle = "#FDE047";
          ctx.lineWidth = 2;
          ctx.strokeRect(cx - pulse, cy - 13, pulse * 2, 26);
        }

        // Ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(cx - 11, cy + 7, 22, 4);

        const sprite = node.isWrongCitadel
          ? (node.conquered ? SPRITE_CITADEL_BLUE : SPRITE_CITADEL_RED)
          : (node.conquered ? SPRITE_CASTLE_BLUE : SPRITE_CASTLE_RED);
        this._drawSprite(sprite, cx, cy, 2);

        // Animated pixel banner flag waving on top!
        const wave = ((t + Math.round(node.xPct)) >> 1) & 1;
        ctx.fillStyle = "#F8FAFC";
        ctx.fillRect(cx + 8, cy - 17, 2, 10);
        ctx.fillStyle = node.conquered ? "#38BDF8" : "#FDE047";
        ctx.fillRect(cx + 10, cy - 17 + wave, 6, 4);
        ctx.fillStyle = node.conquered ? "#1D4ED8" : "#EF4444";
        ctx.fillRect(cx + 10, cy - 15 + wave, 5, 2);
      }

      // 7. Gentle drifting pixel clouds (JH mode)
      if (this.mode === "jh") {
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        for (const cl of this._clouds) {
          const x = Math.floor((cl.x + t * cl.spd) % (W + 80)) - 60;
          ctx.fillRect(x, cl.y, cl.w, 8);
          ctx.fillRect(x + 8, cl.y - 4, cl.w - 16, 4);
        }
      }
    }
  }

  window.PixelTerritoryMap = PixelTerritoryMap;
})();
