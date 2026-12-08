// =========================================================
// Nadal a València · app.js
// La portada (una finestra que s'obri amb el scroll),
// el compte enrere de la barra i tres jocs:
// el calendari d'Advent, l'avet i els desitjos.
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

  // ---------- Dates de la temporada ----------
  const AVUI = new Date();
  AVUI.setHours(0, 0, 0, 0);
  // de juliol a desembre mirem el Nadal d'enguany; de gener a juny, el que acaba de passar
  const ANY = AVUI.getMonth() >= 6 ? AVUI.getFullYear() : AVUI.getFullYear() - 1;
  const data = (mes, dia) => new Date(mes === 11 ? ANY : ANY + 1, mes, dia); // 11 = desembre, 0 = gener
  const diesFins = (d) => Math.round((d - AVUI) / 86400000);
  const SETMANA = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];

  // temporada de la portada: anys i punt de hui dins de la línia (de l'1 de desembre al 6 de gener)
  (function temporada() {
    const caixa = document.getElementById('temporada');
    const hui = caixa.querySelector('.temporada__hui');
    const MESOS_CURTS = ['gen', 'febr', 'març', 'abr', 'maig', 'juny', 'jul', 'ag', 'set', 'oct', 'nov', 'des'];
    document.getElementById('anyInici').textContent = ANY;
    document.getElementById('anyFi').textContent = ANY + 1;
    const fet = clamp((AVUI - data(11, 1)) / (data(0, 6) - data(11, 1))) * 100;
    hui.dataset.text = `Hui · ${AVUI.getDate()} ${MESOS_CURTS[AVUI.getMonth()]}`;
    const pinta = () => caixa.style.setProperty('--fet', `${fet}%`);
    // dos frames d'espera perquè la línia es «pinte» amb la transició en carregar
    if (document.hidden) pinta(); else requestAnimationFrame(() => requestAnimationFrame(pinta));
  })();


  // =========================================================
  // COMPTE ENRERE: botó de la barra que obri un panell
  // =========================================================
  const MESOS = { 11: 'desembre', 0: 'gener' };
  const FITES = [
    { id: 'nit-de-nadal', nom: 'Nit de Nadal', quan: data(11, 24), foto: 'estrella', per: 'per a Nit de Nadal' },
    { id: 'cap-d-any', nom: 'Cap d’Any', quan: data(0, 1), dia: data(11, 31), foto: 'raim', per: 'per a Cap d’Any',
      text: '31 de desembre · campanades a mitjanit' },
    { id: 'reis', nom: 'Arriben els Reis', quan: data(0, 5), foto: 'casca', per: 'per als Reis' },
  ];
  const INICI_TEMPORADA = data(11, 1);
  const compteBoto = document.getElementById('compteBoto');
  const comptePanell = document.getElementById('comptePanell');
  const compteLlista = document.getElementById('compteLlista');

  const textData = (f) => f.text || `${SETMANA[f.quan.getDay()]}, ${f.quan.getDate()} de ${MESOS[f.quan.getMonth()]}`;
  // una data "s'acaba" al final del seu dia (les campanades, just a mitjanit)
  const fiDe = (f) => (f.dia ? f.quan : new Date(f.quan.getTime() + 864e5));

  compteLlista.innerHTML = FITES.map((f, i) => `
    <li class="fita">
      <span class="fita__foto"><img src="img/retalls/${f.foto}.webp" alt=""></span>
      <div>
        <p class="fita__nom">${f.nom}</p>
        <p class="fita__data">${textData(f)}</p>
        <p class="fita__rellotge">
          <span><b>00</b>d</span><span><b>00</b>h</span><span><b>00</b>min</span><span><b>00</b>s</span>
        </p>
        <div class="fita__barra"><span></span></div>
      </div>
      <button class="fita__afegir" type="button" data-i="${i}" title="Afegir al calendari" aria-label="Afegir ${f.nom} al calendari">+</button>
    </li>`).join('');
  const filesFita = [...compteLlista.children];

  // el text del botó: dies que falten per a la pròxima data
  function resumCompte() {
    const ara = new Date();
    const propera = FITES.findIndex((f) => fiDe(f) > ara);
    filesFita.forEach((li, i) => li.classList.toggle('fita--propera', i === propera));
    const resum = document.getElementById('compteResum');
    if (propera < 0) { resum.textContent = 'Fins al pròxim Nadal'; return; }
    const f = FITES[propera];
    const n = diesFins(f.dia || f.quan);
    resum.innerHTML = n <= 0
      ? `Hui: <b>${f.nom}</b>`
      : `<b>${n} ${n === 1 ? 'dia' : 'dies'}</b> <span class="compte__qui">${f.per}</span>`;
  }

  // els rellotges del panell (dies, hores, minuts i segons)
  function pintaRellotges() {
    const ara = Date.now();
    FITES.forEach((f, i) => {
      const fila = filesFita[i];
      const rellotge = fila.querySelector('.fita__rellotge');
      fila.querySelector('.fita__barra span').style.width =
        `${clamp((ara - INICI_TEMPORADA) / (f.quan - INICI_TEMPORADA)) * 100}%`;
      const resta = f.quan - ara;
      if (resta <= 0) {
        rellotge.innerHTML = `<span class="fita__arribat">${fiDe(f) > ara ? 'És hui!' : 'Ja ha passat'}</span>`;
        return;
      }
      const valors = [Math.floor(resta / 864e5), Math.floor(resta / 36e5) % 24, Math.floor(resta / 6e4) % 60, Math.floor(resta / 1e3) % 60];
      rellotge.querySelectorAll('b').forEach((b, j) => {
        const text = String(valors[j]).padStart(2, '0');
        if (b.textContent === text) return;
        b.textContent = text;
        b.classList.remove('canvi');
        void b.offsetWidth;          // truc per a reiniciar l'animació
        b.classList.add('canvi');
      });
    });
  }

  // fitxer .ics: el saben obrir Google Calendar, el calendari de l'iPhone i Outlook
  function descarregaIcs(f) {
    const dia = f.dia || f.quan;
    const endema = new Date(dia.getTime() + 864e5);
    const format = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nadal a Valencia//CA', 'BEGIN:VEVENT',
      `UID:${f.id}-${format(dia)}@nadal-valencia`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;VALUE=DATE:${format(dia)}`,
      `DTEND;VALUE=DATE:${format(endema)}`,
      `SUMMARY:${f.nom}`, 'LOCATION:València', 'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `${f.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  let intervalRellotge = null;
  function obriCompte(obrir) {
    comptePanell.hidden = !obrir;
    compteBoto.setAttribute('aria-expanded', String(obrir));
    clearInterval(intervalRellotge);
    if (obrir) {
      pintaRellotges();
      intervalRellotge = setInterval(pintaRellotges, 1000);   // només compta mentre està obert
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
    if (e.key === 'Escape' && !comptePanell.hidden) { obriCompte(false); compteBoto.focus(); }
  });
  resumCompte();
  setInterval(resumCompte, 60000);


  // =========================================================
  // PORTADA: la finestra en forma d'arc s'obri fins omplir la pantalla
  // =========================================================
  const portada = document.getElementById('inici');
  const finestra = document.getElementById('finestra');
  const fotoPortada = finestra.querySelector('img');
  const titolsPortada = document.querySelectorAll('.portada__titol');   // el fosc i la còpia clara
  const adornBola = document.getElementById('adornBola');
  const adornPinya = document.getElementById('adornPinya');
  const sobre = document.getElementById('portadaSobre');
  const pistaPortada = document.getElementById('portadaPista');

  function pintaPortada() {
    const p = reduirMoviment ? 1 : progres(portada);
    const obert = suau(tram(p, 0, 0.7));          // s'obri durant el 70 % del recorregut
    const w = window.innerWidth;
    const h = window.innerHeight;
    const estret = w < 700;

    // marges de la finestra tancada → 0 quan està oberta del tot
    const dalt = lerp(h * (estret ? 0.3 : 0.2), 0, obert);
    const baix = lerp(h * (estret ? 0.22 : 0.1), 0, obert);
    const costat = lerp(w * (estret ? 0.14 : 0.355), 0, obert);
    const radi = ((w - 2 * costat) / 2) * (1 - obert);  // arc de mig punt que es va aplanant

    finestra.style.clipPath = `inset(${dalt}px ${costat}px ${baix}px ${costat}px round ${radi}px ${radi}px 0 0)`;
    fotoPortada.style.transform = `scale(${lerp(1.18, 1, obert)})`;
    const fosTitol = tram(p, 0.48, 0.64);         // el títol se'n va quan arriba el text de baix
    titolsPortada.forEach((t) => {
      t.style.transform = `translateY(${-obert * h * 0.06 - fosTitol * h * 0.06}px)`;
      t.style.opacity = 1 - fosTitol;
    });

    // els dos adorns se'n van cap als costats mentre s'obri la finestra
    const fora = tram(p, 0, 0.4);
    adornBola.style.translate = `0 ${-fora * h * 0.5}px`;
    adornBola.style.opacity = 1 - fora;
    adornPinya.style.translate = `${-fora * w * 0.12}px ${fora * h * 0.25}px`;
    adornPinya.style.opacity = 1 - fora;

    const text = tram(p, 0.62, 0.86);
    sobre.style.opacity = text;
    sobre.style.transform = `translateY(${(1 - text) * 30}px)`;
    sobre.style.visibility = text > 0 ? 'visible' : 'hidden';   // sense enllaços invisibles
    pistaPortada.style.opacity = 1 - tram(p, 0, 0.1);
    return obert;
  }


  // =========================================================
  // JOC 2: DECORA L'AVET
  // Les posicions es guarden en % de la foto: així valen per a qualsevol pantalla.
  // =========================================================
  const seccioArbre = document.getElementById('arbre');
  const avet = document.getElementById('avet');
  const capaAdorns = document.getElementById('adorns');
  const capaLlums = document.getElementById('llums');
  const estrellaDalt = document.getElementById('estrellaDalt');
  const botoLlums = document.getElementById('botoLlums');
  const botoEstrella = document.getElementById('botoEstrella');
  const MAX_ADORNS = 40;

  // la forma de l'avet, simplificada en un triangle (en % de la foto)
  const PUNTA = { x: 55, y: 5 };
  const BASE = { y: 80, esquerra: 13, dreta: 84 };

  function dinsAvet(x, y) {
    if (y < PUNTA.y || y > BASE.y) return false;
    const t = (y - PUNTA.y) / (BASE.y - PUNTA.y);      // 0 a la punta, 1 a la base
    return x >= lerp(PUNTA.x, BASE.esquerra, t) && x <= lerp(PUNTA.x, BASE.dreta, t);
  }

  // un punt a l'atzar dins de les branques
  function puntAtzar() {
    let x;
    let y;
    do {
      x = atzar(10, 90);
      y = atzar(9, 78);
    } while (!dinsAvet(x, y));
    return { x, y };
  }

  let estatAvet = memoria.llig('nadal-avet', { adorns: [], llums: false, estrella: false });

  function penja(adorn) {
    const penjat = document.createElement('span');
    penjat.className = 'penjat';
    penjat.dataset.tipus = adorn.tipus;
    penjat.style.left = `${adorn.x}%`;
    penjat.style.top = `${adorn.y}%`;
    // cada adorn es gronxa a un ritme distint
    penjat.style.animationDelay = `0s, ${atzar(-3, 0).toFixed(2)}s`;
    penjat.innerHTML = `<img src="img/retalls/${adorn.tipus}.webp" alt="">`;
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
    estatAvet.adorns.push(adorn);
    if (estatAvet.adorns.length > MAX_ADORNS) {      // si n'hi ha massa, se'n va el més antic
      estatAvet.adorns.shift();
      capaAdorns.firstElementChild.remove();
    }
    penja(adorn);
    comptaAdorns();
    memoria.guarda('nadal-avet', estatAvet);
  }

  avet.addEventListener('click', (e) => {
    const caixa = avet.getBoundingClientRect();
    const x = ((e.clientX - caixa.left) / caixa.width) * 100;
    const y = ((e.clientY - caixa.top) / caixa.height) * 100;
    if (dinsAvet(x, y)) afegeixAdorn(x, y);
  });
  // amb el teclat: Intro penja l'adorn en una branca a l'atzar
  avet.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const p = puntAtzar();
    afegeixAdorn(p.x, p.y);
  });

  // els llums: 60 punts dins de l'avet que s'encenen de dalt a baix
  const punts = Array.from({ length: 60 }, puntAtzar).sort((a, b) => a.y - b.y);
  punts.forEach((p, i) => {
    const llum = document.createElement('span');
    llum.className = 'llum';
    llum.style.left = `${p.x}%`;
    llum.style.top = `${p.y}%`;
    llum.style.setProperty('--retard', `${(i * 0.025).toFixed(3)}s`);
    llum.style.animationDelay = `${atzar(-1.6, 0).toFixed(2)}s`;
    capaLlums.appendChild(llum);
  });

  function posaLlums(encesos) {
    estatAvet.llums = encesos;
    seccioArbre.classList.toggle('llums', encesos);
    seccioArbre.classList.toggle('fosc', encesos);   // la sala s'apaga
    botoLlums.setAttribute('aria-pressed', String(encesos));
    botoLlums.textContent = encesos ? 'Apaga els llums' : 'Encén els llums';
  }

  function posaEstrella(posada) {
    estatAvet.estrella = posada;
    estrellaDalt.classList.toggle('posada', posada);
    botoEstrella.setAttribute('aria-pressed', String(posada));
    botoEstrella.textContent = posada ? 'Lleva l’estrella' : 'Posa l’estrella';
  }

  botoLlums.addEventListener('click', () => {
    posaLlums(!estatAvet.llums);
    memoria.guarda('nadal-avet', estatAvet);
    demana();                                         // la barra canvia de color
  });
  botoEstrella.addEventListener('click', () => {
    posaEstrella(!estatAvet.estrella);
    memoria.guarda('nadal-avet', estatAvet);
  });
  document.getElementById('botoBuida').addEventListener('click', () => {
    estatAvet.adorns = [];
    capaAdorns.innerHTML = '';
    comptaAdorns();
    memoria.guarda('nadal-avet', estatAvet);
  });

  // com estava l'avet l'última vegada
  estatAvet.adorns.forEach(penja);
  posaLlums(estatAvet.llums);
  posaEstrella(estatAvet.estrella);
  comptaAdorns();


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


  // =========================================================
  // BARRA: progrés i colors segons la secció que hi ha davall
  // =========================================================
  const barra = document.getElementById('barra');
  const progresEl = document.getElementById('progres');

  function pintaBarra(obert) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progresEl.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;

    let tema;
    let fons;
    if (portada.getBoundingClientRect().bottom > 70) {
      tema = obert > 0.5 ? 'fosc' : 'clar';       // sobre la foto, lletra clara
      fons = false;
    } else {
      const davall = document.elementFromPoint(window.innerWidth / 2, 72);
      tema = davall && davall.closest('.fosc') ? 'fosc' : 'clar';
      fons = true;
    }
    barra.dataset.tema = tema;
    barra.classList.toggle('barra--fons', fons);
  }

  // =========================================================
  // BUCLE: un sol requestAnimationFrame per cada scroll
  // =========================================================
  let pendent = false;
  function pintaTot() {
    pendent = false;
    pintaBarra(pintaPortada());
  }
  function demana() {
    // amb la pestanya en segon pla requestAnimationFrame no s'executa: pintem directament
    if (document.hidden) { pintaTot(); return; }
    if (!pendent) { pendent = true; requestAnimationFrame(pintaTot); }
  }

  window.addEventListener('scroll', demana, { passive: true });
  window.addEventListener('resize', demana);
  pintaTot();
})();