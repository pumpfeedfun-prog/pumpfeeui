"use client";

import { useState, useEffect, useCallback } from "react";
import Landing from "./Landing";
import Dashboard from "./Dashboard";
import TutorialsPage from "./TutorialsPage";
import { useWallet } from "@/contexts/WalletContext";
import { trackPageView } from "@/lib/analytics";
import { clearLocalMemory } from "@/lib/clear-local-memory";

export default function App() {
  const [view, setView] = useState<"landing" | "dashboard" | "academy">("landing");
  const [clearToast, setClearToast] = useState(false);
  const { isConnected, connect } = useWallet();

  useEffect(() => {
    trackPageView(view === "landing" ? "/" : view === "academy" ? "/academy" : "/dashboard", `AMMForge · ${view}`);
  }, [view]);

  useEffect(() => {
    if (isConnected && view === "landing") setView("dashboard");
    if (!isConnected && view === "dashboard") setView("landing");
  }, [isConnected, view]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "z") {
      e.preventDefault();
      clearLocalMemory();
      setClearToast(true);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!clearToast) return;
    const t = setTimeout(() => setClearToast(false), 2500);
    return () => clearTimeout(t);
  }, [clearToast]);

  const onApp = () => {
    if (isConnected) setView("dashboard");
    else connect();
  };

  return (
    <>
      {clearToast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 20px",
            background: "rgba(10, 13, 28, 0.95)",
            border: "1px solid rgba(255, 140, 66, 0.4)",
            borderRadius: 12,
            color: "#eef2ff",
            fontSize: 13,
            fontWeight: 700,
            zIndex: 9999,
            boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
          }}
        >
          Local memory cleared (Ctrl+Shift+Z)
        </div>
      )}
      {view === "landing" && (
        <Landing onApp={onApp} onOpenAcademy={() => setView("academy")} />
      )}
      {view === "dashboard" && isConnected && (
        <Dashboard onHome={() => setView("landing")} />
      )}
      {view === "academy" && (
        <div style={{ minHeight: "100vh", background: "#060810" }}>
          <div
            style={{
              padding: "16px 24px",
              borderBottom: "1px solid rgba(255,100,32,0.07)",
              background: "#080d1c",
            }}
          >
            <button
              className="btn-ghost"
              style={{ padding: "8px 16px", fontSize: 14 }}
              onClick={() => setView("landing")}
            >
              ← Back to Home
            </button>
          </div>
          <TutorialsPage />
        </div>
      )}
      {view === "dashboard" && !isConnected && (
        <Landing onApp={onApp} onOpenAcademy={() => setView("academy")} />
      )}
    </>
  );
}
