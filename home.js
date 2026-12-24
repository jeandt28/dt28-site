// DT28 — página inicial: títulos, sintomas, galeria e carga da cena 3D
(function () {
  "use strict";
  var parado = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Títulos: cada palavra gira no eixo ao entrar na tela
  if (!parado && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { threshold: 0.3 });
    document.querySelectorAll(".section-title").forEach(function (h) {
      if (h.getBoundingClientRect().top < innerHeight) return;
      var ps = h.textContent.trim().split(/\s+/); h.textContent = "";
      ps.forEach(function (p, i) {
        var s = document.createElement("span"); s.className = "pal"; s.style.setProperty("--i", i); s.textContent = p;
        if (i) h.appendChild(document.createTextNode(" ")); h.appendChild(s);
      });
      h.classList.add("gira"); io.observe(h);
    });
  }

  // Sintomas marcados viram a mensagem do WhatsApp
  var lista = document.querySelector("[data-sinais]"), link = document.querySelector("[data-sinais-link]"), resumo = document.querySelector("[data-sinais-resumo]");
  if (lista && link) {
    var hrefBase = link.href, txtBase = resumo.textContent;
    var atualizar = function () {
      var m = [].slice.call(lista.querySelectorAll(":checked")).map(function (i) { return i.value; });
      link.href = m.length ? "https://wa.me/5544998034786?text=" + encodeURIComponent("Olá! Vim pelo site da DT28. Meu carro está com: " + m.join(", ") + ". Carro/ano: ____") : hrefBase;
      resumo.textContent = m.length ? "Vamos enviar: " + m.join(", ") + "." : txtBase;
    };
    lista.addEventListener("change", atualizar); atualizar();
  }

  // Galeria: as fotos giram conforme passam pelo centro
  var est = document.querySelector("[data-esteira]");
  if (est) {
    var fotos = [].slice.call(est.children), pend = false;
    var girar = function () {
      pend = false; if (parado) return; var c = est.scrollLeft + est.clientWidth / 2;
      fotos.forEach(function (f) {
        var d = (f.offsetLeft + f.offsetWidth / 2 - c) / f.offsetWidth, a = Math.max(-1, Math.min(1, d)), s = f.style;
        s.setProperty("--r", (-a * 48).toFixed(1) + "deg"); s.setProperty("--p", (-Math.abs(a) * 170).toFixed(0) + "px");
        s.setProperty("--x", (-(d - a) * 90).toFixed(0) + "px"); s.setProperty("--z", 20 - Math.round(Math.abs(d) * 2)); s.setProperty("--o", Math.max(0, 1 - Math.abs(d) * 1.6).toFixed(2));
      });
    };
    est.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(girar); } }, { passive: true });
    addEventListener("resize", girar);
    var ir = function (n) { est.scrollBy({ left: n * fotos[0].offsetWidth, behavior: parado ? "auto" : "smooth" }); };
    document.querySelector("[data-esteira-ant]").addEventListener("click", function () { ir(-1); });
    document.querySelector("[data-esteira-prox]").addEventListener("click", function () { ir(1); });
    est.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); ir(e.key === "ArrowRight" ? 1 : -1); } });
    est.scrollLeft = fotos[0].offsetWidth * 2; girar();
  }

  // Cena 3D: só depois que a página carregou, para não atrasar o texto
  var economia = navigator.connection && navigator.connection.saveData;
  if (!economia && document.querySelector("[data-cena]")) {
    var carregar = function () { setTimeout(function () { import("/home3d.js?v=20261224").catch(function () {}); }, 60); };
    if (document.readyState === "complete") carregar(); else addEventListener("load", carregar);
  }
})();
