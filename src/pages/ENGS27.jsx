import React, { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import { engs27 } from "../components/data/courses/engs27";

// Lecture 27 demos: Rule 110, Game of Life, Ising model, Hopfield network.
// The markup, styles and scripts live in src/courses/engs27/neuralnets/ and are
// plain HTML/CSS/JS (see the notes at the top of each script for what to tweak).
import demosHtml from "../courses/engs27/neuralnets/demos.html?raw";
import "../courses/engs27/neuralnets/style.css";
import commonJs from "../courses/engs27/neuralnets/js/common.js?url";
import rule110Js from "../courses/engs27/neuralnets/js/rule110.js?url";
import lifeJs from "../courses/engs27/neuralnets/js/life.js?url";
import isingJs from "../courses/engs27/neuralnets/js/ising.js?url";
import hopfieldJs from "../courses/engs27/neuralnets/js/hopfield.js?url";

// Order matters: common.js defines the helpers the other four use.
const SCRIPTS = [commonJs, rule110Js, lifeJs, isingJs, hopfieldJs];

// The demos read their colors from these CSS variables (canvases included),
// so this is the one place to retheme them. Values match the rest of the site.
const theme = {
  "--bg": "#CDDACA",
  "--panel": "#f8faf9",
  "--ink": "#243336",
  "--muted": "#3a525c",
  "--line": "#8FA49D",
  "--on": "#3a525c",
  "--off": "#f8faf9",
  "--accent": "#B26450",
  "--accent-ink": "#ffffff",
  "--good": "#2e7d4f",
  "--spin-down": "#E8DFD0",
  colorScheme: "light",
  fontFamily: "inherit",
};

const demosMarkup = { __html: demosHtml };

export default function ENGS27() {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    let cancelled = false;
    const tags = [];

    // The demo scripts are classic scripts that wire themselves to the DOM
    // when they run, so load them one after another once the markup is mounted.
    const loadNext = (i) => {
      if (cancelled || i >= SCRIPTS.length) return;
      const tag = document.createElement("script");
      tag.src = SCRIPTS[i];
      tag.onload = () => loadNext(i + 1);
      tags.push(tag);
      document.body.appendChild(tag);
    };
    loadNext(0);

    return () => {
      cancelled = true;
      // Stop any demo that is still playing so its timer doesn't outlive the page.
      root.querySelectorAll("button.btn.primary").forEach((btn) => {
        if (btn.textContent === "Pause") btn.click();
      });
      tags.forEach((tag) => tag.remove());
    };
  }, []);

  return (
    <div className="bg-[#CDDACA] min-h-screen">
      <PageMeta
        title="ENGS 27: Machines from simple parts | Bijan Mazaheri"
        description="Interactive demos for ENGS 27, Lecture 27: Rule 110, Conway's Game of Life, the Ising model, and a Hopfield network."
      />
      <section className="border-b border-[#8FA49D]/30">
        <div className="max-w-[1080px] mx-auto px-5 pt-10 pb-6 space-y-3">
          <Link
            to="/Teaching"
            className="inline-flex items-center gap-1.5 text-sm text-[#3a525c] hover:text-[#B26450] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Teaching
          </Link>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-sm font-mono text-[#B26450]">{engs27.number}</span>
            <span className="text-lg font-bold text-[#3a525c]">{engs27.title}</span>
          </div>
        </div>
      </section>

      <div className="engs27-demos" style={theme} ref={rootRef}>
        <div className="engs27-main" dangerouslySetInnerHTML={demosMarkup} />
      </div>
    </div>
  );
}
