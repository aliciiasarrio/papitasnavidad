const trineu = document.getElementById('trineu');
const capaRegals = document.getElementById('regals');
const regalsCompte = document.getElementById('regalsCompte');
const regalsNum = document.getElementById('regalsNum');
const regalsText = document.getElementById('regalsText');

const FOTOS_REGAL = ['regal-blau', 'regal-marro', 'regal-roig'];
const GRAVETAT = 0.45;
const MAX_REGALS = 40;

let volTrineu = null;
let regalsActius = [];
let totalRegals = Number(memoria.llig('nadal-regals', 0)) || 0;
let bucleTrineu = false;

function pintaCompteRegals() {
  regalsCompte.hidden = totalRegals === 0;
  regalsNum.textContent = totalRegals;
  regalsText.textContent = totalRegals === 1 ? 'regal' : 'regals';
}

function arrancaVol() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const ample = trineu.offsetWidth || 280;
  const capALaDreta = Math.random() < 0.5;
  const baixa = Math.random() < 0.6;
  const yAlt = 70 + atzar(h * 0.04, h * 0.2);
  const yBaix = yAlt + atzar(h * 0.3, h * 0.45);

  volTrineu = {
    x0: capALaDreta ? -ample : w,
    x1: capALaDreta ? w : -ample,
    y0: baixa ? yAlt : yBaix,
    y1: baixa ? yBaix : yAlt,
    inici: performance.now(),
    durada: w < 900 ? 7000 : 10000,
    x: 0,
    y: 0,
  };

  trineu.classList.toggle('dreta', capALaDreta);
  trineu.hidden = false;
  arrancaBucleTrineu();
}

function programaVol(espera) {
  setTimeout(() => {
    if (document.hidden) {
      programaVol(5000);
      return;
    }
    arrancaVol();
  }, espera);
}

function soltaRegals() {
  if (!volTrineu) return;

  trineu.classList.remove('tocat');
  requestAnimationFrame(() => trineu.classList.add('tocat'));

  const quants = Math.round(atzar(3, 5));
  const centreX = volTrineu.x + trineu.offsetWidth * 0.55;
  const centreY = volTrineu.y + trineu.offsetHeight * 0.6;
  const sentit = volTrineu.x1 > volTrineu.x0 ? 1 : -1;

  for (let i = 0; i < quants; i++) {
    if (regalsActius.length >= MAX_REGALS) break;
    const img = document.createElement('img');
    img.className = 'regal';
    img.src = `img/retalls/${FOTOS_REGAL[Math.floor(Math.random() * FOTOS_REGAL.length)]}.webp`;
    img.alt = '';
    capaRegals.appendChild(img);

    regalsActius.push({
      el: img,
      x: centreX + atzar(-30, 30),
      y: centreY,
      vx: sentit * atzar(1, 3) + atzar(-1.5, 1.5),
      vy: atzar(-7, -3),
      gir: atzar(-20, 20),
      velGir: atzar(-6, 6),
      bots: 0,
      quiet: false,
    });
  }

  totalRegals += quants;
  memoria.guarda('nadal-regals', totalRegals);
  pintaCompteRegals();

  regalsCompte.classList.remove('puja');
  requestAnimationFrame(() => regalsCompte.classList.add('puja'));

  if (totalRegals === quants) {
    mostraAvis('Ho, ho, ho! Segueix tocant el trineu quan passe.');
  }
  arrancaBucleTrineu();
}

function mouRegals() {
  const terra = window.innerHeight;
  regalsActius.forEach((regal) => {
    if (regal.quiet) return;
    regal.vy += GRAVETAT;
    regal.x += regal.vx;
    regal.y += regal.vy;
    regal.gir += regal.velGir;

    const alt = regal.el.offsetHeight || 50;
    if (regal.y + alt >= terra) {
      regal.y = terra - alt;
      regal.vy *= -0.45;
      regal.vx *= 0.6;
      regal.velGir *= 0.5;
      regal.bots++;

      if (regal.bots >= 3 || Math.abs(regal.vy) < 1.2) {
        regal.quiet = true;
        setTimeout(() => { regal.el.style.opacity = 0; }, 900);
        setTimeout(() => {
          regal.el.remove();
          regalsActius = regalsActius.filter((altre) => altre !== regal);
        }, 1600);
      }
    }

    regal.el.style.translate = `${regal.x}px ${regal.y}px`;
    regal.el.style.rotate = `${regal.gir}deg`;
  });
}

function mouTrineu(ara) {
  if (!volTrineu) return;
  const t = (ara - volTrineu.inici) / volTrineu.durada;
  if (t >= 1) {
    volTrineu = null;
    trineu.hidden = true;
    programaVol(atzar(9000, 16000));
    return;
  }

  volTrineu.x = lerp(volTrineu.x0, volTrineu.x1, t);
  volTrineu.y = lerp(volTrineu.y0, volTrineu.y1, t) + Math.sin(t * Math.PI * 4) * 10;
  trineu.style.translate = `${volTrineu.x}px ${volTrineu.y}px`;
}

function fotogramaTrineu(ara) {
  mouTrineu(ara);
  mouRegals();
  if (volTrineu || regalsActius.length) requestAnimationFrame(fotogramaTrineu);
  else bucleTrineu = false;
}

function arrancaBucleTrineu() {
  if (bucleTrineu) return;
  bucleTrineu = true;
  requestAnimationFrame(fotogramaTrineu);
}

pintaCompteRegals();
if (!reduirMoviment) {
  trineu.addEventListener('click', soltaRegals);
  programaVol(3500);
}
