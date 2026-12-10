const reduirMoviment = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SEGON = 1000;
const MINUT = 60 * SEGON;
const HORA = 60 * MINUT;
const DIA = 24 * HORA;

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const percentEntre = (v, a, b) => clamp((v - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const frenaAlFinal = (t) => 1 - Math.pow(1 - t, 3);
const atzar = (min, max) => min + Math.random() * (max - min);

// 0 quan la secció arriba dalt, 1 quan acaba el seu recorregut sticky
function progres(seccio) {
  const r = seccio.getBoundingClientRect();
  const recorregut = r.height - window.innerHeight;
  return recorregut > 0 ? clamp(-r.top / recorregut) : 0;
}

// localStorage pot fallar en navegació privada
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
    try {
      localStorage.setItem(clau, JSON.stringify(valor));
    } catch (e) {
      // sense espai o bloquejat
    }
  },
};

const avis = document.getElementById('avis');
let tempsAvis;

function mostraAvis(text) {
  avis.textContent = text;
  avis.classList.add('visible');
  clearTimeout(tempsAvis);
  tempsAvis = setTimeout(() => avis.classList.remove('visible'), 2600);
}

const HUI = new Date();
HUI.setHours(0, 0, 0, 0);

// de juliol a desembre mirem el Nadal d'enguany; de gener a juny, el que acaba de passar
const ANY = HUI.getMonth() >= 6 ? HUI.getFullYear() : HUI.getFullYear() - 1;
const data = (mes, dia) => new Date(mes === 11 ? ANY : ANY + 1, mes, dia);
const diesFins = (d) => Math.round((d - HUI) / DIA);
const SETMANA = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
