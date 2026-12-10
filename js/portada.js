function iniciaTemporada() {
  const caixa = document.getElementById('temporada');
  document.getElementById('anyInici').textContent = ANY;
  document.getElementById('anyFi').textContent = ANY + 1;

  const fet = clamp((HUI - data(11, 1)) / (data(0, 6) - data(11, 1))) * 100;
  const pinta = () => caixa.style.setProperty('--fet', `${fet}%`);

  // dos frames d'espera perquè la transició s'aprecie en carregar
  if (document.hidden) pinta();
  else requestAnimationFrame(() => requestAnimationFrame(pinta));
}

iniciaTemporada();

const portada = document.getElementById('inici');
const finestra = document.getElementById('finestra');
const fotoPortada = finestra.querySelector('img');
const titolsPortada = document.querySelectorAll('.portada__titol');
const adornBola = document.getElementById('adornBola');
const adornPinya = document.getElementById('adornPinya');
const sobre = document.getElementById('portadaSobre');
const pistaPortada = document.getElementById('portadaPista');

// en quina part del scroll passa cada cosa (0 = comença la portada, 1 = acaba)
const FASES = {
  pista:    [0, 0.1],
  adorns:   [0, 0.4],
  finestra: [0, 0.7],
  titol:    [0.48, 0.64],
  text:     [0.62, 0.86],
};

function mouFinestra(obert) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const estret = w < 700;

  const dalt = lerp(h * (estret ? 0.3 : 0.2), 0, obert);
  const baix = lerp(h * (estret ? 0.22 : 0.1), 0, obert);
  const costat = lerp(w * (estret ? 0.14 : 0.355), 0, obert);
  const radi = ((w - 2 * costat) / 2) * (1 - obert);

  finestra.style.clipPath = `inset(${dalt}px ${costat}px ${baix}px ${costat}px round ${radi}px ${radi}px 0 0)`;
  fotoPortada.style.transform = `scale(${lerp(1.18, 1, obert)})`;
}

function mouTitols(obert, fosTitol) {
  const h = window.innerHeight;
  titolsPortada.forEach((titol) => {
    titol.style.transform = `translateY(${-obert * h * 0.06 - fosTitol * h * 0.06}px)`;
    titol.style.opacity = 1 - fosTitol;
  });
}

function mouAdorns(fora) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  adornBola.style.translate = `0 ${-fora * h * 0.5}px`;
  adornBola.style.opacity = 1 - fora;
  adornPinya.style.translate = `${-fora * w * 0.12}px ${fora * h * 0.25}px`;
  adornPinya.style.opacity = 1 - fora;
}

function mostraText(text) {
  sobre.style.opacity = text;
  sobre.style.transform = `translateY(${(1 - text) * 30}px)`;
  // evitem que es puga tabular cap als enllaços quan encara estan ocults
  sobre.style.visibility = text > 0 ? 'visible' : 'hidden';
}

function pintaPortada() {
  const scroll = reduirMoviment ? 1 : progres(portada);
  const obert = frenaAlFinal(percentEntre(scroll, ...FASES.finestra));

  mouFinestra(obert);
  mouTitols(obert, percentEntre(scroll, ...FASES.titol));
  mouAdorns(percentEntre(scroll, ...FASES.adorns));
  mostraText(percentEntre(scroll, ...FASES.text));
  pistaPortada.style.opacity = 1 - percentEntre(scroll, ...FASES.pista);
  return obert;
}
