// =========================================================
// Nadal a València · app.js
// Utilitats comunes i estructura base del projecte.
// =========================================================
(function () {
  'use strict';

  const reduirMoviment = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esMobil = () => window.matchMedia('(max-width: 899px)').matches;

  // ---------- Utilitats ----------
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const tram = (v, a, b) => clamp((v - a) / (b - a));   // 0 → 1 mentre v va d'a a b
  const lerp = (a, b, t) => a + (b - a) * t;
  const suau = (t) => 1 - Math.pow(1 - t, 3);            // corba d'eixida suau
  const atzar = (min, max) => min + Math.random() * (max - min);

  // Progrés d'una secció amb part fixa (sticky): 0 quan arriba dalt, 1 quan s'acaba
  function progres(seccio) {
    const r = seccio.getBoundingClientRect();
    const recorregut = r.height - window.innerHeight;
    return recorregut > 0 ? clamp(-r.top / recorregut) : 0;
  }

  // localStorage pot fallar (navegació privada): sempre dins d'un try
  const memoria = {
    llig(clau, perDefecte) {
      try {
        const valor = localStorage.getItem(clau);
        return valor === null ? perDefecte : JSON.parse(valor);
      } catch (e) {
        return perDefecte;
      }
    },
    guarda(clau, valor) {
      try { localStorage.setItem(clau, JSON.stringify(valor)); } catch (e) { /* sense memòria */ }
    },
  };

  // avís curt a baix de la pantalla
  const avis = document.getElementById('avis');
  let tempsAvis;
  function mostraAvis(text) {
    avis.textContent = text;
    avis.classList.add('visible');
    clearTimeout(tempsAvis);
    tempsAvis = setTimeout(() => avis.classList.remove('visible'), 2600);
  }

  // =========================================================
  // APARICIÓ DELS TÍTOLS EN ENTRAR A LA PANTALLA
  // =========================================================
  const observadorRevela = new IntersectionObserver((entrades) => {
    entrades.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      observadorRevela.unobserve(e.target);
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.revela').forEach((el) => observadorRevela.observe(el));
})();
