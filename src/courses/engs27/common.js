/* Shared helpers for the ENGS 27 demos. No dependencies. */
window.ENGS27 = (function () {
  "use strict";
  const root = document.querySelector(".engs27-demos");

  // Read a color from the page's CSS variables, so canvases follow light/dark mode.
  function color(name) {
    return getComputedStyle(root).getPropertyValue(name).trim() || "#000";
  }

  // Call fn whenever the light/dark scheme changes.
  function onThemeChange(fn) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", fn);
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // Map a pointer event on a canvas to integer grid coordinates.
  function cellAt(canvas, evt, cols, rows) {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((evt.clientX - r.left) / r.width) * cols);
    const y = Math.floor(((evt.clientY - r.top) / r.height) * rows);
    if (x < 0 || y < 0 || x >= cols || y >= rows) return null;
    return { x, y };
  }

  // Slider 0..100 -> delay in ms (slow to fast).
  function delayFromSlider(v, slowest, fastest) {
    const t = v / 100;
    return Math.round(slowest * Math.pow(fastest / slowest, t));
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  return { root, color, onThemeChange, cellAt, delayFromSlider, shuffle };
})();
