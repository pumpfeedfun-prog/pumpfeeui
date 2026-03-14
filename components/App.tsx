"use client";

import { useState, useEffect } from "react";
import Landing from "./Landing";
import Dashboard from "./Dashboard";
import TutorialsPage from "./TutorialsPage";
import { useWallet } from "@/contexts/WalletContext";
import { trackPageView } from "@/lib/analytics";

export default function App() {
  const [view, setView] = useState<"landing" | "dashboard" | "academy">("landing");
  const { isConnected, connect } = useWallet();

  useEffect(() => {
    trackPageView(view === "landing" ? "/" : view === "academy" ? "/academy" : "/dashboard", `AMMForge · ${view}`);
  }, [view]);

  useEffect(() => {
    if (isConnected && view === "landing") setView("dashboard");
    if (!isConnected && view === "dashboard") setView("landing");
  }, [isConnected, view]);

  const onApp = () => {
    if (isConnected) setView("dashboard");
    else connect();
  };

  return (
    <>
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
