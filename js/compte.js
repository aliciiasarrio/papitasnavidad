const MESOS = { 11: 'desembre', 0: 'gener' };
const FITES = [
  { id: 'nit-de-nadal', nom: 'Nit de Nadal', quan: data(11, 24), foto: 'estrella', per: 'per a Nit de Nadal' },
  {
    id: 'cap-d-any',
    nom: 'Cap d’Any',
    quan: data(0, 1),
    diaCalendari: data(11, 31),
    foto: 'raim',
    per: 'per a Cap d’Any',
    text: '31 de desembre · campanades a mitjanit',
  },
  { id: 'reis', nom: 'Arriben els Reis', quan: data(0, 5), foto: 'casca', per: 'per als Reis' },
];
const INICI_TEMPORADA = data(11, 1);

const compteBoto = document.getElementById('compteBoto');
const comptePanell = document.getElementById('comptePanell');
const compteLlista = document.getElementById('compteLlista');

const textData = (fita) =>
  fita.text || `${SETMANA[fita.quan.getDay()]}, ${fita.quan.getDate()} de ${MESOS[fita.quan.getMonth()]}`;

// una data acaba al final del dia, excepte Cap d'Any que apunta a mitjanit
const fiDe = (fita) => (fita.diaCalendari ? fita.quan : new Date(fita.quan.getTime() + DIA));

function desglossa(ms) {
  return {
    dies: Math.floor(ms / DIA),
    hores: Math.floor(ms / HORA) % 24,
    minuts: Math.floor(ms / MINUT) % 60,
    segons: Math.floor(ms / SEGON) % 60,
  };
}

compteLlista.innerHTML = FITES.map((fita, i) => `
  <li class="fita">
    <span class="fita__foto"><img src="img/retalls/${fita.foto}.webp" alt=""></span>
    <div>
      <p class="fita__nom">${fita.nom}</p>
      <p class="fita__data">${textData(fita)}</p>
      <p class="fita__rellotge">
        <span><b>00</b>d</span><span><b>00</b>h</span><span><b>00</b>min</span><span><b>00</b>s</span>
      </p>
      <div class="fita__barra"><span></span></div>
    </div>
    <button class="fita__afegir" type="button" data-i="${i}" title="Afegir al calendari" aria-label="Afegir ${fita.nom} al calendari">+</button>
  </li>
`).join('');

const filesFita = [...compteLlista.children];

function resumCompte() {
  const ara = new Date();
  const proxima = FITES.findIndex((fita) => fiDe(fita) > ara);
  filesFita.forEach((li, i) => li.classList.toggle('fita--proxima', i === proxima));

  const resum = document.getElementById('compteResum');
  if (proxima < 0) {
    resum.textContent = 'Fins al pròxim Nadal';
    return;
  }

  const fita = FITES[proxima];
  const n = diesFins(fita.diaCalendari || fita.quan);
  resum.innerHTML = n <= 0
    ? `Hui: <b>${fita.nom}</b>`
    : `<b>${n} ${n === 1 ? 'dia' : 'dies'}</b> <span class="compte__qui">${fita.per}</span>`;
}

function pintaRellotges() {
  const ara = Date.now();
  FITES.forEach((fita, i) => {
    const fila = filesFita[i];
    const rellotge = fila.querySelector('.fita__rellotge');
    fila.querySelector('.fita__barra span').style.width =
      `${clamp((ara - INICI_TEMPORADA) / (fita.quan - INICI_TEMPORADA)) * 100}%`;

    const resta = fita.quan - ara;
    if (resta <= 0) {
      rellotge.innerHTML = `<span class="fita__arribat">${fiDe(fita) > ara ? 'És hui!' : 'Ja ha passat'}</span>`;
      return;
    }

    const valors = Object.values(desglossa(resta));
    rellotge.querySelectorAll('b').forEach((b, j) => {
      b.textContent = String(valors[j]).padStart(2, '0');
    });
  });
}

function descarregaIcs(fita) {
  const dia = fita.diaCalendari || fita.quan;
  const dema = new Date(dia.getTime() + DIA);
  const format = (d) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nadal a Valencia//CA',
    'BEGIN:VEVENT',
    `UID:${fita.id}-${format(dia)}@nadal-valencia`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART;VALUE=DATE:${format(dia)}`,
    `DTEND;VALUE=DATE:${format(dema)}`,
    `SUMMARY:${fita.nom}`,
    'LOCATION:València',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${fita.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), SEGON);
}

let intervalRellotge = null;

function obriCompte(obrir) {
  comptePanell.hidden = !obrir;
  compteBoto.setAttribute('aria-expanded', String(obrir));
  clearInterval(intervalRellotge);
  if (obrir) {
    pintaRellotges();
    intervalRellotge = setInterval(pintaRellotges, SEGON);
  }
}

compteBoto.addEventListener('click', () => obriCompte(comptePanell.hidden));

compteLlista.addEventListener('click', (e) => {
  const boto = e.target.closest('.fita__afegir');
  if (boto) descarregaIcs(FITES[Number(boto.dataset.i)]);
});

document.addEventListener('click', (e) => {
  if (!comptePanell.hidden && !e.target.closest('#compte')) obriCompte(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !comptePanell.hidden) {
    obriCompte(false);
    compteBoto.focus();
  }
});

resumCompte();
setInterval(resumCompte, MINUT);
