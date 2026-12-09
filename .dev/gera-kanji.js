// Baixa a fonte Yuji Syuku (OFL) recortada só com os caracteres usados no site.
// Rodar de novo quando aparecer kanji/katakana novo:  node .dev/gera-kanji.js
// (acrescente os caracteres na constante abaixo)
const CARACTERES = "鬼道魂技証裏エリック滅ゴ学";

const fs = require("fs"), path = require("path");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
(async () => {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Yuji+Syuku&text=${encodeURIComponent(CARACTERES)}`, { headers: { "User-Agent": UA } })).text();
  const url = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!url) throw new Error("não achei a fonte na resposta do Google Fonts");
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  const destino = path.join(__dirname, "..", "fontes", "yuji-syuku-kanji.woff2");
  fs.writeFileSync(destino, buf);
  console.log(`ok: ${destino} (${(buf.length / 1024).toFixed(1)} KB)`);
})();
