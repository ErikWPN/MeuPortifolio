// Gera temas/v4-temas.css: cada tema do v3 preso ao seu bioma da Descida.
//   :root / body      → #bioma   (as variáveis de cor ficam só dentro do bioma)
//   .topo …, html …   → saem (a página única tem um topo só)
//   body::before      → sai (era a textura fixa de fundo da página inteira)
//   @keyframes x      → @keyframes bioma-x (e as animações que usam x também)
//   qualquer outro    → #bioma <seletor>
// Uso: node ferramentas/prefixa-temas.mjs   (rodar de novo sempre que mexer num tema)
import { readFile, writeFile } from "node:fs/promises";

const MAPA = { sobre: "terra", projetos: "cavernas", skills: "bunker", certificados: "abismo" };
const raiz = new URL("../", import.meta.url);

// divide o CSS em blocos de nível de cima: { cab: "seletor ou @regra", corpo: "..." } (comentários removidos)
function blocos(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = []; let i = 0;
  while (i < css.length) {
    const ab = css.indexOf("{", i); if (ab < 0) break;
    const cab = css.slice(i, ab).trim();
    let n = 1, j = ab + 1;
    while (j < css.length && n) { if (css[j] === "{") n++; else if (css[j] === "}") n--; j++; }
    out.push({ cab, corpo: css.slice(ab + 1, j - 1) });
    i = j;
  }
  return out;
}

function prefixa(sel, b) {
  const s = sel.trim();
  if (!s) return null;
  if (/^(html|\.topo)\b/.test(s)) return null;
  if (/^body::?before\b/.test(s) || /^body::?after\b/.test(s)) return null;
  if (s === ":root") return `#${b}`;
  if (/^body\b/.test(s)) return `#${b}` + s.slice(4);
  return `#${b} ${s}`;
}

function processa(css, b, nomesKf) {
  return blocos(css).map(({ cab, corpo }) => {
    if (/^@keyframes\s+/.test(cab)) { const nome = cab.split(/\s+/)[1]; return `@keyframes ${b}-${nome}{${corpo}}`; }
    if (/^@(media|supports|container)/.test(cab)) return `${cab}{${processa(corpo, b, nomesKf)}}`;
    if (cab.startsWith("@")) return `${cab}{${corpo}}`;
    const sels = cab.split(",").map((x) => prefixa(x, b)).filter(Boolean);
    if (!sels.length) return "";
    // renomeia as animações deste tema
    const c2 = corpo.replace(/(animation(?:-name)?\s*:)([^;]+)/g, (m, p, v) => p + v.replace(/[\w-]+/g, (w) => (nomesKf.has(w) ? `${b}-${w}` : w)));
    return `${sels.join(",")}{${c2.trim()}}`;
  }).filter(Boolean).join("\n");
}

let saida = "/* GERADO por ferramentas/prefixa-temas.mjs a partir de temas/tema-*.css. Não edite aqui. */\n";
for (const [tema, b] of Object.entries(MAPA)) {
  const css = await readFile(new URL(`temas/tema-${tema}.css`, raiz), "utf8");
  const nomesKf = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
  saida += `\n/* ===== ${tema} → #${b} ===== */\n` + processa(css, b, nomesKf) + "\n";
}
await writeFile(new URL("temas/v4-temas.css", raiz), saida);
console.log(`ok temas/v4-temas.css (${Math.round(saida.length / 1024)} KB)`);
