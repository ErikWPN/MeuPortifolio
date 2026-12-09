/* Início 鬼: herói, crachá, frases digitadas, abertura (usa os ajudantes do comum.js) */
(() => {
  "use strict";
  const { D, $, esc, dorme, toast, vcard, abreQR, abreTerminal, vigia, ve, poucoMovimento, veioDoNFC } = window.P;

  const curto = D.nomeCurto || D.nome;
  $("#nome").textContent = curto;
  $("#c2-nome").textContent = curto;
  $("#c2-cargo").textContent = D.cargo;
  // foto do crachá (campo foto em dados.js)
  if (D.foto) { const f = new Image(); f.onload = () => { $("#c2-foto").innerHTML = ""; $("#c2-foto").appendChild(f); }; f.alt = ""; f.src = D.foto; }
  $("#local").textContent = [D.curso, D.faculdade, D.cidade].filter(Boolean).join(" · ");

  // frases digitadas
  async function digitaFrases() {
    const el = $("#frase");
    const hero = el.closest("section") || document.body;
    if (!hero.id) hero.id = "inicio";
    vigia.observe(hero);
    for (let i = 0; ; i = (i + 1) % D.frases.length) {
      while (!ve(hero.id)) await dorme(500);     // fora da tela: espera sem mexer no texto
      const f = D.frases[i];
      for (let c = 1; c <= f.length; c++) { el.textContent = f.slice(0, c); await dorme(55); }
      await dorme(1800);
      for (let c = f.length; c >= 0; c--) { el.textContent = f.slice(0, c); await dorme(25); }
      await dorme(300);
    }
  }

  // a abertura (abertura.js) roda sozinha; aqui só dizemos quando e o que fazer no fim
  window.aoFimDaAbertura = () => {
    document.body.classList.remove("carregando");
    sessionStorage.setItem("introVista", "1");
    if (veioDoNFC) toast("conectado via NFC");
  };
  window.deveAbrir = () => !poucoMovimento && (!sessionStorage.getItem("introVista") || veioDoNFC);
  if (!window.deveAbrir()) document.body.classList.remove("carregando");
  digitaFrases();

  $("#btn-contato").addEventListener("click", vcard);
  $("#btn-qr").addEventListener("click", abreQR);
  $("#btn-term").addEventListener("click", abreTerminal);
})();
