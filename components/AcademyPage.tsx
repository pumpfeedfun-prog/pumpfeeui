"use client";

import { useState } from "react";
import { TUTS } from "@/lib/data";

const CATS = ["All", "Getting Started", "Liquidity Management", "Advanced Topics"];

interface AcademyPageProps {
  onBack: () => void;
}

export default function AcademyPage({ onBack }: AcademyPageProps) {
  const [sel, setSel] = useState<string | null>(null);
  const [cat, setCat] = useState("All");
  const filtered = cat === "All" ? TUTS : TUTS.filter((t) => t.cat === cat);

  if (sel) {
    const t = TUTS.find((x) => x.id === sel);
    if (!t) return null;
    return (
      <div className="page-wrap wide">
        <button type="button" className="legal-back" onClick={() => setSel(null)}>
          ← All Guides
        </button>
        <div className="step-block">
          <div className="step-header">
            <span className="step-num">{t.lvl}</span>
            <span className="step-title">{t.t}</span>
          </div>
          <div className="step-body">
            <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, marginBottom: 16 }}>{t.intro}</p>
            {t.steps.map((s) => (
              <div key={s.n} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--neon)", marginBottom: 6 }}>
                  STEP {s.n}
                </div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{s.t}</div>
                <p style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.6, whiteSpace: "pre-line" }}>{s.b}</p>
                {s.tip && (
                  <p style={{ fontSize: 11, color: "var(--amber)", marginTop: 8, lineHeight: 1.5 }}>{s.tip}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap wide">
      <button type="button" className="legal-back" onClick={onBack}>
        ← Back to Feed
      </button>
      <div className="page-header">
        <h2 className="page-title">
          PumpFeed <span>Academy</span>
        </h2>
        <p className="page-sub">Step-by-step guides from wallet setup to Burn &amp; Earn mastery.</p>
      </div>

      <div className="academy-cats">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            className={`academy-cat${cat === c ? " active" : ""}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.map((t) => (
        <button key={t.id} type="button" className="guide-card" onClick={() => setSel(t.id)}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 24 }}>{t.i}</span>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--neon)", marginBottom: 4 }}>
                {t.cat} · {t.lvl} · {t.time}
              </div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{t.t}</div>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
