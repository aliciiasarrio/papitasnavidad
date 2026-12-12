const celDesitjos = document.getElementById('cel');
const formDesig = document.getElementById('formDesig');
const textDesig = document.getElementById('textDesig');
const comptadorDesitjos = document.getElementById('desitjosCompte');
const textComptadorDesitjos = document.getElementById('desitjosText');

const CLAU_DESITJOS = 'nadal-desitjos';
const MAX_DESITJOS = 60;
const ESTELS_FONS = 70;
const DURADA_VOL_NOTA_MS = 2300;

let desitjosGuardats = memoria.llig(CLAU_DESITJOS, []);

function creaEstelsDeFons() {
  for (let i = 0; i < ESTELS_FONS; i++) {
    const estel = document.createElement('span');
    estel.className = 'estel';
    estel.style.left = `${atzar(0, 100)}%`;
    estel.style.top = `${atzar(0, 100)}%`;
    estel.style.animationDelay = `${atzar(-2.6, 0).toFixed(2)}s`;
    celDesitjos.appendChild(estel);
  }
}

function pintaEstelDesig(desig, esNou) {
  const estel = document.createElement('span');
  estel.className = esNou ? 'estel estel--desig estel--nou' : 'estel estel--desig';
  estel.style.left = `${desig.x}%`;
  estel.style.top = `${desig.y}%`;
  estel.title = desig.text;
  celDesitjos.appendChild(estel);
}

function actualitzaComptadorDesitjos() {
  const total = desitjosGuardats.length;
  comptadorDesitjos.textContent = total;
  textComptadorDesitjos.textContent = total === 1 ? 'desig brilla' : 'desitjos brillen';
}

// En ordinador els desitjos van a la dreta i en mòbil dalt, sempre damunt dels campanars.
function triaPosicioCel() {
  if (window.innerWidth < 900) {
    return { x: atzar(6, 94), y: atzar(4, 34) };
  }
  return { x: atzar(48, 96), y: atzar(6, 44) };
}

function guardaNouDesig(desig) {
  desitjosGuardats.push(desig);
  if (desitjosGuardats.length > MAX_DESITJOS) desitjosGuardats.shift();
  memoria.guarda(CLAU_DESITJOS, desitjosGuardats);
  pintaEstelDesig(desig, true);
  actualitzaComptadorDesitjos();
}

function llancaNotaAlCel(text, posicio) {
  if (reduirMoviment) {
    guardaNouDesig({ text, ...posicio });
    return;
  }

  const origen = textDesig.getBoundingClientRect();
  const nota = document.createElement('p');
  nota.className = 'nota';
  nota.textContent = text;
  nota.style.left = `${origen.left}px`;
  nota.style.top = `${origen.top}px`;
  document.body.appendChild(nota);

  const caixaCel = celDesitjos.getBoundingClientRect();
  const dx = caixaCel.left + (posicio.x / 100) * caixaCel.width - (origen.left + nota.offsetWidth / 2);
  const dy = caixaCel.top + (posicio.y / 100) * caixaCel.height - (origen.top + nota.offsetHeight / 2);
  const gir = atzar(-25, 25).toFixed(0);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      nota.style.transform = `translate(${dx}px, ${dy}px) scale(.05) rotate(${gir}deg)`;
      nota.style.opacity = '0';
    });
  });

  setTimeout(() => {
    nota.remove();
    guardaNouDesig({ text, ...posicio });
  }, DURADA_VOL_NOTA_MS);
}

formDesig.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = textDesig.value.trim();
  if (!text) return;

  llancaNotaAlCel(text, triaPosicioCel());
  textDesig.value = '';
});

creaEstelsDeFons();
desitjosGuardats.forEach((desig) => pintaEstelDesig(desig, false));
actualitzaComptadorDesitjos();

// ---------- Nevada opcional damunt la plaça ----------
const seccioDesitjos = document.getElementById('desitjos');
const canvasNeu = document.getElementById('neu');
const contextNeu = canvasNeu.getContext('2d');
const botoNeu = document.getElementById('botoNeu');

let flocs = [];
let nevant = false;
let neuVisible = false;
let bucleNeuActiu = false;
let ampleNeu = 0;
let altNeu = 0;

function preparaFlocs() {
  ampleNeu = canvasNeu.width = seccioDesitjos.clientWidth;
  altNeu = canvasNeu.height = seccioDesitjos.clientHeight;
  const quantitat = Math.max(24, Math.round(ampleNeu / 8));
  flocs = Array.from({ length: quantitat }, () => ({
    x: Math.random() * ampleNeu,
    y: Math.random() * altNeu,
    radi: atzar(1, 3),
    velocitat: atzar(0.5, 1.6),
    oscilacio: Math.random() * 6,
  }));
}

function dibuixaFlocs() {
  contextNeu.clearRect(0, 0, ampleNeu, altNeu);
  if (!nevant) return;

  contextNeu.fillStyle = 'rgba(255, 255, 255, .85)';
  flocs.forEach((floc) => {
    contextNeu.beginPath();
    contextNeu.arc(floc.x, floc.y, floc.radi, 0, Math.PI * 2);
    contextNeu.fill();
  });
}

function animaNeu() {
  if (!nevant || !neuVisible) {
    contextNeu.clearRect(0, 0, ampleNeu, altNeu);
    bucleNeuActiu = false;
    return;
  }

  flocs.forEach((floc) => {
    floc.y += floc.velocitat;
    floc.oscilacio += 0.02;
    floc.x += Math.sin(floc.oscilacio) * 0.5;
    if (floc.y > altNeu) {
      floc.y = -4;
      floc.x = Math.random() * ampleNeu;
    }
  });

  dibuixaFlocs();
  requestAnimationFrame(animaNeu);
}

function arrancaNeuSiCal() {
  if (!nevant || !neuVisible) return;
  if (reduirMoviment) {
    dibuixaFlocs();
    return;
  }
  if (bucleNeuActiu) return;
  bucleNeuActiu = true;
  requestAnimationFrame(animaNeu);
}

botoNeu.addEventListener('click', () => {
  nevant = !nevant;
  botoNeu.setAttribute('aria-pressed', String(nevant));
  botoNeu.textContent = nevant ? 'Para la neu' : 'Fes que neve';

  if (nevant) {
    preparaFlocs();
    arrancaNeuSiCal();
  } else {
    contextNeu.clearRect(0, 0, ampleNeu, altNeu);
  }
});

new IntersectionObserver(([entrada]) => {
  neuVisible = entrada.isIntersecting;
  if (neuVisible) {
    arrancaNeuSiCal();
  } else if (nevant) {
    contextNeu.clearRect(0, 0, ampleNeu, altNeu);
  }
}).observe(seccioDesitjos);

window.addEventListener('resize', () => {
  if (!nevant) return;
  preparaFlocs();
  if (reduirMoviment && neuVisible) dibuixaFlocs();
});
