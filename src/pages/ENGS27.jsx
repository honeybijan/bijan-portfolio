import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import { engs27 } from "../components/data/courses/engs27";
import { engs27Demos, demoPath } from "../courses/engs27";

export default function ENGS27() {
  return (
    <div className="bg-[#CDDACA] min-h-screen">
      <PageMeta
        title={`${engs27.number}: ${engs27.title} | Bijan Mazaheri`}
        description="ENGS 27, Discrete and Probabilistic Systems, at Dartmouth: interactive simulations of random graphs, queues, cellular automata, the Ising model and Hopfield networks."
      />
      <section className="border-b border-[#8FA49D]/30">
        <div className="max-w-4xl mx-auto px-6 py-12 md:py-16 space-y-5">
          <Link
            to="/Teaching"
            className="inline-flex items-center gap-1.5 text-sm text-[#3a525c] hover:text-[#B26450] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Teaching
          </Link>
          <div className="space-y-2">
            <span className="text-sm font-mono text-[#B26450]">{engs27.number}</span>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#243336]">{engs27.title}</h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#49636e]">
              <span>{engs27.institution}</span>
              <span className="text-[#B26450]">·</span>
              <span>{engs27.years.join(" · ")}</span>
            </div>
          </div>
          <p className="text-[#3a525c] leading-relaxed max-w-3xl">{engs27.description}</p>
        </div>
      </section>

      <section>
        <div className="max-w-4xl mx-auto px-6 py-12 md:py-16 space-y-6">
          <h2 className="text-2xl font-bold tracking-tight text-[#243336]">Interactive demos</h2>
          <div className="space-y-4">
            {engs27Demos.map((demo, index) => (
              <motion.div
                key={demo.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <Link
                  to={demoPath(demo.slug)}
                  className="group block bg-[#f8faf9] border border-[#d4e4e0] rounded-xl p-5 md:p-6 hover:border-[#5b9bb5] hover:shadow-lg hover:shadow-[#5b9bb5]/20 transition-all duration-300"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                        <h3 className="text-lg font-bold text-[#3a525c]">{demo.title}</h3>
                        <span className="text-sm font-mono text-[#B26450]">{demo.lectures}</span>
                      </div>
                      <p className="text-sm text-[#49636e] leading-relaxed">{demo.summary}</p>
                    </div>
                    <ArrowRight className="w-5 h-5 mt-1 shrink-0 text-[#B26450] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
