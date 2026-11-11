/* Queue simulations for ENGS 27, Lecture 25. Time runs in one-minute steps.
   The single-clerk and pooling demos use exactly the birth-death chains of the
   lecture: in each step at most one thing happens, an arrival with probability a
   or a finished service with probability (number of busy clerks) x (rate). */
(function () {
  "use strict";
  const U = window.ENGS27;
  const FONT = "17px Atkinson Hyperlegible, system-ui, sans-serif";

  function stepsPerSecond(v) { return 2 * Math.pow(50000, v / 100); }   // 2 .. 100,000

  // A small driver: run sim.step() at the slider's rate while playing.
  function driver(playBtn, speed, sim) {
    let running = false, last = 0, carry = 0;
    function frame(ts) {
      if (!running) return;
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0;
      last = ts;
      carry += dt * stepsPerSecond(+speed.value);
      let k = Math.floor(carry); carry -= k;
      const sampleEvery = Math.max(1, Math.floor(k / 4));
      for (let i = 0; i < k; i++) sim.step(i % sampleEvery === 0);
      sim.draw();
      requestAnimationFrame(frame);
    }
    function play() { running = true; last = 0; playBtn.textContent = "Pause"; requestAnimationFrame(frame); }
    function pause() { running = false; playBtn.textContent = "Play"; }
    playBtn.addEventListener("click", () => (running ? pause() : play()));
    return { pause };
  }

  // Draw one line of customers: clerks at the left, waiting customers to the right.
  function drawLine(ctx, x0, y, clerks, serving, waiting, label) {
    const on = U.color("--on"), accent = U.color("--accent"), line = U.color("--line"), ink = U.color("--ink"), muted = U.color("--muted");
    ctx.font = FONT; ctx.textAlign = "left"; ctx.fillStyle = muted;
    if (label) ctx.fillText(label, x0, y - 26);
    let x = x0;
    for (let c = 0; c < clerks; c++) {
      ctx.strokeStyle = line; ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y - 16, 34, 32);
      if (c < serving) { ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(x + 17, y, 9, 0, 2 * Math.PI); ctx.fill(); }
      x += 40;
    }
    x += 10;
    const room = Math.floor((ctx.canvas.width - x - 50) / 18);
    ctx.fillStyle = on;
    for (let i = 0; i < Math.min(waiting, room); i++) { ctx.beginPath(); ctx.arc(x + 8 + i * 18, y, 7, 0, 2 * Math.PI); ctx.fill(); }
    if (waiting > room) { ctx.fillStyle = ink; ctx.fillText("+" + (waiting - room), x + room * 18 + 6, y + 5); }
  }

  // ---------------------------------------------------------------- utilization
  (function () {
    const sec = document.getElementById("util"); if (!sec) return;
    const q = (k) => sec.querySelector('[data-u="' + k + '"]');
    const cv = q("line"), ctx = cv.getContext("2d"), tr = q("trace"), tctx = tr.getContext("2d");
    const rho = q("rho"), rhoOut = q("rhoOut"), LEl = q("L"), LthEl = q("Lth"), timeEl = q("time");
    const s = 0.10;
    let n = 0, t = 0, area = 0, trace = [];
    const sim = {
      step(sample) {
        const a = +rho.value * s, u = Math.random();
        area += n; t++;
        if (u < a) n++;
        else if (u < a + s && n > 0) n--;
        if (sample) { trace.push(n); if (trace.length > 720) trace.shift(); }
      },
      draw() {
        const off = U.color("--off"), on = U.color("--on"), line = U.color("--line"), muted = U.color("--muted");
        ctx.fillStyle = off; ctx.fillRect(0, 0, cv.width, cv.height);
        drawLine(ctx, 14, 52, 1, Math.min(n, 1), Math.max(n - 1, 0), "clerk and line");
        tctx.fillStyle = off; tctx.fillRect(0, 0, tr.width, tr.height);
        const top = Math.max(10, ...trace) * 1.1;
        tctx.strokeStyle = line; tctx.beginPath(); tctx.moveTo(0, tr.height - 20.5); tctx.lineTo(tr.width, tr.height - 20.5); tctx.stroke();
        tctx.strokeStyle = on; tctx.lineWidth = 1.6; tctx.beginPath();
        trace.forEach((v, i) => { const X = i, Y = tr.height - 20 - (v / top) * (tr.height - 34); i ? tctx.lineTo(X, Y) : tctx.moveTo(X, Y); });
        tctx.stroke();
        tctx.fillStyle = muted; tctx.font = FONT; tctx.textAlign = "left";
        tctx.fillText("number in the system, recent history (peak " + Math.max(0, ...trace) + ")", 6, tr.height - 4);
        LEl.textContent = t ? (area / t).toFixed(2) : "0.00";
        timeEl.textContent = t.toLocaleString();
      },
    };
    function reset() { t = 0; area = 0; sim.draw(); }
    function setTheory() { const r = +rho.value; rhoOut.textContent = r.toFixed(2); LthEl.textContent = "theory " + (r / (1 - r)).toFixed(2); }
    rho.addEventListener("input", () => { setTheory(); reset(); });
    q("reset").addEventListener("click", reset);
    driver(q("play"), q("speed"), sim);
    U.onThemeChange(() => sim.draw());
    setTheory(); sim.draw();
  })();

  // ---------------------------------------------------------------- pooling
  (function () {
    const sec = document.getElementById("pool"); if (!sec) return;
    const q = (k) => sec.querySelector('[data-p="' + k + '"]');
    const cv = q("lines"), ctx = cv.getContext("2d"), timeEl = q("time"), choose = q("choose");
    const out = [q("w0"), q("w1"), q("w2")], t0El = q("t0");
    const a = 0.08, s = 0.05;
    let t = 0;
    let l1 = [], l2 = [], sh = [], fa = [];        // arrival times, front = longest waiting
    let tot = [0, 0, 0], cnt = [0, 0, 0];
    const done = (k, arr) => { tot[k] += t - arr; cnt[k]++; };
    const sim = {
      step() {
        const u = Math.random();
        if (u < a) {
          const toFirst = choose.checked
            ? (l1.length < l2.length || (l1.length === l2.length && Math.random() < 0.5))
            : Math.random() < 0.5;
          (toFirst ? l1 : l2).push(t);
          sh.push(t); fa.push(t);
        } else {
          // two separate lines: each clerk finishes with probability s
          if (u < a + s) { if (l1.length) done(0, l1.shift()); }
          else if (u < a + 2 * s) { if (l2.length) done(0, l2.shift()); }
          // shared line: s per busy clerk; either of the two in service may finish
          const busy = Math.min(sh.length, 2);
          if (u < a + busy * s) { const i = busy === 2 && Math.random() < 0.5 ? 1 : 0; done(1, sh.splice(i, 1)[0]); }
          // one fast clerk finishes with probability 2s
          if (u < a + 2 * s && fa.length) done(2, fa.shift());
        }
        t++;
      },
      draw() {
        ctx.fillStyle = U.color("--off"); ctx.fillRect(0, 0, cv.width, cv.height);
        drawLine(ctx, 14, 62, 1, Math.min(l1.length, 1), Math.max(l1.length - 1, 0), "two clerks, two lines");
        drawLine(ctx, 14, 112, 1, Math.min(l2.length, 1), Math.max(l2.length - 1, 0), "");
        drawLine(ctx, 14, 196, 2, Math.min(sh.length, 2), Math.max(sh.length - 2, 0), "two clerks, one shared line");
        drawLine(ctx, 14, 282, 1, Math.min(fa.length, 1), Math.max(fa.length - 1, 0), "one clerk, twice as fast");
        for (let k = 0; k < 3; k++) out[k].textContent = cnt[k] > 50 ? (tot[k] / cnt[k]).toFixed(1) : "–";
        timeEl.textContent = t.toLocaleString();
      },
    };
    function reset() { tot = [0, 0, 0]; cnt = [0, 0, 0]; t = 0; l1 = []; l2 = []; sh = []; fa = []; sim.draw(); }
    q("reset").addEventListener("click", reset);
    choose.addEventListener("change", () => { t0El.textContent = choose.checked ? "close to 56" : "theory 100"; reset(); });
    driver(q("play"), q("speed"), sim);
    U.onThemeChange(() => sim.draw());
    sim.draw();
  })();

  // ---------------------------------------------------------------- variability
  (function () {
    const sec = document.getElementById("vary"); if (!sec) return;
    const q = (k) => sec.querySelector('[data-v="' + k + '"]');
    const cv = q("lines"), ctx = cv.getContext("2d"), timeEl = q("time");
    const out = [q("w0"), q("w1")], ratioEl = q("ratio");
    const a = 0.08;
    let t = 0;
    const sys = [0, 1].map(() => ({ line: [], serving: false, left: 0, tot: 0, cnt: 0 }));
    const sim = {
      step() {
        const arrive = Math.random() < a;
        for (let k = 0; k < 2; k++) {
          const S = sys[k];
          if (arrive) S.line.push(t);
          if (!S.serving && S.line.length) { S.tot += t - S.line.shift(); S.cnt++; S.serving = true; S.left = 10; }
          if (S.serving) {
            if (k === 0) { if (Math.random() < 0.10) S.serving = false; }      // variable: memoryless
            else { S.left--; if (S.left === 0) S.serving = false; }             // regular: exactly 10
          }
        }
        t++;
      },
      draw() {
        ctx.fillStyle = U.color("--off"); ctx.fillRect(0, 0, cv.width, cv.height);
        drawLine(ctx, 14, 70, 1, sys[0].serving ? 1 : 0, sys[0].line.length, "variable service");
        drawLine(ctx, 14, 170, 1, sys[1].serving ? 1 : 0, sys[1].line.length, "regular service, always 10 minutes");
        const w = sys.map((S) => (S.cnt > 50 ? S.tot / S.cnt : NaN));
        out[0].textContent = isNaN(w[0]) ? "–" : w[0].toFixed(1);
        out[1].textContent = isNaN(w[1]) ? "–" : w[1].toFixed(1);
        ratioEl.textContent = isNaN(w[0]) || isNaN(w[1]) ? "–" : (w[1] / w[0]).toFixed(2);
        timeEl.textContent = t.toLocaleString();
      },
    };
    function reset() { t = 0; for (const S of sys) { S.line = []; S.serving = false; S.left = 0; S.tot = 0; S.cnt = 0; } sim.draw(); }
    q("reset").addEventListener("click", reset);
    driver(q("play"), q("speed"), sim);
    U.onThemeChange(() => sim.draw());
    sim.draw();
  })();
})();
