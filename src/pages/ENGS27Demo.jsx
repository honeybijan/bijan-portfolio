import React, { useLayoutEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import PageNotFound from "../lib/PageNotFound";
import { engs27 } from "../components/data/courses/engs27";
import { engs27Demos } from "../courses/engs27";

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

function DemoPage({ demo }) {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    let cancelled = false;
    const tags = [];

    // The demo scripts are classic scripts that wire themselves to the DOM
    // when they run, so load them one after another once the markup is mounted.
    const loadNext = (i) => {
      if (cancelled || i >= demo.scripts.length) return;
      const tag = document.createElement("script");
      tag.src = demo.scripts[i];
      tag.onload = () => loadNext(i + 1);
      tags.push(tag);
      document.body.appendChild(tag);
    };
    loadNext(0);

    return () => {
      cancelled = true;
      // Stop any simulation that is still playing so its timer doesn't outlive the page.
      root.querySelectorAll("button.btn.primary").forEach((btn) => {
        if (btn.textContent === "Pause" || btn.textContent === "Stop") btn.click();
      });
      tags.forEach((tag) => tag.remove());
    };
  }, [demo]);

  return (
    <div className="bg-[#CDDACA] min-h-screen">
      <PageMeta title={`ENGS 27: ${demo.title} | Bijan Mazaheri`} description={demo.metaDescription} />
      <section className="border-b border-[#8FA49D]/30">
        <div className="max-w-[1080px] mx-auto px-5 pt-10 pb-6 space-y-3">
          <Link
            to="/Teaching/ENGS27"
            className="inline-flex items-center gap-1.5 text-sm text-[#3a525c] hover:text-[#B26450] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {engs27.number}
          </Link>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-sm font-mono text-[#B26450]">{engs27.number}</span>
            <span className="text-lg font-bold text-[#3a525c]">{engs27.title}</span>
            <span className="text-sm text-[#49636e]">· {demo.lectures}</span>
          </div>
        </div>
      </section>

      <div className="engs27-demos" style={theme} ref={rootRef}>
        <div className="engs27-main" dangerouslySetInnerHTML={{ __html: demo.html }} />
      </div>
    </div>
  );
}

export default function ENGS27Demo() {
  const { demo: slug } = useParams();
  const demo = engs27Demos.find((d) => d.slug === slug?.toLowerCase());
  if (!demo) return <PageNotFound />;
  // Keyed so moving between two demos remounts and reloads that demo's scripts.
  return <DemoPage key={demo.slug} demo={demo} />;
}
