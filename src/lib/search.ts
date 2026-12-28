/** validateSearch helper: keeps only the named keys, as optional strings. */
export function searchStrings<K extends string>(...keys: K[]) {
  return (raw: Record<string, unknown>): { [P in K]?: string } => {
    const out: { [P in K]?: string } = {};
    for (const k of keys) {
      const v = raw[k];
      if (typeof v === "string" && v) out[k] = v;
      else if (typeof v === "number") out[k] = String(v);
    }
    return out;
  };
}
