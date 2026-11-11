/* 2D Ising model on a periodic L x L grid, sampled by Metropolis-Hastings.
   One sweep = L*L single-spin proposals at random sites. */
(function () {
  "use strict";
  const U = window.ENGS27;
  const sec = document.getElementById("ising");
  if (!sec) return;
  const q = (k) => sec.querySelector('[data-ising="' + k + '"]');

  const L = 96;
  const cv = q("grid"), ctx = cv.getContext("2d");
  const off = document.createElement("canvas"); off.width = L; off.height = L;
  const octx = off.getContext("2d");
  const img = octx.createImageData(L, L);
  const playBtn = q("play"), temp = q("temp"), tempOut = q("tempOut");
  const magEl = q("mag"), sweepsEl = q("sweeps");

  let s = new Int8Array(L * L);
  let running = false, raf = 0, sweeps = 0;
  let upRGB = [47, 93, 140], downRGB = [233, 205, 187];

  function hexToRGB(h) {
    h = h.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const v = parseInt(h, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  function readColors() {
    try { upRGB = hexToRGB(U.color("--on")); downRGB = hexToRGB(U.color("--spin-down")); } catch (e) { /* keep defaults */ }
    draw();
  }

  function hot() { for (let i = 0; i < s.length; i++) s[i] = Math.random() < 0.5 ? 1 : -1; sweeps = 0; draw(); }
  function cold() { s.fill(1); sweeps = 0; draw(); }

  function sweep() {
    const T = +temp.value;
    const p4 = Math.exp(-4 / T), p8 = Math.exp(-8 / T);   // the only positive energy changes
    for (let k = 0; k < L * L; k++) {
      const x = (Math.random() * L) | 0, y = (Math.random() * L) | 0;
      const i = y * L + x;
      const nb = s[y * L + ((x + 1) % L)] + s[y * L + ((x - 1 + L) % L)]
               + s[((y + 1) % L) * L + x] + s[((y - 1 + L) % L) * L + x];
      const dE = 2 * s[i] * nb;
      if (dE <= 0 || Math.random() < (dE === 4 ? p4 : p8)) s[i] = -s[i];
    }
    sweeps++;
  }

  function draw() {
    let m = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i] === 1 ? upRGB : downRGB;
      img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255;
      m += s[i];
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, cv.width, cv.height);
    magEl.textContent = (m / s.length).toFixed(2);
    sweepsEl.textContent = sweeps;
  }

  function frame() {
    if (!running) return;
    sweep();
    draw();
    raf = requestAnimationFrame(frame);
  }
  function play() { running = true; playBtn.textContent = "Pause"; raf = requestAnimationFrame(frame); }
  function pause() { running = false; playBtn.textContent = "Play"; cancelAnimationFrame(raf); }

  // painting spins with the pointer
  let painting = false, paintValue = 1;
  function paintAt(e) {
    const c = U.cellAt(cv, e, L, L); if (!c) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const x = (c.x + dx + L) % L, y = (c.y + dy + L) % L;
      s[y * L + x] = paintValue;
    }
    if (!running) draw();
  }
  cv.addEventListener("pointerdown", (e) => {
    const c = U.cellAt(cv, e, L, L); if (!c) return;
    painting = true; cv.setPointerCapture(e.pointerId);
    paintValue = -s[c.y * L + c.x];
    paintAt(e);
  });
  cv.addEventListener("pointermove", (e) => { if (painting) paintAt(e); });
  cv.addEventListener("pointerup", () => { painting = false; });
  cv.addEventListener("pointercancel", () => { painting = false; });

  playBtn.addEventListener("click", () => (running ? pause() : play()));
  q("hot").addEventListener("click", hot);
  q("cold").addEventListener("click", cold);
  q("critical").addEventListener("click", () => { temp.value = 2.27; tempOut.textContent = "2.27"; });
  temp.addEventListener("input", () => { tempOut.textContent = (+temp.value).toFixed(2); });
  U.onThemeChange(readColors);

  hot();
  readColors();
})();
