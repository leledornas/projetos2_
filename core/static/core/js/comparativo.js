// Tela 8 — Comparativo final: entrada em cascata, barras animadas e contagem dos valores.
document.addEventListener("DOMContentLoaded", () => {
  const raiz = document.documentElement;
  const app = document.querySelector(".app");
  const reduzMovimento = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Barras e valores ----------
  function animarBarras(secao) {
    secao.querySelectorAll(".barra__fill").forEach((b) => {
      b.style.width = `${b.dataset.pct}%`;
    });
    secao.querySelectorAll(".barra-linha__valor").forEach(contar);
  }

  // Conta de 0 até o valor final (ex.: 0 → 140min)
  function contar(el) {
    const alvo = parseFloat(el.dataset.valor);
    const sufixo = el.dataset.sufixo || "";
    if (Number.isNaN(alvo) || reduzMovimento) return;
    const duracao = 900;
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      const suave = 1 - Math.pow(1 - t, 3);          // easeOutCubic
      el.textContent = `${Math.round(alvo * suave)}${sufixo}`;
      if (t < 1) requestAnimationFrame(passo);
    };
    el.textContent = `0${sufixo}`;
    requestAnimationFrame(passo);
  }

  // ---------- Entrada dos blocos ----------
  const blocos = [...document.querySelectorAll("[data-reveal]")];
  const revelar = (el) => {
    el.classList.add("is-in");
    if (el.querySelector(".barra__fill")) animarBarras(el);
  };

  // Sem JS (ou sem IntersectionObserver) tudo fica visível: a classe .js só entra aqui.
  if (!("IntersectionObserver" in window) || reduzMovimento) {
    blocos.forEach(revelar);
  } else {
    raiz.classList.add("js");
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        setTimeout(() => revelar(e.target), 60);
      });
    }, { threshold: 0.12 });
    blocos.forEach((el) => obs.observe(el));
  }

  // ---------- Transição de saída (mesmo efeito da tela inicial) ----------
  document.querySelectorAll("a[data-nav]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      if (app) app.classList.add("is-leaving");
      setTimeout(() => { window.location.href = link.href; }, reduzMovimento ? 0 : 220);
    });
  });
});
