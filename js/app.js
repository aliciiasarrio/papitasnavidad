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

  function pintaBarra() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progresEl.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    const davall = document.elementFromPoint(window.innerWidth / 2, 72);
    barra.dataset.tema = davall && davall.closest('.fosc') ? 'fosc' : 'clar';
    barra.classList.toggle('barra--fons', window.scrollY > 10);
  }

  let pendent = false;
  function pintaTot() {
    pendent = false;
    pintaBarra();
  }
  function demana() {
    if (document.hidden) { pintaTot(); return; }
    if (!pendent) { pendent = true; requestAnimationFrame(pintaTot); }
  }

  window.addEventListener('scroll', demana, { passive: true });
  window.addEventListener('resize', demana);
  pintaTot();
})();