/* =========================================================
   Smart Grid Group · interacción (sin librerías, más Bootstrap 5.3)
   1 Motor de scroll · 2 Historia 3D · 3 Texto que se enciende
   4 Apariciones y contadores · 5 Navegación · 6 Detalle de empresa · 7 Formulario
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, fx = root.classList.contains('fx');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  /* ---------- 1. Motor de scroll: mide una vez y anima solo lo visible ---------- */
  const jobs = [];          // { el, top, h, run(y, vh) }
  let vh = innerHeight, ticking = false;
  const job = (el, run) => jobs.push({ el, run, top: 0, h: 0 });
  // offsetTop no depende de position: sticky ni de transform, por eso se suma por ancestros
  const pageTop = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
  function measure() {
    vh = innerHeight;
    const y = scrollY;
    jobs.forEach((j) => { j.h = j.el.offsetHeight; j.top = j.flow ? j.flow() : pageTop(j.el); });
    frame(y);
  }
  function frame() {
    ticking = false;
    const y = scrollY;
    for (const j of jobs) if (j.always || (y + vh * 1.4 > j.top && y < j.top + j.h + vh * 0.4)) j.run(y, vh, j);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(measure));
  addEventListener('load', measure);

  /* ---------- 2. Historia 3D ---------- */
  const story = $('.story'), stage = $('.stage'), beats = $$('.beat'), nodes = $('.nodes'), labels = $$('.nodes li');
  let scene = null;
  try { scene = window.SGScene && SGScene.create($('#scene'), { onFrame: place }); } catch (e) { console.warn('Escena 3D no disponible:', e.message); }

  function place(p, pts, down, radius) {
    if (!fx) return;
    stage.style.setProperty('--down', down.toFixed(4));
    if (p > 1.2 && p < 2.6) nodes.style.setProperty('--lab', radius.toFixed(1) + 'px');
    if (p > 1.2 && p < 2.6) labels.forEach((l, i) => { l.style.transform = `translate(${pts[i][0].toFixed(1)}px, ${pts[i][1].toFixed(1)}px)`; });
  }
  if (fx) {
    // Tramos del scroll (0..1) en que cada texto entra y sale
    const span = [[-1, -0.5, 0.09, 0.15], [0.2, 0.27, 0.37, 0.43], [0.52, 0.59, 0.71, 0.77], [0.86, 0.93, 2, 3]];
    const fade = (el, s, t) => {
      const i = smooth(s[0], s[1], t), o = smooth(s[2], s[3], t), v = i * (1 - o);
      el.style.setProperty('--o', v.toFixed(3)); el.style.setProperty('--y', ((1 - i) - o).toFixed(3)); el.classList.toggle('on', v > 0.02);
    };
    beats[0].classList.add('seen');
    job(story, (y, vh, j) => {
      const t = clamp((y - j.top) / (j.h - vh));
      const p = smooth(0.08, 0.28, t) + smooth(0.38, 0.6, t) + smooth(0.72, 0.92, t);
      if (scene) scene.set(p); else stage.style.setProperty('--down', smooth(0.08, 0.28, t));
      beats.forEach((b, i) => fade(b, span[i], t));
      fade(nodes, span[2], t);
      if (!scene) nodes.classList.remove('on');
    });
    if (scene) {
      let seen = true;
      const run = () => (seen && !document.hidden ? scene.start() : scene.stop());
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(stage);
      document.addEventListener('visibilitychange', run);
    }
  } else if (scene) {
    const still = () => scene.still(0); requestAnimationFrame(still); addEventListener('resize', () => requestAnimationFrame(still));
  }

  if (fx) {
    // Fotografía que se abre
    $$('[data-scrub=pin]').forEach((el) => job(el, (y, vh, j) => el.style.setProperty('--p', smooth(0.02, 0.8, (y - j.top) / (j.h - vh)).toFixed(4))));
    // Paralaje: 0 al entrar en pantalla, 1 al salir
    $$('[data-scrub=view]').forEach((el) => job(el, (y, vh, j) => {
      const t = clamp((y + vh - j.top) / (j.h + vh));
      el.style.setProperty('--p', t.toFixed(4));
      if (el.classList.contains('steps')) el.style.setProperty('--line', smooth(0.15, 0.62, t).toFixed(4));
    }));
    // Láminas de empresas: giran al entrar y retroceden cuando llega la siguiente
    const sheets = $$('.sheet'), deck = $('.deck');
    sheets.forEach((el, i) => {
      el.style.setProperty('--i', i);
      job(el, (y, vh, j) => {
        el.style.setProperty('--p', smooth(0, 0.8, (y + vh - j.top) / vh).toFixed(4));
        const n = jobs.find((k) => k.el === sheets[i + 1]);
        el.style.setProperty('--back', n ? smooth(0.15, 0.95, (y + vh - n.top) / vh).toFixed(4) : 0);
      });
      const me = jobs[jobs.length - 1]; me.always = true;
      // Posición en el flujo, sin el efecto de sticky
      me.flow = () => pageTop(deck) + sheets.slice(0, i).reduce((s, x) => s + x.offsetHeight + parseFloat(getComputedStyle(x).marginBottom), 0);
    });
  }

  /* ---------- 3. Texto que se enciende palabra por palabra ---------- */
  if (fx) $$('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => { const s = document.createElement('span'); s.textContent = w; el.append(s, i < words.length - 1 ? ' ' : ''); });
    const spans = $$('span', el);
    job(el, (y, vh, j) => { const n = clamp((y + vh * 0.86 - j.top) / (j.h + vh * 0.3)) * (spans.length + 1); spans.forEach((s, i) => s.classList.toggle('lit', i < n)); });
  });

  /* ---------- 4. Apariciones y contadores ---------- */
  if (fx && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.companies .head > *, .duo > *, .areas .head > *, .index li, .join-photo h2, .pacts dl > *, .steps li, .vows li, .wall h2, .founder figcaption').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;      // lo que ya se ve no se oculta
      el.classList.add('rv', 'wait'); el.style.setProperty('--n', Math.min(3, [...el.parentNode.children].indexOf(el) % 4)); seen.observe(el);
    });
    const count = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; count.unobserve(e.target);
      const to = +e.target.dataset.count, t0 = performance.now();
      (function step(t) { const k = clamp((t - t0) / 1400); e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); })(t0);
    }), { threshold: 0.6 });
    $$('[data-count]').forEach((n) => count.observe(n));
  }

  /* ---------- 5. Navegación ---------- */
  const nav = $('.sg-nav'), menu = $('#menu'), links = $$('.sg-nav a.nav-link[href^="#"]');
  let lastY = scrollY;
  const onNav = () => {
    const y = scrollY, open = menu.classList.contains('show');
    nav.classList.toggle('solid', y > innerHeight * 0.6);
    if (Math.abs(y - lastY) > 6) { nav.classList.toggle('away', y > lastY && y > innerHeight && !open); lastY = y; }
    nav.style.setProperty('--page', (y / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
  };
  addEventListener('scroll', onNav, { passive: true }); onNav();
  const spy = new IntersectionObserver((es) => es.forEach((e) => { const l = links.find((a) => a.hash === '#' + e.target.id); if (l) e.isIntersecting ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -50% 0px' });
  ['proposito', 'empresas', 'areas', 'compromiso', 'postular'].forEach((id) => spy.observe(document.getElementById(id)));

  // Enlaces internos: las láminas apiladas necesitan su posición real, no la de sticky
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2) return;
    const to = document.getElementById(a.hash.slice(1)); if (!to) return;
    e.preventDefault();
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    if (a.dataset.area) { $('#area').value = a.dataset.area; }
    const j = jobs.find((k) => k.el === to), sheet = to.classList.contains('sheet');
    const y = to.id === 'main' ? innerHeight * 0 : (j ? j.top : pageTop(to)) - (sheet ? innerHeight * 0.11 : 0);
    const far = Math.abs(y - scrollY) > innerHeight * 4;
    scrollTo({ top: y, behavior: fx && !far ? 'smooth' : 'instant' });
    to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true });
    try { history.replaceState(null, '', a.hash); } catch (_) { /* vista previa sin historial */ }
  });

  /* ---------- 6. Detalle de empresa ---------- */
  $('#coModal').addEventListener('show.bs.modal', (e) => {
    const s = e.relatedTarget.closest('.sheet'), img = $('img', s), link = $('a.btn-line', s);
    $('#coTitle').textContent = $('h3', s).textContent; $('#coDesc').textContent = $('.desc', s).textContent;
    $('#coImg').src = img.src; $('#coImg').srcset = img.srcset; $('#coImg').sizes = '(min-width: 992px) 660px, 94vw'; $('#coImg').alt = img.alt;
    $('#coList').replaceChildren(...$$('.services li', s).map((l) => l.cloneNode(true)));
    $('#coLink').href = link.href; $('#coHost').textContent = link.href.replace(/^https?:\/\//, '').replace(/\/$/, '');
  });

  /* ---------- 7. Formulario ---------- */
  const form = $('#joinForm'), done = $('#done'), fields = $$('input:not(#hp), select, textarea', form);
  let summary = '';
  const mark = (f) => f.setAttribute('aria-invalid', String(!f.checkValidity()));
  // Valida cada campo al salir de él y lo corrige mientras se escribe
  fields.forEach((f) => {
    f.addEventListener('blur', () => { if (f.value) { f.classList.toggle('is-invalid', !f.checkValidity()); mark(f); } });
    f.addEventListener('input', () => { if (f.checkValidity()) f.classList.remove('is-invalid'); if (f.hasAttribute('aria-invalid')) mark(f); });
  });
  const msg = $('#msg'), msgN = $('#msg-n');
  msg.addEventListener('input', () => { const n = 30 - msg.value.length; msgN.textContent = n > 0 ? `Faltan ${n} caracteres.` : 'Perfecto, puedes contarnos más si quieres.'; });
  // Envío real por FormSubmit. Solo se muestra "recibido" si el servicio lo confirma.
  // Al activar el formulario, FormSubmit entrega un alias: ponlo aquí para no exponer el correo.
  const MAIL_TO = 'smartgridgroup@outlook.com', loadedAt = Date.now();
  async function send(data) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000);
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + MAIL_TO, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      return r.ok && String(j.success) === 'true';
    } catch (_) { return false; } finally { clearTimeout(t); }
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); fields.forEach(mark);
    if (!form.checkValidity()) { form.classList.add('was-validated'); $('input:invalid, select:invalid, textarea:invalid', form).focus(); return; }
    if (form.getAttribute('aria-busy') === 'true') return;
    const v = (id) => $('#' + id).value.trim(), service = v('area').startsWith('Busco'), kind = service ? 'Solicitud de servicio' : 'Postulación';
    summary = `${kind} a Smart Grid Group\nEmpresa: ${v('emp')}\nContacto: ${v('nom')} (${v('mail')})\nUbicación: ${v('loc')}\nÁrea: ${v('area')}\nSitio: ${v('web') || 'sin sitio'}\nCuidado del entorno: ${v('msg')}`;
    const btn = $('#sendBtn'); form.setAttribute('aria-busy', 'true'); btn.textContent = 'Enviando…'; $('#sendMsg').textContent = 'Enviando tu mensaje.';
    const robot = $('#hp').value !== '' || Date.now() - loadedAt < 3000;
    const ok = !robot && await send({ Tipo: kind, Empresa: v('emp'), Nombre: v('nom'), email: v('mail'), 'Ubicación': v('loc'), 'Área': v('area'), Sitio: v('web') || 'sin sitio', 'Cuidado del entorno': v('msg'), _subject: `${kind} desde smartgridgroup.cl: ${v('emp')}`, _template: 'table', _captcha: 'false' });
    form.removeAttribute('aria-busy'); btn.textContent = 'Enviar postulación'; $('#sendMsg').textContent = '';
    $('#doneT').textContent = ok ? 'Recibimos tu mensaje' : 'No pudimos enviar tu mensaje';
    $('#doneTxt').textContent = ok ? `Gracias, ${v('nom')}. Te responderemos a ${v('mail')}. Esto es lo que enviaste:` : `Copia el texto y escríbenos a ${MAIL_TO}, o vuelve al formulario para intentarlo otra vez.`;
    $('#doneSum').textContent = summary; $('#copyMsg').textContent = '';
    if (ok) { form.reset(); form.classList.remove('was-validated'); fields.forEach((f) => f.removeAttribute('aria-invalid')); }
    form.hidden = true; form.classList.add('d-none'); done.hidden = false; done.focus();
  });
  $('#editBtn').addEventListener('click', () => { done.hidden = true; form.hidden = false; form.classList.remove('d-none'); $('#emp').focus(); });
  $('#copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(summary); $('#copyMsg').textContent = 'Copiada.'; }
    catch (_) { $('#copyMsg').textContent = 'No se pudo copiar. Selecciona el texto y cópialo a mano.'; }
  });

  if (document.fonts) document.fonts.ready.then(measure);
  new ResizeObserver(() => measure()).observe($('#main'));
  measure();
})();
