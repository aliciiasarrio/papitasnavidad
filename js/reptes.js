const pestanyesReptes = [...document.querySelectorAll('.pestanya')];
const panellsReptes = [...document.querySelectorAll('.repte')];
const llistaReptes = document.getElementById('reptesLlista');
const comptadorReptes = document.getElementById('reptesSuperats');
const totalReptesEl = document.getElementById('reptesTotal');
const premiReptes = document.getElementById('reptesPremi');
const adornPremi = document.getElementById('adornPremi');

const CLAU_REPTES = 'nadal-reptes';
const CLAU_REPTE_OBERT = 'nadal-repte-obert';
const idsDisponibles = pestanyesReptes.map((pestanya) => pestanya.dataset.repte);
const TOTAL_REPTES = idsDisponibles.length;
const reinicisReptes = [];

let reptesSuperats = memoria.llig(CLAU_REPTES, []);

function pintaProgresReptes() {
  pestanyesReptes.forEach((pestanya) => {
    pestanya.classList.toggle('superat', reptesSuperats.includes(pestanya.dataset.repte));
  });

  const superatsVisibles = reptesSuperats.filter((id) => idsDisponibles.includes(id)).length;
  comptadorReptes.textContent = superatsVisibles;
  if (totalReptesEl) totalReptesEl.textContent = TOTAL_REPTES;

  const tots = TOTAL_REPTES >= 7 && superatsVisibles >= TOTAL_REPTES;
  if (premiReptes) premiReptes.hidden = !tots;
  if (adornPremi) adornPremi.hidden = !tots;
}

function marcaRepteSuperat(id) {
  if (reptesSuperats.includes(id)) return;
  reptesSuperats.push(id);
  memoria.guarda(CLAU_REPTES, reptesSuperats);
  pintaProgresReptes();

  const superatsVisibles = reptesSuperats.filter((repteId) => idsDisponibles.includes(repteId)).length;
  mostraAvis(
    TOTAL_REPTES >= 7 && superatsVisibles >= TOTAL_REPTES
      ? 'Set de set! Tens un adorn nou per a l’avet.'
      : `Repte superat! Ja en portes ${superatsVisibles} de ${TOTAL_REPTES}.`
  );
}

function mostraMissatgeRepte(id, text, estat = '') {
  const missatge = document.getElementById(`${id}Missatge`);
  missatge.textContent = text;
  missatge.dataset.estat = estat;
}

function sacsejaElement(element) {
  element.classList.remove('sacseja');
  requestAnimationFrame(() => {
    element.classList.add('sacseja');
  });
}

function posicionaPercent(element, punt) {
  element.style.left = `${punt.x}%`;
  element.style.top = `${punt.y}%`;
}

// Dibuixa una línia entre dos punts en % compensant l'aspect-ratio del contenidor.
function dibuixaLinia(capa, origen, desti, proporcio) {
  const dx = desti.x - origen.x;
  const dy = (desti.y - origen.y) / proporcio;
  const tros = document.createElement('span');
  tros.className = 'linia';
  posicionaPercent(tros, origen);
  tros.style.width = `${Math.hypot(dx, dy)}%`;
  tros.style.rotate = `${Math.atan2(dy, dx)}rad`;
  capa.appendChild(tros);
  return tros;
}

function posicioNodeBinari(index, nivells) {
  const nivell = Math.floor(Math.log2(index));
  const columna = index - 2 ** nivell;
  return {
    x: ((columna + 0.5) / 2 ** nivell) * 100,
    y: lerp(14, 86, nivell / (nivells - 1)),
  };
}

// ---------- Repte 02: L'arbre binari de cerca ----------
const ABC_SERIES = [
  [24, 12, 31, 6, 18, 25, 5, 28, 15],
  [15, 8, 22, 4, 11, 19, 27, 1, 13, 25],
  [20, 10, 30, 25, 5, 15, 28, 3, 12, 35],
];
const ABC_NIVELLS = 4;
const ABC_PROPORCIO = 16 / 10;
const abcArbre = document.getElementById('abcArbre');
let partidaAbc = null;

function estaDinsBranca(node, arrel) {
  while (node > arrel) node >>= 1;
  return node === arrel;
}

function pintaArbreBinari(nouIndex) {
  const valorActual = partidaAbc.serie[partidaAbc.torn];
  const ocupats = Object.keys(partidaAbc.nodes).map(Number);
  const posicio = (index) => posicioNodeBinari(index, ABC_NIVELLS);
  abcArbre.innerHTML = '';

  ocupats.forEach((index) => {
    if (index > 1) dibuixaLinia(abcArbre, posicio(index >> 1), posicio(index), ABC_PROPORCIO);
  });

  if (valorActual !== undefined) {
    const forats = ocupats.length
      ? ocupats.flatMap((index) => [2 * index, 2 * index + 1]).filter((fill) => !(fill in partidaAbc.nodes) && fill < 2 ** ABC_NIVELLS)
      : [1];

    forats.forEach((fill) => {
      if (fill > 1) {
        dibuixaLinia(abcArbre, posicio(fill >> 1), posicio(fill), ABC_PROPORCIO).classList.add('linia--forat');
      }
      const forat = document.createElement('button');
      forat.type = 'button';
      forat.className = 'forat';
      forat.dataset.lloc = fill;
      forat.textContent = '?';
      forat.setAttribute(
        'aria-label',
        fill === 1
          ? 'Forat de l’arrel'
          : `Forat a ${fill % 2 ? 'la dreta' : 'l’esquerra'} del ${partidaAbc.nodes[fill >> 1]}`
      );
      posicionaPercent(forat, posicio(fill));
      abcArbre.appendChild(forat);
    });
  }

  ocupats.forEach((index) => {
    const bola = document.createElement('span');
    bola.className = `node node--${Math.floor(Math.log2(index))}`;
    if (index === nouIndex) bola.classList.add('node--nou');
    bola.textContent = partidaAbc.nodes[index];
    posicionaPercent(bola, posicio(index));
    abcArbre.appendChild(bola);
  });

  const pendents = partidaAbc.serie.slice(partidaAbc.torn + 1);
  document.getElementById('abcEtiqueta').hidden = valorActual === undefined;
  document.getElementById('abcTorn').textContent = valorActual === undefined ? '' : valorActual;
  document.getElementById('abcCua').textContent = valorActual === undefined
    ? 'Totes les boles estan penjades.'
    : (pendents.length ? `Després: ${pendents.join(', ')}` : 'És l’última!');
}

abcArbre.addEventListener('click', (event) => {
  const forat = event.target.closest('.forat');
  if (!forat) return;

  const valor = partidaAbc.serie[partidaAbc.torn];
  const triat = Number(forat.dataset.lloc);
  let index = 1;
  const passos = [];

  while (index in partidaAbc.nodes) {
    const esMenor = valor < partidaAbc.nodes[index];
    const seguent = esMenor ? 2 * index : 2 * index + 1;
    if (!estaDinsBranca(triat, seguent)) {
      sacsejaElement(forat);
      mostraMissatgeRepte(
        'abc',
        `El ${valor} és ${esMenor ? 'menor' : 'major'} que el ${partidaAbc.nodes[index]}: ha d’anar a la seua ${esMenor ? 'esquerra' : 'dreta'}.`,
        'mal'
      );
      return;
    }
    passos.push(`${valor} ${esMenor ? '<' : '>'} ${partidaAbc.nodes[index]}`);
    index = seguent;
  }

  partidaAbc.nodes[index] = valor;
  partidaAbc.torn++;
  pintaArbreBinari(index);

  if (partidaAbc.torn === partidaAbc.serie.length) {
    mostraMissatgeRepte('abc', 'Arbre complet! Si el recorres en inordre (esquerra, arrel, dreta), ixen els números ordenats.', 'be');
    marcaRepteSuperat('abc');
  } else {
    mostraMissatgeRepte('abc', passos.length ? `Correcte: ${passos.join(', ')}.` : `El ${valor} és l’arrel de l’arbre.`, 'be');
  }
});

function iniciaAbc() {
  let serie;
  do {
    serie = ABC_SERIES[Math.floor(Math.random() * ABC_SERIES.length)];
  } while (partidaAbc && serie === partidaAbc.serie);

  partidaAbc = { serie, torn: 0, nodes: {} };
  pintaArbreBinari();
  mostraMissatgeRepte('abc', 'L’arbre està buit: la primera bola serà l’arrel.');
}

document.getElementById('abcReinicia').addEventListener('click', iniciaAbc);
reinicisReptes.push(iniciaAbc);
iniciaAbc();

// ---------- Repte 03: El monticle de regals ----------
const MUNT_REGALS = 7;
const MUNT_NIVELLS = 3;
const MUNT_PROPORCIO = 2;
const FOTOS_MUNT = ['regal-blau', 'regal-marro', 'regal-roig'];
const muntArbre = document.getElementById('muntArbre');
const muntVector = document.getElementById('muntVector');
const botoMuntFet = document.getElementById('muntFet');
let partidaMunt = null;

function indexPare(k) {
  return (k - 1) >> 1;
}

function buscaForaDeLloc() {
  return partidaMunt.dins.findIndex((valor, k) => k > 0 && valor > partidaMunt.dins[indexPare(k)]);
}

function pintaMonticle() {
  const posicio = (k) => posicioNodeBinari(k + 1, MUNT_NIVELLS);
  muntArbre.innerHTML = '';

  partidaMunt.dins.forEach((_, k) => {
    if (k > 0) dibuixaLinia(muntArbre, posicio(indexPare(k)), posicio(k), MUNT_PROPORCIO);
  });

  partidaMunt.dins.forEach((valor, k) => {
    const regal = document.createElement('button');
    regal.type = 'button';
    regal.className = k === partidaMunt.nou ? 'regal-node nou' : 'regal-node';
    regal.dataset.k = k;
    regal.setAttribute('aria-label', `Regal de prioritat ${valor}`);
    regal.innerHTML = `<img src="img/retalls/${FOTOS_MUNT[valor % FOTOS_MUNT.length]}.webp" alt=""><b>${valor}</b>`;
    posicionaPercent(regal, posicio(k));
    muntArbre.appendChild(regal);
  });

  muntVector.innerHTML = Array.from({ length: MUNT_REGALS }, (_, k) => {
    const buit = k >= partidaMunt.dins.length;
    return `<li class="${buit ? 'buit' : ''}"><small>${k}</small><b>${buit ? '·' : partidaMunt.dins[k]}</b></li>`;
  }).join('');
}

function entraSeguentRegal() {
  partidaMunt.dins.push(partidaMunt.pendents.shift());
  partidaMunt.nou = partidaMunt.dins.length - 1;
  pintaMonticle();
}

muntArbre.addEventListener('click', (event) => {
  const regal = event.target.closest('.regal-node');
  if (!regal || botoMuntFet.disabled) return;

  const k = Number(regal.dataset.k);
  if (k === 0) {
    sacsejaElement(regal);
    mostraMissatgeRepte('munt', 'Este és l’arrel: no té ningú per damunt.', 'mal');
    return;
  }

  const p = indexPare(k);
  const fill = partidaMunt.dins[k];
  const dalt = partidaMunt.dins[p];
  if (fill <= dalt) {
    sacsejaElement(regal);
    mostraMissatgeRepte('munt', `El ${fill} no és major que el seu pare, el ${dalt}: es queda on està.`, 'mal');
    return;
  }

  partidaMunt.dins[k] = dalt;
  partidaMunt.dins[p] = fill;
  if (partidaMunt.nou === k) partidaMunt.nou = p;
  pintaMonticle();
  mostraMissatgeRepte('munt', `${fill} > ${dalt}: el ${fill} puja un nivell.`);
});

botoMuntFet.addEventListener('click', () => {
  const fora = buscaForaDeLloc();
  if (fora >= 0) {
    sacsejaElement(muntArbre.querySelector(`[data-k="${fora}"]`));
    mostraMissatgeRepte('munt', `Encara no: el ${partidaMunt.dins[fora]} té més prioritat que el seu pare.`, 'mal');
    return;
  }

  if (partidaMunt.pendents.length) {
    entraSeguentRegal();
    mostraMissatgeRepte('munt', `Correcte. Entra un regal de prioritat ${partidaMunt.dins[partidaMunt.nou]}, per l’últim lloc. Ha de pujar?`, 'be');
    return;
  }

  partidaMunt.nou = -1;
  pintaMonticle();
  botoMuntFet.disabled = true;
  mostraMissatgeRepte('munt', `Monticle complet! El regal de més prioritat, el ${partidaMunt.dins[0]}, sempre està en l’arrel.`, 'be');
  marcaRepteSuperat('munt');
});

function iniciaMonticle() {
  const valors = [];
  while (valors.length < MUNT_REGALS) {
    const v = Math.round(atzar(1, 30));
    if (!valors.includes(v)) valors.push(v);
  }
  partidaMunt = { pendents: valors, dins: [], nou: -1 };
  botoMuntFet.disabled = false;
  entraSeguentRegal();
  mostraMissatgeRepte('munt', 'Ha entrat el primer regal. Amb un de sol, ja és un monticle.');
}

document.getElementById('muntReinicia').addEventListener('click', iniciaMonticle);
reinicisReptes.push(iniciaMonticle);
iniciaMonticle();

// ---------- Navegació entre pestanyes i reinici general ----------
function obriRepte(id) {
  pestanyesReptes.forEach((pestanya) => {
    pestanya.setAttribute('aria-pressed', String(pestanya.dataset.repte === id));
  });
  panellsReptes.forEach((panell) => {
    panell.hidden = panell.id !== `repte-${id}`;
  });

  const oberta = pestanyesReptes.find((pestanya) => pestanya.dataset.repte === id);
  if (oberta) {
    llistaReptes.scrollLeft = oberta.offsetLeft - llistaReptes.offsetLeft - 24;
  }
  memoria.guarda(CLAU_REPTE_OBERT, id);
  if (id === 'pila' && typeof iniciaSiCalPila === 'function') iniciaSiCalPila();
}

llistaReptes.addEventListener('click', (event) => {
  const pestanya = event.target.closest('.pestanya');
  if (pestanya) obriRepte(pestanya.dataset.repte);
});

document.getElementById('reptesReinicia').addEventListener('click', () => {
  reptesSuperats = [];
  memoria.guarda(CLAU_REPTES, reptesSuperats);
  if (adornPremi && adornPremi.querySelector('input')?.checked) {
    document.querySelector('input[name="adorn"][value="bola"]').checked = true;
  }
  pintaProgresReptes();
  reinicisReptes.forEach((reinicia) => reinicia());
});

const repteInicial = memoria.llig(CLAU_REPTE_OBERT, idsDisponibles[0]);
obriRepte(idsDisponibles.includes(repteInicial) ? repteInicial : idsDisponibles[0]);
pintaProgresReptes();
