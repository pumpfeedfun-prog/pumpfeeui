"use client";

import { useState } from "react";
import { TUTS } from "@/lib/data";

const CATS = ["All", "Getting Started", "Liquidity Management", "Advanced Topics"];
const CAT_COLORS: Record<string, string> = {
  "Getting Started": "#FF6420",
  "Liquidity Management": "#00D9FF",
  "Advanced Topics": "#FFD700",
};

export default function TutorialsPage() {
  const [sel, setSel] = useState<string | null>(null);
  const [cat, setCat] = useState("All");
  const filtered = cat === "All" ? TUTS : TUTS.filter((t) => t.cat === cat);

  if (sel) {
    const t = TUTS.find((x) => x.id === sel);
    if (!t) return null;
    return (
      <div style={{ padding: 24, maxWidth: 780, margin: "0 auto" }}>
        <button className="btn-ghost" style={{ marginBottom: 20 }} onClick={() => setSel(null)}>
          ← All Guides
        </button>
        <div
          style={{
            background: "#0c1121",
            border: `1.5px solid ${t.c}30`,
            borderRadius: 22,
            padding: "26px 28px",
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 15,
              marginBottom: 12,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 14,
                background: `${t.c}18`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                flexShrink: 0,
              }}
            >
              {t.i}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: CAT_COLORS[t.cat] }}>{t.cat}</span>
                <span
                  className={`tag ${t.lvl === "Beginner" ? "tg-grn" : t.lvl === "Intermediate" ? "tg-blue" : "tg-gold"}`}
                >
                  {t.lvl}
                </span>
                <span style={{ fontSize: 12, color: "#3a4a5a", fontWeight: 600 }}>⏱ {t.time} read</span>
              </div>
              <h2 className="exo" style={{ fontSize: 22, fontWeight: 900, color: "#eef2ff" }}>
                {t.t}
              </h2>
            </div>
          </div>
          <p style={{ color: "#7a8a9a", fontSize: 13.5, lineHeight: 1.9, fontWeight: 500 }}>{t.intro}</p>
        </div>
        <div
          style={{
            background: "#0c1121",
            border: "1px solid rgba(255,100,32,0.1)",
            borderRadius: 18,
            marginBottom: 20,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              background: `linear-gradient(135deg,${t.c}08,rgba(0,0,0,0))`,
              height: 190,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 11,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                background: `${t.c}15`,
                border: `2px solid ${t.c}35`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
              }}
            >
              ▶️
            </div>
            <div className="exo" style={{ fontWeight: 800, fontSize: 15, color: "#eef2ff" }}>
              Video walkthrough coming soon
            </div>
            <div style={{ fontSize: 12, color: "#3a4a5a", fontWeight: 600 }}>
              Full step-by-step video for this guide — stay tuned!
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 13, marginBottom: 20 }}>
          {t.steps.map((s) => {
            const bg =
              s.type === "warn"
                ? "rgba(255,140,66,0.07)"
                : s.type === "ok"
                  ? "rgba(68,187,102,0.07)"
                  : "rgba(0,217,255,0.06)";
            const bc =
              s.type === "warn"
                ? "rgba(255,140,66,0.2)"
                : s.type === "ok"
                  ? "rgba(68,187,102,0.18)"
                  : "rgba(0,217,255,0.15)";
            const tc =
              s.type === "warn" ? "#cc8a30" : s.type === "ok" ? "#44BB66" : "#00a8cc";
            return (
              <div
                key={s.n}
                style={{
                  background: "#0c1121",
                  border: "1px solid rgba(255,100,32,0.1)",
                  borderRadius: 17,
                  padding: "21px 23px",
                }}
              >
                <div style={{ display: "flex", gap: 13, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 31,
                      height: 31,
                      borderRadius: 9,
                      background: `${t.c}20`,
                      border: `1.5px solid ${t.c}40`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 900,
                      fontSize: 13,
                      color: t.c,
                      flexShrink: 0,
                    }}
                  >
                    {s.n}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      className="exo"
                      style={{ fontWeight: 800, fontSize: 14.5, color: "#eef2ff", marginBottom: 7 }}
                    >
                      {s.t}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: "#7a8a9a",
                        lineHeight: 1.9,
                        marginBottom: 11,
                        whiteSpace: "pre-line",
                        fontWeight: 500,
                      }}
                    >
                      {s.b}
                    </div>
                    <div
                      style={{
                        background: bg,
                        border: `1px solid ${bc}`,
                        borderRadius: 10,
                        padding: "10px 14px",
                        fontSize: 12,
                        color: tc,
                        lineHeight: 1.8,
                        fontWeight: 600,
                      }}
                    >
                      {s.tip}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            background: "rgba(255,45,85,0.07)",
            border: "1.5px solid rgba(255,45,85,0.2)",
            borderRadius: 13,
            padding: "13px 17px",
            fontSize: 13,
            color: "#cc4060",
            fontWeight: 600,
            lineHeight: 1.8,
          }}
        >
          ⚠️ <strong>Important:</strong> {t.warn}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 880, margin: "0 auto" }}>
      <div
        style={{
          background: "linear-gradient(135deg,rgba(255,100,32,0.07),rgba(0,217,255,0.04))",
          border: "1.5px solid rgba(255,100,32,0.15)",
          borderRadius: 22,
          padding: "26px 30px",
          marginBottom: 24,
          display: "flex",
          gap: 20,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          <h2 className="exo" style={{ fontSize: 26, fontWeight: 900, color: "#eef2ff", marginBottom: 5 }}>
            🎓 Forge Academy
          </h2>
          <p style={{ fontSize: 13.5, color: "#7a8a9a", lineHeight: 1.85, fontWeight: 500 }}>
            {TUTS.length} in-depth guides — from connecting your first wallet to mastering DAMM v2
            liquidity strategies. Zero jargon. Pure clarity.
          </p>
        </div>
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          {[
            ["📗", "Beginner", TUTS.filter((t) => t.lvl === "Beginner").length],
            ["📘", "Intermediate", TUTS.filter((t) => t.lvl === "Intermediate").length],
            ["📕", "Advanced", TUTS.filter((t) => t.lvl === "Advanced").length],
          ].map(([e, l, n]) => (
            <div
              key={l}
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,100,32,0.1)",
                borderRadius: 13,
                padding: "11px 15px",
                textAlign: "center",
                minWidth: 86,
              }}
            >
              <div style={{ fontSize: 18, marginBottom: 4 }}>{e}</div>
              <div className="exo" style={{ fontSize: 18, fontWeight: 900, color: "#eef2ff" }}>
                {n}
              </div>
              <div style={{ fontSize: 10, color: "#3a4a5a", fontWeight: 700 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
        {CATS.map((c) => (
          <button
            key={c}
            className={`tab-btn${cat === c ? " act" : ""}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(255px,1fr))",
          gap: 13,
        }}
      >
        {filtered.map((t) => (
          <div
            key={t.id}
            className="card"
            style={{ padding: "21px", cursor: "pointer" }}
            onClick={() => setSel(t.id)}
          >
            <div style={{ display: "flex", gap: 12, marginBottom: 11 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: `${t.c}15`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 21,
                  flexShrink: 0,
                }}
              >
                {t.i}
              </div>
              <div>
                <div
                  className="exo"
                  style={{ fontWeight: 800, fontSize: 13.5, color: "#eef2ff", lineHeight: 1.35 }}
                >
                  {t.t}
                </div>
                <div style={{ fontSize: 11, color: CAT_COLORS[t.cat], fontWeight: 700, marginTop: 2 }}>
                  {t.cat}
                </div>
              </div>
            </div>
            <p
              style={{
                fontSize: 12,
                color: "#7a8a9a",
                lineHeight: 1.8,
                marginBottom: 11,
                fontWeight: 500,
              }}
            >
              {t.intro.slice(0, 95)}...
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <span
                  className={`tag ${t.lvl === "Beginner" ? "tg-grn" : t.lvl === "Intermediate" ? "tg-blue" : "tg-gold"}`}
                >
                  {t.lvl}
                </span>
                <span style={{ fontSize: 11, color: "#2a3a4a", fontWeight: 600 }}>⏱ {t.time}</span>
              </div>
              <span style={{ color: "#FF6420", fontSize: 15 }}>→</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
