const observadorRevela = new IntersectionObserver((entrades) => {
  entrades.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    observadorRevela.unobserve(e.target);
  });
}, { threshold: 0.2 });

document.querySelectorAll('.revela').forEach((el) => observadorRevela.observe(el));

const barra = document.getElementById('barra');
const progresEl = document.getElementById('progres');

function pintaBarra(obert) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progresEl.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;

  let tema;
  let fons;
  if (portada.getBoundingClientRect().bottom > 70) {
    tema = obert > 0.5 ? 'fosc' : 'clar';
    fons = false;
  } else {
    const davall = document.elementFromPoint(window.innerWidth / 2, 72);
    tema = davall && davall.closest('.fosc') ? 'fosc' : 'clar';
    fons = true;
  }

  barra.dataset.tema = tema;
  barra.classList.toggle('barra--fons', fons);
}

let pendent = false;

function pintaTot() {
  pendent = false;
  pintaBarra(pintaPortada());
}

function demana() {
  // amb la pestanya en segon pla requestAnimationFrame no corre
  if (document.hidden) {
    pintaTot();
    return;
  }
  if (!pendent) {
    pendent = true;
    requestAnimationFrame(pintaTot);
  }
}

window.addEventListener('scroll', demana, { passive: true });
window.addEventListener('resize', demana);
pintaTot();
