/* Sobre 道: bio, números e linha do tempo (usa os ajudantes do comum.js) */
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
  ].map(([n, t]) => `<div class="stat"><b data-conta="${n}">0</b><span>${t}</span></div>`).join("");

  $("#lista-exp").innerHTML = (D.experiencia || []).map((e) =>
    `<li><div class="lambe"><span class="ano">${esc(e.periodo)}</span><h3>${esc(e.cargo)} <span class="empresa">na ${esc(e.empresa)}</span></h3>
      <ul>${e.itens.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></li>`
  ).join("");
})();
