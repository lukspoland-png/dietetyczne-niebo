(() => {
  const html = document.documentElement;
  html.classList.add('js');

  // menu
  const nav = document.getElementById('menu'), hamb = document.querySelector('.hamb');
  const pody = [...nav.querySelectorAll('.ma-pod > button')];
  const szeroko = matchMedia('(min-width:1000px)'), mysz = matchMedia('(hover:hover)');
  const ustaw = (b, stan) => {
    if (stan) pody.forEach(x => x !== b && x.setAttribute('aria-expanded', 'false'));
    b.setAttribute('aria-expanded', stan);
  };
  const menu = stan => { nav.classList.toggle('otw', stan); hamb.setAttribute('aria-expanded', stan); hamb.querySelector('.hamb-t').textContent = stan ? 'Zamknij' : 'Menu'; };
  hamb.addEventListener('click', () => menu(!nav.classList.contains('otw')));
  pody.forEach(b => {
    const li = b.parentElement;
    let najazd = 0;
    li.addEventListener('pointerenter', e => { if (szeroko.matches && mysz.matches && e.pointerType === 'mouse') { najazd = Date.now(); ustaw(b, true); } });
    li.addEventListener('pointerleave', e => { if (szeroko.matches && e.pointerType === 'mouse') ustaw(b, false); });
    // kliknięcie tuż po najechaniu nie zamyka menu, które dopiero się otworzyło
    b.addEventListener('click', () => { if (Date.now() - najazd > 400) ustaw(b, b.getAttribute('aria-expanded') !== 'true'); });
  });
  const zamknij = () => { pody.forEach(b => ustaw(b, false)); menu(false); };
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const b = pody.find(x => x.getAttribute('aria-expanded') === 'true');
    if (b) { ustaw(b, false); if (b.parentElement.contains(document.activeElement)) b.focus(); }
    else if (nav.classList.contains('otw')) { menu(false); hamb.focus(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.gora')) zamknij(); });
  document.querySelector('.gora').addEventListener('focusout', e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) zamknij(); });
  szeroko.addEventListener('change', zamknij);

  // chmury: pauza na życzenie i poza ekranem
  const stop = document.querySelector('.stop-chmury');
  const pamiec = { get: () => { try { return localStorage.getItem('chmury'); } catch { return null; } }, set: v => { try { localStorage.setItem('chmury', v); } catch { /* brak dostępu */ } } };
  const spokojnie = matchMedia('(prefers-reduced-motion:reduce)');
  const chmury = stoi => { html.classList.toggle('stoi', stoi); stop.setAttribute('aria-pressed', stoi); };
  chmury(pamiec.get() === 'stoi');
  stop.hidden = spokojnie.matches;
  stop.addEventListener('click', () => { const s = !html.classList.contains('stoi'); chmury(s); pamiec.set(s ? 'stoi' : 'plyna'); });

  // galeria
  const fotki = [...document.querySelectorAll('[data-foto]')];
  if (fotki.length && window.HTMLDialogElement) {
    const d = document.createElement('dialog');
    d.className = 'foto'; d.setAttribute('aria-label', 'Zdjęcie gabinetu');
    d.innerHTML = '<img alt=""><p aria-live="polite"></p><div><button class="btn btn-jasny" type="button">Poprzednie</button><button class="btn btn-jasny" type="button">Następne</button><button class="btn btn-bialy" type="button">Zamknij</button></div>';
    document.body.append(d);
    const im = d.querySelector('img'), op = d.querySelector('p'), [wst, dal, zam] = d.querySelectorAll('button');
    let i = 0;
    const pokaz = n => { i = (n + fotki.length) % fotki.length; im.src = fotki[i].href; im.alt = op.textContent = fotki[i].querySelector('img').alt; };
    fotki.forEach((a, n) => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); pokaz(n); d.showModal(); dal.focus(); }));
    wst.onclick = () => pokaz(i - 1); dal.onclick = () => pokaz(i + 1); zam.onclick = () => d.close();
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => fotki[i].focus());
    d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pokaz(i - 1); if (e.key === 'ArrowRight') pokaz(i + 1); });
  }
})();

// rok w podpisie na dole strony
{ const rok = document.getElementById('rok'); if (rok) rok.textContent = new Date().getFullYear(); }

// płynne przewijanie dopiero po wczytaniu strony i czcionek, inaczej wejście z kotwicą trafia obok celu
addEventListener('load', () => document.fonts.ready.then(() => setTimeout(() => document.documentElement.classList.add('plynnie'), 300)));
