/* Sobre 道: bio, números em carimbos e o caminho (linha do tempo) — usa os ajudantes do comum.js */
(() => {
  "use strict";
  const { D, $, esc, trabalho } = window.P;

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
})();
