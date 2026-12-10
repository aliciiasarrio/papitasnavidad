const URL_RECEPTES = 'https://www.apuntmedia.es/programes/la-cuina-de-morera/receptes/';

const FINESTRES_ADVENT = [
  { foto: 'taronja', titol: 'Taronja', text: 'Al desembre la taronja valenciana està en plena collita: de l’horta al mercat i a la taula.' },
  { foto: 'bola', titol: 'Bola de vidre', text: 'Les boles de vidre bufat per a l’arbre van nàixer a Lauscha, un poble d’Alemanya, al segle XIX.' },
  { foto: 'torro', titol: 'Torró', text: 'El tou és de Xixona i el dur, d’Alacant. Tots dos tenen indicació geogràfica protegida.' },
  { foto: 'flor', titol: 'Flor de Pasqua', text: 'Allò roig no són pètals: són fulles que es diuen bràctees. La planta ve de Mèxic.' },
  { foto: 'pastissets', titol: 'Pastissets', text: 'De moniato i canyella, amb sucre per damunt: el dolç casolà del Nadal valencià.', recepta: 'pastissets-nadal_138_1827494.html' },
  { foto: 'bola-rosa', titol: 'Abans de les boles', text: 'Els primers arbres de Nadal es decoraven amb pomes, nous i dolços.' },
  { foto: 'raim', titol: 'Raïm', text: 'Molts raïms de Cap d’Any són del Vinalopó, on creixen dins d’una bossa de paper a la mateixa parra.' },
  { foto: 'campaneta', titol: 'Missa del Gall', text: 'Les campanes la criden a mitjanit: és la missa de la Nit de Nadal.' },
  { foto: 'peladilles', titol: 'Peladilles', text: 'Ametles cobertes de sucre. Alcoi i Casinos en tenen fama.' },
  { foto: 'angel', titol: 'L’àngel', text: 'Al betlem, l’àngel és qui anuncia als pastors que Jesús ha nascut.' },
  { foto: 'casca', titol: 'Casca de Reis', text: 'Massapà en forma d’anell, farcit i decorat amb fruita confitada.', recepta: 'video-casca-reis_138_1827497.html' },
  { foto: 'ninot', titol: 'Ninot de neu', text: 'A la ciutat de València quasi mai neva. Per a fer-ne un, cal pujar a la muntanya.' },
  { foto: 'espelma', titol: 'Santa Llúcia', text: 'Per Santa Llúcia, un pas de puça: les vesprades comencen a allargar.' },
  { foto: 'langostins', titol: 'Marisc', text: 'La Nit de Nadal, en moltes cases el sopar comença amb marisc.', recepta: 'video-ostres-mariscada_138_1746123.html' },
  { foto: 'trencanous', titol: 'El Trencanous', text: 'El ballet de Txaikovski es va estrenar el desembre de 1892, a Sant Petersburg.' },
  { foto: 'cava', titol: 'Cava', text: 'A la Comunitat Valenciana també es fa cava: a Requena.' },
  { foto: 'reis', titol: 'Els Reis d’Alcoi', text: 'La cavalcada d’Alcoi és de les més antigues d’Espanya. A València, els Reis arriben per mar.' },
  { foto: 'rosco', titol: 'Roscó', text: 'Qui troba la fava, paga el roscó l’any que ve.' },
  { foto: 'noel', titol: 'Pare Noel', text: 'S’inspira en Sant Nicolau, un bisbe del segle IV que feia regals en secret.' },
  { foto: 'pilotes', titol: 'Putxero', text: 'El dinar del 25: brou, verdures i pilotes.', recepta: 'video-putxero-nadalenc-pilotes_138_1827493.html' },
  { foto: 'pinya', titol: 'Solstici', text: 'Cap al 21 de desembre arriba la nit més llarga de l’any.' },
  { foto: 'enfarinat', titol: 'Els Enfarinats', text: 'El 28 de desembre, a Ibi, es fa una batalla de farina, ous i petards.' },
  { foto: 'avet', titol: 'L’avet', text: 'L’avet roig, o pícea, és l’arbre de Nadal de tota la vida al centre i al nord d’Europa.' },
  { foto: 'estrella', titol: 'Nit de Nadal', text: 'L’estrella de dalt de l’arbre recorda l’estel de Betlem. Bon Nadal!' },
];

// ordre desordenat propi d'un calendari d'Advent
const ORDRE_GRAELLA = [7, 15, 3, 20, 11, 1, 18, 9, 22, 5, 13, 24, 2, 17, 10, 6, 21, 14, 4, 19, 12, 23, 8, 16];
const TONS_PORTA = ['to-clar', 'to-pi', 'to-roig'];
const rutaImatgeAdvent = (nom) => (nom === 'avet' ? 'img/avet.webp' : `img/retalls/${nom}.webp`);

// al desembre només s'obrin finestres fins al dia actual; ?dia=N permet simular un altre dia
const diaProva = Number(new URLSearchParams(location.search).get('dia'));
const araAdvent = new Date();
const diaDeHui = diaProva >= 1 && diaProva <= 24 ? diaProva : (araAdvent.getMonth() === 11 ? araAdvent.getDate() : 0);
const maximObrible = diaDeHui > 0 ? diaDeHui : 24;

const graellaAdvent = document.getElementById('graella');
const comptadorAdvent = document.getElementById('adventObertes');
let diesOberts = memoria.llig('nadal-advent', []);

function guardaAdvent() {
  memoria.guarda('nadal-advent', diesOberts);
}

graellaAdvent.innerHTML = ORDRE_GRAELLA.map((dia, idx) => {
  const fitxa = FINESTRES_ADVENT[dia - 1];
  const to = dia === 24 ? 'to-or' : TONS_PORTA[idx % TONS_PORTA.length];
  return `
    <li class="finestra ${to}" data-dia="${dia}">
      <button class="finestra__boto" type="button">
        <span class="finestra__dins">
          <img src="${rutaImatgeAdvent(fitxa.foto)}" alt="" loading="lazy">
          <span class="finestra__nom">${fitxa.titol}</span>
        </span>
        <span class="finestra__porta">
          <span class="finestra__num">${dia}</span>
          <span class="finestra__mes etiqueta">des</span>
        </span>
      </button>
    </li>`;
}).join('');

const casellesAdvent = [...graellaAdvent.children];

function actualitzaCalendari() {
  casellesAdvent.forEach((casella) => {
    const dia = Number(casella.dataset.dia);
    const oberta = diesOberts.includes(dia);
    const bloquejada = dia > maximObrible;

    casella.classList.toggle('oberta', oberta);
    casella.classList.toggle('bloquejada', bloquejada);
    casella.classList.toggle('hui', dia === diaDeHui);

    const etiqueta = oberta
      ? `${dia} de desembre: ${FINESTRES_ADVENT[dia - 1].titol}`
      : `${dia} de desembre${bloquejada ? ', encara no es pot obrir' : ''}`;
    casella.querySelector('button').setAttribute('aria-label', etiqueta);
  });

  comptadorAdvent.textContent = diesOberts.length;
}

graellaAdvent.classList.add('quiet');
actualitzaCalendari();
setTimeout(() => graellaAdvent.classList.remove('quiet'), 60);

graellaAdvent.addEventListener('click', (e) => {
  const casella = e.target.closest('.finestra');
  if (!casella) return;

  const dia = Number(casella.dataset.dia);
  if (dia > maximObrible) {
    casella.classList.remove('tremola');
    requestAnimationFrame(() => casella.classList.add('tremola'));
    mostraAvis(`Encara no! Aquesta finestra s’obri el ${dia} de desembre.`);
    return;
  }

  const jaOberta = diesOberts.includes(dia);
  if (!jaOberta) {
    diesOberts.push(dia);
    guardaAdvent();
    casella.classList.add('obrint');
    setTimeout(() => casella.classList.remove('obrint'), 900);
  }
  actualitzaCalendari();

  // deixem que la porta s'òbriga abans de mostrar el detall
  setTimeout(() => obriDetall(dia, casella), jaOberta || reduirMoviment ? 0 : 750);
});

document.getElementById('adventTanca').addEventListener('click', () => {
  diesOberts = [];
  guardaAdvent();
  actualitzaCalendari();
});

const modalSorpresa = document.getElementById('sorpresa');
const enllacRecepta = document.getElementById('sorpresaRecepta');

function obriDetall(dia, casella) {
  const fitxa = FINESTRES_ADVENT[dia - 1];
  const to = [...casella.classList].find((c) => c.startsWith('to-')) || 'to-clar';

  document.getElementById('sorpresaFoto').className = `sorpresa__foto ${to}`;
  document.getElementById('sorpresaImg').src = rutaImatgeAdvent(fitxa.foto);
  document.getElementById('sorpresaDia').textContent = `${dia} de desembre`;
  document.getElementById('sorpresaTitol').textContent = fitxa.titol;
  document.getElementById('sorpresaFrase').textContent = fitxa.text;

  enllacRecepta.hidden = !fitxa.recepta;
  if (fitxa.recepta) enllacRecepta.href = URL_RECEPTES + fitxa.recepta;
  modalSorpresa.showModal();
}

modalSorpresa.addEventListener('click', (e) => {
  if (e.target === modalSorpresa) modalSorpresa.close();
});
