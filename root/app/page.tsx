"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ThreatDisplay from "@/components/ThreatDisplay";
import { AnalysisResponse } from "@/lib/types";
import { analyzeEmail } from "@/lib/api";

const SAMPLE_MESSAGES = [
  {
    label: "Suspicious alert",
    text: "URGENT: Your account security status requires immediate verification within 12 hours to avoid suspension. Confirm your details here: http://account-verify-security-check.example/login",
  },
  {
    label: "Normal message",
    text: "Hi team, just sharing the notes from today's sprint sync and the updated deployment checklist for tomorrow morning.",
  },
];

// Shown one by one while the page boots
const BOOT_LINES = [
  "loading threat signatures",
  "connecting to domain records",
  "scanner ready",
];

// Cycled while a message is being analysed
const SCAN_STEPS = [
  "Extracting links",
  "Checking domain age",
  "Reading message intent",
  "Verifying sender identity",
];

// Keeps the scan animation visible even when the API answers instantly
const MIN_SCAN_MS = 2400;

export default function Home() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Page-load animation
  const [booting, setBooting] = useState(true);
  const [bootExit, setBootExit] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);

  // Analysis animation
  const [scanStep, setScanStep] = useState(0);

  useEffect(() => {
    let progress = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const id = setInterval(() => {
      progress = Math.min(100, progress + 3);
      setBootProgress(progress);
      if (progress >= 100) {
        clearInterval(id);
        timers.push(setTimeout(() => setBootExit(true), 250));
        timers.push(setTimeout(() => setBooting(false), 800));
      }
    }, 40);
    return () => {
      clearInterval(id);
      timers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      setScanStep(0);
      return;
    }
    const id = setInterval(
      () => setScanStep((s) => (s + 1) % SCAN_STEPS.length),
      650
    );
    return () => clearInterval(id);
  }, [loading]);

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [result]);

  const handleAnalyze = async () => {
    const trimmed = content.trim();
    if (!trimmed) {
      setError("Please paste an email, SMS, or message before running a scan.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const minDelay = new Promise((resolve) => setTimeout(resolve, MIN_SCAN_MS));
      const [response] = await Promise.all([analyzeEmail(trimmed), minDelay]);
      if (response.success) {
        setResult(response);
      } else {
        setError(response.message || "Analysis failed. Please try again.");
      }
    } catch (err) {
      console.error("Error analyzing content:", err);
      setError("Unable to complete scan right now. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setContent("");
    setError(null);
    setResult(null);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=IBM+Plex+Mono:wght@400&display=swap');

        .ftp-serif { font-family: 'Instrument Serif', Georgia, 'Times New Roman', serif; }
        .ftp-mono { font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace; }

        /* Background: light beams + horizon glow */
        .ftp-beam {
          position: fixed; top: 0; width: 18vw; height: 70vh;
          background: linear-gradient(to bottom, rgba(56,189,248,.14), transparent);
          filter: blur(40px); pointer-events: none; z-index: 0;
        }
        .ftp-horizon {
          position: fixed; left: 0; right: 0; bottom: 0; height: 60vh;
          overflow: hidden; pointer-events: none; z-index: 0;
        }
        .ftp-horizon-glow {
          position: absolute; left: 50%; bottom: -62vh; width: 170vw; height: 90vh;
          transform: translateX(-50%); border-radius: 50%;
          background: radial-gradient(ellipse at 50% 0%,
            rgba(34,211,238,.5) 0%, rgba(52,211,153,.3) 22%,
            rgba(251,146,60,.16) 42%, transparent 68%);
          filter: blur(30px);
          animation: ftp-breathe 8s ease-in-out infinite;
        }
        .ftp-horizon-rim {
          position: absolute; left: 50%; bottom: -70vh; width: 150vw; height: 90vh;
          transform: translateX(-50%); border-radius: 50%; background: #02040a;
          box-shadow: 0 -2px 30px rgba(125,211,252,.35), 0 -30px 120px rgba(34,211,238,.18);
        }
        @keyframes ftp-breathe { 0%,100% { opacity: .75; } 50% { opacity: 1; } }

        /* Page-load: one scan line sweeps the screen */
        .ftp-boot-scan {
          position: absolute; left: 0; right: 0; height: 1px; top: -2%;
          background: linear-gradient(90deg, transparent, rgba(103,232,249,.85), transparent);
          box-shadow: 0 0 24px 4px rgba(34,211,238,.35);
          animation: ftp-sweep-screen 1.8s ease-in-out infinite;
        }
        @keyframes ftp-sweep-screen { 0% { top: -2%; } 100% { top: 102%; } }

        /* Analysis: scan line sweeps the textarea */
        .ftp-scan {
          position: absolute; left: 0; right: 0; height: 70px; top: -70px;
          background: linear-gradient(to bottom, transparent, rgba(34,211,238,.16));
          border-bottom: 1px solid rgba(103,232,249,.9);
          animation: ftp-sweep-box 1.5s linear infinite;
        }
        @keyframes ftp-sweep-box { 0% { top: -70px; } 100% { top: 100%; } }

        .ftp-corner { position: absolute; width: 12px; height: 12px; border-color: rgba(103,232,249,.85); }
        .ftp-corner-tl { top: 6px; left: 6px; border-top: 1px solid; border-left: 1px solid; }
        .ftp-corner-tr { top: 6px; right: 6px; border-top: 1px solid; border-right: 1px solid; }
        .ftp-corner-bl { bottom: 6px; left: 6px; border-bottom: 1px solid; border-left: 1px solid; }
        .ftp-corner-br { bottom: 6px; right: 6px; border-bottom: 1px solid; border-right: 1px solid; }

        .ftp-caret {
          display: inline-block; width: 6px; height: 12px; background: rgba(103,232,249,.9);
          animation: ftp-blink 1s steps(2) infinite;
        }
        @keyframes ftp-blink { 50% { opacity: 0; } }

        .ftp-dots::after { content: ""; animation: ftp-dots 1.2s steps(1) infinite; }
        @keyframes ftp-dots {
          0% { content: ""; } 25% { content: "."; } 50% { content: ".."; } 75% { content: "..."; }
        }

        /* Result reveal */
        .ftp-reveal { animation: ftp-reveal .7s cubic-bezier(.2,.7,.2,1) both; }
        @keyframes ftp-reveal {
          from { opacity: 0; transform: translateY(12px); filter: blur(6px); }
          to { opacity: 1; transform: none; filter: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ftp-boot-scan, .ftp-scan, .ftp-caret, .ftp-dots::after,
          .ftp-horizon-glow, .ftp-reveal { animation: none !important; }
        }
      `}</style>

      {/* Page-load animation */}
      {booting && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02040a] transition-opacity duration-500 ${
            bootExit ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="ftp-boot-scan" />
          <p className="ftp-serif text-3xl text-slate-100 mb-8">Fish-the-Phish</p>
          <div className="relative h-px w-64 overflow-hidden bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-cyan-300 to-emerald-300"
              style={{ width: `${bootProgress}%` }}
            />
          </div>
          <div className="ftp-mono mt-5 w-64 space-y-1 text-[11px] text-slate-500">
            {BOOT_LINES.map((line, i) =>
              bootProgress >= i * 35 + 5 ? <p key={line}>&gt; {line}</p> : null
            )}
          </div>
        </div>
      )}

      <main className="relative flex min-h-screen flex-col items-center justify-start overflow-hidden bg-[#02040a] px-4 pb-10 text-slate-50">
        {/* Background */}
        <div className="ftp-beam" style={{ left: "18%" }} aria-hidden />
        <div className="ftp-beam" style={{ right: "20%" }} aria-hidden />
        <div className="ftp-horizon" aria-hidden>
          <div className="ftp-horizon-glow" />
          <div className="ftp-horizon-rim" />
        </div>

        <div className="relative z-10 flex w-full flex-col items-center">
          {/* Top bar */}
          <header className="mt-5 flex w-full max-w-4xl items-center justify-between rounded-xl border border-white/10 bg-white/3 px-5 py-3 backdrop-blur-md">
            <span className="ftp-serif text-xl text-slate-100">Fish-the-Phish</span>
            <span className="text-xs text-slate-400">Stateless processing, no data stored</span>
          </header>

          {/* Hero */}
          <div className="mt-14 mb-10 flex flex-col items-center text-center sm:mt-20">
            <h1 className="ftp-serif max-w-3xl text-4xl leading-[1.05] tracking-tight text-slate-50 sm:text-6xl">
              Know what a message wants before you click anything
            </h1>
            <p className="mt-5 max-w-md text-sm text-slate-400 sm:text-base">
              Paste any email, SMS, or message. We check the links, the domain age, and the intent behind it.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert
              variant="destructive"
              className="mb-4 w-full max-w-2xl border-red-800/80 bg-red-950/60 text-red-100"
            >
              <AlertTitle>Scan error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Main Analysis Card */}
          <Card className="mb-6 w-full max-w-2xl rounded-2xl border border-white/10 bg-white/3 shadow-[0_0_80px_-20px_rgba(34,211,238,0.25)] backdrop-blur-xl">
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-sm font-normal text-slate-300">
                  Paste the email body, SMS, or message content here.
                </CardTitle>
                {content.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    disabled={loading}
                    className="text-slate-400 hover:bg-white/5 hover:text-slate-100"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="relative overflow-hidden rounded-md">
                <Textarea
                  placeholder="e.g., 'Your account will be suspended. Click here to verify...'"
                  className={`min-h-48 max-h-80 border-white/10 bg-black/40 text-slate-100 placeholder:text-slate-600 focus-visible:ring-cyan-300/40 transition-opacity ${
                    loading ? "opacity-60" : ""
                  }`}
                  value={content}
                  disabled={loading}
                  onChange={(e) => {
                    setContent(e.target.value);
                    if (error) setError(null);
                  }}
                />
                {loading && (
                  <div className="pointer-events-none absolute inset-0" aria-hidden>
                    <div className="ftp-scan" />
                    <span className="ftp-corner ftp-corner-tl" />
                    <span className="ftp-corner ftp-corner-tr" />
                    <span className="ftp-corner ftp-corner-bl" />
                    <span className="ftp-corner ftp-corner-br" />
                  </div>
                )}
              </div>

              {/* Samples, or live scan status while analysing */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                {loading ? (
                  <div
                    className="ftp-mono flex items-center gap-2 text-cyan-200/80"
                    role="status"
                    aria-live="polite"
                  >
                    <span>
                      {String(scanStep + 1).padStart(2, "0")}/
                      {String(SCAN_STEPS.length).padStart(2, "0")}
                    </span>
                    <span>{SCAN_STEPS[scanStep]}</span>
                    <span className="ftp-caret" />
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-500">Try a sample:</span>
                    {SAMPLE_MESSAGES.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => {
                          setContent(sample.text);
                          setError(null);
                        }}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300 transition-colors hover:bg-white/10"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                )}
                <span>{content.length} chars</span>
              </div>

              <Button
                className="w-full rounded-lg bg-gradient-to-r from-sky-300 via-emerald-300 to-amber-200 py-6 text-base font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-40"
                onClick={handleAnalyze}
                disabled={loading || !content.trim()}
              >
                {loading ? (
                  <span className="ftp-dots">Scanning</span>
                ) : (
                  "Analyze message"
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Result Section */}
          {result && (
            <div ref={resultRef} className="ftp-reveal w-full max-w-2xl">
              <ThreatDisplay data={result} />
            </div>
          )}
        </div>
      </main>
    </>
  );
}