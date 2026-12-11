// Gera imagem com o Nano Banana (Gemini) e salva em arquivo.
// A chave vem da variável de ambiente GEMINI_API_KEY (nunca fica no código).
// Uso: node ferramentas/gerar-imagem.mjs <saida.png> <proporção 16:9|9:16|1:1|21:9...> "<prompt>" [modelo]
// Modelo padrão: gemini-3.1-flash-image (Nano Banana 2). Para o Pro: gemini-3-pro-image
import { writeFile, mkdir, readFile, appendFile } from "node:fs/promises";
import { dirname } from "node:path";

const [saida, proporcao = "16:9", prompt, modelo = "gemini-3.1-flash-image"] = process.argv.slice(2);
const chave = process.env.GEMINI_API_KEY;
if (!saida || !prompt) { console.error("uso: gerar-imagem.mjs <saida.png> <proporção> \"<prompt>\" [modelo]"); process.exit(64); }
if (!chave) { console.error("GEMINI_API_KEY não definida"); process.exit(77); }

// trava de gasto: cada imagem vai para ferramentas/gastos.csv; passou do teto, não gera mais
const TETO_USD = Number(process.env.TETO_USD || 3);
const PRECO = { "gemini-3.1-flash-image": 0.067, "gemini-2.5-flash-image": 0.039, "gemini-3-pro-image": 0.134 }; // US$ por imagem 1K (estimativa conservadora)
const REG = new URL("./gastos.csv", import.meta.url);
const gasto = (await readFile(REG, "utf8").catch(() => "")).split("\n").filter(Boolean).reduce((n, l) => n + Number(l.split(";")[2] || 0), 0);
const custo = PRECO[modelo] ?? 0.15;
if (gasto + custo > TETO_USD) { console.error(`teto de US$ ${TETO_USD} atingido (gasto estimado US$ ${gasto.toFixed(2)})`); process.exit(78); }
const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;
const corpo = {
  contents: [{ parts: [{ text: prompt }] }],
  generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: proporcao } },
};

for (let tentativa = 1; tentativa <= 3; tentativa++) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": chave }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 429 || r.status >= 500) { console.error(`tentativa ${tentativa}: HTTP ${r.status}, esperando…`); await new Promise((ok) => setTimeout(ok, 4000 * tentativa)); continue; }
  if (!r.ok) { console.error(`HTTP ${r.status}: ${j.error?.message || "erro"}`); process.exit(69); }
  const partes = j.candidates?.[0]?.content?.parts || [];
  const img = partes.find((p) => p.inlineData?.data);
  if (!img) { console.error("sem imagem na resposta:", j.candidates?.[0]?.finishReason, partes.map((p) => p.text).filter(Boolean).join(" ").slice(0, 300)); process.exit(65); }
  await mkdir(dirname(saida), { recursive: true });
  const buf = Buffer.from(img.inlineData.data, "base64");
  await writeFile(saida, buf);
  await appendFile(REG, `${new Date().toISOString()};${modelo};${custo};${saida}\n`);
  console.log(`gasto estimado até agora: US$ ${(gasto + custo).toFixed(2)} de ${TETO_USD}`);
  console.log(`ok ${saida} (${Math.round(buf.length / 1024)} KB, ${img.inlineData.mimeType})`);
  process.exit(0);
}
console.error("desisti depois de 3 tentativas"); process.exit(75);
