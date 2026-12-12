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

// ---------- Repte 01: Programa l'avet (bucles) ----------
const FORMULES_BUCLE = {
  zero: () => 0,
  i: (i) => i,
  files: (i, files) => files,
  'files-i': (i, files) => files - i,
  '2i': (i) => 2 * i,
  '2i-1': (i) => 2 * i - 1,
};

const bucleCodi = document.getElementById('bucleCodi');
const bucleEixida = document.getElementById('bucleEixida');
const bucleFiles = document.getElementById('bucleFiles');
const bucleAdorn = document.getElementById('bucleAdorn');
const bucleEspais = document.getElementById('bucleEspais');
const bucleAdorns = document.getElementById('bucleAdorns');
let temporitzadorsBucle = [];

function escriuFilaText([espais, adorns, simbol]) {
  const fila = document.createElement('span');
  fila.className = 'eixida__fila';
  fila.textContent = ' '.repeat(espais);
  for (let k = 0; k < adorns; k++) {
    const marca = document.createElement('i');
    marca.textContent = simbol;
    fila.appendChild(marca);
  }
  bucleEixida.appendChild(fila);
}

function executaProgramaAvet(comprova) {
  const files = clamp(Math.round(Number(bucleFiles.value)) || 2, 2, 12);
  bucleFiles.value = files;

  const filesDibuixades = [];
  for (let i = 1; i <= files; i++) {
    const espais = FORMULES_BUCLE[bucleEspais.value](i, files);
    const adorns = FORMULES_BUCLE[bucleAdorns.value](i, files);
    filesDibuixades.push([espais, adorns, bucleAdorn.value]);
  }
  filesDibuixades.push([files - 1, 1, '|']);

  temporitzadorsBucle.forEach(clearTimeout);
  temporitzadorsBucle = [];
  bucleEixida.innerHTML = '';
  bucleEixida.classList.remove('ences');
  bucleCodi.classList.remove('executant');

  if (!comprova) {
    filesDibuixades.forEach(escriuFilaText);
    return;
  }

  const ritme = reduirMoviment ? 0 : 110;
  bucleCodi.classList.add('executant');
  mostraMissatgeRepte('bucle', 'Executant…');

  filesDibuixades.forEach((fila, index) => {
    temporitzadorsBucle.push(setTimeout(() => escriuFilaText(fila), index * ritme));
  });

  temporitzadorsBucle.push(setTimeout(() => {
    bucleCodi.classList.remove('executant');
    const esCentrat = bucleEspais.value === 'files-i';
    const creixBe = bucleAdorns.value === '2i-1';

    if (esCentrat && creixBe) {
      bucleEixida.classList.add('ences');
      mostraMissatgeRepte('bucle', `Perfecte! Un avet de ${files} files amb un sol bucle.`, 'be');
      marcaRepteSuperat('bucle');
    } else if (creixBe) {
      mostraMissatgeRepte('bucle', 'Els adorns estan bé, però l’avet no ix centrat: cada fila necessita un espai menys que l’anterior.', 'mal');
    } else if (esCentrat) {
      mostraMissatgeRepte('bucle', 'Està centrat, però les files no creixen com en un avet: haurien de tindre 1, 3, 5, 7… adorns.', 'mal');
    } else {
      mostraMissatgeRepte('bucle', 'Això encara no és un avet. Prova a canviar els espais i els adorns de cada fila.', 'mal');
    }
  }, filesDibuixades.length * ritme));
}

document.getElementById('bucleExecuta').addEventListener('click', () => executaProgramaAvet(true));
bucleFiles.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') executaProgramaAvet(true);
});
reinicisReptes.push(() => {
  executaProgramaAvet(false);
  mostraMissatgeRepte('bucle', '');
});
executaProgramaAvet(false);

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

// ---------- Repte 04: La ruta dels Reis (grafs i Dijkstra) ----------
const POBLES_RUTA = {
  valencia: { nom: 'València', x: 52, y: 8 },
  alzira: { nom: 'Alzira', x: 40, y: 32 },
  cullera: { nom: 'Cullera', x: 76, y: 30 },
  xativa: { nom: 'Xàtiva', x: 31, y: 55 },
  gandia: { nom: 'Gandia', x: 81, y: 60 },
  ontinyent: { nom: 'Ontinyent', x: 14, y: 76 },
  alcoi: { nom: 'Alcoi', x: 42, y: 91 },
};

const CARRETERES_RUTA = [
  ['alcoi', 'ontinyent', 35],
  ['alcoi', 'xativa', 50],
  ['alcoi', 'gandia', 60],
  ['ontinyent', 'xativa', 28],
  ['xativa', 'alzira', 22],
  ['xativa', 'gandia', 45],
  ['gandia', 'cullera', 30],
  ['alzira', 'cullera', 20],
  ['alzira', 'valencia', 40],
  ['cullera', 'valencia', 40],
];

const ORIGEN_RUTA = 'alcoi';
const DESTI_RUTA = 'valencia';
const MAPA_PROPORCIO = 5 / 4;
const rutaMapa = document.getElementById('rutaMapa');
const clauCarretera = (a, b) => [a, b].sort().join('-');

let rutaActual = [ORIGEN_RUTA];
let rutaAcabada = false;

function veinsDe(poble) {
  return CARRETERES_RUTA
    .filter(([a, b]) => a === poble || b === poble)
    .map(([a, b, km]) => ({ poble: a === poble ? b : a, km }));
}

function dijkstraMinim(origen, desti) {
  const distancies = {};
  const pendents = new Set(Object.keys(POBLES_RUTA));
  pendents.forEach((poble) => { distancies[poble] = Infinity; });
  distancies[origen] = 0;

  while (pendents.size) {
    const actual = [...pendents].reduce((a, b) => (distancies[a] <= distancies[b] ? a : b));
    pendents.delete(actual);
    veinsDe(actual).forEach(({ poble, km }) => {
      if (distancies[actual] + km < distancies[poble]) {
        distancies[poble] = distancies[actual] + km;
      }
    });
  }
  return distancies[desti];
}

const pecesMapa = {};
CARRETERES_RUTA.forEach(([a, b, km]) => {
  const liniaCarretera = dibuixaLinia(rutaMapa, POBLES_RUTA[a], POBLES_RUTA[b], MAPA_PROPORCIO);
  const etiquetaKm = document.createElement('span');
  etiquetaKm.className = 'mapa__km';
  etiquetaKm.textContent = km;
  posicionaPercent(etiquetaKm, {
    x: (POBLES_RUTA[a].x + POBLES_RUTA[b].x) / 2,
    y: (POBLES_RUTA[a].y + POBLES_RUTA[b].y) / 2,
  });
  rutaMapa.appendChild(etiquetaKm);
  pecesMapa[clauCarretera(a, b)] = [liniaCarretera, etiquetaKm];
});

Object.entries(POBLES_RUTA).forEach(([id, poble]) => {
  const boto = document.createElement('button');
  boto.type = 'button';
  boto.className = id === DESTI_RUTA ? 'poble poble--desti' : 'poble';
  boto.dataset.poble = id;
  boto.textContent = poble.nom;
  posicionaPercent(boto, poble);
  rutaMapa.appendChild(boto);
});

const botonsPobles = [...rutaMapa.querySelectorAll('.poble')];

function kmRecorreguts() {
  let total = 0;
  for (let i = 1; i < rutaActual.length; i++) {
    total += veinsDe(rutaActual[i - 1]).find((veinat) => veinat.poble === rutaActual[i]).km;
  }
  return total;
}

function destinsPossibles() {
  if (rutaAcabada) return [];
  const ultim = rutaActual[rutaActual.length - 1];
  return veinsDe(ultim).map((veinat) => veinat.poble).filter((poble) => !rutaActual.includes(poble));
}

function pintaRutaReis() {
  const actual = rutaActual[rutaActual.length - 1];
  const disponibles = destinsPossibles();

  botonsPobles.forEach((boto) => {
    const id = boto.dataset.poble;
    boto.classList.toggle('visitat', rutaActual.includes(id) && id !== actual);
    boto.classList.toggle('actual', id === actual);
    boto.classList.toggle('possible', disponibles.includes(id));
  });

  const tramsFets = rutaActual.slice(1).map((poble, i) => clauCarretera(rutaActual[i], poble));
  Object.entries(pecesMapa).forEach(([clau, peces]) => {
    peces.forEach((peca) => peca.classList.toggle('fet', tramsFets.includes(clau)));
  });

  document.getElementById('rutaCami').textContent = rutaActual.map((id) => POBLES_RUTA[id].nom).join(' → ');
  document.getElementById('rutaKm').textContent = kmRecorreguts();
}

rutaMapa.addEventListener('click', (event) => {
  const boto = event.target.closest('.poble');
  if (!boto || rutaAcabada) return;

  const id = boto.dataset.poble;
  const actual = rutaActual[rutaActual.length - 1];
  if (id === actual) return;

  if (!destinsPossibles().includes(id)) {
    sacsejaElement(boto);
    mostraMissatgeRepte(
      'ruta',
      rutaActual.includes(id)
        ? `Per ${POBLES_RUTA[id].nom} ja has passat.`
        : `No hi ha carretera directa entre ${POBLES_RUTA[actual].nom} i ${POBLES_RUTA[id].nom}.`,
      'mal'
    );
    return;
  }

  rutaActual.push(id);

  if (id === DESTI_RUTA) {
    rutaAcabada = true;
    const km = kmRecorreguts();
    const millorKm = dijkstraMinim(ORIGEN_RUTA, DESTI_RUTA);
    if (km === millorKm) {
      mostraMissatgeRepte('ruta', `${km} km: és el camí més curt, el mateix que troba l’algorisme de Dijkstra.`, 'be');
      marcaRepteSuperat('ruta');
    } else {
      mostraMissatgeRepte(
        'ruta',
        `Has arribat amb ${km} km, però hi ha un camí de ${millorKm} km. Pista: el poble més prop no sempre és el millor primer pas.`,
        'mal'
      );
    }
  } else if (!destinsPossibles().length) {
    mostraMissatgeRepte('ruta', 'Carreró sense eixida: des d’ací només pots tornar arrere. Desfés un pas.', 'mal');
  } else {
    mostraMissatgeRepte('ruta', '');
  }

  pintaRutaReis();
});

function iniciaRuta() {
  rutaActual = [ORIGEN_RUTA];
  rutaAcabada = false;
  pintaRutaReis();
  mostraMissatgeRepte('ruta', '');
}

document.getElementById('rutaDesfes').addEventListener('click', () => {
  if (rutaActual.length === 1) return;
  rutaActual.pop();
  rutaAcabada = false;
  pintaRutaReis();
  mostraMissatgeRepte('ruta', '');
});
document.getElementById('rutaReinicia').addEventListener('click', iniciaRuta);
reinicisReptes.push(iniciaRuta);
iniciaRuta();

// ---------- Repte 05: Llums en binari ----------
const PESOS_BINARI = [128, 64, 32, 16, 8, 4, 2, 1];
const RONDES_BINARI = [
  { objectiu: 6, pista: 'el dia de gener que se celebren els Reis' },
  { objectiu: 24, pista: 'el dia de la Nit de Nadal' },
  { objectiu: 25, pista: 'el dia de Nadal' },
  { objectiu: 31, pista: 'l’últim dia de l’any' },
  { objectiu: 78, pista: 'el codi ASCII de la N de Nadal' },
];

const bombetesBinari = document.getElementById('bombetes');
let bitsBinari = [];
let rondaBinari = 0;
let binariBloquejat = false;
let temporitzadorBinari;

bombetesBinari.innerHTML = PESOS_BINARI.map((pes, index) => `
  <button class="bombeta" type="button" data-i="${index}" aria-pressed="false" aria-label="Llum que val ${pes}">
    <span class="bombeta__llum"></span>${pes}
  </button>`).join('');

const botonsBit = [...bombetesBinari.children];

function sumaActualBits() {
  return PESOS_BINARI.reduce((acumulat, pes, index) => acumulat + (bitsBinari[index] ? pes : 0), 0);
}

function pintaBinari() {
  const ronda = RONDES_BINARI[rondaBinari];
  botonsBit.forEach((boto, index) => boto.setAttribute('aria-pressed', String(bitsBinari[index])));
  document.getElementById('binariObjectiu').textContent = ronda.objectiu;
  document.getElementById('binariPer').textContent = ronda.pista;
  document.getElementById('binariBits').textContent = bitsBinari.map(Number).join('');
  document.getElementById('binariSuma').textContent = sumaActualBits();
  document.getElementById('binariRonda').textContent = rondaBinari + 1;
}

function obriRondaBinari(index) {
  rondaBinari = index;
  bitsBinari = PESOS_BINARI.map(() => false);
  binariBloquejat = false;
  pintaBinari();
}

bombetesBinari.addEventListener('click', (event) => {
  const boto = event.target.closest('.bombeta');
  if (!boto || binariBloquejat) return;

  const index = Number(boto.dataset.i);
  bitsBinari[index] = !bitsBinari[index];
  pintaBinari();
  mostraMissatgeRepte('binari', '');

  const ronda = RONDES_BINARI[rondaBinari];
  if (sumaActualBits() !== ronda.objectiu) return;

  binariBloquejat = true;
  const resultat = `${ronda.objectiu} en binari és ${bitsBinari.map(Number).join('')}.`;
  if (rondaBinari + 1 === RONDES_BINARI.length) {
    mostraMissatgeRepte('binari', `${resultat} Ja saps comptar amb llums!`, 'be');
    marcaRepteSuperat('binari');
    return;
  }

  mostraMissatgeRepte('binari', `${resultat} Molt bé!`, 'be');
  temporitzadorBinari = setTimeout(() => obriRondaBinari(rondaBinari + 1), 1700);
});

function iniciaBinari() {
  clearTimeout(temporitzadorBinari);
  obriRondaBinari(0);
  mostraMissatgeRepte('binari', '');
}

document.getElementById('binariReinicia').addEventListener('click', iniciaBinari);
reinicisReptes.push(iniciaBinari);
iniciaBinari();

// ---------- Repte 06: La pila i la cua (LIFO i FIFO) ----------
const OBJECTES_PILA = {
  blau: { nom: 'regal blau', foto: 'regal-blau' },
  roig: { nom: 'capsa roja', foto: 'regal-roig' },
  marro: { nom: 'regal de paper', foto: 'regal-marro' },
  bola: { nom: 'bola', foto: 'bola' },
  ninot: { nom: 'ninot de neu', foto: 'ninot' },
  angel: { nom: 'àngel', foto: 'angel' },
  trencanous: { nom: 'trencanous', foto: 'trencanous' },
  noel: { nom: 'Pare Noel', foto: 'noel' },
};

const RONDES_PILA = [
  {
    tipus: 'pila',
    entra: 'apila',
    ix: 'desapila',
    nota: 'Una pila de regals: s’entra i s’ix per dalt.',
    pregunta: 'Què ix ara de la pila? Toca’l.',
    regla: 'En una pila ix l’últim que ha entrat (LIFO): el de dalt de tot.',
    passos: ['blau', 'roig', null, 'marro', 'bola', null, null],
  },
  {
    tipus: 'cua',
    entra: 'encua',
    ix: 'desencua',
    nota: 'La cua per a vore els Reis: s’entra per la dreta i s’ix per l’esquerra.',
    pregunta: 'Qui passa ara a vore els Reis? Toca’l.',
    regla: 'En una cua ix el primer que ha arribat (FIFO): el que més temps porta esperant.',
    passos: ['ninot', 'angel', 'trencanous', null, 'noel', null, null],
  },
];

const pilaCodi = document.getElementById('pilaCodi');
const pilaCaixa = document.getElementById('pilaCaixa');
let partidaPila = null;

function pintaPilaOCua() {
  const ronda = RONDES_PILA[partidaPila.ronda];
  pilaCodi.innerHTML = '';

  ronda.passos.forEach((clauCosa, index) => {
    const linia = document.createElement('p');
    linia.className = 'codi__linia';
    if (index < partidaPila.pas) linia.classList.add('feta');
    if (index === partidaPila.pas) linia.classList.add('activa');

    let text = clauCosa
      ? `${ronda.tipus}.${ronda.entra}("${OBJECTES_PILA[clauCosa].nom}")`
      : `${ronda.tipus}.${ronda.ix}()`;
    if (!clauCosa && index < partidaPila.pas) {
      text += `  → ${OBJECTES_PILA[partidaPila.eixits[index]].nom}`;
    }
    if (!clauCosa && index === partidaPila.pas) {
      text += '  → ?';
    }
    linia.textContent = text;
    pilaCodi.appendChild(linia);
  });

  pilaCaixa.dataset.tipus = ronda.tipus;
  pilaCaixa.innerHTML = '';

  partidaPila.dins.forEach((clauCosa) => {
    const boto = document.createElement('button');
    boto.type = 'button';
    boto.className = clauCosa === partidaPila.nova ? 'cosa cosa--nova' : 'cosa';
    boto.dataset.cosa = clauCosa;
    boto.innerHTML = `<img src="img/retalls/${OBJECTES_PILA[clauCosa].foto}.webp" alt=""><span>${OBJECTES_PILA[clauCosa].nom}</span>`;
    pilaCaixa.appendChild(boto);
  });

  partidaPila.nova = null;
  document.getElementById('pilaNota').textContent = ronda.nota;
}

function avancaPasPila() {
  const sessio = partidaPila;
  const ronda = RONDES_PILA[partidaPila.ronda];
  pintaPilaOCua();

  if (partidaPila.pas >= ronda.passos.length) {
    if (partidaPila.ronda + 1 === RONDES_PILA.length) {
      mostraMissatgeRepte('pila', 'Molt bé! Pila: ix l’últim que entra. Cua: ix el primer que arriba.', 'be');
      marcaRepteSuperat('pila');
      return;
    }

    mostraMissatgeRepte('pila', 'Molt bé! Ara, el mateix amb una cua.', 'be');
    setTimeout(() => {
      if (partidaPila !== sessio) return;
      partidaPila = { ronda: sessio.ronda + 1, pas: 0, dins: [], eixits: {}, nova: null };
      avancaPasPila();
    }, reduirMoviment ? 300 : 1800);
    return;
  }

  const clauCosa = ronda.passos[partidaPila.pas];
  if (clauCosa === null) {
    mostraMissatgeRepte('pila', ronda.pregunta);
    return;
  }

  setTimeout(() => {
    if (partidaPila !== sessio) return;
    partidaPila.dins.push(clauCosa);
    partidaPila.nova = clauCosa;
    partidaPila.pas++;
    avancaPasPila();
  }, reduirMoviment ? 0 : 700);
}

pilaCaixa.addEventListener('click', (event) => {
  const boto = event.target.closest('.cosa');
  if (!boto || !partidaPila) return;

  const ronda = RONDES_PILA[partidaPila.ronda];
  if (ronda.passos[partidaPila.pas] !== null) return;

  const esperat = ronda.tipus === 'pila'
    ? partidaPila.dins[partidaPila.dins.length - 1]
    : partidaPila.dins[0];

  if (boto.dataset.cosa !== esperat) {
    sacsejaElement(boto);
    mostraMissatgeRepte('pila', ronda.regla, 'mal');
    return;
  }

  const tret = ronda.tipus === 'pila' ? partidaPila.dins.pop() : partidaPila.dins.shift();
  partidaPila.eixits[partidaPila.pas] = tret;
  partidaPila.pas++;
  avancaPasPila();
});

function iniciaPila() {
  partidaPila = { ronda: 0, pas: 0, dins: [], eixits: {}, nova: null };
  avancaPasPila();
}

function iniciaSiCalPila() {
  if (!partidaPila) iniciaPila();
}

document.getElementById('pilaReinicia').addEventListener('click', iniciaPila);
reinicisReptes.push(() => {
  if (partidaPila) iniciaPila();
});

// ---------- Repte 07: Caça l'error (depuració) ----------
const PROGRAMES_ERROR = [
  {
    vol: 'Hauria de comptar els dies que falten per a Nadal i, en acabar, felicitar-lo.',
    linies: ['int dies = 24;', 'while (dies > 0) {', '    escriu("Falten " + dies + " dies");', '    dies = dies + 1;', '}', 'escriu("Bon Nadal!");'],
    mal: 3,
    be: '    dies = dies - 1;',
    pista: 'Esta línia està bé. Fixa’t en com canvia «dies» a cada volta.',
    perque: 'Sumant 1, «dies» no arriba mai a 0 i el bucle no s’acaba: és un bucle infinit. Calia restar.',
  },
  {
    vol: 'Hauria de guardar 10 boles roges en un vector.',
    linies: ['String[] boles = new String[10];', 'for (int i = 0; i <= 10; i++) {', '    boles[i] = "roja";', '}'],
    mal: 1,
    be: 'for (int i = 0; i < 10; i++) {',
    pista: 'Esta línia està bé. Compta quantes voltes fa el bucle.',
    perque: 'Un vector de 10 caselles va de la 0 a la 9. Amb «<=» el bucle intenta escriure en la casella 10, que no existix.',
  },
  {
    vol: 'Hauria de desitjar un bon any després de les 12 campanades.',
    linies: ['int raims = 0;', 'for (int c = 1; c <= 12; c++) {', '    raims = raims + 1;', '}', 'if (raims != 12) {', '    escriu("Feliç any nou!");', '}'],
    mal: 4,
    be: 'if (raims == 12) {',
    pista: 'Esta línia està bé. Mira quan s’escriu la felicitació.',
    perque: 'La condició està al revés: «!=» vol dir «diferent de». Amb els 12 raïms menjats, no felicitaria mai.',
  },
];

const errorCodi = document.getElementById('errorCodi');
const botoErrorSeguent = document.getElementById('errorSeguent');
let rondaError = 0;

function pintaProgramaError() {
  const programa = PROGRAMES_ERROR[rondaError];
  document.getElementById('errorVol').textContent = programa.vol;
  document.getElementById('errorRonda').textContent = rondaError + 1;
  errorCodi.classList.remove('resolt');
  errorCodi.innerHTML = '';

  programa.linies.forEach((text, index) => {
    const boto = document.createElement('button');
    boto.type = 'button';
    boto.className = 'codi__linia';
    boto.dataset.n = index;
    boto.textContent = text;
    errorCodi.appendChild(boto);
  });

  botoErrorSeguent.hidden = true;
  mostraMissatgeRepte('error', '');
}

errorCodi.addEventListener('click', (event) => {
  const boto = event.target.closest('.codi__linia');
  if (!boto) return;

  const programa = PROGRAMES_ERROR[rondaError];
  if (Number(boto.dataset.n) !== programa.mal) {
    sacsejaElement(boto);
    mostraMissatgeRepte('error', programa.pista, 'mal');
    return;
  }

  boto.textContent = programa.be;
  boto.classList.add('trobada');
  errorCodi.classList.add('resolt');
  mostraMissatgeRepte('error', programa.perque, 'be');

  if (rondaError + 1 === PROGRAMES_ERROR.length) {
    marcaRepteSuperat('error');
  } else {
    botoErrorSeguent.hidden = false;
  }
});

botoErrorSeguent.addEventListener('click', () => {
  rondaError++;
  pintaProgramaError();
});

function iniciaError() {
  rondaError = 0;
  pintaProgramaError();
}

document.getElementById('errorReinicia').addEventListener('click', iniciaError);
reinicisReptes.push(iniciaError);
iniciaError();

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
