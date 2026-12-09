(() => {
  "use strict";
  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const veioDoNFC = new URLSearchParams(location.search).has("nfc");
  const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const urlSite = (D.contato.site || (location.origin + location.pathname)).trim();
  window.urlSite = urlSite;
  // carregador único do gerador de QR (o crachá 3D usa o mesmo)
  let qrPromessa = null;
  window.carregaQR = () => qrPromessa || (qrPromessa = window.qrcode ? Promise.resolve() : new Promise((ok, erro) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
    s.onload = ok; s.onerror = () => { qrPromessa = null; erro(new Error("QR indisponível")); };
    document.head.appendChild(s);
  }));
  // enfeites automáticos (teclado digitando, carrossel, frases) só andam quando estão na tela
  const naTela = {};
  const vigia = new IntersectionObserver((ents) => ents.forEach((e) => { naTela[e.target.id] = e.isIntersecting; }));
  const ve = (id) => naTela[id] && !document.hidden;

  const curto = D.nomeCurto || D.nome;
  const formacao = [D.curso, D.faculdade].filter(Boolean).join(" · ");
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const urlSegura = (u) => /^(https?:|mailto:|tel:)/i.test(u || "") ? u : "";

  /* ===================================================== CONTEÚDO */
  document.title = `${D.nome} · portfólio`;
  $("#nome").textContent = curto;
  $("#c2-nome").textContent = curto;
  $("#c2-cargo").textContent = D.cargo;
  // WPN desenhado (img/wpn.js) em todos os lugares marcados
  if (window.WPN) document.querySelectorAll(".wpn-svg").forEach((s) => {
    s.setAttribute("viewBox", `0 0 ${WPN.w} ${WPN.h}`);
    s.innerHTML = `<path d="${WPN.d}"/>`;
  });
  // foto do crachá (campo foto em dados.js)
  if (D.foto) { const f = new Image(); f.onload = () => { $("#c2-foto").innerHTML = ""; $("#c2-foto").appendChild(f); }; f.alt = ""; f.src = D.foto; }
  $("#local").textContent = [D.curso, D.faculdade, D.cidade].filter(Boolean).join(" · ");
  $("#bio").textContent = D.bio;
  $("#ano").textContent = `© ${new Date().getFullYear()} ${D.nome}`;

  const trabalho = D.projetosTrabalho || [];
  const totalProj = D.projetosFaculdade.length + D.projetosPessoais.length + trabalho.length;
  const totalSkills = D.conhecimentos.reduce((n, g) => n + g.itens.length, 0);
  $("#stats").innerHTML = [
    [totalProj, "projetos"],
    [totalSkills, "tecnologias"],
    [D.certificados.length, "certificados"],
  ].map(([n, t]) => `<div class="stat"><b data-conta="${n}">0</b><span>${t}</span></div>`).join("");

  function cards(lista, deTrabalho = false) {
    const html = lista.map((p, i) => {
      const link = deTrabalho ? "" : urlSegura(p.link), repo = deTrabalho ? "" : urlSegura(p.repo);
      const alvo = link || repo;
      const cta = deTrabalho ? "" : alvo
        ? `<a class="cta btn violeta" href="${esc(alvo)}" target="_blank" rel="noopener">${link ? "Abrir projeto" : "Ver código"}</a>`
        : `<span class="cta vazio">em breve</span>`;
      return `<article class="card" style="animation-delay:${i * 70}ms">
        <div class="pasta">${p.empresa ? `<span class="empresa-tag">${esc(p.empresa)}</span>` : ""}${p.status ? `<span class="status-tag">${esc(p.status)}</span>` : ""}</div>
        <div class="links">
          ${repo ? `<a href="${esc(repo)}" target="_blank" rel="noopener" title="Código">&lt;/&gt;</a>` : ""}
          ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener" title="Abrir">↗</a>` : ""}
        </div>
        <h3>${esc(p.titulo)}</h3>
        <p>${esc(p.descricao)}</p>
        <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        ${cta}
      </article>`;
    }).join("");
    $("#cards").innerHTML = html;
  }
  cards(D.projetosFaculdade);
  document.querySelectorAll(".aba").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach((x) => x.classList.toggle("ativa", x === b));
    const aba = b.dataset.aba;
    cards(aba === "faculdade" ? D.projetosFaculdade : aba === "pessoais" ? D.projetosPessoais : trabalho, aba === "trabalho");
  }));

  // o que não virou tecla aparece como "e também" embaixo do teclado
  const nomesTeclas = (D.teclado || []).map((t) => t.nome.toLowerCase());
  const extras = D.conhecimentos.flatMap((g) => g.itens).filter((s) => !nomesTeclas.some((n) => s.toLowerCase().includes(n)));
  $("#lista-skills").innerHTML = extras.length
    ? `<div><h3>e também</h3><div class="chips">${extras.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>`
    : "";

  $("#lista-exp").innerHTML = (D.experiencia || []).map((e) =>
    `<li><div class="lambe"><span class="ano">${esc(e.periodo)}</span><h3>${esc(e.cargo)} <span class="empresa">na ${esc(e.empresa)}</span></h3>
      <ul>${e.itens.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></li>`
  ).join("");

  /* ----- certificados em carrossel, cada um com a logo da tecnologia */
  const DEV = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/";
  const LOGOS = {
    java:       { src: DEV + "java/java-original.svg",             hue: 15,  nome: "Java" },
    powershell: { src: DEV + "powershell/powershell-original.svg", hue: 210, nome: "PowerShell" },
    react:      { src: DEV + "react/react-original.svg",           hue: 190, nome: "React" },
    html:       { src: DEV + "html5/html5-original.svg",           hue: 18,  nome: "HTML" },
    css:        { src: DEV + "css3/css3-original.svg",             hue: 215, nome: "CSS" },
    js:         { src: DEV + "javascript/javascript-original.svg", hue: 50,  nome: "JavaScript" },
    dotnet:     { src: DEV + "dotnetcore/dotnetcore-original.svg", hue: 265, nome: ".NET" },
    csharp:     { src: DEV + "csharp/csharp-original.svg",         hue: 275, nome: "C#" },
    python:     { src: DEV + "python/python-original.svg",         hue: 210, nome: "Python" },
    sql:        { src: DEV + "azuresqldatabase/azuresqldatabase-original.svg", hue: 205, nome: "SQL" },
    git:        { src: DEV + "git/git-original.svg",               hue: 12,  nome: "Git" },
    linux:      { src: DEV + "linux/linux-original.svg",           hue: 45,  nome: "Linux" },
    web:        { svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18M5 7.5h14M5 16.5h14"/></svg>', hue: 165, nome: "Web" },
    evento:     { svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3M8.5 20h7l-1-3h-5z"/></svg>', hue: 45, nome: "Evento" },
  };

  /* ===================================================== TECLADO 3D */
  const TEC = {
    csharp: "csharp/csharp-original", dotnet: "dotnetcore/dotnetcore-original", java: "java/java-original",
    spring: "spring/spring-original", python: "python/python-original", powershell: "powershell/powershell-original",
    js: "javascript/javascript-original", ts: "typescript/typescript-original", react: "react/react-original",
    angular: "angular/angular-original", html: "html5/html5-original", css: "css3/css3-original",
    node: "nodejs/nodejs-original", mysql: "mysql/mysql-original", postgres: "postgresql/postgresql-original",
    mongo: "mongodb/mongodb-original", git: "git/git-original", github: "github/github-original",
    docker: "docker/docker-original", linux: "linux/linux-original", windows: "windows11/windows11-original",
    postman: "postman/postman-original", swagger: "swagger/swagger-original", vscode: "vscode/vscode-original",
  };
  const teclado = $("#teclado"), tecNome = $("#tec-nome"), tecNivel = $("#tec-nivel");
  teclado.innerHTML = (D.teclado || []).map((t, i) => {
    const arq = TEC[t.logo] || "";
    const dia = t.nivel === "dia a dia";
    const glifo = arq
      // tenta a versão monocromática (letras vazadas); se não existir, a colorida; senão, as letras
      ? `<img src="${DEV}${arq.replace(/-original$/, "-plain")}.svg" data-original="${DEV}${arq}.svg" data-txt="${esc(t.nome).slice(0, 3)}" alt="" loading="lazy" onerror="if(this.dataset.original){this.src=this.dataset.original;this.dataset.original=''}else{this.replaceWith(Object.assign(document.createElement('b'),{textContent:this.dataset.txt}))}">`
      : `<b>${esc(t.nome).slice(0, 3)}</b>`;
    return `<button type="button" class="tecla c${i % 6} ${dia ? "dia" : "dev"}" data-i="${i}" aria-label="${esc(t.nome)}: ${esc(t.nivel)}">${glifo}<i class="led"></i></button>`;
  }).join("");
  const teclas = [...teclado.children];
  let tecMexendo = 0;
  function aperta(i, mostrar = true) {
    const b = teclas[i], t = D.teclado[i]; if (!b) return;
    b.classList.add("on");
    if (mostrar) {
      tecNome.textContent = t.nome;
      tecNivel.textContent = t.nivel; tecNivel.className = "tec-nivel " + (t.nivel === "dia a dia" ? "dia" : "dev");
    }
  }
  const solta = (i) => teclas[i]?.classList.remove("on");
  teclado.addEventListener("pointerover", (e) => { const b = e.target.closest(".tecla"); if (b && e.pointerType === "mouse") { tecMexendo = Date.now(); aperta(+b.dataset.i); } });
  teclado.addEventListener("pointerout", (e) => { const b = e.target.closest(".tecla"); if (b && e.pointerType === "mouse") solta(+b.dataset.i); });
  teclado.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".tecla"); if (!b) return;
    tecMexendo = Date.now(); aperta(+b.dataset.i);
    if (e.pointerType !== "mouse") setTimeout(() => solta(+b.dataset.i), 260);
  });
  /* ----- painel embaixo do teclado: junta tudo sobre a tecnologia */
  const painel = $("#tec-painel");
  const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const menciona = (texto, nome) => new RegExp(`(^|[^\\w.#])${escRe(nome)}(?![\\w#])`, "i").test(texto);
  // certificados que também valem para uma tecla (ex.: o curso de HTML e CSS conta para CSS)
  const CERT_EXTRA = { css: ["html"], spring: ["java"], github: ["git"], mysql: ["dotnet"], swagger: ["dotnet"], postman: ["dotnet"] };
  let tecAberta = -1;
  function abrePainel(i) {
    const t = D.teclado[i], b = teclas[i];
    if (tecAberta === i) { fechaPainel(); return; }
    tecAberta = i;
    teclas.forEach((x, k) => x.classList.toggle("sel", k === i));
    const logosCert = [t.logo, ...(CERT_EXTRA[t.logo] || [])];
    const certs = D.certificados.filter((c) => logosCert.includes(c.logo) || menciona(c.titulo, t.nome));
    const projs = [...D.projetosFaculdade, ...D.projetosPessoais, ...trabalho].filter((p) => (p.tags || []).some((g) => g.toLowerCase() === t.nome.toLowerCase()) || menciona(p.descricao, t.nome));
    const exp = (D.experiencia || []).flatMap((e) => e.itens.filter((x) => menciona(x, t.nome)).map((x) => ({ x, onde: e.empresa })));
    const dia = t.nivel === "dia a dia";
    const bloco = (titulo, n, corpo) => corpo ? `<div class="tp-bloco"><h4>${titulo}${n ? ` <span>${n}</span>` : ""}</h4>${corpo}</div>` : "";
    painel.innerHTML = `
      <div class="tp-topo">
        <span class="tp-icone">${b.querySelector("img") ? `<img src="${b.querySelector("img").src}" alt="">` : `<b>${esc(t.nome).slice(0, 3)}</b>`}</span>
        <div><h3>${esc(t.nome)}</h3><span class="tec-nivel ${dia ? "dia" : "dev"}">${esc(t.nivel)}</span></div>
        <button type="button" class="tp-fechar" aria-label="Fechar">×</button>
      </div>
      ${t.resumo ? `<p class="tp-resumo">${esc(t.resumo)}</p>` : ""}
      <div class="tp-grade">
        ${bloco("estudei", "", (t.topicos || []).length ? `<div class="chips">${t.topicos.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : "")}
        ${bloco("na prática", "", exp.length ? `<ul>${exp.map((e) => `<li>${esc(e.x)} <em>@ ${esc(e.onde)}</em></li>`).join("")}</ul>` : "")}
        ${bloco("certificados", certs.length, certs.length ? `<ul>${certs.map((c) => { const l = urlSegura(c.link); return `<li>${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(c.titulo)} ↗</a>` : esc(c.titulo)} <em>${esc(c.emissor)} · ${esc(c.ano)}</em></li>`; }).join("")}</ul>` : "")}
        ${bloco("projetos", projs.length, projs.length ? `<ul>${projs.map((p) => { const l = p.empresa ? "" : urlSegura(p.repo || p.link); return `<li>${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(p.titulo)} ↗</a>` : esc(p.titulo)} <em>${esc(p.descricao)}</em></li>`; }).join("")}</ul>` : "")}
      </div>`;
    painel.hidden = false;
    painel.classList.remove("abrindo"); void painel.offsetWidth; painel.classList.add("abrindo");
    painel.querySelector(".tp-fechar").addEventListener("click", fechaPainel);
    const r = painel.getBoundingClientRect();
    if (r.top > innerHeight - 120) painel.scrollIntoView({ behavior: "smooth", block: "start" });
    conta(`tecla-${t.nome}`, "Abriu painel do teclado");
  }
  function fechaPainel() {
    tecAberta = -1; painel.hidden = true; teclas.forEach((x) => x.classList.remove("sel"));
  }
  teclado.addEventListener("click", (e) => { const b = e.target.closest(".tecla"); if (b) abrePainel(+b.dataset.i); });
  // inclina o teclado acompanhando o mouse
  const cena = $(".tec-cena");
  let rafTec = 0, tecX = 0;
  cena.addEventListener("pointermove", (e) => {
    tecX = e.clientX;
    if (rafTec) return;
    rafTec = requestAnimationFrame(() => {
      rafTec = 0;
      const r = cena.getBoundingClientRect();
      cena.style.setProperty("--ty", `${((tecX - r.left) / r.width - .5) * 10}deg`);
    });
  });
  cena.addEventListener("pointerleave", () => cena.style.setProperty("--ty", "0deg"));
  // quando ninguém mexe, o teclado "digita" sozinho
  vigia.observe($("#skills"));
  if (!poucoMovimento) setInterval(() => {
    if (!ve("skills") || Date.now() - tecMexendo < 4000 || !teclas.length) return;
    const i = (Math.random() * teclas.length) | 0;
    aperta(i, Math.random() < .35); setTimeout(() => solta(i), 180);
  }, 420);

  const trilho = $("#car-trilho");
  trilho.innerHTML = D.certificados.map((c, i) => {
    const lg = LOGOS[c.logo] || LOGOS.web, l = urlSegura(c.link);
    const img = lg.src
      ? `<img src="${lg.src}" alt="${esc(lg.nome)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${esc(lg.nome)}'}))">`
      : lg.svg;
    return `<article class="cert" style="--hue:${lg.hue}" data-i="${i}">
      <div class="cert-logo">${img}</div>
      <div class="cert-corpo">
        <span class="cert-tec">${esc(lg.nome)}</span>
        <h3>${esc(c.titulo)}</h3>
        <p>${esc(c.emissor)}, ${esc(c.ano)}</p>
        ${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">Ver credencial</a>` : ""}
      </div>
    </article>`;
  }).join("");
  $("#car-pontos").innerHTML = D.certificados.map((_, i) => `<button type="button" aria-label="Certificado ${i + 1}" data-i="${i}"></button>`).join("");
  const slides = [...trilho.children], pontos = [...$("#car-pontos").children];
  let atual = 0;
  function irPara(i) {
    atual = (i + slides.length) % slides.length;
    const s = slides[atual];
    trilho.scrollTo({ left: s.offsetLeft - (trilho.clientWidth - s.clientWidth) / 2, behavior: "smooth" });
  }
  // o slide mais perto do centro vira o "ativo" (fica maior e aceso)
  let rafCar = 0;
  function marcaAtivo() {
    rafCar = 0;
    const meio = trilho.scrollLeft + trilho.clientWidth / 2;
    let melhor = 0, dist = Infinity;
    slides.forEach((s, k) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - meio); if (d < dist) { dist = d; melhor = k; } });
    atual = melhor;
    slides.forEach((s, k) => s.classList.toggle("ativo", k === atual));
    pontos.forEach((p, k) => p.classList.toggle("ativo", k === atual));
  }
  trilho.addEventListener("scroll", () => { if (!rafCar) rafCar = requestAnimationFrame(marcaAtivo); }, { passive: true });
  addEventListener("resize", marcaAtivo);
  requestAnimationFrame(marcaAtivo);
  $("#car-esq").addEventListener("click", () => irPara(atual - 1));
  $("#car-dir").addEventListener("click", () => irPara(atual + 1));
  $("#car-pontos").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) irPara(+b.dataset.i); });
  trilho.addEventListener("click", (e) => { const s = e.target.closest(".cert"); if (s && !e.target.closest("a") && +s.dataset.i !== atual) irPara(+s.dataset.i); });
  // passa sozinho a cada 4 s, e para quando a pessoa mexe
  vigia.observe($("#carrossel"));
  let autoCar = setInterval(() => { if (ve("carrossel")) irPara(atual + 1); }, 4000);
  const paraAuto = () => { clearInterval(autoCar); autoCar = null; };
  ["pointerdown", "wheel", "touchstart"].forEach((ev) => trilho.addEventListener(ev, paraAuto, { passive: true }));
  $("#carrossel").addEventListener("click", paraAuto);
  if (poucoMovimento) paraAuto();

  $("#lista-redes").innerHTML = D.redes.map((r) => {
    const u = urlSegura(r.url);
    const mostra = u.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/, "").replace(/\/$/, "");
    return `<a class="rede" href="${esc(u)}" target="_blank" rel="noopener"><span class="ic">${esc(r.icone)}</span><span>${esc(r.nome)}<small>${esc(mostra)}</small></span></a>`;
  }).join("");

  /* ===================================================== EFEITOS */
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
  const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

  // revelar ao rolar + contadores
  const obs = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("visivel");
    e.target.querySelectorAll("[data-conta]").forEach((b) => {
      const alvo = +b.dataset.conta, ini = performance.now();
      (function f(t) { const p = Math.min(1, (t - ini) / 1200); b.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(ini);
    });
    obs.unobserve(e.target);
  }), { threshold: 0.15 });
  document.querySelectorAll(".revela").forEach((s) => obs.observe(s));

  /* ===================================================== ABERTURA (abertura.js) */
  // a abertura roda sozinha; aqui só dizemos o que fazer quando ela termina
  window.aoFimDaAbertura = () => {
    document.body.classList.remove("carregando");
    sessionStorage.setItem("introVista", "1");
    if (veioDoNFC) toast("conectado via NFC");
  };
  window.deveAbrir = () => !poucoMovimento && (!sessionStorage.getItem("introVista") || veioDoNFC);
  if (!window.deveAbrir()) document.body.classList.remove("carregando");
  const rodaIntro = () => window.Abertura ? window.Abertura.roda(true) : null;
  digitaFrases();

  /* ===================================================== MENU 9 PONTOS */
  const IC = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    pasta: '<path d="M3 6.5h6l2 2.5h10v10.5H3z"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    medalha: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    term: '<path d="M4 6l6 6-6 6M12 18h8"/>',
    qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18v2M18 14h2"/>',
    add: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-6 7-6s7 2 7 6M19 7v6M16 10h6"/>',
  };
  const vai = (sel) => () => document.querySelector(sel).scrollIntoView({ behavior: "smooth" });
  const itens9 = [
    ["user", "sobre", vai("#sobre")], ["pasta", "projetos", vai("#projetos")], ["code", "skills", vai("#skills")],
    ["medalha", "certificados", vai("#certificados")], ["x", "fechar", null], ["chat", "contato", vai("#contato")],
    ["term", "terminal", () => abreTerminal()], ["qr", "QR code", () => abreQR()], ["add", "salvar contato", () => vcard()],
  ];
  const menu9 = $("#menu9"), grade9 = $("#menu9-grade");
  grade9.innerHTML = itens9.map(([ic, nome], i) => {
    const x = (i % 3) - 1, y = Math.floor(i / 3) - 1;
    return `<button type="button" class="${ic === "x" ? "centro" : ""}" style="--x:${x};--y:${y};--i:${i}" aria-label="${nome}" data-i="${i}"><svg viewBox="0 0 24 24">${IC[ic]}</svg></button>`;
  }).join("");
  const dica = document.createElement("span"); dica.className = "dica"; menu9.appendChild(dica);
  function menu9Abre(sim) { menu9.classList.toggle("aberto", sim); menu9.setAttribute("aria-expanded", sim); if (!sim) dica.classList.remove("on"); }
  menu9.addEventListener("click", (e) => {
    if (!menu9.classList.contains("aberto")) { menu9Abre(true); return; }
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const [, nome, acao] = itens9[+b.dataset.i];
    menu9Abre(false);
    if (acao) { acao(); conta(`menu-${nome}`, "Menu 9 pontos"); }
  });
  grade9.addEventListener("pointerover", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b || !menu9.classList.contains("aberto")) return;
    dica.textContent = itens9[+b.dataset.i][1]; dica.classList.add("on");
  });
  document.addEventListener("click", (e) => { if (!menu9.contains(e.target)) menu9Abre(false); });

  /* ===================================================== TOAST */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); }

  /* ===================================================== vCARD */
  function vcard() {
    const partes = D.nome.trim().split(/\s+/);
    const nome = partes.shift(), sobrenome = partes.join(" ");
    const v = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const linhas = [
      "BEGIN:VCARD", "VERSION:3.0",
      `N:${v(sobrenome)};${v(nome)};;;`, `FN:${v(D.nome)}`,
      `TITLE:${v(D.cargo)}`,
      D.contato.telefone && `TEL;TYPE=CELL:${D.contato.telefone.replace(/[^\d+]/g, "")}`,
      D.contato.email && `EMAIL;TYPE=INTERNET:${D.contato.email}`,
      `URL:${urlSite}`,
      ...D.redes.filter((r) => /^https?:/.test(r.url)).map((r) => `X-SOCIALPROFILE;TYPE=${v(r.nome.toLowerCase())}:${r.url}`),
      `NOTE:${v(formacao)}`,
      "END:VCARD",
    ].filter(Boolean);
    const blob = new Blob([linhas.join("\r\n")], { type: "text/vcard;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${D.nome.replace(/\s+/g, "_")}.vcf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Contato salvo"); conta("salvou-contato", "Salvou contato");
  }
  $("#btn-contato").addEventListener("click", vcard);

  /* ===================================================== QR */
  let qrCarregado = false;
  function abreQR() {
    abre("#modal-qr");
    $("#qr-url").textContent = urlSite;
    if (qrCarregado) return;
    $("#qr").textContent = "gerando…";
    window.carregaQR().then(() => {
      const q = window.qrcode(0, "M"); q.addData(urlSite); q.make();
      $("#qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      qrCarregado = true;
    }, () => { $("#qr").textContent = "sem internet para gerar o QR"; });
  }
  $("#btn-qr").addEventListener("click", abreQR);
  $("#btn-share").addEventListener("click", async () => {
    if (navigator.share) { try { await navigator.share({ title: D.nome, url: urlSite }); } catch {} }
    else { await navigator.clipboard?.writeText(urlSite); toast("Link copiado"); }
  });

  /* ===================================================== MODAIS */
  function abre(sel) { $(sel).hidden = false; document.body.classList.add("travado"); }
  function fecha(m) { m.hidden = true; if (!document.querySelector(".modal:not([hidden])")) document.body.classList.remove("travado"); }
  document.querySelectorAll(".modal").forEach((m) => {
    m.addEventListener("click", (e) => { if (e.target === m || e.target.hasAttribute("data-fecha")) fecha(m); });
  });

  /* ===================================================== TERMINAL */
  const corpo = $("#term-corpo"), inp = $("#term-in");
  const prompt = `${D.usuario}@portfolio:~$`;
  $("#term-prompt").textContent = prompt;
  $("#term-titulo").textContent = `${D.usuario}@portfolio — bash`;
  const hist = []; let hi = 0, termIniciado = false;

  const out = (html, cls = "") => { const d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; corpo.appendChild(d); corpo.scrollTop = corpo.scrollHeight; };
  const lista = (arr) => arr.map((p) => `  <span class="ok">▸</span> ${esc(p.titulo)} <span class="fraco">[${esc((p.tags || []).join(", "))}]</span>${urlSegura(p.repo || p.link) ? ` <a href="${esc(p.repo || p.link)}" target="_blank" rel="noopener">↗</a>` : ""}`).join("\n");

  const cmds = {
    help: () => out(`comandos disponíveis:
  <span class="ok">sobre</span>        quem sou eu
  <span class="ok">experiencia</span>  onde trabalhei
  <span class="ok">projetos</span>     todos os projetos
  <span class="ok">faculdade</span>    projetos da faculdade
  <span class="ok">pessoais</span>     projetos pessoais
  <span class="ok">trabalho</span>     projetos nas empresas
  <span class="ok">skills</span>       conhecimentos
  <span class="ok">certificados</span> certificados
  <span class="ok">redes</span>        redes sociais
  <span class="ok">contato</span>      salvar meu contato (vCard)
  <span class="ok">qr</span>           mostrar QR code
  <span class="ok">intro</span>        rever a introdução
  <span class="ok">matrix</span>       ...
  <span class="ok">clear</span>        limpar  ·  <span class="ok">exit</span> sair`),
    whoami: () => out(`${esc(D.nome)} — ${esc(D.cargo)}`, "info"),
    sobre: () => out(`<span class="info">${esc(D.nome)}</span>\n${esc(D.cargo)} · ${esc(formacao)}\n📍 ${esc(D.cidade)}\n\n${esc(D.bio)}`),
    projetos: () => { cmds.faculdade(); cmds.pessoais(); cmds.trabalho(); },
    trabalho: () => out(`<span class="info">~/projetos/trabalho</span>
${trabalho.map((p) => `  <span class="ok">▸</span> ${esc(p.titulo)} <span class="fraco">@ ${esc(p.empresa)}</span>`).join("\n")}`),
    experiencia: () => out((D.experiencia || []).map((e) => `<span class="info">${esc(e.cargo)} @ ${esc(e.empresa)}</span> <span class="fraco">(${esc(e.periodo)})</span>
${e.itens.map((t) => "  ▸ " + esc(t)).join("\n")}`).join("\n\n")),
    faculdade: () => out(`<span class="info">~/projetos/faculdade</span>\n${lista(D.projetosFaculdade)}`),
    pessoais: () => out(`<span class="info">~/projetos/pessoais</span>\n${lista(D.projetosPessoais)}`),
    skills: () => out(D.conhecimentos.map((g) => `<span class="info">${esc(g.grupo)}</span>\n  ${g.itens.map(esc).join("  ·  ")}`).join("\n")),
    certificados: () => out(D.certificados.map((c) => `  <span class="ok">✔</span> ${esc(c.ano)}  ${esc(c.titulo)} <span class="fraco">— ${esc(c.emissor)}</span>`).join("\n")),
    redes: () => out(D.redes.map((r) => `  ${esc(r.nome.padEnd(10))} <a href="${esc(urlSegura(r.url))}" target="_blank" rel="noopener">${esc(r.url.replace(/^(https?:\/\/(www\.)?|mailto:)/, ""))}</a>`).join("\n")),
    contato: () => { out("gerando vCard…", "ok"); vcard(); },
    qr: () => { fecha($("#modal-term")); abreQR(); },
    intro: () => { fecha($("#modal-term")); rodaIntro(); },
    matrix: () => { out("wake up, neo…", "ok"); matrix(); },
    clear: () => { corpo.innerHTML = ""; },
    exit: () => fecha($("#modal-term")),
    sudo: () => out("permissão negada: este incidente será reportado 🚨", "erro"),
    ls: () => out("sobre.txt  projetos/  skills.json  certificados/  contato.vcf", "info"),
    date: () => out(new Date().toLocaleString("pt-BR")),
    ping: () => out("PING portfolio: 64 bytes, tempo=0.42ms — tô aqui 👋", "ok"),
  };
  const apelidos = { ajuda: "help", "?": "help", cls: "clear", sair: "exit", quit: "exit", about: "sobre", exp: "experiencia", "experiência": "experiencia", certs: "certificados", social: "redes", vcard: "contato", "cat sobre.txt": "sobre", "ls projetos": "projetos", "cd projetos": "projetos" };

  function executa(linha) {
    const c = linha.trim().toLowerCase();
    out(`<span class="ok">${esc(prompt)}</span> ${esc(linha)}`);
    if (!c) return;
    hist.push(linha); hi = hist.length;
    const nome = apelidos[c] || c.split(" ")[0];
    const f = cmds[nome] || cmds[apelidos[nome]];
    f ? f() : out(`comando não encontrado: ${esc(c)} — digite <span class="ok">help</span>`, "erro");
    conta(`terminal-${f ? nome : "desconhecido"}`, "Terminal");
  }
  $("#term-form").addEventListener("submit", (e) => { e.preventDefault(); executa(inp.value); inp.value = ""; });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hi > 0) { inp.value = hist[--hi]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; e.preventDefault(); }
    if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(cmds).filter((k) => k.startsWith(inp.value)); if (m.length === 1) inp.value = m[0]; else if (m.length) out(m.join("  "), "fraco"); }
  });

  function abreTerminal() {
    abre("#modal-term");
    if (!termIniciado) {
      termIniciado = true;
      out(`<span class="ok">portfolio-os</span> v1.0  ·  ${new Date().toLocaleDateString("pt-BR")}\nVocê achou o terminal secreto 🕵️  Digite <span class="ok">help</span> para começar.\n`);
      conta("terminal-aberto", "Abriu terminal");
    }
    setTimeout(() => inp.focus(), 50);
  }
  $("#btn-term").addEventListener("click", abreTerminal);
  addEventListener("keydown", (e) => {
    const atalho = e.key === "`" || (e.key === "Dead" && e.code === "BracketLeft" && e.shiftKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k");
    if (atalho && $("#modal-term").hidden) { e.preventDefault(); abreTerminal(); }
    if (e.key === "Escape") document.querySelectorAll(".modal:not([hidden])").forEach(fecha);
  });
  let toques = 0, tq;
  $("#logo").addEventListener("click", () => {
    toques++; clearTimeout(tq); tq = setTimeout(() => (toques = 0), 1500);
    if (toques >= 5) { toques = 0; abreTerminal(); }
  });

  /* ===================================================== MATRIX */
  function matrix() {
    const m = $("#matrix"), c = m.getContext("2d");
    m.width = innerWidth; m.height = innerHeight;
    const tam = 16, cols = Math.ceil(m.width / tam), y = Array(cols).fill(0).map(() => Math.random() * -50);
    const ch = "アイウエオカキクケコサシスセソ01ABCDEF<>/{}";
    m.classList.add("on"); fecha($("#modal-term"));
    const fim = performance.now() + 5000;
    (function f(t) {
      c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(0, 0, m.width, m.height);
      c.fillStyle = "#00ffa3"; c.font = `${tam}px monospace`;
      y.forEach((v, i) => { c.fillText(ch[(Math.random() * ch.length) | 0], i * tam, v * tam); y[i] = v * tam > m.height && Math.random() > .97 ? 0 : v + 1; });
      if (t < fim) requestAnimationFrame(f);
      else { m.classList.remove("on"); setTimeout(() => c.clearRect(0, 0, m.width, m.height), 700); }
    })(performance.now());
  }

  /* ===================================================== CONTADOR (GoatCounter) */
  function conta(caminho, titulo) {
    if (window.goatcounter?.count) window.goatcounter.count({ path: caminho, title: titulo, event: true });
  }
  if (D.goatcounter && /^[a-z0-9-]+$/i.test(D.goatcounter) && !/^(localhost|127\.|file)/.test(location.hostname || "file")) {
    const s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = `https://${D.goatcounter}.goatcounter.com/count`;
    s.onload = () => { if (veioDoNFC) conta("toque-nfc", "Toque no NFC"); };
    document.head.appendChild(s);
  }
})();
