/* Sobre 道: bio, números em carimbos e o caminho (linha do tempo) — usa os ajudantes do comum.js */
(() => {
  "use strict";
  const P = window.P;
  const { D, $, esc, trabalho } = P;

  $("#bio").textContent = D.bio;
  const totalProj = D.projetosFaculdade.length + D.projetosPessoais.length + trabalho.length;
  const totalSkills = D.conhecimentos.reduce((n, g) => n + g.itens.length, 0);
  $("#stats").innerHTML = [
    [totalProj, "projetos"],
    [totalSkills, "tecnologias"],
    [D.certificados.length, "certificados"],
  ].map(([n, t]) => `<div class="hanko"><b data-conta="${n}">0</b><span>${t}</span></div>`).join("");

  // iniciais do carimbo: "Lojas Torra" → LT
  const iniciais = (nome) => nome.split(/\s+/).filter((p) => p.length > 2 || /^[A-Z]/.test(p)).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const passos = [...(D.experiencia || [])];
  const fim = (D.bio.match(/conclusão em ([0-9]{4})/) || [])[1];
  if (D.curso) passos.push({ cargo: D.curso, empresa: D.faculdade || "", periodo: fim ? `conclusão em ${fim}` : "em andamento", itens: [], formacao: true });
  $("#lista-exp").innerHTML = passos.map((e) =>
    `<li class="passo revela${e.formacao ? " formacao" : ""}">
      <span class="carimbo" aria-hidden="true">${esc(e.formacao ? "学" : iniciais(e.empresa))}</span>
      <span class="quando">${esc(e.periodo)}</span>
      <h3>${esc(e.cargo)}${e.empresa ? ` <span class="onde">na ${esc(e.empresa)}</span>` : ""}</h3>
      ${e.itens.length ? `<ul>${e.itens.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    </li>`
  ).join("");

  /* ----- segredo #3: um pincel pinta o ensō em volta do sol e depois ele some pelo mesmo rastro
     (a animação é só CSS); a citação aparece na primeira vez, e dá para pintar de novo quando sumir */
  const sol = $("#sol-sobre");
  sol.addEventListener("click", () => {
    if (sol.classList.contains("enso")) return;                    // ainda pintando ou sumindo
    sol.classList.add("enso");
    if (sol.classList.contains("derrete")) return;
    sol.classList.add("derrete");
    const c = D.citacao || {};
    const caixa = document.createElement("figure");
    caixa.className = "citacao-enso";
    caixa.innerHTML = `<blockquote>${esc(c.texto || "")}</blockquote><figcaption>${esc(c.autor || "")}</figcaption>`;
    // a citação fica dentro da cena, logo abaixo do sol (antes ia para depois da cena e era cortada)
    const vista = sol.closest(".vista") || sol.parentElement;
    const poe = () => {
      const s = sol.getBoundingClientRect(), v = vista.getBoundingClientRect();
      // com espaço à direita do sol, fica ao lado dele (não cobre o título); senão, logo abaixo
      const lado = v.right - s.right > 330;
      caixa.classList.toggle("ao-lado", lado);
      if (lado) {
        caixa.style.setProperty("--cx", `${s.right - v.left + 14}px`);
        caixa.style.setProperty("--cy", `${Math.max(70, s.top - v.top + s.height / 2 - caixa.offsetHeight / 2)}px`);
      } else {
        const meia = Math.min(220, (v.width - 32) / 2), cx = Math.min(v.width - 16 - meia, Math.max(16 + meia, s.left - v.left + s.width / 2));
        caixa.style.setProperty("--cx", `${cx}px`);
        caixa.style.setProperty("--cy", `${Math.max(0, Math.min(v.height - caixa.offsetHeight - 20, s.bottom - v.top + 12))}px`);
      }
    };
    setTimeout(() => { vista.appendChild(caixa); poe(); addEventListener("resize", poe); P.achou("enso"); }, 900);
  });
  sol.addEventListener("animationend", (e) => { if (/^enso-(apaga|some)$/.test(e.animationName)) sol.classList.remove("enso"); });
})();
