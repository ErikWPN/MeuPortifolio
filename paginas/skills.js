/* Skills 技: escudos de perk (homenagem aos jogos de zumbi, desenho nosso), painel e "e também" */
(() => {
  "use strict";
  const P = window.P;
  const { D, $, esc, urlSegura, conta, trabalho } = P;

  const DEV = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/";
  // o que não virou escudo aparece como "e também" embaixo
  const nomes = (D.teclado || []).map((t) => t.nome.toLowerCase());
  const extras = D.conhecimentos.flatMap((g) => g.itens).filter((s) => !nomes.some((n) => s.toLowerCase().includes(n)));
  $("#lista-skills").innerHTML = extras.length
    ? `<div><h2>e também</h2><div class="chips">${extras.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>`
    : "";

  /* ===================================================== ESCUDOS */
  const ICONE = {
    csharp: "csharp/csharp-original", dotnet: "dotnetcore/dotnetcore-original", java: "java/java-original",
    spring: "spring/spring-original", python: "python/python-original", powershell: "powershell/powershell-original",
    js: "javascript/javascript-original", ts: "typescript/typescript-original", react: "react/react-original",
    angular: "angular/angular-original", html: "html5/html5-original", css: "css3/css3-original",
    node: "nodejs/nodejs-original", mysql: "mysql/mysql-original", postgres: "postgresql/postgresql-original",
    mongo: "mongodb/mongodb-original", git: "git/git-original", github: "github/github-original",
    docker: "docker/docker-original", linux: "linux/linux-original", windows: "windows11/windows11-original",
    postman: "postman/postman-original", swagger: "swagger/swagger-original", vscode: "vscode/vscode-original",
  };
  const arsenal = $("#arsenal");
  // tenta a versão de uma cor (-plain); se não existir, a colorida; senão, as letras
  const glifo = (t) => {
    const arq = ICONE[t.logo];
    const txt = esc(t.nome).slice(0, 3);
    return arq
      ? `<img src="${DEV}${arq.replace(/-original$/, "-plain")}.svg" data-original="${DEV}${arq}.svg" data-txt="${txt}" alt="" loading="lazy" onerror="if(this.dataset.original){this.src=this.dataset.original;this.dataset.original=''}else{this.replaceWith(Object.assign(document.createElement('b'),{textContent:this.dataset.txt}))}">`
      : `<b>${txt}</b>`;
  };
  arsenal.innerHTML = (D.teclado || []).map((t, i) => {
    const dia = t.nivel === "dia a dia";
    return `<button type="button" class="escudo ${dia ? "dia" : "dev"}" data-i="${i}" aria-label="${esc(t.nome)}: ${esc(t.nivel)}">
      <span class="brasao">${glifo(t)}</span><span class="nome">${esc(t.nome)}</span></button>`;
  }).join("")
    // o último escudo fica vazio de propósito (segredo da etapa dos easter eggs)
    + `<button type="button" class="escudo vazio" id="escudo-vazio" aria-label="Escudo vazio"><span class="brasao"><b>?</b></span><span class="nome">???</span></button>`;
  const escudos = [...arsenal.querySelectorAll(".escudo:not(.vazio)")];

  /* ----- painel: junta tudo sobre a tecnologia */
  const painel = $("#perk-painel");
  const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const menciona = (texto, nome) => new RegExp(`(^|[^\\w.#])${escRe(nome)}(?![\\w#])`, "i").test(texto);
  // certificados que também valem para um escudo (ex.: o curso de HTML e CSS conta para CSS)
  const CERT_EXTRA = { css: ["html"], spring: ["java"], github: ["git"], mysql: ["dotnet"], swagger: ["dotnet"], postman: ["dotnet"] };
  let aberto = -1;
  function abre(i) {
    if (aberto === i) { fecha(); return; }
    const t = D.teclado[i], b = escudos[i];
    aberto = i;
    escudos.forEach((x, k) => x.classList.toggle("sel", k === i));
    const logosCert = [t.logo, ...(CERT_EXTRA[t.logo] || [])];
    const certs = D.certificados.filter((c) => logosCert.includes(c.logo) || menciona(c.titulo, t.nome));
    const projs = [...D.projetosFaculdade, ...D.projetosPessoais, ...trabalho].filter((p) => (p.tags || []).some((g) => g.toLowerCase() === t.nome.toLowerCase()) || menciona(p.descricao, t.nome));
    const exp = (D.experiencia || []).flatMap((e) => e.itens.filter((x) => menciona(x, t.nome)).map((x) => ({ x, onde: e.empresa })));
    const dia = t.nivel === "dia a dia";
    const bloco = (titulo, n, corpo) => corpo ? `<div class="pp-bloco"><h4>${titulo}${n ? ` <span>${n}</span>` : ""}</h4>${corpo}</div>` : "";
    const img = b.querySelector("img");
    painel.innerHTML = `
      <div class="pp-topo">
        <span class="escudo ${dia ? "dia" : "dev"} mini" aria-hidden="true"><span class="brasao">${img ? `<img src="${img.src}" alt="">` : `<b>${esc(t.nome).slice(0, 3)}</b>`}</span></span>
        <div><h3>${esc(t.nome)}</h3><span class="nivel ${dia ? "dia" : "dev"}">${esc(t.nivel)}</span></div>
        <button type="button" class="pp-fechar" aria-label="Fechar">×</button>
      </div>
      ${t.resumo ? `<p class="pp-resumo">${esc(t.resumo)}</p>` : ""}
      <div class="pp-grade">
        ${bloco("estudei", "", (t.topicos || []).length ? `<div class="chips">${t.topicos.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : "")}
        ${bloco("na prática", "", exp.length ? `<ul>${exp.map((e) => `<li>${esc(e.x)} <em>em ${esc(e.onde)}</em></li>`).join("")}</ul>` : "")}
        ${bloco("certificados", certs.length, certs.length ? `<ul>${certs.map((c) => { const l = urlSegura(c.link); return `<li>${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(c.titulo)}</a>` : esc(c.titulo)} <em>${esc(c.emissor)}, ${esc(c.ano)}</em></li>`; }).join("")}</ul>` : "")}
        ${bloco("projetos", projs.length, projs.length ? `<ul>${projs.map((p) => { const l = p.empresa ? "" : urlSegura(p.repo || p.link); return `<li>${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(p.titulo)}</a>` : esc(p.titulo)} <em>${esc(p.descricao)}</em></li>`; }).join("")}</ul>` : "")}
      </div>`;
    painel.hidden = false;
    painel.classList.remove("abrindo"); void painel.offsetWidth; painel.classList.add("abrindo");
    painel.querySelector(".pp-fechar").addEventListener("click", fecha);
    const r = painel.getBoundingClientRect();
    if (r.top > innerHeight - 120) painel.scrollIntoView({ behavior: "smooth", block: "start" });
    conta(`perk-${t.nome}`, "Abriu escudo de skill");
  }
  function fecha() {
    if (aberto >= 0) escudos[aberto].focus({ preventScroll: true });
    aberto = -1; painel.hidden = true; escudos.forEach((x) => x.classList.remove("sel"));
  }
  arsenal.addEventListener("click", (e) => {
    const b = e.target.closest(".escudo"); if (!b || b.classList.contains("vazio")) return;
    abre(+b.dataset.i);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && aberto >= 0) fecha(); });

  /* ----- segredo #5: 3 toques seguidos no escudo vazio acordam o rostinho rabiscado */
  const vazio = $("#escudo-vazio");
  let toquesVazio = [];
  vazio.addEventListener("click", () => {
    if (vazio.classList.contains("acordou")) return;
    const agora = Date.now();
    toquesVazio = [...toquesVazio.filter((t) => agora - t < 1500), agora];
    vazio.classList.remove("treme"); void vazio.offsetWidth; vazio.classList.add("treme");
    if (toquesVazio.length < 3) return;
    vazio.classList.add("acordou");
    vazio.querySelector(".brasao").innerHTML = '<img src="arte/v5/cactus-cara.webp" alt="">';
    vazio.querySelector(".nome").textContent = "você me achou";
    vazio.setAttribute("aria-label", "Escudo secreto: rostinho rabiscado");
    P.achou("rabisco");
    window.Musica?.jingle();                          // só soa se a música estiver ligada
  });
})();
