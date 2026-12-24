/* =========================================================
   Smart Grid Group — interacción (Vanilla JS, sin librerías)
   1. Datos: empresas y áreas  2. Render  3. Red del hero
   4. Menú móvil  5. Animación al hacer scroll  6. Contadores
   7. Formulario con validación
   ========================================================= */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Datos ---------- */
  // Empresas del grupo. Para agregar una: copia un objeto, pon su captura en img/.
  const COMPANIES = [
    { name: 'AndesCode', tag: 'Desarrollo de software', img: 'img/andescode.webp',
      desc: 'Sitios web, aplicaciones, software a medida y videojuegos, con mantenimiento, auditorías y soporte continuo.',
      services: ['Sitios web', 'Aplicaciones', 'Software a medida', 'Videojuegos', 'Mantenimiento y soporte'],
      url: 'https://andescode.smartgridgroup.cl/' },
    { name: 'NetVolt Solutions', tag: 'Electricidad e IoT', img: 'img/netvolt.webp',
      desc: 'Soluciones eléctricas, automatización IoT e integración industrial para hogares e industrias.',
      services: ['Instalaciones eléctricas', 'Automatización IoT', 'Monitoreo y telemetría industrial'],
      url: 'https://netvolt.smartgridgroup.cl/' },
    { name: 'VICONS Construcción', tag: 'Construcción', img: 'img/vicons.webp',
      desc: 'Construcción integral y electricidad domiciliaria, desde los cimientos hasta la entrega final.',
      services: ['Cimientos y fundaciones', 'Estructuras', 'Terminaciones', 'Electricidad domiciliaria'],
      url: 'http://www.viconsconstruccion.cl/' },
    { name: 'Masdekas', tag: 'Diseño gráfico y producción musical', img: 'img/masdekas.webp',
      desc: 'Estudio de diseño gráfico y producción musical, parte de Smart Grid Group.',
      services: ['Diseño gráfico', 'Producción musical'],
      url: 'http://masdekas.smartgridgroup.cl/' },
    { name: 'Echeverría Roa Contabilidad', tag: 'Servicios contables', img: 'img/er.webp',
      desc: 'Apoyo contable y administrativo para emprendedores, trabajadores independientes y pequeñas empresas.',
      services: ['Apoyo contable', 'Apoyo administrativo'],
      url: 'https://er-contabilidad.smartgridgroup.cl/' }
  ];

  // Íconos de línea (24x24) para las áreas.
  const ICON = {
    code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 12h16M12 4v16"/><circle cx="12" cy="12" r="2"/>',
    wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    home: '<path d="M3 11 12 4l9 7M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    pen: '<path d="m12 19 7-7 3 3-7 7z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18z"/><path d="m2 2 7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
    city: '<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6M9 10h6"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>'
  };

  // Áreas del ecosistema. "by" = empresa activa en esa área (vacío = buscando empresa).
  const AREAS = [
    { n: 'Desarrollo web y plataformas', i: 'code', by: 'AndesCode', d: 'Sitios, aplicaciones y plataformas que conectan a las empresas con sus clientes.' },
    { n: 'Eficiencia energética', i: 'bolt', by: '', d: 'Soluciones para que hogares, industrias y edificios usen menos energía.' },
    { n: 'Electricidad y energías renovables', i: 'sun', by: 'NetVolt Solutions y VICONS', d: 'Instalaciones eléctricas seguras e integración de energía solar y almacenamiento.' },
    { n: 'Redes inteligentes', i: 'grid', by: '', d: 'Redes eléctricas que se miden, se comunican y se ajustan solas para evitar pérdidas.' },
    { n: 'Conectividad y telecomunicaciones', i: 'wifi', by: '', d: 'Infraestructura de comunicación confiable para personas, empresas y dispositivos.' },
    { n: 'Internet de las cosas', i: 'chip', by: 'NetVolt Solutions', d: 'Sensores y dispositivos que entregan datos en tiempo real.' },
    { n: 'Construcción sustentable', i: 'home', by: 'VICONS Construcción', d: 'Obras que consumen menos, duran más y están listas para integrar tecnología.' },
    { n: 'Diseño gráfico e identidad visual', i: 'pen', by: 'Masdekas', d: 'Diseño gráfico, identidad visual y producción musical.' },
    { n: 'Arquitectura y diseño de espacios', i: 'city', by: '', d: 'Espacios pensados para las personas y el entorno.' },
    { n: 'Ciberseguridad y datos', i: 'shield', by: '', d: 'Protección de la información con privacidad desde el diseño.' }
  ];

  // Escapa texto antes de insertarlo como HTML.
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

  /* ---------- 2. Render ---------- */
  const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
  $('#companies').innerHTML = COMPANIES.map((c, i) => `
    <article class="glass co reveal">
      <a class="shot" href="${esc(c.url)}" rel="noopener" tabindex="-1" aria-hidden="true">
        <img src="${esc(c.img)}" alt="" width="960" height="600" loading="lazy" decoding="async">
      </a>
      <div class="body">
        <span class="tag">${esc(c.tag)}</span>
        <h3>${esc(c.name)}</h3>
        <p>${esc(c.desc)}</p>
        <div class="co-actions">
          <button class="btn ghost sm" type="button" data-detail="${i}">Ver detalle</button>
          <a class="url" href="${esc(c.url)}" rel="noopener">${esc(host(c.url))} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>`).join('');

  /* Ventana de detalle de cada empresa (elemento <dialog> nativo) */
  const dlg = $('#coDialog');
  const openDetail = (i) => {
    const c = COMPANIES[i];
    $('#dlgImg').src = c.img;
    $('#dlgImg').alt = `Portada del sitio de ${c.name}`;
    $('#dlgTag').textContent = c.tag;
    $('#dlgTitle').textContent = c.name;
    $('#dlgDesc').textContent = c.desc;
    $('#dlgList').innerHTML = c.services.map((s) => `<li>${esc(s)}</li>`).join('');
    $('#dlgGroup').textContent = `${c.name} es parte de Smart Grid Group. Su sitio, su marca y su identidad visual son propios.`;
    $('#dlgLink').href = c.url;
    $('#dlgLink').textContent = `Visitar ${host(c.url)} ↗`;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  };
  const closeDetail = () => { if (dlg.open) dlg.close ? dlg.close() : dlg.removeAttribute('open'); };
  $('#companies').addEventListener('click', (e) => {
    const b = e.target.closest('[data-detail]');
    if (b) openDetail(+b.dataset.detail);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) closeDetail(); });

  $('#areas').innerHTML = AREAS.map((a) => `
    <article class="glass area reveal">
      ${svg(a.i)}
      <h3>${esc(a.n)}</h3>
      <p>${esc(a.d)}</p>
      <span class="st${a.by ? ' on' : ''}">${a.by ? 'Activa: ' + esc(a.by) : 'Buscando empresa'}</span>
    </article>`).join('');

  const sel = $('#area');
  sel.insertAdjacentHTML('beforeend', AREAS.map((a) => `<option>${esc(a.n)}</option>`).join('') +
    '<option>Otra área afín</option><option>Busco un servicio del grupo</option>');

  /* ---------- 3. Red del hero (cubo + nodos) ---------- */
  const net = $('#net');
  const C = 260, R = 205, N = AREAS.length;
  const pts = AREAS.map((a, k) => {
    const t = -Math.PI / 2 + (k * 2 * Math.PI) / N;
    return { x: +(C + R * Math.cos(t)).toFixed(1), y: +(C + R * Math.sin(t)).toFixed(1), on: !!a.by };
  });
  let s = '<defs><radialGradient id="g"><stop offset="0" stop-color="#10B981" stop-opacity=".45"/><stop offset="1" stop-color="#10B981" stop-opacity="0"/></radialGradient></defs>';
  s += '<circle cx="260" cy="260" r="250" fill="none" stroke="#12343A"/><circle cx="260" cy="260" r="150" fill="none" stroke="#12343A"/>';
  s += pts.map((p, k) => { const q = pts[(k + 1) % N]; return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#16434A" stroke-width="1.2"/>`; }).join('');
  s += pts.map((p) => p.on
    ? `<line x1="260" y1="260" x2="${p.x}" y2="${p.y}" stroke="#10B981" stroke-width="2"/><line class="flow" x1="260" y1="260" x2="${p.x}" y2="${p.y}" stroke="#A7F3D0" stroke-width="2" stroke-linecap="round"/>`
    : `<line x1="260" y1="260" x2="${p.x}" y2="${p.y}" stroke="#1B4F57" stroke-width="1.2" stroke-dasharray="3 6"/>`).join('');
  s += pts.map((p) => p.on
    ? `<circle cx="${p.x}" cy="${p.y}" r="38" fill="url(#g)"/><circle cx="${p.x}" cy="${p.y}" r="16" fill="#10B981"/><circle cx="${p.x}" cy="${p.y}" r="6" fill="#071318"/>`
    : `<circle cx="${p.x}" cy="${p.y}" r="14" fill="#0A1E24" stroke="#06B6D4" stroke-width="1.5" stroke-dasharray="4 4"/>`).join('');
  s += `<circle cx="260" cy="260" r="115" fill="url(#g)"/>
    <g transform="translate(260 262) scale(.95) translate(-100 -100)">
      <polygon points="100,20 169.28,60 100,100 30.72,60" fill="#13806A"/>
      <polygon points="30.72,60 100,100 100,180 30.72,140" fill="#0D5B53"/>
      <polygon points="100,100 169.28,60 169.28,140 100,180" fill="#0A3B3C"/>
      <g stroke="#A7F3D0" stroke-opacity=".25" stroke-width=".7"><line x1="123.09" y1="33.33" x2="53.81" y2="73.33"/><line x1="146.19" y1="46.67" x2="76.91" y2="86.67"/><line x1="76.91" y1="33.33" x2="146.19" y2="73.33"/><line x1="53.81" y1="46.67" x2="123.09" y2="86.67"/><line x1="53.81" y1="73.33" x2="53.81" y2="153.33"/><line x1="76.91" y1="86.67" x2="76.91" y2="166.67"/><line x1="123.09" y1="86.67" x2="123.09" y2="166.67"/><line x1="146.19" y1="73.33" x2="146.19" y2="153.33"/></g>
      <polyline points="30.72,60 100,100 169.28,60" stroke="#CFFAFE" stroke-opacity=".5" stroke-width=".9" fill="none"/>
      <polyline points="53.81,126.67 100,153.33 123.09,140 123.09,113.33 146.19,100 146.19,73.33 100,46.67" stroke="#06B6D4" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="53.81" cy="126.67" r="4" fill="#06B6D4"/><circle cx="100" cy="46.67" r="8" fill="#06B6D4" fill-opacity=".3"/><circle cx="100" cy="46.67" r="4.2" fill="#06B6D4"/>
    </g>`;
  net.innerHTML = s;

  /* ---------- 4. Menú móvil ---------- */
  const btn = $('#menuBtn'), menu = $('#menu');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- 5. Animación al hacer scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- 6. Contadores animados ---------- */
  const counters = document.querySelectorAll('.count');
  const runCount = (el) => {
    const to = +el.dataset.to;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  } else {
    counters.forEach((el) => { el.textContent = el.dataset.to; });
  }

  /* ---------- 7. Formulario con validación interactiva ---------- */
  const form = $('#joinForm'), done = $('#done');
  // Correo que recibe las postulaciones (servicio FormSubmit, sin cuenta ni clave).
  const FORM_EMAIL = 'smartgridgroup@outlook.com';
  const sendBtn = $('#sendBtn'), formErr = $('#formErr');
  let summary = '';
  const message = (el) => {
    const v = el.validity;
    if (v.valueMissing) return el.type === 'checkbox' ? 'Debes aceptar los principios para postular.' : 'Este campo es obligatorio.';
    if (v.typeMismatch) return el.type === 'email' ? 'Escribe un correo válido, por ejemplo nombre@empresa.cl.' : 'Escribe una dirección que empiece con https://';
    if (v.tooShort) return `Cuéntanos un poco más (mínimo ${el.minLength} caracteres).`;
    return '';
  };
  const check = (el) => {
    const field = el.closest('.field');
    const msg = message(el);
    field.querySelector('.msg').textContent = msg;
    field.classList.toggle('bad', !!msg);
    field.classList.toggle('good', !msg && (el.value !== '' || el.checked));
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  };
  form.querySelectorAll('.field input, .field select, .field textarea').forEach((el) => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('bad')) check(el); });
    el.addEventListener('change', () => check(el));
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const els = [...form.querySelectorAll('.field input, .field select, .field textarea')];
    const firstBad = els.find((el) => !check(el));
    if (firstBad) { firstBad.focus(); return; }
    const v = (id) => $('#' + id).value.trim();
    summary = `Postulación a Smart Grid Group\nEmpresa: ${v('emp')}\nContacto: ${v('nom')} (${v('mail')})\nUbicación: ${v('loc')}\nÁrea: ${v('area')}\nSitio: ${v('web') || '—'}\nAporte: ${v('msg')}`;
    $('#doneTxt').textContent = v('area').startsWith('Busco')
      ? `Gracias, ${v('nom')}. Te pondremos en contacto con la empresa del grupo que mejor pueda ayudarte.`
      : `Gracias, ${v('nom')}. Revisaremos cómo ${v('emp')} puede sumarse al área de ${v('area').toLowerCase()}.`;
    const label = sendBtn.textContent;
    sendBtn.disabled = true; sendBtn.textContent = 'Enviando…'; formErr.hidden = true;
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${FORM_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Smart Grid Group: ${v('emp')} (${v('area')})`, _template: 'table', _honey: $('#honey').value,
          Empresa: v('emp'), Nombre: v('nom'), email: v('mail'), Ubicacion: v('loc'),
          Area: v('area'), Sitio: v('web') || '-', Mensaje: v('msg')
        })
      });
      const data = await res.json();
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || res.status);
      form.hidden = true; done.hidden = false; done.focus();
    } catch (_) {
      formErr.textContent = 'No pudimos enviar tu mensaje. Tus datos siguen aquí: revisa tu conexión e inténtalo de nuevo.';
      formErr.hidden = false;
    } finally {
      sendBtn.disabled = false; sendBtn.textContent = label;
    }
  });
  $('#editBtn').addEventListener('click', () => { form.reset(); form.querySelectorAll('.field').forEach((f) => f.classList.remove('good', 'bad')); $('#copyBtn').textContent = 'Copiar mensaje'; done.hidden = true; form.hidden = false; $('#emp').focus(); });
  $('#copyBtn').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(summary); e.currentTarget.textContent = 'Copiada'; }
    catch (_) { e.currentTarget.textContent = 'No se pudo copiar'; }
  });
})();
