// ENGS 27 interactive demos. Each demo is plain HTML/CSS/JS kept as-is from
// the original static pages: `demos.html` is the contents of the page's
// <main>, and `scripts` are classic scripts run in this order (common.js first).
import "./style.css";
import commonJs from "./common.js?url";

import randomGraphsHtml from "./randomgraphs/demos.html?raw";
import giantJs from "./randomgraphs/js/giant.js?url";

import queuesHtml from "./queues/demos.html?raw";
import queuesJs from "./queues/js/queues.js?url";

import neuralNetsHtml from "./neuralnets/demos.html?raw";
import rule110Js from "./neuralnets/js/rule110.js?url";
import lifeJs from "./neuralnets/js/life.js?url";
import isingJs from "./neuralnets/js/ising.js?url";
import hopfieldJs from "./neuralnets/js/hopfield.js?url";

// Listed in lecture order; this is also the order on the ENGS 27 page.
export const engs27Demos = [
  {
    slug: "randomgraphs",
    title: "The giant component",
    lectures: "Lectures 13–14",
    summary:
      "A random graph on 200 vertices with a slider for the average degree d. The largest component appears suddenly just past d = 1, matching the branching-process prediction; the graph becomes connected near d = ln 200.",
    metaDescription:
      "Interactive demo for ENGS 27, Lectures 13 and 14: watch a giant component appear in a random graph.",
    html: randomGraphsHtml,
    scripts: [commonJs, giantJs],
  },
  {
    slug: "queues",
    title: "Waiting in line",
    lectures: "Lecture 25",
    summary:
      "Three queue simulations: the line exploding as utilization approaches 1; two clerks with two lines, two clerks with one shared line, and one fast clerk (100, 56 and 50 minutes); and regular versus variable service (about half the wait).",
    metaDescription:
      "Interactive queue simulations for ENGS 27, Lecture 25: utilization, pooling, one fast clerk, and the cost of variability.",
    html: queuesHtml,
    scripts: [commonJs, queuesJs],
  },
  {
    slug: "neuralnets",
    title: "Machines from simple parts",
    lectures: "Lecture 27",
    summary:
      "Rule 110, Conway's Game of Life, the Ising model with a temperature slider, and a Hopfield network that heals a damaged letter.",
    metaDescription:
      "Interactive demos for ENGS 27, Lecture 27: Rule 110, Conway's Game of Life, the Ising model, and a Hopfield network.",
    html: neuralNetsHtml,
    scripts: [commonJs, rule110Js, lifeJs, isingJs, hopfieldJs],
  },
];

export const demoPath = (slug) => `/Teaching/ENGS27/${slug}`;
