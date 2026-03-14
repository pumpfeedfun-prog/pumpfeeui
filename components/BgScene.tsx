export default function BgScene() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(rgba(255,100,32,0.06) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(0,217,255,0.02) 1px, transparent 1px), linear-gradient(90deg,rgba(0,217,255,0.02) 1px,transparent 1px)",
          backgroundSize: "180px 180px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "0%",
          left: "-15%",
          width: 560,
          height: 560,
          background: "radial-gradient(ellipse,rgba(255,100,32,0.09) 0%,transparent 70%)",
          filter: "blur(50px)",
          animation: "blobA 14s ease-in-out infinite, floatY 9s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "5%",
          right: "-10%",
          width: 620,
          height: 620,
          background: "radial-gradient(ellipse,rgba(0,217,255,0.07) 0%,transparent 70%)",
          filter: "blur(55px)",
          animation: "blobB 16s ease-in-out infinite reverse",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "38%",
          left: "35%",
          width: 700,
          height: 700,
          background: "radial-gradient(ellipse,rgba(255,45,85,0.04) 0%,transparent 70%)",
          filter: "blur(70px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: 2,
          background: "linear-gradient(90deg,transparent,rgba(255,100,32,0.05),transparent)",
          animation: "scanH 10s linear infinite",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
