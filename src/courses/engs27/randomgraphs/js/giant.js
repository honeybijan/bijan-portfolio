/* Erdos-Renyi random graph G(n, p) with a slider for the average degree.
   Each possible edge gets a fixed random number and is present when that
   number is below p, so raising p only adds edges. Laid out by a simple
   force-directed simulation; the largest component is highlighted. */
(function () {
  "use strict";
  const U = window.ENGS27;
  const sec = document.getElementById("giant");
  if (!sec) return;
  const q = (k) => sec.querySelector('[data-rg="' + k + '"]');

  const n = 200;
  const cv = q("graph"), ctx = cv.getContext("2d");
  const chart = q("chart"), cctx = chart.getContext("2d");
  const slider = q("d"), dOut = q("dOut"), playBtn = q("play");
  const bigEl = q("big"), edgesEl = q("edges"), isoEl = q("iso"), connEl = q("conn");
  const Wd = cv.width, Ht = cv.height;

  let pairs = [];          // [u, i, j], sorted by u
  let x = new Float64Array(n), y = new Float64Array(n);
  let m = 0;               // number of edges currently present
  let comp = new Int32Array(n), compSize = [], biggest = 0, biggestRoot = -1;
  let measured = new Map();
  let temp = 30, sweeping = false;

  function newGraph() {
    pairs = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([Math.random(), i, j]);
    pairs.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < n; i++) { x[i] = 40 + Math.random() * (Wd - 80); y[i] = 40 + Math.random() * (Ht - 80); }
    measured = new Map();
    update();
    temp = 30;
  }

  function update() {
    const d = +slider.value;
    dOut.textContent = d.toFixed(2);
    const p = d / (n - 1);
    m = 0;
    while (m < pairs.length && pairs[m][0] < p) m++;
    // union-find
    const parent = new Int32Array(n);
    for (let i = 0; i < n; i++) parent[i] = i;
    const find = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
    const deg = new Int32Array(n);
    for (let e = 0; e < m; e++) {
      const i = pairs[e][1], j = pairs[e][2];
      deg[i]++; deg[j]++;
      const a = find(i), b = find(j);
      if (a !== b) parent[a] = b;
    }
    const size = new Int32Array(n);
    for (let i = 0; i < n; i++) { comp[i] = find(i); size[comp[i]]++; }
    biggest = 0; biggestRoot = -1; let pieces = 0, iso = 0;
    for (let i = 0; i < n; i++) {
      if (size[i] > 0) pieces++;
      if (size[i] > biggest) { biggest = size[i]; biggestRoot = i; }
      if (deg[i] === 0) iso++;
    }
    bigEl.textContent = biggest;
    edgesEl.textContent = m;
    isoEl.textContent = iso;
    connEl.textContent = pieces === 1 ? "yes" : "no";
    measured.set(Math.round(d * 20) / 20, biggest / n);
    temp = Math.max(temp, 12);
    drawChart();
  }

  function layoutStep() {
    const k = 0.9 * Math.sqrt((Wd * Ht) / n);
    const dx = new Float64Array(n), dy = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let ux = x[i] - x[j], uy = y[i] - y[j];
        let dist = Math.sqrt(ux * ux + uy * uy) || 0.01;
        if (dist > 4 * k) continue;
        const f = (k * k) / dist;
        ux /= dist; uy /= dist;
        dx[i] += ux * f; dy[i] += uy * f; dx[j] -= ux * f; dy[j] -= uy * f;
      }
    }
    for (let e = 0; e < m; e++) {
      const i = pairs[e][1], j = pairs[e][2];
      let ux = x[i] - x[j], uy = y[i] - y[j];
      const dist = Math.sqrt(ux * ux + uy * uy) || 0.01;
      const f = (dist * dist) / k;
      ux /= dist; uy /= dist;
      dx[i] -= ux * f; dy[i] -= uy * f; dx[j] += ux * f; dy[j] += uy * f;
    }
    const cx = Wd / 2, cy = Ht / 2;
    for (let i = 0; i < n; i++) {
      dx[i] += (cx - x[i]) * 0.9; dy[i] += (cy - y[i]) * 0.9 * (Wd / Ht);
      const len = Math.sqrt(dx[i] * dx[i] + dy[i] * dy[i]) || 1;
      const step = Math.min(len, temp);
      x[i] += (dx[i] / len) * step; y[i] += (dy[i] / len) * step;
      x[i] = Math.max(12, Math.min(Wd - 12, x[i])); y[i] = Math.max(12, Math.min(Ht - 12, y[i]));
    }
    temp = Math.max(1.2, temp * 0.97);
  }

  function draw() {
    const off = U.color("--off"), line = U.color("--line"), muted = U.color("--muted"), accent = U.color("--accent");
    ctx.fillStyle = off; ctx.fillRect(0, 0, Wd, Ht);
    ctx.lineWidth = 1;
    ctx.strokeStyle = line; ctx.beginPath();
    for (let e = 0; e < m; e++) {
      const i = pairs[e][1], j = pairs[e][2];
      if (comp[i] === biggestRoot && biggest > 1) continue;
      ctx.moveTo(x[i], y[i]); ctx.lineTo(x[j], y[j]);
    }
    ctx.stroke();
    if (biggest > 1) {
      ctx.strokeStyle = accent; ctx.globalAlpha = 0.55; ctx.beginPath();
      for (let e = 0; e < m; e++) {
        const i = pairs[e][1], j = pairs[e][2];
        if (comp[i] !== biggestRoot) continue;
        ctx.moveTo(x[i], y[i]); ctx.lineTo(x[j], y[j]);
      }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < n; i++) {
      const inBig = comp[i] === biggestRoot && biggest > 1;
      ctx.fillStyle = inBig ? accent : muted;
      ctx.beginPath(); ctx.arc(x[i], y[i], inBig ? 4.2 : 3.2, 0, 2 * Math.PI); ctx.fill();
    }
  }

  function giantFraction(d) {
    if (d <= 1) return 0;
    let s = 0.5;
    for (let t = 0; t < 200; t++) s = 1 - Math.exp(-d * s);
    return s;
  }

  function drawChart() {
    const ink = U.color("--ink"), muted = U.color("--muted"), line = U.color("--line"),
          on = U.color("--on"), accent = U.color("--accent"), off = U.color("--off");
    const Wc = chart.width, Hc = chart.height, L = 46, R = 12, T = 14, B = 38;
    const X = (d) => L + (d / 8) * (Wc - L - R), Y = (f) => Hc - B - f * (Hc - T - B);
    cctx.fillStyle = off; cctx.fillRect(0, 0, Wc, Hc);
    cctx.strokeStyle = line; cctx.lineWidth = 1;
    cctx.beginPath(); cctx.moveTo(L, T); cctx.lineTo(L, Hc - B); cctx.lineTo(Wc - R, Hc - B); cctx.stroke();
    cctx.fillStyle = muted; cctx.font = "15px Atkinson Hyperlegible, system-ui, sans-serif";
    cctx.textAlign = "center";
    for (let d = 0; d <= 8; d += 2) cctx.fillText(String(d), X(d), Hc - B + 17);
    cctx.fillText("average degree d", (L + Wc - R) / 2, Hc - 6);
    cctx.textAlign = "right";
    for (const f of [0, 0.5, 1]) cctx.fillText(String(f), L - 7, Y(f) + 4);
    cctx.save(); cctx.translate(13, (T + Hc - B) / 2); cctx.rotate(-Math.PI / 2); cctx.textAlign = "center";
    cctx.fillText("fraction in largest", 0, 0); cctx.restore();
    // markers at d = 1 and d = ln n
    cctx.setLineDash([4, 4]); cctx.strokeStyle = muted;
    for (const d of [1, Math.log(n)]) { cctx.beginPath(); cctx.moveTo(X(d), T); cctx.lineTo(X(d), Hc - B); cctx.stroke(); }
    cctx.setLineDash([]);
    // theory
    cctx.strokeStyle = on; cctx.lineWidth = 2.2; cctx.beginPath();
    for (let k = 0; k <= 400; k++) { const d = (k / 400) * 8, f = giantFraction(d); k ? cctx.lineTo(X(d), Y(f)) : cctx.moveTo(X(d), Y(f)); }
    cctx.stroke();
    // measured
    cctx.fillStyle = accent;
    for (const [d, f] of measured) { cctx.beginPath(); cctx.arc(X(d), Y(f), 2.6, 0, 2 * Math.PI); cctx.fill(); }
    // current d
    const d = +slider.value;
    cctx.strokeStyle = ink; cctx.lineWidth = 1.5; cctx.beginPath();
    cctx.arc(X(d), Y(biggest / n), 5.5, 0, 2 * Math.PI); cctx.stroke();
  }

  function frame() {
    if (!cv.isConnected) return;   // page was left (single-page site): stop the loop
    if (sweeping) {
      const d = Math.min(8, +slider.value + 0.006);
      slider.value = d.toFixed(3);
      update();
      if (d >= 3) stopSweep();
    }
    layoutStep();
    draw();
    requestAnimationFrame(frame);
  }
  function startSweep() {
    if (+slider.value >= 3) { slider.value = 0; update(); }
    sweeping = true; playBtn.textContent = "Stop";
  }
  function stopSweep() { sweeping = false; playBtn.textContent = "Sweep up"; }

  slider.addEventListener("input", update);
  playBtn.addEventListener("click", () => (sweeping ? stopSweep() : startSweep()));
  q("new").addEventListener("click", () => { newGraph(); });
  U.onThemeChange(() => { drawChart(); draw(); });

  newGraph();
  requestAnimationFrame(frame);
})();
