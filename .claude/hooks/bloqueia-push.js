// PreToolUse (Bash/PowerShell): o push é sempre do Erik; o Claude só faz commit local
let s = "";
process.stdin.on("data", (d) => (s += d)).on("end", () => {
  const cmd = (JSON.parse(s || "{}").tool_input || {}).command || "";
  if (/\bgit(\s+-\S+(\s+[^\s-]\S*)?)*\s+push\b/.test(cmd)) {
    console.error("git push bloqueado neste projeto: o Erik sobe ele mesmo. Faça só o commit local e passe o comando para ele.");
    process.exit(2);
  }
});
