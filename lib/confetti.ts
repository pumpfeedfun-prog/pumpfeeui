const COLS = ["#FF6420", "#FFD700", "#FF2D55", "#00D9FF", "#BB77FF", "#44BB66", "#FF8C42"];

export function burst(): void {
  if (typeof document === "undefined") return;
  for (let i = 0; i < 90; i++) {
    const el = document.createElement("div");
    el.className = "conf";
    el.style.left = Math.random() * 100 + "vw";
    el.style.setProperty("--cx", (Math.random() - 0.5) * 220 + "px");
    el.style.background = COLS[i % COLS.length];
    el.style.animationDelay = Math.random() * 0.9 + "s";
    el.style.width = 5 + Math.random() * 9 + "px";
    el.style.height = 5 + Math.random() * 9 + "px";
    el.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }
}
