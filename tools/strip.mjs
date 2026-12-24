// Takes the comments and the indenting out of a script, and leaves everything else as it is: line ends too, since JavaScript can lean on them.
// Strings, templates and regular expressions are read over whole, so a // inside one stays.
const BEFORE_REGEX = /(?:^|[(,=:[!&|?{};+\-*%<>~^]|\b(?:return|typeof|case|in|of|do|else|yield|void|delete|throw|new))$/;
export function strip(code) {
  const text = code.replace(/\r\n/g, "\n"), n = text.length, holes = [];      // holes: how deep in { } each open ${ } is
  const lines = [];
  let out = "", i = 0, depth = 0;      // out: the line being written
  const endLine = () => { out = out.trimEnd(); if (out) lines.push(out); out = ""; };
  const before = () => (out.trimEnd() || lines[lines.length - 1] || "").slice(-12);
  const quoted = q => { let j = i + 1; while (text[j] !== q) { if (j >= n || text[j] === "\n") throw new Error("open string: " + text.slice(i, i + 60)); j += text[j] === "\\" ? 2 : 1; } out += text.slice(i, j + 1); i = j + 1; };
  const template = () => {      // from i, up to the closing ` or the next ${
    let j = i;
    for (; j < n; j++) {
      if (text[j] === "\\") { j++; continue; }
      if (text[j] === "`") { out += text.slice(i, j + 1); i = j + 1; return; }
      if (text[j] === "$" && text[j + 1] === "{") { out += text.slice(i, j + 2); i = j + 2; holes.push(depth); return; }
    }
    throw new Error("open template");
  };
  const regex = () => { let j = i + 1, set = false; for (; set || text[j] !== "/"; j++) { if (j >= n || text[j] === "\n") throw new Error("open regex: " + text.slice(i, i + 60)); if (text[j] === "\\") j++; else if (text[j] === "[") set = true; else if (text[j] === "]") set = false; } out += text.slice(i, j + 1); i = j + 1; };
  while (i < n) {
    const c = text[i], d = text[i + 1];
    if (c === "/" && d === "/") { while (i < n && text[i] !== "\n") i++; continue; }
    if (c === "/" && d === "*") { const e = text.indexOf("*/", i + 2), had = text.slice(i, e); i = e + 2; if (had.includes("\n")) endLine(); else if (out && !out.endsWith(" ")) out += " "; continue; }
    if (c === "\n") { endLine(); i++; while (text[i] === " " || text[i] === "\t") i++; continue; }
    if (c === "\"" || c === "'") { quoted(c); continue; }
    if (c === "`") { out += c; i++; template(); continue; }
    if (c === "/" && BEFORE_REGEX.test(before())) { regex(); continue; }
    if (c === "{") depth++;
    if (c === "}") { if (holes.length && holes[holes.length - 1] === depth) { holes.pop(); out += c; i++; template(); continue; } depth--; }
    out += c; i++;
  }
  endLine();
  return lines.join("\n") + "\n";
}
