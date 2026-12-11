// PostToolUse (Edit/Write): todo .js/.mjs editado passa por node --check
const { execFileSync } = require("child_process");
let s = "";
process.stdin.on("data", (d) => (s += d)).on("end", () => {
  const f = (JSON.parse(s || "{}").tool_input || {}).file_path || "";
  if (!/\.m?js$/i.test(f)) return;
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch (e) { console.error(`Erro de sintaxe em ${f}:\n${e.stderr}`); process.exit(2); }
});
