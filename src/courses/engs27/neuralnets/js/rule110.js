/* Elementary cellular automaton (Rule 110 by default), with an editable
   starting row and a clickable rule table. Periodic boundary. */
(function () {
  "use strict";
  const U = window.ENGS27;
  const sec = document.getElementById("rule110");
  if (!sec) return;
  const q = (k) => sec.querySelector('[data-r110="' + k + '"]');

  const W = 160, H = 100;               // cells per row, rows shown
  const startCv = q("start"), histCv = q("history");
  const sctx = startCv.getContext("2d"), hctx = histCv.getContext("2d");
  const playBtn = q("play"), ruleIn = q("rule"), speed = q("speed"), table = q("table");

  let rule = 110;
  let start = new Uint8Array(W);
  let rows = [];                          // history, newest last
  let running = false, timer = null;

  function singleCell() { start = new Uint8Array(W); start[W - 1] = 1; restart(); }
  function randomRow() { start = new Uint8Array(W); for (let i = 0; i < W; i++) start[i] = Math.random() < 0.5 ? 1 : 0; restart(); }
  function restart() { rows = [start.slice()]; draw(); }

  function next(row) {
    const out = new Uint8Array(W);
    for (let i = 0; i < W; i++) {
      const l = row[(i - 1 + W) % W], c = row[i], r = row[(i + 1) % W];
      out[i] = (rule >> ((l << 2) | (c << 1) | r)) & 1;
    }
    return out;
  }

  function step() {
    rows.push(next(rows[rows.length - 1]));
    if (rows.length > H) rows.shift();
    draw();
  }

  function draw() {
    const on = U.color("--on"), off = U.color("--off"), line = U.color("--line");
    // starting row strip
    const cw = startCv.width / W;
    sctx.fillStyle = off; sctx.fillRect(0, 0, startCv.width, startCv.height);
    sctx.fillStyle = on;
    for (let i = 0; i < W; i++) if (start[i]) sctx.fillRect(i * cw, 0, Math.ceil(cw), startCv.height);
    sctx.strokeStyle = line; sctx.strokeRect(0.5, 0.5, startCv.width - 1, startCv.height - 1);
    // space-time diagram
    const ch = histCv.height / H;
    hctx.fillStyle = off; hctx.fillRect(0, 0, histCv.width, histCv.height);
    hctx.fillStyle = on;
    for (let t = 0; t < rows.length; t++) {
      const row = rows[t];
      for (let i = 0; i < W; i++) if (row[i]) hctx.fillRect(i * cw, t * ch, Math.ceil(cw), Math.ceil(ch));
    }
  }

  function buildTable() {
    table.innerHTML = "";
    for (let k = 7; k >= 0; k--) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "rulebit";
      const bits = [(k >> 2) & 1, (k >> 1) & 1, k & 1];
      for (const v of bits) { const s = document.createElement("span"); if (v) s.className = "on"; b.appendChild(s); }
      const out = document.createElement("span");
      out.className = "out" + (((rule >> k) & 1) ? " on" : "");
      b.appendChild(out);
      b.setAttribute("aria-label", "Neighborhood " + bits.join("") + " gives " + ((rule >> k) & 1) + ". Click to change.");
      b.addEventListener("click", () => { setRule(rule ^ (1 << k)); });
      table.appendChild(b);
    }
  }

  function setRule(r) {
    rule = Math.max(0, Math.min(255, r | 0));
    ruleIn.value = rule;
    buildTable();
    restart();
  }

  function loop() {
    if (!running) return;
    step();
    timer = setTimeout(loop, U.delayFromSlider(+speed.value, 400, 15));
  }
  function play() { running = true; playBtn.textContent = "Pause"; loop(); }
  function pause() { running = false; playBtn.textContent = "Play"; clearTimeout(timer); }

  playBtn.addEventListener("click", () => (running ? pause() : play()));
  q("step").addEventListener("click", () => { pause(); step(); });
  q("single").addEventListener("click", singleCell);
  q("random").addEventListener("click", randomRow);
  ruleIn.addEventListener("change", () => setRule(+ruleIn.value));
  startCv.addEventListener("pointerdown", (e) => {
    const c = U.cellAt(startCv, e, W, 1);
    if (!c) return;
    start[c.x] ^= 1;
    restart();
  });
  U.onThemeChange(draw);

  buildTable();
  singleCell();
})();
