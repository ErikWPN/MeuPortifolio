// Gera a palavra WPN em vetor a partir da fonte Theory Graffiti (demo, uso pessoal).
// O arquivo da fonte NÃO vai para o site: só o desenho das 3 letras.
// Uso: node .dev/gera-wpn.js <pasta-com-node_modules/opentype.js> <arquivo-da-fonte.otf>
const path = require("path");
const fs = require("fs");
const [, , pastaLib, arqFonte] = process.argv;
if (!pastaLib || !arqFonte) { console.error("uso: node gera-wpn.js <pasta-lib> <fonte.otf>"); process.exit(1); }
const opentype = require(path.join(pastaLib, "node_modules", "opentype.js"));

const fonte = opentype.loadSync(arqFonte);
const tam = 200;
const p = fonte.getPath("WPN", 0, 0, tam);
const bb = p.getBoundingBox();
const pad = 6;
// desloca para começar em (pad, pad)
p.commands.forEach((c) => {
  for (const k of ["x", "x1", "x2"]) if (k in c) c[k] = +(c[k] - bb.x1 + pad).toFixed(1);
  for (const k of ["y", "y1", "y2"]) if (k in c) c[k] = +(c[k] - bb.y1 + pad).toFixed(1);
});
const w = Math.ceil(bb.x2 - bb.x1 + pad * 2), h = Math.ceil(bb.y2 - bb.y1 + pad * 2);
const d = p.toPathData(1);

const saida = path.join(__dirname, "..", "img");
fs.writeFileSync(path.join(saida, "wpn.js"),
  `// WPN desenhado a partir da Theory Graffiti (gerado por .dev/gera-wpn.js; não editar à mão)\nwindow.WPN = ${JSON.stringify({ w, h, d })};\n`);
fs.writeFileSync(path.join(saida, "wpn.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="#34e1ff" stroke="#000" stroke-width="6" paint-order="stroke"/></svg>\n`);
console.log("ok", w, h, d.length, "caracteres");
