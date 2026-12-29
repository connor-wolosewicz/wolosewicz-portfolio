/* Makes the city work: moving around, opening buildings, the list view.
   The address bar decides what is open (#papers, #list ...), so every
   section has a link of its own that can be shared. */
{
  const $ = id => document.getElementById(id);
  const stage = $('stage'), world = $('world'), panel = $('panel'), list = $('list'), viewer = $('viewer');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sections = [...BUILDINGS, ...EXTRA_PANELS];
  const find = id => sections.find(s => s.id === id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 860px)');

  // ---------- draw ----------
  const city = drawCity(BUILDINGS), V = city.view;
  world.innerHTML = city.svg;
  const labels = $('labels');
  labels.innerHTML = BUILDINGS.map(b => {
    const p = city.labels[b.id];
    return `<a class="label${b.blank ? ' blank' : ''}${b.spare && b.blank ? ' spare' : ''}" href="#${b.id}" aria-label="${esc(b.name)}" data-id="${b.id}" draggable="false" style="--c:${b.color};left:${p.x - V.x}px;top:${p.y - V.y}px"><i></i><span>${esc(b.name)}</span></a>`;
  }).join('');
  const motion = startMotion(city, $('motion'));
  const sign = document.querySelector('#name a');
  sign.innerHTML = `${esc(SITE.name)} <small>${esc(SITE.sign)}</small>`;
  sign.setAttribute('aria-label', `${SITE.name}, ${SITE.sign}. Contact information`);
  $('bar').innerHTML = SITE.nav.map(find).map(s => `<a href="#${s.id}" style="--c:${s.color}"><i></i>${esc(s.short || s.name)}</a>`).join('');

  // ---------- content ----------
  const paras = t => t.split('\n\n').map(p => `<p>${esc(p)}</p>`).join('');
  const entry = (e, h) => {
    const img = e.image && `<img src="${esc(e.image)}" alt="${esc(e.alt)}" loading="lazy"${e.portrait ? ' class="portrait"' : ''}>`;
    return `<article>${e.portrait ? img : ''}${e.title ? `<${h}>${esc(e.title)}</${h}>` : ''}`
      + (e.meta ? `<p class="meta">${esc(e.meta)}</p>` : '')
      + (img && !e.portrait ? (e.full ? `<a class="pic" href="${esc(e.full)}" data-title="${esc(e.title)}">${img}</a>` : img) : '')
      + (e.text ? paras(e.text) : '')
      + (e.more ? `<details><summary>Read more</summary>${paras(e.more)}</details>` : '')
      + (e.link ? `<a class="go" href="${esc(e.link)}">${esc(e.linkText || 'Open')}</a>` : '') + '</article>';
  };
  const intro = s => s.intro || (s.blank ? 'This lot is reserved for future work.' : '');

  function fillPanel(s) {
    const group = s.listGroup ? BUILDINGS.filter(b => b.group === s.listGroup) : (s.seeAlso || []).map(find);
    panel.innerHTML = `<button type="button" class="close" aria-label="Close">✕</button><h2 id="panel-title" tabindex="-1">${esc(s.name)}</h2>`
      + (intro(s) ? `<p>${esc(intro(s))}</p>` : '')
      + (s.blank ? '<span class="badge">Under construction</span>' : '')
      + (s.entries || []).map(e => entry(e, 'h3')).join('')
      + (group.length ? `<ul class="links">${group.map(b => `<li><a href="#${b.id}"><i class="key" style="--c:${b.color}"></i>${esc(b.name)}</a></li>`).join('')}</ul>` : '');
    panel.scrollTop = 0;
  }
  function fillList() {
    if (list.innerHTML) return;
    list.innerHTML = `<div><header><h1 tabindex="-1">${esc(SITE.name)}</h1><a class="button" href="#city">Back to the city</a></header><p>${esc(SITE.tagline)}</p>`
      + sections.filter(s => !s.listGroup && !(s.spare && s.blank)).map(s => `<section style="--c:${s.color}"><h2>${esc(s.name)}</h2><div>${intro(s) ? `<p class="intro">${esc(intro(s))}</p>` : ''}${(s.entries || []).filter(e => e.link !== '#list').map(e => entry(e, 'h3')).join('')}</div></section>`).join('') + '</div>';
  }

  // ---------- camera ----------
  const cam = { x: 720, y: 520, s: 1 };
  let vw, vh, minS, flight, settle;
  const homeScale = () => Math.max(Math.min(vw / 1560, vh / 1030), .72, minS);
  // The usual view: the clickable buildings, clear of the sign at the top.
  const home = () => { const s = homeScale(); return { x: phone.matches ? 735 : 720, y: Math.min(520, (phone.matches ? -130 : 40) + vh / 2 / s), s }; };
  const clamp = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v));
  function fit(c) {
    c.s = clamp(c.s, minS, 4);
    c.x = clamp(c.x, V.x + vw / 2 / c.s, V.x + V.w - vw / 2 / c.s);
    c.y = clamp(c.y, V.y + vh / 2 / c.s, V.y + V.h - vh / 2 / c.s);
    return c;
  }
  function place() {
    fit(cam);
    world.style.transform = labels.style.transform = `translate(${vw / 2 - (cam.x - V.x) * cam.s}px,${vh / 2 - (cam.y - V.y) * cam.s}px) scale(${cam.s})`;
    labels.style.setProperty('--s', cam.s); // keeps labels the same size at every zoom
    motion.look(cam, vw, vh);
    labels.classList.toggle('far', cam.s < homeScale() * .85); // zoomed out, the labels go away
    world.classList.add('moving'); // smooth while moving, redrawn sharp once still
    clearTimeout(settle); settle = setTimeout(() => world.classList.remove('moving'), 160);
  }
  const quick = t => 1 - (1 - t) ** 3;
  function fly(to, ms = 600) {
    cancelAnimationFrame(flight); resting = false;
    fit(to);
    if (calm.matches || document.hidden) { Object.assign(cam, to); return place(); }
    const from = { ...cam }, t0 = performance.now();
    const step = now => {
      const t = Math.min(1, Math.max(0, now - t0) / ms), e = quick(t);
      for (const k in to) cam[k] = from[k] + (to[k] - from[k]) * e;
      place();
      if (t < 1) flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
  }
  const goHome = () => fly(home());
  function flyTo(s) {
    const p = city.labels[s.near || s.id];
    if (!p) return;
    const z = Math.max(homeScale() * 1.3, phone.matches ? .9 : 1.15);
    // leave room for the panel: on the right, or along the bottom on a phone
    const dx = phone.matches ? 0 : (panel.offsetWidth + 32) / 2, dy = phone.matches ? vh * .32 : 0;
    fly({ x: p.cx + dx / z, y: p.cy + dy / z, s: z });
  }
  function zoomAt(px, py, k) {
    cancelAnimationFrame(flight); resting = false;
    const s = clamp(cam.s * k, minS, 4), wx = cam.x + (px - vw / 2) / cam.s, wy = cam.y + (py - vh / 2) / cam.s;
    cam.x = wx - (px - vw / 2) / s; cam.y = wy - (py - vh / 2) / s; cam.s = s;
    place();
  }
  let sized = false, resting = true; // resting = nobody has moved the view yet
  function resize() {
    const atHome = !sized || resting;
    vw = stage.clientWidth; vh = stage.clientHeight; minS = Math.max(vw / V.w, vh / V.h);
    if (atHome) Object.assign(cam, home());
    sized = true; place();
  }

  // ---------- mouse, touch and wheel ----------
  const fingers = new Map();
  let moved = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.button) return;
    cancelAnimationFrame(flight);
    if (!fingers.size) moved = 0;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  addEventListener('pointermove', e => {
    const was = fingers.get(e.pointerId);
    if (!was) return;
    const now = [e.clientX, e.clientY], other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
    fingers.set(e.pointerId, now);
    if (moved < 6) return;
    resting = false;
    stage.classList.add('drag');
    const n = fingers.size;
    cam.x -= (now[0] - was[0]) / cam.s / n; cam.y -= (now[1] - was[1]) / cam.s / n;
    if (other) zoomAt((now[0] + other[0]) / 2, (now[1] + other[1]) / 2, Math.hypot(now[0] - other[0], now[1] - other[1]) / Math.max(1, Math.hypot(was[0] - other[0], was[1] - other[1])));
    else place();
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { fingers.delete(e.pointerId); if (!fingers.size) stage.classList.remove('drag'); });
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * (e.ctrlKey ? .01 : .002)));
  }, { passive: false });
  $('zoom').addEventListener('click', e => {
    const z = e.target.closest('button')?.dataset.zoom;
    if (z === 'home') goHome(); else if (z) fly({ x: cam.x, y: cam.y, s: cam.s * (z === 'in' ? 1.4 : 1 / 1.4) });
  });

  // Cars, boats, the crane and the train. Visitors whose device asks for less
  // motion start with everything still.
  const pause = $('pause');
  let saved = null;
  try { saved = localStorage.getItem('motion'); } catch {}
  function setMotion(on) {
    motion.play(on);
    pause.setAttribute('aria-label', on ? 'Pause the moving parts' : 'Start the moving parts');
    pause.innerHTML = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="${on ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 3l12 7-12 7z'}" fill="currentColor"/></svg>`;
  }
  setMotion(saved ? saved === 'on' : !calm.matches);
  pause.addEventListener('click', () => {
    setMotion(!motion.playing());
    try { localStorage.setItem('motion', motion.playing() ? 'on' : 'off'); } catch {}
  });

  // ---------- buildings ----------
  const idOf = e => e.target.closest?.('[data-id]')?.dataset.id;
  let open = null;
  const hot = id => { for (const el of stage.querySelectorAll('[data-id]')) el.classList.toggle('hot', el.dataset.id === id || el.dataset.id === open); motion.raise([id, open]); };
  stage.addEventListener('pointerover', e => e.pointerType !== 'touch' && hot(idOf(e)));
  stage.addEventListener('pointerleave', () => hot());
  stage.addEventListener('click', e => {
    if (moved >= 6) { e.preventDefault(); moved = 0; return; } // that was a drag
    const id = idOf(e);
    if (id && !e.target.closest('a')) location.hash = id;
    else if (!id && open) close();
  });
  // Tabbing through the labels brings each one into view.
  stage.addEventListener('focusin', e => {
    const p = city.labels[e.target.dataset.id];
    if (p && e.target.matches(':focus-visible')) { hot(e.target.dataset.id); fly({ x: p.cx, y: p.cy, s: cam.s }); }
  });

  // ---------- what is open ----------
  let opener = null;
  const close = () => { location.hash = 'city'; };
  function route() {
    const id = location.hash.slice(1), s = find(id), listing = id === 'list';
    if (viewer.open) viewer.close();
    if (!open && !listing) opener = document.activeElement;
    const wasOpen = open || !list.hidden;
    open = s ? (s.near ? null : id) : null;
    list.hidden = !listing; panel.hidden = !s;
    for (const el of [stage, $('name'), $('bar'), $('zoom')]) el.inert = listing;
    motion.hide(listing);
    $('name').hidden = !!s && phone.matches; $('zoom').hidden = !!s;
    for (const a of $('bar').children) {
      const on = !!s && (a.hash === '#' + id || a.hash === '#' + s.group);
      if (on) { a.setAttribute('aria-current', 'true'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else a.removeAttribute('aria-current');
    }
    document.title = s ? `${s.name} | ${SITE.name}` : SITE.name;
    hot();
    if (listing) { fillList(); list.scrollTop = 0; list.querySelector('h1').focus(); }
    else if (s) { fillPanel(s); flyTo(s); $('panel-title').focus({ preventScroll: true }); }
    else if (wasOpen) { goHome(); if (opener?.isConnected) opener.focus({ preventScroll: true }); }
  }
  panel.addEventListener('click', e => e.target.closest('.close') && close());
  addEventListener('keydown', e => { if (e.key === 'Escape' && !viewer.open && (!panel.hidden || !list.hidden)) close(); });

  // Maps open large, on top of the page.
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a.pic');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const img = viewer.querySelector('img');
    img.src = a.href; img.alt = a.querySelector('img').alt;
    viewer.querySelector('p').textContent = a.dataset.title;
    viewer.showModal();
  });
  viewer.addEventListener('click', e => { if (e.target === viewer || e.target.closest('button')) viewer.close(); });

  addEventListener('resize', resize);
  addEventListener('hashchange', route);
  resize();
  route();
}
