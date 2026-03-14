export function inspect(obj: unknown): string {
  try {
    return JSON.stringify(obj, null, 2);
  } catch {
    return String(obj);
  }
}

export function format(...args: unknown[]): string {
  try {
    const allArgs = Array.prototype.slice.call(args);
    const first = allArgs.shift();
    if (typeof first !== "string") return allArgs.join(" ");
    let i = 0;
    return String(first).replace(/%[sdj%]/g, (x: string) => {
      if (x === "%%") return "%";
      if (i >= allArgs.length) return x;
      const arg = allArgs[i++];
      switch (x) {
        case "%s": return String(arg);
        case "%d": return String(Number(arg));
        case "%j": try { return JSON.stringify(arg); } catch { return "[Circular]"; }
        default: return String(x);
      }
    }) + allArgs.slice(i).join(" ");
  } catch {
    return "";
  }
}

export default { inspect, format };
