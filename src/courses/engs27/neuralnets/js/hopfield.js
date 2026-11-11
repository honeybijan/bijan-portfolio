/* Hopfield network with 49 neurons storing H, T and O by Hebb's rule.
   Asynchronous updates in random order; the energy never increases. */
(function () {
  "use strict";
  const U = window.ENGS27;
  const sec = document.getElementById("hopfield");
  if (!sec) return;
  const q = (k) => sec.querySelector('[data-hop="' + k + '"]');

  const N = 7, n = N * N;
  const H = [1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1, 1,1,1,1,1,1,1, 1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1];
  const T = [1,1,1,1,1,1,1, -1,-1,-1,1,-1,-1,-1, -1,-1,-1,1,-1,-1,-1, -1,-1,-1,1,-1,-1,-1, -1,-1,-1,1,-1,-1,-1, -1,-1,-1,1,-1,-1,-1, -1,-1,-1,1,-1,-1,-1];
  const O = [-1,1,1,1,1,1,-1, 1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1, 1,-1,-1,-1,-1,-1,1, -1,1,1,1,1,1,-1];
  const memories = [{ name: "H", p: H }, { name: "T", p: T }, { name: "O", p: O }];

  // Hebb's rule, no self-connections
  const W = Array.from({ length: n }, () => new Float64Array(n));
  for (const { p } of memories)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (i !== j) W[i][j] += p[i] * p[j];

  const board = q("board"), statusEl = q("status"), playBtn = q("play");
  const energyEl = q("energy"), line = q("line");
  const noise = q("noise"), noiseOut = q("noiseOut"), speed = q("speed");

  let s = H.slice();
  let running = false, timer = null;
  let queue = [], current = -1, quiet = 0, settled = false;
  let history = [];

  const cells = [];
  for (let i = 0; i < n; i++) {
    const b = document.createElement("button");
    b.className = "cell"; b.type = "button";
    b.setAttribute("aria-label", "Neuron " + (Math.floor(i / N) + 1) + ", " + (i % N + 1));
    b.addEventListener("click", () => flip(i));
    board.appendChild(b); cells.push(b);
  }
  const memWrap = q("memories");
  for (const m of memories) {
    const b = document.createElement("button");
    b.className = "memory"; b.type = "button";
    b.setAttribute("aria-label", "Start from the stored " + m.name);
    for (let i = 0; i < n; i++) { const d = document.createElement("span"); if (m.p[i] === 1) d.className = "on"; b.appendChild(d); }
    b.addEventListener("click", () => load(m.p));
    memWrap.appendChild(b);
  }

  function field(i) { let h = 0; for (let j = 0; j < n; j++) h += W[i][j] * s[j]; return h; }
  function energy() { let e = 0; for (let i = 0; i < n; i++) e += s[i] * field(i); return -0.5 * e; }

  function render() {
    for (let i = 0; i < n; i++) {
      cells[i].classList.toggle("on", s[i] === 1);
      cells[i].classList.toggle("current", i === current);
      cells[i].setAttribute("aria-pressed", s[i] === 1 ? "true" : "false");
    }
    energyEl.textContent = Math.round(energy());
    if (!history.length) { line.setAttribute("points", ""); return; }
    const lo = Math.min(...history), hi = Math.max(...history), span = Math.max(hi - lo, 1);
    const len = Math.max(history.length - 1, 1);
    line.setAttribute("points", history.map((e, k) =>
      ((k / len) * 300).toFixed(1) + "," + (8 + (1 - (e - lo) / span) * 84).toFixed(1)).join(" "));
  }

  function setStatus(text, ok) { statusEl.textContent = text; statusEl.classList.toggle("settled", !!ok); }
  function same(a, b, sign) { for (let i = 0; i < n; i++) if (a[i] !== sign * b[i]) return false; return true; }
  function describe() {
    for (const m of memories) {
      if (same(s, m.p, 1)) return { text: "Settled into the stored " + m.name + ".", ok: true };
      if (same(s, m.p, -1)) return { text: "Settled into an inverted " + m.name + ". Inverted memories are low-energy too.", ok: false };
    }
    return { text: "Settled into a state that was never stored, a blend of the memories.", ok: false };
  }
  function resetDynamics() { queue = []; quiet = 0; settled = false; current = -1; }
  function pulse(i) { cells[i].classList.add("flipped"); setTimeout(() => cells[i].classList.remove("flipped"), 160); }

  function flip(i) {
    s[i] = -s[i]; resetDynamics(); history.push(energy()); pulse(i);
    if (!running) setStatus("Press Play to let the network settle.");
    render();
  }
  function load(p) {
    pause(); s = p.slice(); resetDynamics(); history = [energy()];
    setStatus("Click squares to flip them, then press Play."); render();
  }
  function scramble() {
    const k = +noise.value;
    const order = U.shuffle(Array.from({ length: n }, (_, i) => i));
    for (let t = 0; t < k; t++) s[order[t]] = -s[order[t]];
    resetDynamics(); history.push(energy());
    setStatus(k + " squares scrambled. Press Play to let the network settle."); render();
  }

  function stepOnce() {
    if (settled) return false;
    if (!queue.length) queue = U.shuffle(Array.from({ length: n }, (_, i) => i));
    const i = queue.pop(); current = i;
    const h = field(i);
    const next = h > 0 ? 1 : h < 0 ? -1 : s[i];
    if (next !== s[i]) { s[i] = next; quiet = 0; pulse(i); } else { quiet++; }
    history.push(energy());
    if (quiet >= n) {
      settled = true; current = -1;
      const d = describe(); setStatus(d.text, d.ok); render();
      return false;
    }
    if (running) setStatus("Rolling downhill…");
    render();
    return true;
  }

  function loop() {
    if (!running) return;
    if (!stepOnce()) { pause(); return; }
    timer = setTimeout(loop, U.delayFromSlider(+speed.value, 420, 10));
  }
  function play() {
    if (settled) { setStatus("Already settled. Flip some squares or scramble first.", false); return; }
    running = true; playBtn.textContent = "Pause"; setStatus("Rolling downhill…"); loop();
  }
  function pause() { running = false; playBtn.textContent = "Play"; clearTimeout(timer); }

  playBtn.addEventListener("click", () => (running ? pause() : play()));
  q("step").addEventListener("click", () => { pause(); stepOnce(); });
  q("scramble").addEventListener("click", scramble);
  noise.addEventListener("input", () => { noiseOut.textContent = noise.value; });

  history = [energy()];
  render();
})();
