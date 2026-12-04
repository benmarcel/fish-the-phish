import React from "react";
import { ThreatDisplayProps } from "@/lib/types";

// Tailwind needs full class names, so each level is spelled out
const LEVELS = {
  low: {
    label: "Low threat",
    text: "text-emerald-300",
    dot: "bg-emerald-300",
    pill: "border-emerald-300/30 bg-emerald-300/10",
    box: "border-emerald-300/20 bg-emerald-300/[0.04]",
    glow: "shadow-[0_0_80px_-30px_rgba(110,231,183,0.45)]",
  },
  medium: {
    label: "Medium threat",
    text: "text-amber-200",
    dot: "bg-amber-200",
    pill: "border-amber-200/30 bg-amber-200/10",
    box: "border-amber-200/20 bg-amber-200/[0.04]",
    glow: "shadow-[0_0_80px_-30px_rgba(253,230,138,0.45)]",
  },
  high: {
    label: "High threat",
    text: "text-orange-300",
    dot: "bg-orange-300",
    pill: "border-orange-300/30 bg-orange-300/10",
    box: "border-orange-300/20 bg-orange-300/[0.04]",
    glow: "shadow-[0_0_80px_-30px_rgba(253,186,116,0.5)]",
  },
  extreme: {
    label: "Extreme threat",
    text: "text-red-300",
    dot: "bg-red-300",
    pill: "border-red-300/30 bg-red-300/10",
    box: "border-red-300/20 bg-red-300/[0.04]",
    glow: "shadow-[0_0_80px_-30px_rgba(252,165,165,0.5)]",
  },
};

export default function ThreatDisplay({ data }: ThreatDisplayProps) {
  const { aiAssessment, results } = data;

  const level = (aiAssessment.threatLevel || "medium") as keyof typeof LEVELS;
  const config = LEVELS[level] ?? LEVELS.medium;

  return (
    <div className="space-y-8 pb-6">
      {/* Overview */}
      <section
        className={`rounded-2xl border border-white/10 bg-white/3 p-6 backdrop-blur-xl sm:p-8 ${config.glow}`}
      >
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${config.pill} ${config.text}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
          {config.label}
        </span>

        <h2 className="ftp-serif mt-4 text-2xl leading-snug text-slate-50 sm:text-3xl">
          {aiAssessment.summary}
        </h2>

        <div className="mt-6 border-t border-white/10 pt-6">
          <h3 className="text-sm text-slate-400">Analysis</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {aiAssessment.analysis}
          </p>
        </div>

        <div className={`mt-6 rounded-xl border p-4 ${config.box}`}>
          <h3 className="text-sm text-slate-400">Recommendation</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-100 first-letter:uppercase">
            {aiAssessment.verdict}
          </p>
        </div>
      </section>

      {/* Link evidence */}
      {results.length > 0 && (
        <section className="space-y-3">
          <h3 className="ftp-serif px-1 text-2xl text-slate-100">Link analysis</h3>

          {results.map((item, index) => {
            const vtHits = item.vtReport?.malicious ?? 0;
            const ageInDays = item.domainReport?.ageInDays;

            return (
              <div
                key={index}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-white/3 p-4 backdrop-blur-md md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1 space-y-3">
                  <code className="ftp-mono block w-full max-w-md truncate rounded-md border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-slate-300">
                    {item.url}
                  </code>

                  <div className="flex flex-wrap gap-2 text-xs">
                    {vtHits > 0 && (
                      <span className="rounded-full border border-red-300/30 bg-red-300/10 px-2.5 py-0.5 text-red-300">
                        VirusTotal: {vtHits} {vtHits === 1 ? "hit" : "hits"}
                      </span>
                    )}
                    {item.domainReport?.isNew && (
                      <span className="rounded-full border border-orange-300/30 bg-orange-300/10 px-2.5 py-0.5 text-orange-300">
                        Brand new domain
                      </span>
                    )}
                    {!item.domainReport?.isNew && ageInDays ? (
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-slate-300">
                        {Math.floor(ageInDays / 365)} years old
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="md:text-right">
                  <p className="text-xs text-slate-500">Risk level</p>
                  <p
                    className={`mt-0.5 inline-flex items-center gap-2 text-sm ${
                      item.isTechnicalRisk ? "text-red-300" : "text-emerald-300"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        item.isTechnicalRisk ? "bg-red-300" : "bg-emerald-300"
                      }`}
                    />
                    {item.isTechnicalRisk ? "Suspicious" : "Likely safe"}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}