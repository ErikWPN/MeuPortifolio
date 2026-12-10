/* Certificados 証: salão nórdico, uma pedra rúnica por certificado, agrupadas por ano
   (anel de runas desenhado por nós, nada do símbolo oficial de jogo nenhum) */
(() => {
  "use strict";
  const P = window.P;
  const { D, $, esc, urlSegura } = P;

  /* ===================================================== ANEL DE RUNAS QUEBRADO */
  // runas do futhark antigo em traços retos, numa caixa de 10 x 16
  const RUNAS = [
    "M2 0V16M2 4L8 1M2 8L8 5",          // fehu
    "M2 16V0L8 5V16",                    // uruz
    "M2 0V16M2 4L7 8L2 12",              // thurisaz
    "M2 0V16M2 1L8 5M2 6L8 10",          // ansuz
    "M2 16V0L7 4L2 8L8 16",              // raido
    "M7 1L2 8L7 15",                     // kaunan
    "M1 1L9 15M9 1L1 15",                // gebo
    "M5 0V16M1 1L5 6L9 1",               // algiz
    "M5 0V16M1 5L5 0L9 5",               // tiwaz
    "M1 1V15L9 1V15Z",                   // dagaz
  ];
  const C = 100, GAP0 = -70, GAP1 = -32;            // a rachadura fica no alto, à direita
  const pt = (r, g) => { const a = (g * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)].map((n) => n.toFixed(1)); };
  const arco = (r) => { const [x0, y0] = pt(r, GAP1), [x1, y1] = pt(r, GAP0 + 360); return `<path class="aro" d="M${x0} ${y0}A${r} ${r} 0 1 1 ${x1} ${y1}"/>`; };
  const passos = 18, abertura = 360 - (GAP1 - GAP0);
  let runas = "";
  for (let k = 0; k < passos; k++) {
    const g = GAP1 + 8 + (k * (abertura - 16)) / (passos - 1);
    const [x, y] = pt(82, g);
    // cada runa tem um alvo redondo (maior que o traço) para dar para tocar no celular
    runas += `<g class="runa-g" data-r="${k % RUNAS.length}" transform="translate(${x} ${y}) rotate(${(g + 90).toFixed(1)})"><circle class="alvo" r="10"/><path class="runa" d="${RUNAS[k % RUNAS.length]}" transform="translate(-5 -8)"/></g>`;
  }
  // as duas pontas da rachadura
  const racha = (g, s) => { const [a, b] = pt(94, g), [c, d] = pt(86, g + s * 4), [e, f] = pt(78, g - s * 2), [h, i] = pt(70, g + s * 3); return `<path class="racha" d="M${a} ${b}L${c} ${d}L${e} ${f}L${h} ${i}"/>`; };
  $("#anel-runas").innerHTML = `<g>${arco(94)}${arco(70)}<circle class="inteiro" cx="100" cy="100" r="94"/><circle class="inteiro" cx="100" cy="100" r="70"/>${runas}${racha(GAP1, -1)}${racha(GAP0, 1)}</g>`;

  /* ----- segredo #6: tocar no anel as runas da pedra-guia, na ordem, fecha a rachadura */
  const ORDEM = [6, 7, 8];                           // gebo, algiz, tiwaz
  const anel = $("#anel-runas");
  let passo = 0;
  anel.addEventListener("click", (e) => {
    const g = e.target.closest(".runa-g"); if (!g || anel.classList.contains("fechado")) return;
    const r = +g.dataset.r;
    if (r === ORDEM[passo]) {
      passo++;
      anel.querySelectorAll(`.runa-g[data-r="${r}"]`).forEach((x) => x.classList.add("acesa"));
      if (passo === ORDEM.length) { anel.classList.add("fechado"); P.achou("runas"); }
    } else {
      passo = r === ORDEM[0] ? 1 : 0;
      anel.querySelectorAll(".acesa").forEach((x) => x.classList.remove("acesa"));
      if (passo) anel.querySelectorAll(`.runa-g[data-r="${r}"]`).forEach((x) => x.classList.add("acesa"));
      anel.classList.remove("errou"); void anel.getBBox(); anel.classList.add("errou");
    }
  });

  /* ===================================================== PEDRAS */
  const DEV = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/";
  const LOGOS = {
    java: ["java/java-plain", "Java"], powershell: ["powershell/powershell-plain", "PowerShell"],
    react: ["react/react-original", "React"], html: ["html5/html5-plain", "HTML"], css: ["css3/css3-plain", "CSS"],
    js: ["javascript/javascript-plain", "JavaScript"], dotnet: ["dotnetcore/dotnetcore-plain", ".NET"],
    csharp: ["csharp/csharp-plain", "C#"], python: ["python/python-plain", "Python"],
    sql: ["azuresqldatabase/azuresqldatabase-original", "SQL"], git: ["git/git-plain", "Git"], linux: ["linux/linux-plain", "Linux"],
  };
  const SVG = {
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18M5 7.5h14M5 16.5h14"/></svg>',
    evento: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3M8.5 20h7l-1-3h-5z"/></svg>',
  };
  const NOME_SVG = { web: "Web", evento: "Evento" };
  const entalhe = (logo) => {
    const lg = LOGOS[logo];
    if (!lg) return { nome: NOME_SVG[logo] || "Web", html: SVG[logo] || SVG.web };
    return { nome: lg[1], html: `<img src="${DEV}${lg[0]}.svg" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${esc(lg[1]).slice(0, 3)}'}))">` };
  };

  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const quando = (ano) => { const [m, a] = String(ano).split("/"); return { ano: +a || 0, mes: MESES.indexOf(m) }; };
  const certs = D.certificados.map((c) => ({ ...c, data: c.ano, ...quando(c.ano) })).sort((a, b) => b.ano - a.ano || b.mes - a.mes);
  const anos = [...new Set(certs.map((c) => c.ano))];

  $("#saloes").innerHTML = anos.map((ano) => {
    const doAno = certs.filter((c) => c.ano === ano);
    return `<section class="salao">
      <h2 class="ano">${ano || "sem data"} <span>${doAno.length} ${doAno.length === 1 ? "certificado" : "certificados"}</span></h2>
      <div class="pedras">${doAno.map((c) => {
        const e = entalhe(c.logo), l = urlSegura(c.link);
        return `<article class="pedra">
          <div class="entalhe" title="${esc(e.nome)}">${e.html}</div>
          <h3>${esc(c.titulo)}</h3>
          <p>${esc(c.emissor)}, ${esc(c.data)}</p>
          ${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">Ver credencial<span class="sr"> de ${esc(c.titulo)}</span></a>` : ""}
        </article>`;
      }).join("")}</div>
    </section>`;
  }).join("");

  const escolas = new Set(certs.map((c) => c.emissor)).size;
  const desde = anos.filter(Boolean).at(-1);
  // a pista: a pedra-guia no fim do salão
  const runaSvg = (i) => `<svg viewBox="-1 -1 12 18" aria-hidden="true"><path d="${RUNAS[i]}"/></svg>`;
  $("#saloes").insertAdjacentHTML("beforeend", `<p class="pedra-guia">${ORDEM.map(runaSvg).join("")}<span>a ordem certa fecha o anel</span></p>`);
  $("#cert-resumo").textContent = `${certs.length} certificados de ${escolas} instituições${desde ? `, de ${desde} até hoje` : ""}. Cada pedra leva à credencial.`;
})();
