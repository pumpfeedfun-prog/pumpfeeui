interface FProps {
  label: string;
  placeholder: string;
  value: string;
  set: (v: string) => void;
  hint?: string;
  type?: "text" | "number";
}

export default function F({ label, placeholder, value, set, hint, type = "text" }: FProps) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: 11.5,
          fontWeight: 700,
          color: "#5a6a7a",
          marginBottom: 7,
          textTransform: "uppercase",
          letterSpacing: 0.6,
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        className="inp"
      />
      {hint && (
        <div style={{ fontSize: 10, color: "#2a3a4a", marginTop: 4, fontWeight: 600 }}>{hint}</div>
      )}
    </div>
  );
}
