// Minimal parser for the Lua table literals Path of Building ships (TreeData/*/tree.lua).
// Handles: return { ... }, ["key"] = v, [123] = v, bare key = v, positional values,
// strings ("..." with \ escapes and \<newline>), numbers, true/false/nil, -- comments.
export function parseLuaTable(src) {
  let i = 0;
  const ws = () => {
    for (;;) {
      while (i < src.length && /\s/.test(src[i])) i++;
      if (src.startsWith("--", i)) { while (i < src.length && src[i] !== "\n") i++; continue; }
      return;
    }
  };
  const str = () => {
    const q = src[i++];
    let out = "";
    while (src[i] !== q) {
      if (src[i] === "\\") {
        const c = src[i + 1];
        out += c === "n" ? "\n" : c === "t" ? "\t" : c === "\n" ? "\n" : c;
        i += 2;
      } else out += src[i++];
    }
    i++;
    return out;
  };
  const value = () => {
    ws();
    const c = src[i];
    if (c === "{") return table();
    if (c === '"' || c === "'") return str();
    const m = /^(-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?|true|false|nil)/.exec(src.slice(i, i + 40));
    if (!m) throw new Error("Unexpected token at " + i + ": " + src.slice(i, i + 30));
    i += m[0].length;
    return m[0] === "true" ? true : m[0] === "false" ? false : m[0] === "nil" ? null : Number(m[0]);
  };
  const table = () => {
    i++; // {
    const obj = {};
    const arr = [];
    let keyed = false;
    for (;;) {
      ws();
      if (src[i] === "}") { i++; break; }
      let key;
      if (src[i] === "[") {
        i++; ws();
        key = src[i] === '"' || src[i] === "'" ? str() : value();
        ws(); i++; // ]
        ws(); i++; // =
      } else {
        const m = /^([A-Za-z_]\w*)\s*=(?!=)/.exec(src.slice(i, i + 80));
        if (m) { key = m[1]; i += m[0].length; }
      }
      const v = value();
      if (key === undefined) arr.push(v); else { obj[key] = v; keyed = true; }
      ws();
      if (src[i] === "," || src[i] === ";") i++;
    }
    if (!keyed) return arr;
    arr.forEach((v, k) => { obj[k + 1] = v; });
    return obj;
  };
  ws();
  if (src.startsWith("return", i)) i += 6;
  return value();
}

// A mod only older versions of the item had ({version:1} of 3, or a variant called "Pre 3.11.0") says nothing about it today
export const nowOnly = lines => {
  const versions = lines.filter(l => /^Version:/.test(l)).length, variants = lines.filter(l => /^Variant:/.test(l)).map(l => l.slice(8).trim());
  return lines.filter(l => { const v = /\{version:([\d,]+)\}/.exec(l), w = /\{variant:([\d,]+)\}/.exec(l); return !(v && versions && !v[1].split(",").includes(String(versions))) && !(w && w[1].split(",").every(i => /^Pre /.test(variants[i - 1] || ""))); });
};
