/* Vientos de Belgrano
   Acá no se dibuja nada en cada cuadro: el programa solo avisa "esto ya se ve" y el estilo hace el resto.
   Por eso el celular queda libre mientras la persona desliza. */
(function () {
'use strict';
const R = document.documentElement, $ = i => document.getElementById(i), $$ = (s, e) => [...(e || document).querySelectorAll(s)];
const M = R.classList.contains('anima');          // false solo si eligió "Ver sin animaciones"
const compu = () => innerWidth > 1160, dosCuadros = f => requestAnimationFrame(() => requestAnimationFrame(f));
clearTimeout(window.salva);

/* ---------- aparecer: una vez y queda ---------- */
const pendientes = new Set($$('[data-ve]'));
const vigia = M && 'IntersectionObserver' in window ? new IntersectionObserver(l => { let hubo = false; l.forEach(e => { if (e.isIntersecting) { ver(e.target); hubo = true; } }); if (hubo) { clearTimeout(repaso); repaso = setTimeout(pasados, 260); } }, { rootMargin: '0px 0px -9% 0px' }) : null;
let repaso = 0;
// lo que se salteó por bajar muy rápido queda puesto: al subir no se mueve nada
function pasados() { pendientes.forEach(e => { const r = e.getBoundingClientRect(); if (r.height && r.bottom < 0) ver(e, true); }); }
// "ya" lo deja en su lugar final, sin moverse. Se saca recién cuando vuelve a la pantalla y está dibujado
const alVolver = vigia && new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { alVolver.unobserve(e.target); setTimeout(() => e.target.classList.remove('ya'), 120); } }));
function fijar(e) { e.classList.add('ya'); if (alVolver) alVolver.observe(e); else setTimeout(() => e.classList.remove('ya'), 120); }
function ver(e, puesto) {
  if (puesto) fijar(e);
  else setTimeout(() => { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) fijar(e); }, 1000);   // pasó de largo sin terminar: queda terminado
  e.classList.add('ve'); pendientes.delete(e); if (vigia) vigia.unobserve(e);
  if (e.id === 'hojas') setTimeout(() => e.classList.add('lista'), puesto ? 0 : 950);
}
pendientes.forEach(e => vigia ? vigia.observe(e) : ver(e, true));

/* ---------- con poca señal, una foto que falla se vuelve a pedir ---------- */
function reintentar(i) {
  if (i.tagName !== 'IMG' || (i.intentos = (i.intentos || 0) + 1) > 4) return;
  setTimeout(() => { const s = i.srcset; if (s) { i.srcset = ''; i.srcset = s; } i.src = i.src; }, 900 * i.intentos);
}
document.addEventListener('error', e => reintentar(e.target), true);
[...document.images].forEach(i => { if (i.complete && !i.naturalWidth && i.currentSrc) reintentar(i); });   // las que fallaron antes de que esto cargara

/* ---------- lo que se mueve solo descansa cuando no se ve ---------- */
if (vigia) {
  const lejos = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('lejos', !e.isIntersecting)));
  ['inicio', 'alrededores', 'cierre'].forEach(i => lejos.observe($(i)));
}

/* ---------- barra ---------- */
const barra = $('barra'), enlaces = $$('nav a'), raya = $('raya'), SEC = ['habitaciones', 'posada', 'actividades', 'vgb', 'traslados', 'llegar', 'opiniones'];
const marca = document.createElement('i'); marca.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:48px'; $('inicio').append(marca);
new IntersectionObserver(l => barra.classList.toggle('solido', !l[l.length - 1].isIntersecting)).observe(marca);
let activa = -1, sobre = -1, medidas = [];
function medir() { medidas = enlaces.map(a => [a.offsetLeft + 9, a.offsetWidth - 18]); rayar(); }
function rayar() { const m = medidas[sobre >= 0 ? sobre : activa]; if (m) raya.style.transform = `translateX(${m[0]}px) scaleX(${(m[1] / 80).toFixed(3)})`; raya.style.opacity = m ? 1 : 0; }
enlaces.forEach((a, i) => { a.onpointerenter = () => { sobre = i; rayar(); }; a.onfocus = a.onpointerenter; a.onblur = () => { sobre = -1; rayar(); }; });
$$('nav')[0].onpointerleave = () => { sobre = -1; rayar(); };
function activar(i) {
  if (i === activa) return; activa = i; rayar();
  enlaces.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  barra.classList.add('soplo');                    // al cambiar de sección, al logo le da un soplo de viento
}
barra.addEventListener('animationend', e => { if (e.target.matches('.iso')) barra.classList.remove('soplo'); });
$$('.marca')[0].onpointerenter = () => barra.classList.add('soplo');
const donde = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) activar(SEC.indexOf(e.target.id === 'alrededores' ? 'vgb' : e.target.id)); }), { rootMargin: '-45% 0px -54% 0px' });
['inicio', ...SEC, 'alrededores', 'cierre'].forEach(i => donde.observe($(i)));
addEventListener('resize', medir); addEventListener('load', medir); medir();

/* el botón fijo del celular se corre cuando ya hay otro a la vista */
const fijo = $('fijo'), tapan = new Set();
const conBoton = new IntersectionObserver(l => { l.forEach(e => e.isIntersecting ? tapan.add(e.target) : tapan.delete(e.target)); fijo.classList.toggle('fuera', tapan.size > 0); }, { rootMargin: '0px 0px -60px 0px' });
[$('consulta'), document.querySelector('.resena'), $('cierre'), document.querySelector('footer'), ...$$('.acc')].forEach(e => conBoton.observe(e));

/* ---------- ir a una sección ---------- */
const COLOR = { inicio: '#2468b4', habitaciones: '#2f6b5c', posada: '#96321f', actividades: '#4a5a22', vgb: '#5d350e', traslados: '#0f6781', alrededores: '#5d350e', llegar: '#2468b4', opiniones: '#96321f' };
const NOMBRE = { inicio: 'Inicio', habitaciones: 'Habitaciones', posada: 'La posada', actividades: 'Actividades', vgb: 'El pueblo', traslados: 'Traslados', alrededores: 'El pueblo', llegar: 'Cómo llegar', opiniones: 'Opiniones' };
function saltar(id) {
  const h = $(id).querySelector('h2'), aire = barra.offsetHeight + (compu() ? 44 : 26);
  const y = () => id === 'inicio' || !h ? 0 : Math.round(h.getBoundingClientRect().top + scrollY - aire + (parseFloat(getComputedStyle(h).paddingTop) || 0));
  scrollTo(0, y());
  // al llegar, los bloques de arriba toman su medida real: si eso corrió el título, se acomoda en el mismo parpadeo
  let veces = 0; const ajustar = () => { const k = Math.min(y(), R.scrollHeight - innerHeight); if (Math.abs(k - scrollY) > 2) scrollTo(0, k); if (++veces < 3) requestAnimationFrame(ajustar); }; requestAnimationFrame(ajustar);
  pasados();
  try { history.replaceState(null, '', '#' + id); } catch (e) { /* da igual */ }
  if (h) h.focus({ preventScroll: true });
}
const raf = $('rafaga'), capas = $$('i', raf), rotulo = raf.querySelector('b'); let volando = false;
function volar(id) {
  if (volando) return;
  if (!M || !compu() || !raf.animate) return saltar(id);
  volando = true; rotulo.textContent = NOMBRE[id]; raf.style.visibility = 'visible';
  const c = [id === 'posada' ? '#e0a35a' : '#c98a45', id === 'inicio' || id === 'llegar' ? '#5d350e' : '#2468b4', COLOR[id]];
  capas.forEach((e, i) => { e.innerHTML = `<svg viewBox="0 0 180 100" preserveAspectRatio="none"><path fill="${c[i]}" d="M14-1C34 22-4 44 14 70S22 94 12 101H166C188 78 146 56 164 30S174 6 166-1z"/></svg>`; });
  const va = (e, a, b, ms, espera, curva) => e.animate([{ transform: `translateX(${a}vw)` }, { transform: `translateX(${b}vw)` }], { duration: ms, delay: espera, easing: curva, fill: 'both' });
  rotulo.animate([{ opacity: 0, transform: 'translateY(50px)' }, { opacity: 1, transform: 'none' }], { duration: 230, delay: 130, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
  capas.forEach((e, i) => { const x = va(e, -184, -40, 260, i * 40, 'cubic-bezier(.4,0,.5,1)'); if (i === 2) x.onfinish = () => { saltar(id); dosCuadros(() => requestAnimationFrame(salir)); }; });
  function salir() {
    rotulo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(18vw)' }], { duration: 200, delay: 40, easing: 'ease-in', fill: 'both' });
    capas.forEach((e, i) => { const x = va(e, -40, 104, 300, (2 - i) * 40, 'cubic-bezier(.5,0,.3,1)'); if (i === 0) x.onfinish = () => { raf.style.visibility = 'hidden'; volando = false; capas.concat(rotulo).forEach(k => k.getAnimations && k.getAnimations().forEach(a => a.cancel())); }; });
  }
}
const menu = $('menu'), hambur = $('hambur');
function abrirMenu(si) {
  menu.classList.toggle('ab', si); R.classList.toggle('con-menu', si); R.classList.toggle('tapado', si); hambur.setAttribute('aria-expanded', si); menu.inert = !si;
  if (si) barra.classList.add('soplo');
}
menu.inert = true; hambur.onclick = () => abrirMenu(!menu.classList.contains('ab'));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href').slice(1); if (!$(id)) return; e.preventDefault();
  if (!menu.classList.contains('ab')) return volar(id);
  // el salto se hace con la pantalla tapada por el menú; después se levanta
  R.classList.remove('tapado'); dosCuadros(() => { saltar(id); dosCuadros(() => requestAnimationFrame(() => abrirMenu(false))); });
});

/* ---------- consulta por WhatsApp ---------- */
const TEL = '5493546571440', wa = t => `https://wa.me/${TEL}?text=${encodeURIComponent(t)}`;
const S = { a: null, b: null, n: 2 };              // llegada, salida, personas
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fecha = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const lindo = s => s.split('-').reverse().join('/'), corto = s => { const d = fecha(s); return `${d.getDate()} ${MES[d.getMonth()].slice(0, 3)}`; };
const enlazar = (a, u) => { a.href = u; a.target = '_blank'; a.rel = 'noopener'; };
function mensaje(cuarto) {
  const l = ['Hola, quería consultar la tarifa y la disponibilidad.'];
  if (S.a && S.b) l.push(`Llegada: ${lindo(S.a)}`, `Salida: ${lindo(S.b)}`, S.n + (S.n === 1 ? ' persona' : ' personas'));
  if (cuarto) l.push(`Alojamiento: ${cuarto}`);
  return wa(l.join('\n'));
}
function enlaces_wa() {
  const u = S.a && S.b ? mensaje($('tipo').value) : wa('Hola, quería hacer una consulta sobre la posada.');
  $$('[data-wa]').forEach(a => enlazar(a, u)); $$('[data-cuarto]').forEach(a => enlazar(a, mensaje(a.dataset.cuarto)));
}
const cal = $('cal'), hoy = new Date(); hoy.setHours(0, 0, 0, 0); let vista = 0;
function mesHTML(k) {
  const p = new Date(hoy.getFullYear(), hoy.getMonth() + k, 1), n = new Date(p.getFullYear(), p.getMonth() + 1, 0).getDate(), corre = (p.getDay() + 6) % 7, m = MES[p.getMonth()];
  let h = `<div class="mes"><h3 aria-level="2">${m[0].toUpperCase() + m.slice(1)} ${p.getFullYear()}</h3><div class="dias">${[...'LMMJVSD'].map(d => `<b aria-hidden="true">${d}</b>`).join('')}`;
  for (let d = 1; d <= n; d++) { const f = new Date(p.getFullYear(), p.getMonth(), d); h += `<button type="button" data-d="${iso(f)}" aria-label="${d} de ${m} de ${p.getFullYear()}"${d === 1 ? ` style="grid-column-start:${corre + 1}"` : ''}${f < hoy ? ' disabled' : ''}>${d}</button>`; }
  return h + '</div></div>';
}
function verMes() {
  cal.innerHTML = `<button type="button" class="nv ant" aria-label="Mes anterior"${vista ? '' : ' disabled'}>←</button><button type="button" class="nv sig" aria-label="Mes siguiente"${vista > 16 ? ' disabled' : ''}>→</button><div class="meses">${mesHTML(vista)}${mesHTML(vista + 1)}</div>`;
  marcar();
}
function marcar(sobre) {
  const fin = S.b || (S.a && sobre > S.a ? sobre : null);
  $$('[data-d]', cal).forEach(b => {
    const d = b.dataset.d, i = d === S.a, f = d === fin && fin !== S.a, c = b.classList;
    c.toggle('en', !!(S.a && fin && d > S.a && d < fin)); c.toggle('punta', i || f); c.toggle('ini', i); c.toggle('fin', f || (i && !fin)); b.setAttribute('aria-pressed', i || f);
  });
}
function decir() {
  $('f-texto').textContent = S.a ? `${corto(S.a)} → ${S.b ? corto(S.b) : 'elegí la salida'}` : 'Elegí llegada y salida';
  const n = S.a && S.b ? Math.round((fecha(S.b) - fecha(S.a)) / 864e5) : 0; $('f-noches').textContent = n ? n + (n === 1 ? ' noche' : ' noches') : '';
  $('personas').textContent = S.n; $('menos').disabled = S.n < 2; $('mas').disabled = S.n > 5; enlaces_wa();
}
function abrirCal(si) {
  if (si) { if (!cal.firstChild) verMes(); const f = $('fechas').getBoundingClientRect(); cal.classList.toggle('sube', innerHeight - f.bottom < cal.offsetHeight + 12 && f.top > innerHeight - f.bottom); }
  cal.classList.toggle('ab', si); $('fechas').setAttribute('aria-expanded', si);
}
$('fechas').onclick = () => abrirCal(!cal.classList.contains('ab'));
cal.onclick = e => {
  const n = e.target.closest('.nv'), b = e.target.closest('[data-d]');
  if (n) { const s = n.classList.contains('sig'); vista += s ? 1 : -1; verMes(); cal.querySelector(s ? '.sig' : '.ant').focus(); }
  if (b) {
    const d = b.dataset.d;
    if (!S.a || S.b || d <= S.a) { S.a = d; S.b = null; } else { S.b = d; setTimeout(() => { abrirCal(false); $('fechas').focus({ preventScroll: true }); }, 260); }
    marcar(); decir(); avisar();
  }
};
cal.onpointerover = e => { const b = e.target.closest('[data-d]'); if (b && S.a && !S.b && e.pointerType === 'mouse') marcar(b.dataset.d); };
cal.onkeydown = e => {
  const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest('[data-d]'); if (!k || !b) return;
  e.preventDefault(); const l = $$('[data-d]:not(:disabled)', cal), n = l[l.indexOf(b) + k]; if (n) { n.focus(); if (S.a && !S.b) marcar(n.dataset.d); }
};
document.addEventListener('pointerdown', e => { if (!e.target.closest('.consulta .f1,.cal')) abrirCal(false); });
$('menos').onclick = () => { S.n--; decir(); }; $('mas').onclick = () => { S.n++; decir(); }; $('tipo').onchange = enlaces_wa;
const FRASE = $('aviso').textContent;
function avisar(t, mal) { $('aviso').textContent = t || FRASE; $('aviso').classList.toggle('mal', !!mal); }
$('form').onsubmit = e => {
  e.preventDefault();
  if (!S.a || !S.b) { avisar(S.a ? 'Falta la fecha de salida.' : 'Elegí primero la llegada y la salida.', true); abrirCal(true); return; }
  const l = document.createElement('a'); enlazar(l, mensaje($('tipo').value)); l.textContent = 'Si no se abrió WhatsApp, tocá acá.';
  avisar('Tu consulta está lista. '); $('aviso').append(l); l.click();
};

/* ---------- botones que ya llevan su pregunta escrita ---------- */
$$('[data-pide]').forEach(a => enlazar(a, wa(a.dataset.pide)));

/* ---------- la posada: en compu, pasar por encima abre cada hoja ---------- */
const hojas = $$('.hoja'), enFila = matchMedia('(min-width:900px)');
const abrirHoja = i => hojas.forEach((h, j) => { h.classList.toggle('abierta', j === i); h.classList.toggle('corre', j > i); });
hojas.forEach((h, i) => { h.onpointerenter = e => { if (e.pointerType === 'mouse') abrirHoja(i); }; h.onfocus = () => abrirHoja(i); });

let album = null;
/* ---------- la pileta: el video corre solo mientras se ve ---------- */
const vivo = $('vivo'), pausa = $('pausa'), ahorra = navigator.connection && navigator.connection.saveData;
if (vivo && vigia && !ahorra) {
  let quiso = true, cerca = false;
  const seguir = () => { if (cerca && quiso && !album && !document.hidden) { if (!vivo.src) vivo.src = `video/pil-lazo-${innerWidth < 900 ? 540 : 900}.mp4`; vivo.play().catch(() => { }); } else vivo.pause(); };
  vivo.muted = true; vivo.addEventListener('playing', () => { vivo.classList.add('va'); pausa.hidden = false; });
  pausa.onclick = () => { quiso = vivo.paused; pausa.classList.toggle('quieta', !quiso); pausa.setAttribute('aria-label', quiso ? 'Pausar el video de la pileta' : 'Reproducir el video de la pileta'); seguir(); };
  new IntersectionObserver(l => { cerca = l[l.length - 1].isIntersecting; seguir(); }, { rootMargin: '120px 0px' }).observe(vivo.parentNode);
  document.addEventListener('visibilitychange', seguir); document.addEventListener('visor', seguir);
}

/* ---------- visor de fotos ---------- */
const T3 = [480, 720, 1200], TL = [480, 720, 960, 1600], APAISADAS = ['aerea', 'aerea2', 'cerro', 'd-fuente', 'pileta', 'pil-flores', 'terraza', 'arroyo', 'lago', 'pueblo', 'tren', 'caballos', 'centro'];
const ALBUM = {
  std: { n: 'Habitación Standard matrimonial', c: '#24564a', l: [['v', 'std-b', 'Recorrido', 1080], ['v', 'std2', 'Más opciones', 1080], ['f', 'std-luz', 'Cama', T3], ['f', 'std-vista', 'Desde la puerta', T3], ['f', 'std-amarilla', 'Más opciones', T3], ['f', 'std-cama', 'Toda la habitación', T3], ['f', 'std-escritorio', 'Escritorio', T3], ['f', 'std-bano', 'Baño', T3]] },
  twi: { n: 'Habitación Standard twin', c: '#6f350f', l: [['v', 'tw', 'Recorrido', 1080], ['f', 'tw-camas', 'Dos camas', T3], ['f', 'tw-amplia', 'Toda la habitación', T3], ['f', 'tw-luz', 'Camas', T3]] },
  sup: { n: 'Habitación Superior', c: '#434c30', l: [['v', 'sup-b', 'Recorrido', 720], ['f', 'sup-cama', 'Cama', T3], ['f', 'sup-balcon', 'Hacia el balcón', T3], ['f', 'sup-rincon', 'Escritorio y frigobar', T3], ['f', 'sup-bano', 'Hidromasaje', T3]] },
  de4: { n: 'Departamento para 4', c: '#213e59', l: [['v', 'dep-a', 'Planta baja', 1080], ['v', 'dep-c', 'Entrepiso', 1080], ['v', 'dep-b', 'Salida al jardín', 1080], ['f', 'dep-planta', 'Planta baja', T3], ['f', 'dep-literas', 'Cuchetas', T3], ['f', 'dep-entrepiso', 'Entrepiso', T3]] },
  de6: { n: 'Departamento para 5 o 6', c: '#762617', l: [['v', 'de6-a', 'Planta baja', 1080], ['f', 'dep-comedor', 'Comedor', T3], ['f', 'dep-cuchetas', 'Cuchetas', T3], ['f', 'dep-escalera', 'Escalera', T3], ['f', 'dep-cocina', 'Cocina', T3]] },
  aer: { n: 'Desde el aire', c: '#2c3a1c', l: [['v', 'aereo', 'Sobre el jardín', 720], ['v', 'aereo2', 'Llegando desde las sierras', 720], ['f', 'aerea', 'La posada', [720, 1600, 2400]], ['f', 'aerea2', 'La posada y la pileta', TL]] },
  act: { n: 'Actividades', c: '#39461a', l: [['v', 'camino', 'Caminata por las sierras', 720], ['f', 'cab-caballo', 'Por las sierras', T3], ['f', 'cab-jinete', 'Con guía', T3], ['f', 'cab-sombra', 'Entre los pastizales', T3], ['f', 'cab-valle', 'Vista al valle', T3], ['f', 'cab-sol', 'Al atardecer', T3], ['f', 'caminata', 'En lo alto de las sierras', [480, 720, 960]]] },
  det: { n: 'Detalles', c: '#46280a', l: [['f', 'd-hortensias', 'Hortensias', T3], ['f', 'd-pajarera', 'Casita de pájaros', T3], ['f', 'd-fuente', 'Fuente', T3], ['f', 'd-duende', 'Duende', T3], ['f', 'jardin-tarde', 'Atardecer en el jardín', [480, 720, 960]], ['f', 'd-dalia', 'Dalias', T3], ['f', 'd-lena', 'Leña', T3], ['f', 'd-sillas', 'Sillones de la galería', T3], ['f', 'd-campanas', 'Campanitas', T3]] },
  pil: { n: 'Pileta', c: '#0c5267', l: [['v', 'pil', 'Recorrido', 1080], ['v', 'pil-b', 'Reposeras y flores', 1080], ['f', 'pil-jardin', 'Reposeras y jardín', T3], ['f', 'pil-casa', 'Frente a la casa', [480, 720, 960]], ['f', 'pil-flores', 'Junto al quincho', TL], ['f', 'pil-sol', 'Reposeras', T3], ['f', 'pileta', 'Desde el jardín', TL]] },
  pos: { n: 'La posada', c: '#46280a', l: [['f', 'terraza', 'Terrazas', TL], ['f', 'living', 'Sala del hogar', T3], ['f', 'desayuno', 'Salón desayunador', T3], ['f', 'galeria', 'Galería', T3], ['f', 'quincho-verde', 'Quincho', T3], ['f', 'casita', 'Casita de madera', T3], ['f', 'perg', 'Pérgola', [480, 720, 1080]], ['f', 'sillones', 'Jardín', T3]] },
  sie: { n: 'Alrededores', c: '#46280a', l: [['f', 'arroyo', 'Otoño en los arroyos', TL], ['f', 'paseo', 'Paseo de los Arroyos', T3], ['f', 'lago', 'Tarde en el lago', TL], ['f', 'centro', 'Calle principal, de noche', TL], ['f', 'tren', 'Dorf Tour', TL], ['f', 'caballos', 'Caballos al pie de las sierras', TL], ['f', 'pueblo', 'El pueblo, desde el cerro', [720, 1600, 2400]], ['f', 'cerro', 'En la cima del cerro', TL]] }
};
const visor = $('visor'), rollo = $('rollo'), resto = [barra, document.querySelector('main'), document.querySelector('footer'), fijo];
let cual = -1, vuelve = null, guardia = null;
const actual = () => Math.round(rollo.scrollLeft / rollo.clientWidth);
function mirar() {
  const k = actual(); if (k === cual || !album) return; cual = k; const l = album.l;
  $('v-foto').textContent = `${l[k][2]}, ${k + 1} de ${l.length}`; $('v-ant').disabled = k === 0; $('v-sig').disabled = k === l.length - 1;
  $$('video', rollo).forEach(v => { if (v.parentNode !== rollo.children[k]) v.pause(); });
}
const pasar = k => rollo.scrollTo({ left: k * rollo.clientWidth, behavior: M ? 'smooth' : 'auto' });
function abrirVisor(id, k) {
  album = ALBUM[id]; cual = -1; vuelve = document.activeElement; visor.style.setProperty('--c', album.c); $('v-nom').textContent = album.n;
  enlazar($('v-wa'), ['pos', 'sie', 'pil', 'act', 'det', 'aer'].includes(id) ? wa('Hola, quería hacer una consulta sobre la posada.') : mensaje(album.n));
  const mejor = a => innerWidth < 900 ? 720 : a;
  rollo.innerHTML = album.l.map(([t, f, n, a]) => t === 'v'
    ? `<figure><video src="video/${f}-${mejor(a)}.mp4" poster="img/v-${f}.webp" width="720" height="1280" muted playsinline preload="none" aria-label="Recorrido en video: ${n}"></video><button class="rep">Reproducir</button></figure>`
    : `<figure><img src="img/${f}-${a[0]}.webp" srcset="${a.map(w => `img/${f}-${w}.webp ${w}w`).join()}" sizes="(orientation:portrait) and (min-resolution:2.5dppx) 72vw,(orientation:portrait) 100vw,${APAISADAS.includes(f) ? 118 : 72}vh" alt="${n}, ${album.n}" loading="lazy" decoding="async"></figure>`).join('');
  $$('video', rollo).forEach((v, i, todos) => {
    v.muted = true; const b = v.parentNode.querySelector('.rep');
    v.onplay = () => b.textContent = 'Pausar'; v.onpause = () => b.textContent = v.ended ? 'Ver de nuevo' : 'Reproducir';
    v.onended = () => { b.textContent = 'Ver de nuevo'; if (todos[i + 1]) { pasar(i + 1); todos[i + 1].play().catch(() => { }); } };
    b.onclick = () => v.paused ? v.play().catch(() => { }) : v.pause();
  });
  visor.hidden = false; rollo.scrollLeft = k * rollo.clientWidth; mirar();
  document.dispatchEvent(new Event('visor')); R.classList.add('tapado'); resto.forEach(e => e.inert = true); $('cerrar').focus({ preventScroll: true });
  dosCuadros(() => visor.classList.add('ab'));
  if (album.l[k][0] === 'v') rollo.children[k].querySelector('video').play().catch(() => { });
  if (window.CloseWatcher) try { guardia = new CloseWatcher(); guardia.onclose = () => { guardia = null; cerrarVisor(); }; } catch (e) { guardia = null; }   // el botón Atrás cierra las fotos
}
function cerrarVisor() {
  if (!album) return; album = null; document.dispatchEvent(new Event('visor')); if (guardia) { const g = guardia; guardia = null; g.destroy(); }
  visor.classList.remove('ab'); R.classList.remove('tapado'); resto.forEach(e => e.inert = false); $$('video', rollo).forEach(v => v.pause());
  if (vuelve && vuelve.focus) vuelve.focus({ preventScroll: true });
  setTimeout(() => { if (!album) { visor.hidden = true; rollo.innerHTML = ''; } }, M ? 260 : 0);
}
let pide = 0; rollo.addEventListener('scroll', () => { if (!pide) pide = requestAnimationFrame(() => { pide = 0; mirar(); }); }, { passive: true });
$('v-ant').onclick = () => pasar(Math.max(0, actual() - 1)); $('v-sig').onclick = () => pasar(Math.min(rollo.children.length - 1, actual() + 1)); $('cerrar').onclick = cerrarVisor;
document.addEventListener('click', e => { const b = e.target.closest('[data-album]'); if (b) abrirVisor(b.dataset.album, +b.dataset.k); });
document.addEventListener('keydown', e => {
  if (album) { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); pasar(Math.min(rollo.children.length - 1, Math.max(0, actual() + d))); } }
  if (e.key !== 'Escape') return;
  if (album) cerrarVisor(); else if (menu.classList.contains('ab')) { abrirMenu(false); hambur.focus(); } else if (cal.classList.contains('ab')) { abrirCal(false); $('fechas').focus(); }
});
addEventListener('resize', () => { if (album) rollo.scrollLeft = cual * rollo.clientWidth; });

/* ---------- cómo llegar ---------- */
const ORIGEN = [['Alta Gracia', 'Alta Gracia, Córdoba, Argentina'], ['Córdoba', 'Córdoba, Argentina'], ['Carlos Paz', 'Villa Carlos Paz, Córdoba, Argentina'], ['el aeropuerto', 'Aeropuerto Internacional Ingeniero Ambrosio Taravella, Córdoba'], ['Río Cuarto', 'Río Cuarto, Córdoba, Argentina'], ['La Cumbre', 'La Cumbre, Córdoba, Argentina'], ['Villa María', 'Villa María, Córdoba, Argentina'], ['Mina Clavero', 'Mina Clavero, Córdoba, Argentina'], ['Merlo', 'Merlo, San Luis, Argentina']];
const filas = $$('#dist button');
function elegir(i) {
  filas.forEach((f, j) => f.setAttribute('aria-pressed', j === i)); $('ir').textContent = 'Ver la ruta desde ' + ORIGEN[i][0];
  $('ir').href = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(ORIGEN[i][1])}&destination=-31.964496,-64.556051`;
}
$('dist').onclick = e => { const b = e.target.closest('button'); if (b) elegir(+b.dataset.i); }; elegir(1);

/* ---------- con o sin animaciones ---------- */
$('mov').textContent = M ? 'Ver sin animaciones' : 'Ver con animaciones';
$('mov').onclick = () => { try { localStorage.setItem('mov', M ? 'no' : 'si'); } catch (e) { /* sin memoria no se puede recordar */ } location.reload(); };

decir();
{ const id = location.hash.slice(1); if (SEC.includes(id) || id === 'alrededores') addEventListener('load', () => saltar(id)); }

// Si la página se actualiza mientras alguien arma su consulta, no la pierde
const hot = self.claude && self.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ a: S.a, b: S.b, n: S.n, tipo: $('tipo').value }));
if (hot && hot.ready) hot.ready(d => { if (!d) return; if (d.a) S.a = d.a; if (d.b) S.b = d.b; if (d.n) S.n = d.n; if (d.tipo) $('tipo').value = d.tipo; decir(); });
})();
