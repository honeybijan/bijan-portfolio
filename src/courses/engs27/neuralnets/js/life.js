/* Conway's Game of Life on a bounded grid (cells beyond the edge are dead).
   Click or drag to draw; presets include the Gosper glider gun. */
(function () {
  "use strict";
  const U = window.ENGS27;
  const sec = document.getElementById("life");
  if (!sec) return;
  const q = (k) => sec.querySelector('[data-life="' + k + '"]');

  const COLS = 96, ROWS = 60;
  const cv = q("grid"), ctx = cv.getContext("2d");
  const playBtn = q("play"), speed = q("speed"), preset = q("preset");
  const genEl = q("gen"), popEl = q("pop");

  let grid = new Uint8Array(COLS * ROWS);
  let gen = 0, running = false, timer = null;

  const PRESETS = {
    // Bill Gosper, 1970: period 30, emits a glider each cycle.
    gun: { at: [3, 3], cells: [[24,0],[22,1],[24,1],[12,2],[13,2],[20,2],[21,2],[34,2],[35,2],[11,3],[15,3],[20,3],[21,3],[34,3],[35,3],
      [0,4],[1,4],[10,4],[16,4],[20,4],[21,4],[0,5],[1,5],[10,5],[14,5],[16,5],[17,5],[22,5],[24,5],[10,6],[16,6],[24,6],[11,7],[15,7],[12,8],[13,8]] },
    glider: { at: [4, 4], cells: [[1,0],[2,1],[0,2],[1,2],[2,2]] },
    rpent: { at: [46, 28], cells: [[1,0],[2,0],[0,1],[1,1],[1,2]] },
  };

  const idx = (x, y) => y * COLS + x;

  function load(name) {
    grid = new Uint8Array(COLS * ROWS); gen = 0;
    if (name === "soup") {
      for (let y = 15; y < 45; y++) for (let x = 30; x < 66; x++) grid[idx(x, y)] = Math.random() < 0.35 ? 1 : 0;
    } else if (PRESETS[name]) {
      const p = PRESETS[name];
      for (const [x, y] of p.cells) grid[idx(p.at[0] + x, p.at[1] + y)] = 1;
    }
    draw();
  }

  function step() {
    const out = new Uint8Array(COLS * ROWS);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy; if (yy < 0 || yy >= ROWS) continue;
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const xx = x + dx; if (xx < 0 || xx >= COLS) continue;
            n += grid[idx(xx, yy)];
          }
        }
        const alive = grid[idx(x, y)];
        out[idx(x, y)] = (n === 3 || (alive && n === 2)) ? 1 : 0;
      }
    }
    grid = out; gen++;
    draw();
  }

  function draw() {
    const on = U.color("--on"), off = U.color("--off"), line = U.color("--line");
    const cw = cv.width / COLS, ch = cv.height / ROWS;
    ctx.fillStyle = off; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (let x = 0; x <= COLS; x++) { ctx.moveTo(x * cw + 0.5, 0); ctx.lineTo(x * cw + 0.5, cv.height); }
    for (let y = 0; y <= ROWS; y++) { ctx.moveTo(0, y * ch + 0.5); ctx.lineTo(cv.width, y * ch + 0.5); }
    ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = on;
    let pop = 0;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (grid[idx(x, y)]) { pop++; ctx.fillRect(x * cw + 1, y * ch + 1, cw - 1, ch - 1); }
    }
    genEl.textContent = gen; popEl.textContent = pop;
  }

  // drawing with the pointer
  let painting = false, paintValue = 1;
  cv.addEventListener("pointerdown", (e) => {
    const c = U.cellAt(cv, e, COLS, ROWS); if (!c) return;
    painting = true; cv.setPointerCapture(e.pointerId);
    paintValue = grid[idx(c.x, c.y)] ? 0 : 1;
    grid[idx(c.x, c.y)] = paintValue; draw();
  });
  cv.addEventListener("pointermove", (e) => {
    if (!painting) return;
    const c = U.cellAt(cv, e, COLS, ROWS); if (!c) return;
    if (grid[idx(c.x, c.y)] !== paintValue) { grid[idx(c.x, c.y)] = paintValue; draw(); }
  });
  const stopPaint = () => { painting = false; };
  cv.addEventListener("pointerup", stopPaint);
  cv.addEventListener("pointercancel", stopPaint);

  function loop() {
    if (!running) return;
    step();
    timer = setTimeout(loop, Math.round(1000 / +speed.value));
  }
  function play() { running = true; playBtn.textContent = "Pause"; loop(); }
  function pause() { running = false; playBtn.textContent = "Play"; clearTimeout(timer); }

  playBtn.addEventListener("click", () => (running ? pause() : play()));
  q("step").addEventListener("click", () => { pause(); step(); });
  q("clear").addEventListener("click", () => { pause(); grid = new Uint8Array(COLS * ROWS); gen = 0; draw(); });
  preset.addEventListener("change", () => { pause(); load(preset.value); });
  U.onThemeChange(draw);

  load("gun");
})();
