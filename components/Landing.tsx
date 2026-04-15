"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import BgScene from "./BgScene";
import Logo from "./Logo";
import MemeCoinShowcase from "./MemeCoinShowcase";
import { trackCustomEvent } from "@/lib/analytics";
import {
  LANDING_TICKS,
  FEATS,
  STEPS,
  FAQS,
  TUTORIAL_LINKS,
  LANDING_VIDEO_SERIES,
} from "@/lib/data";

interface LandingProps {
  onApp: () => void;
  onOpenAcademy: () => void;
}

export default function Landing({ onApp, onOpenAcademy }: LandingProps) {
  const [scrolled, setScrolled] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [soundFallbackMuted, setSoundFallbackMuted] = useState(false);

  const activeSeconds = LANDING_VIDEO_SERIES.chapters[activeChapter]?.seconds ?? 0;
  const embedSrc = useMemo(() => {
    const p = new URLSearchParams({
      autoplay: "1",
      rel: "0",
      modestbranding: "1",
      controls: "1",
      playsinline: "1",
      enablejsapi: "1",
      mute: soundFallbackMuted ? "1" : "0",
    });
    if (activeSeconds > 0) p.set("start", String(activeSeconds));
    return `${LANDING_VIDEO_SERIES.youtubeEmbedUrl}?${p.toString()}`;
  }, [activeSeconds, soundFallbackMuted]);

  const scrollToSection = (id: string) => {
    if (typeof window === "undefined") return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const openExternal = (url: string) => {
    if (typeof window === "undefined") return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const onOpenYoutubeAtChapter = (idx: number) => {
    const chapter = LANDING_VIDEO_SERIES.chapters[idx];
    if (!chapter) return;
    setActiveChapter(idx);
    setSoundFallbackMuted(true);
    trackCustomEvent("landing_video_chapter_click", {
      chapter_title: chapter.title,
      chapter_time: chapter.time,
    });
    openExternal(`${LANDING_VIDEO_SERIES.youtubeUrl}?t=${chapter.seconds}`);
  };

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 44);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setSoundFallbackMuted(true);
    }, 1700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      trackCustomEvent("landing_video_series_viewed", {
        video_id: LANDING_VIDEO_SERIES.id,
      });
    }, 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      <BgScene />

      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: scrolled ? "rgba(6,8,16,0.96)" : "rgba(6,8,16,0.5)",
          backdropFilter: "blur(24px)",
          borderBottom: scrolled ? "1px solid rgba(255,100,32,0.1)" : "1px solid transparent",
          transition: "all 0.35s",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 24px",
            height: 66,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Logo />
          <div className="hsm" style={{ display: "flex", gap: 30, alignItems: "center" }}>
            {["Features", "How It Works", "Tutorials", "Contact"].map((l) => (
              <span
                key={l}
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#7a8a9a",
                  cursor: "pointer",
                  transition: "color 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#FF8C42")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#7a8a9a")}
                onClick={() => {
                  if (l === "Features") scrollToSection("landing-features");
                  else if (l === "How It Works") scrollToSection("landing-how");
                  else if (l === "Tutorials") scrollToSection("landing-academy");
                  else if (l === "Contact") scrollToSection("landing-contact");
                }}
              >
                {l}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="btn-ghost hsm"
              style={{ padding: "9px 18px" }}
              onClick={() => openExternal("https://t.me/AMMForge")}
            >
              ✉️ Contact us
            </button>
            <button
              className="btn-forge"
              style={{ padding: "11px 26px", fontSize: 14 }}
              onClick={onApp}
            >
              <span>⚒️ Launch App</span>
            </button>
          </div>
        </div>
      </nav>

      <section
        id="landing-hero"
        style={{
          padding: "96px 24px 64px",
          textAlign: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(255,100,32,0.08)",
              border: "1.5px solid rgba(255,100,32,0.22)",
              borderRadius: 999,
              padding: "6px 18px",
              marginBottom: 30,
              animation: "slideUp 0.5s ease",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#FF6420",
                boxShadow: "0 0 10px #FF6420",
                display: "inline-block",
                animation: "ping 1.4s ease-in-out infinite",
              }}
            />
            <span
              className="exo"
              style={{ fontSize: 11, color: "#FF8C42", fontWeight: 700, letterSpacing: 1.5 }}
            >
              LIVE ON SOLANA MAINNET · METEORA DAMM V2
            </span>
          </div>

          <h1
            className="exo"
            style={{
              fontSize: "clamp(42px,7.5vw,88px)",
              lineHeight: 1.04,
              fontWeight: 900,
              marginBottom: 22,
              letterSpacing: "-1.5px",
              animation: "slideUp 0.6s ease",
            }}
          >
            Forge Your
            <br />
            <span className="forge-text" style={{ textShadow: "none" }}>
              Solana Legend.
            </span>
          </h1>

          <p
            style={{
              fontSize: "clamp(16px,2.1vw,20px)",
              color: "#7a8a9a",
              maxWidth: 600,
              margin: "0 auto 44px",
              lineHeight: 1.85,
              fontWeight: 500,
              animation: "slideUp 0.7s ease",
            }}
          >
            The most powerful SPL token creator on Solana. Create tokens, forge liquidity with
            Meteora DAMM v2, swap at best price, and track your portfolio —{" "}
            <em style={{ color: "#FF8C42", fontStyle: "normal", fontWeight: 700 }}>
              all in one place.
            </em>
          </p>

          <div
            style={{
              display: "flex",
              gap: 14,
              justifyContent: "center",
              flexWrap: "wrap",
              animation: "slideUp 0.8s ease",
              marginBottom: 60,
            }}
          >
            <button
              className="btn-forge"
              style={{ padding: "16px 38px", fontSize: 16, borderRadius: 16 }}
              onClick={onApp}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 9 }}>⚒️ Start Forging</span>
            </button>
            <button
              className="btn-ghost"
              style={{ padding: "16px 32px", fontSize: 15, borderRadius: 16 }}
              onClick={() => scrollToSection("landing-academy")}
            >
              🎬 Watch Demo
            </button>
          </div>

          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
              flexWrap: "wrap",
              animation: "slideUp 0.9s ease",
            }}
          >
            {[
              { v: "47,200+", l: "Tokens Forged", i: "⚒️", c: "#FF6420" },
              { v: "2,100+", l: "Liquidity Pools", i: "🌊", c: "#00D9FF" },
              { v: "$18M+", l: "Total TVL", i: "💰", c: "#BB77FF" },
              { v: "99.9%", l: "Uptime", i: "⚡", c: "#FFD700" },
            ].map((s) => (
              <div
                key={s.l}
                style={{
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 18,
                  padding: "18px 24px",
                  minWidth: 130,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 24, marginBottom: 5 }}>{s.i}</div>
                <div className="exo" style={{ fontSize: 24, color: s.c, fontWeight: 900 }}>
                  {s.v}
                </div>
                <div style={{ fontSize: 11, color: "#5a6a7a", marginTop: 3, fontWeight: 700 }}>
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="hsm"
          style={{ position: "absolute", top: "14%", right: "1%", animation: "floatY 5s ease-in-out infinite" }}
        >
          <div
            style={{
              background: "rgba(12,17,33,0.92)",
              border: "1px solid rgba(255,100,32,0.2)",
              borderRadius: 18,
              padding: "14px 18px",
              boxShadow: "0 16px 40px rgba(0,0,0,0.5), 0 0 20px rgba(255,100,32,0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: "radial-gradient(circle,#F7931A,#FF6420)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  boxShadow: "0 4px 14px rgba(247,147,26,0.5)",
                }}
              >
                🐕
              </div>
              <div>
                <div className="exo" style={{ fontWeight: 800, fontSize: 13, color: "#eef2ff" }}>
                  BONK
                </div>
                <div style={{ fontSize: 11, color: "#44CC66", fontWeight: 700 }}>▲ +12.4%</div>
              </div>
            </div>
            <div className="mono" style={{ fontSize: 10, color: "#3a4a5a" }}>
              Forged on AMMForge ⚒️
            </div>
          </div>
        </div>
        <div
          className="hsm"
          style={{
            position: "absolute",
            bottom: "12%",
            left: "1%",
            animation: "floatY 6.5s ease-in-out infinite 1.2s",
          }}
        >
          <div
            style={{
              background: "rgba(12,17,33,0.92)",
              border: "1px solid rgba(0,217,255,0.2)",
              borderRadius: 16,
              padding: "12px 16px",
              boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div className="mono" style={{ fontSize: 10, color: "#5a6a7a", marginBottom: 6 }}>
              ⚒️ Just Forged
            </div>
            <div className="mono" style={{ fontSize: 10, color: "#FF8C42", lineHeight: 1.9 }}>
              ✓ SPL Token minted
              <br />
              ✓ Metadata on-chain
              <br />
              ✓ DAMM v2 pool live
              <br />
              <span style={{ color: "#44CC66" }}>→ Volume: $2.4K 🔥</span>
            </div>
          </div>
        </div>
      </section>

      <MemeCoinShowcase />

      <section id="landing-how" style={{ padding: "70px 24px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 54 }}>
            <span className="tag tg-org" style={{ marginBottom: 14, display: "inline-flex" }}>
              HOW IT WORKS
            </span>
            <h2
              className="exo"
              style={{
                fontSize: "clamp(28px,4vw,48px)",
                color: "#eef2ff",
                fontWeight: 900,
                marginTop: 10,
              }}
            >
              Four steps to <span className="forge-text">total domination</span> 🔥
            </h2>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
              gap: 20,
            }}
          >
            {STEPS.map((s, i) => (
              <div
                key={i}
                className="card"
                style={{ padding: "28px 24px", position: "relative", overflow: "hidden" }}
              >
                <div
                  className="exo"
                  style={{
                    position: "absolute",
                    top: -12,
                    right: 8,
                    fontSize: 68,
                    color: "rgba(255,100,32,0.05)",
                    fontWeight: 900,
                  }}
                >
                  {s.n}
                </div>
                <div
                  style={{
                    fontSize: 34,
                    marginBottom: 14,
                    animation: "floatY 4s ease-in-out infinite",
                    animationDelay: `${i * 0.5}s`,
                  }}
                >
                  {s.e}
                </div>
                <div
                  className="exo"
                  style={{ fontWeight: 800, fontSize: 16, color: "#eef2ff", marginBottom: 8 }}
                >
                  {s.t}
                </div>
                <div style={{ fontSize: 13, color: "#7a8a9a", lineHeight: 1.85, fontWeight: 500 }}>
                  {s.d}
                </div>
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: `linear-gradient(90deg,transparent,${s.c})`,
                    opacity: 0.7,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="landing-features" style={{ padding: "50px 24px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 50 }}>
            <span className="tag tg-blue" style={{ display: "inline-flex", marginBottom: 14 }}>
              EVERYTHING IN ONE FORGE
            </span>
            <h2
              className="exo"
              style={{
                fontSize: "clamp(28px,4vw,48px)",
                color: "#eef2ff",
                fontWeight: 900,
                marginTop: 10,
              }}
            >
              Built for <span className="blue-text">builders</span>.
            </h2>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(310px,1fr))",
              gap: 18,
            }}
          >
            {FEATS.map((f, i) => (
              <div key={i} className="card" style={{ padding: "24px", display: "flex", gap: 18 }}>
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 14,
                    background: `${f.c}14`,
                    border: `1px solid ${f.c}30`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 24,
                    flexShrink: 0,
                  }}
                >
                  {f.i}
                </div>
                <div>
                  <div
                    className="exo"
                    style={{ fontWeight: 800, fontSize: 15, color: "#eef2ff", marginBottom: 6 }}
                  >
                    {f.t}
                  </div>
                  <div style={{ fontSize: 13, color: "#7a8a9a", lineHeight: 1.85, fontWeight: 500 }}>
                    {f.d}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="landing-academy" style={{ padding: "70px 24px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div
            style={{
              background:
                "linear-gradient(135deg,rgba(255,100,32,0.07),rgba(0,217,255,0.04),rgba(187,119,255,0.06))",
              border: "1px solid rgba(255,100,32,0.16)",
              borderRadius: 28,
              padding: "52px 40px",
              display: "flex",
              gap: 40,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <div style={{ flex: 1, minWidth: 260 }}>
              <span className="tag tg-gold" style={{ display: "inline-flex", marginBottom: 14 }}>
                🎓 FORGE ACADEMY
              </span>
              <h2
                className="exo"
                style={{
                  fontSize: "clamp(24px,3.5vw,42px)",
                  color: "#eef2ff",
                  fontWeight: 900,
                  lineHeight: 1.15,
                  marginBottom: 16,
                }}
              >
                New to Solana?
                <br />
                <span className="forge-text">We&apos;ll forge you up.</span>
              </h2>
              <p
                style={{
                  color: "#7a8a9a",
                  fontSize: 15,
                  lineHeight: 1.9,
                  marginBottom: 28,
                  fontWeight: 500,
                }}
              >
                Step-by-step written guides for every feature — from connecting your first wallet to
                mastering DAMM v2 liquidity strategies. No experience needed. Just curiosity.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  className="btn-forge"
                  style={{ padding: "12px 24px", fontSize: 14 }}
                  onClick={onOpenAcademy}
                >
                  <span>📚 Open Forge Academy</span>
                </button>
                <button
                  className="btn-ghost"
                  style={{ padding: "12px 22px", fontSize: 14 }}
                  onClick={() => scrollToSection("landing-academy")}
                >
                  🎬 Video Series
                </button>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 260, display: "flex", flexDirection: "column", gap: 10 }}>
              {TUTORIAL_LINKS.map((t, i) => (
                <div
                  key={i}
                  className="card"
                  style={{
                    padding: "12px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    cursor: "pointer",
                  }}
                  onClick={onOpenAcademy}
                >
                  <span style={{ fontSize: 18 }}>{t.i}</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 700, color: "#c8d8e8" }}>
                    {t.t}
                  </span>
                  <span className={`tag ${t.c}`}>{t.l}</span>
                  <span style={{ color: "#3a4a5a" }}>›</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: 20,
              background:
                "linear-gradient(135deg,rgba(9,13,24,0.92),rgba(18,11,28,0.92),rgba(12,18,32,0.92))",
              border: "1px solid rgba(255,100,32,0.18)",
              borderRadius: 28,
              padding: "28px 24px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))",
              gap: 20,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <span className="tag tg-blue" style={{ display: "inline-flex" }}>
                  🎬 VIDEO SERIES
                </span>
                <button
                  className="btn-ghost"
                  style={{ padding: "8px 14px", fontSize: 12 }}
                  onClick={() => {
                    setSoundFallbackMuted(true);
                    trackCustomEvent("landing_video_open_youtube");
                    openExternal(LANDING_VIDEO_SERIES.youtubeUrl);
                  }}
                >
                  🔊 Unmute on YouTube
                </button>
              </div>
              <h3
                className="exo"
                style={{
                  fontSize: "clamp(22px,3.2vw,34px)",
                  color: "#eef2ff",
                  fontWeight: 900,
                  lineHeight: 1.15,
                  marginBottom: 10,
                }}
              >
                {LANDING_VIDEO_SERIES.title}
              </h3>
              <p
                style={{
                  color: "#8ea0b1",
                  fontSize: 14,
                  lineHeight: 1.7,
                  marginBottom: 14,
                  fontWeight: 500,
                }}
              >
                {LANDING_VIDEO_SERIES.subtitle}{" "}
                <span style={{ color: "#FF8C42" }}>
                  DexScreener vs Pump.fun, viral strategy, liquidity and volume bot execution in one run.
                </span>
              </p>
              <div
                style={{
                  color: "#7d8896",
                  fontSize: 12,
                  lineHeight: 1.6,
                  marginBottom: 14,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 12,
                  padding: "10px 12px",
                }}
              >
                {LANDING_VIDEO_SERIES.disclaimer}
              </div>

              <div
                style={{
                  borderRadius: 18,
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "#060810",
                  position: "relative",
                  paddingTop: "56.25%",
                }}
              >
                <iframe
                  key={`${activeChapter}-${soundFallbackMuted ? "m" : "s"}`}
                  title="AMMForge video series player"
                  src={embedSrc}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    border: 0,
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {LANDING_VIDEO_SERIES.chapters.map((ch, idx) => (
                <button
                  key={ch.time + ch.title}
                  type="button"
                  onClick={() => onOpenYoutubeAtChapter(idx)}
                  style={{
                    textAlign: "left",
                    background: activeChapter === idx ? "rgba(255,100,32,0.12)" : "rgba(255,255,255,0.02)",
                    border: `1px solid ${activeChapter === idx ? "rgba(255,100,32,0.35)" : "rgba(255,255,255,0.07)"}`,
                    borderRadius: 12,
                    padding: "10px 12px",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <span className="exo" style={{ fontSize: 12, fontWeight: 900, color: "#FF8C42", minWidth: 40 }}>
                      {ch.time}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#e4edff" }}>{ch.title}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#8395a7", lineHeight: 1.5 }}>{ch.blurb}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="landing-faq" style={{ padding: "50px 24px 80px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 740, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 46 }}>
            <h2
              className="exo"
              style={{
                fontSize: "clamp(26px,4vw,44px)",
                color: "#eef2ff",
                fontWeight: 900,
              }}
            >
              Questions? <span className="forge-text">Answered.</span> 🙌
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {FAQS.map((f, i) => (
              <div
                key={i}
                style={{
                  background: "#0c1121",
                  borderRadius: 16,
                  overflow: "hidden",
                  cursor: "pointer",
                  border: `1.5px solid ${faqOpen === i ? "rgba(255,100,32,0.3)" : "rgba(255,100,32,0.09)"}`,
                  transition: "all 0.22s",
                }}
                onClick={() => setFaqOpen(faqOpen === i ? null : i)}
              >
                <div
                  style={{
                    padding: "17px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <span
                    className="exo"
                    style={{ fontWeight: 800, fontSize: 14.5, color: "#eef2ff", flex: 1 }}
                  >
                    {f.q}
                  </span>
                  <span
                    style={{
                      color: "#FF6420",
                      fontSize: 20,
                      transition: "transform 0.3s",
                      transform: faqOpen === i ? "rotate(45deg)" : "rotate(0deg)",
                      flexShrink: 0,
                    }}
                  >
                    +
                  </span>
                </div>
                {faqOpen === i && (
                  <div
                    style={{
                      padding: "0 22px 16px",
                      color: "#7a8a9a",
                      fontSize: 13.5,
                      lineHeight: 1.9,
                      fontWeight: 500,
                    }}
                  >
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "20px 24px 100px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 660, margin: "0 auto", textAlign: "center" }}>
          <div
            style={{
              background: "#0c1121",
              border: "1px solid rgba(255,100,32,0.22)",
              borderRadius: 30,
              padding: "62px 44px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(ellipse at 50% -20%, rgba(255,100,32,0.1) 0%, transparent 70%)",
              }}
            />
            <div
              style={{
                fontSize: 54,
                marginBottom: 16,
                animation: "wobble 2.5s ease-in-out infinite",
                position: "relative",
              }}
            >
              ⚒️
            </div>
            <h2
              className="exo"
              style={{
                fontSize: "clamp(26px,4vw,44px)",
                color: "#eef2ff",
                fontWeight: 900,
                marginBottom: 14,
                position: "relative",
              }}
            >
              Your token won&apos;t
              <br />
              <span className="forge-text">forge itself.</span>
            </h2>
            <p
              style={{
                color: "#7a8a9a",
                fontSize: 15,
                marginBottom: 34,
                lineHeight: 1.85,
                fontWeight: 500,
                position: "relative",
              }}
            >
              Join 47,000+ builders who launched on AMMForge. Takes 2 minutes. Costs pennies. Looks
              legendary.
            </p>
            <button
              className="btn-forge"
              style={{
                padding: "17px 46px",
                fontSize: 17,
                borderRadius: 16,
                position: "relative",
              }}
              onClick={onApp}
            >
              <span>🔌 Connect Wallet & Start Forging →</span>
            </button>
          </div>
        </div>
      </section>

      <footer
        id="landing-contact"
        style={{
          borderTop: "1px solid rgba(255,100,32,0.09)",
          padding: "34px 24px 54px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <Logo size={24} />
          <div style={{ display: "flex", gap: 26, flexWrap: "wrap" }}>
            {[
              { label: "Features", onClick: () => scrollToSection("landing-features") },
              { label: "Academy", onClick: () => scrollToSection("landing-academy") },
              { label: "GitHub", onClick: () => openExternal("https://github.com/ammforge-ui/AMMforge") },
              { label: "Twitter", onClick: () => openExternal("https://x.com/AMMForge") },
              { label: "Contact", onClick: () => openExternal("https://t.me/AMMForge") },
              { label: "Terms", href: "/terms" },
              { label: "Privacy", href: "/privacy" },
            ].map((item) =>
              "href" in item ? (
                <Link
                  key={item.label}
                  href={item.href as string}
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: "#4a5a6a",
                    textDecoration: "none",
                    transition: "color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#FF8C42")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#4a5a6a")}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  key={item.label}
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: "#4a5a6a",
                    cursor: "pointer",
                    transition: "color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#FF8C42")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#4a5a6a")}
                  onClick={item.onClick}
                >
                  {item.label}
                </span>
              )
            )}
          </div>
          <div style={{ fontSize: 12, color: "#2a3a4a", fontWeight: 700 }}>
            © 2026 AMMForge · ammforge.com · Built on Solana ◎
          </div>
        </div>
      </footer>

      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "linear-gradient(135deg,#FF6420,#FF2D55)",
          overflow: "hidden",
          height: 32,
          display: "flex",
          alignItems: "center",
          zIndex: 90,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 52,
            whiteSpace: "nowrap",
            animation: "tickL 20s linear infinite",
          }}
        >
          {[...LANDING_TICKS, ...LANDING_TICKS].map((t, i) => (
            <span
              key={i}
              className="exo"
              style={{ fontSize: 11, color: "#fff", letterSpacing: 1.2, opacity: 0.95 }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
