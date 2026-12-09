/* Certificados 証: carrossel com a logo de cada tecnologia (usa os ajudantes do comum.js) */
(() => {
  "use strict";
  const { D, $, esc, urlSegura, vigia, ve, poucoMovimento } = window.P;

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
})();
