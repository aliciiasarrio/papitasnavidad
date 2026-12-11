const seccioArbre = document.getElementById('arbre');
const avet = document.getElementById('avet');
const capaAdorns = document.getElementById('adorns');
const capaLlums = document.getElementById('llums');
const estrellaDalt = document.getElementById('estrellaDalt');
const botoLlums = document.getElementById('botoLlums');
const botoEstrella = document.getElementById('botoEstrella');
const campNom = document.getElementById('campNom');
const nomPenjoll = document.getElementById('nomPenjoll');
const MAX_ADORNS = 40;

// Contorn de la silueta de l'avet en % de la foto: [y, esquerra, dreta]
const PERFIL_AVET = [
  [5, 49, 52],
  [10, 45, 55],
  [18, 41, 59],
  [26, 34, 64],
  [34, 32, 67],
  [42, 27, 71],
  [50, 22, 79],
  [54, 16, 87],
  [62, 13, 84],
  [66, 6, 87],
  [70, 7, 93],
  [82, 7, 94],
  [88, 18, 93],
];

function dinsAvet(x, y) {
  const tramIndex = PERFIL_AVET.findIndex((fila) => fila[0] >= y);
  if (tramIndex < 1) return false;
  const [y0, esquerra0, dreta0] = PERFIL_AVET[tramIndex - 1];
  const [y1, esquerra1, dreta1] = PERFIL_AVET[tramIndex];
  const fraccio = (y - y0) / (y1 - y0);
  return x >= lerp(esquerra0, esquerra1, fraccio) && x <= lerp(dreta0, dreta1, fraccio);
}

function puntAtzar() {
  let x;
  let y;
  do {
    x = atzar(6, 94);
    y = atzar(6, 88);
  } while (!dinsAvet(x, y));
  return { x, y };
}

let estatAvet = memoria.llig('nadal-avet', { adorns: [], llums: false, estrella: false });
const tipusAdornsDisponibles = Array.from(document.querySelectorAll('input[name="adorn"]'), (radio) => radio.value);
estatAvet.adorns = estatAvet.adorns.filter(
  (adorn) => tipusAdornsDisponibles.includes(adorn.tipus) && dinsAvet(adorn.x, adorn.y)
);

function guardaAvet() {
  memoria.guarda('nadal-avet', estatAvet);
}

function actualitzaBoto(boto, actiu, textSi, textNo) {
  boto.setAttribute('aria-pressed', String(actiu));
  boto.textContent = actiu ? textSi : textNo;
}

function penja(adorn) {
  const penjat = document.createElement('span');
  penjat.className = 'penjat';
  penjat.dataset.tipus = adorn.tipus;
  penjat.style.left = `${adorn.x}%`;
  penjat.style.top = `${adorn.y}%`;
  penjat.style.animationDelay = `0s, ${atzar(-3, 0).toFixed(2)}s`;
  penjat.innerHTML = `<img src="img/retalls/${adorn.tipus}.webp" alt="">`;
  if (adorn.nom) {
    const etiquetaNom = document.createElement('span');
    etiquetaNom.className = 'penjat__nom';
    etiquetaNom.textContent = adorn.nom;
    etiquetaNom.style.setProperty('--lletres', adorn.nom.length);
    penjat.appendChild(etiquetaNom);
  }
  capaAdorns.appendChild(penjat);
}

function comptaAdorns() {
  const n = estatAvet.adorns.length;
  document.getElementById('adornsCompte').textContent = n;
  document.getElementById('adornsText').textContent = n === 1 ? 'adorn penjat' : 'adorns penjats';
}

function afegeixAdorn(x, y) {
  const tipus = document.querySelector('input[name="adorn"]:checked').value;
  const adorn = { tipus, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  if (tipus === 'penjoll') {
    const nom = nomPenjoll.value.trim();
    if (!nom) {
      mostraAvis('Escriu primer un nom per al penjoll.');
      nomPenjoll.focus();
      return;
    }
    adorn.nom = nom;
    memoria.guarda('nadal-nom', nom);
  }
  estatAvet.adorns.push(adorn);
  if (estatAvet.adorns.length > MAX_ADORNS) {
    estatAvet.adorns.shift();
    capaAdorns.firstElementChild.remove();
  }
  penja(adorn);
  comptaAdorns();
  guardaAvet();
}

avet.addEventListener('click', (e) => {
  const caixa = avet.getBoundingClientRect();
  const x = ((e.clientX - caixa.left) / caixa.width) * 100;
  const y = ((e.clientY - caixa.top) / caixa.height) * 100;
  if (dinsAvet(x, y)) afegeixAdorn(x, y);
});

avet.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  const punt = puntAtzar();
  afegeixAdorn(punt.x, punt.y);
});

nomPenjoll.value = memoria.llig('nadal-nom', '');
campNom.hidden = document.querySelector('input[name="adorn"]:checked').value !== 'penjoll';
document.querySelector('.safata').addEventListener('change', (e) => {
  if (e.target.name !== 'adorn') return;
  campNom.hidden = e.target.value !== 'penjoll';
  if (!campNom.hidden) nomPenjoll.focus();
});
nomPenjoll.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const punt = puntAtzar();
  afegeixAdorn(punt.x, punt.y);
});

const punts = Array.from({ length: 60 }, puntAtzar).sort((a, b) => a.y - b.y);
punts.forEach((punt, i) => {
  const llum = document.createElement('span');
  llum.className = 'llum';
  llum.style.left = `${punt.x}%`;
  llum.style.top = `${punt.y}%`;
  llum.style.setProperty('--retard', `${(i * 0.025).toFixed(3)}s`);
  llum.style.animationDelay = `${atzar(-1.6, 0).toFixed(2)}s`;
  capaLlums.appendChild(llum);
});

function posaLlums(encesos) {
  estatAvet.llums = encesos;
  seccioArbre.classList.toggle('llums', encesos);
  seccioArbre.classList.toggle('fosc', encesos);
  actualitzaBoto(botoLlums, encesos, 'Apaga els llums', 'Encén els llums');
}

function posaEstrella(posada) {
  estatAvet.estrella = posada;
  estrellaDalt.classList.toggle('posada', posada);
  actualitzaBoto(botoEstrella, posada, 'Lleva l’estrella', 'Posa l’estrella');
}

botoLlums.addEventListener('click', () => {
  posaLlums(!estatAvet.llums);
  guardaAvet();
  demana();
});

botoEstrella.addEventListener('click', () => {
  posaEstrella(!estatAvet.estrella);
  guardaAvet();
});

document.getElementById('botoBuida').addEventListener('click', () => {
  estatAvet.adorns = [];
  capaAdorns.innerHTML = '';
  comptaAdorns();
  guardaAvet();
});

// recuperem com estava l'avet l'última volta
estatAvet.adorns.forEach(penja);
posaLlums(estatAvet.llums);
posaEstrella(estatAvet.estrella);
comptaAdorns();
