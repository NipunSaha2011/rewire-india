/* Sliding logos, the recycling machine and the kit photo */
(() => {
  const D = window.REWIRE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= sliding logos ================= */
  (() => {
    const box = $('#slider'), btn = $('#slide-toggle');
    const set = copy => `<ul${copy ? ' aria-hidden="true"' : ''}>${D.partners.map(p => `<li><img src="${esc(p.logo)}" alt="${copy ? '' : esc(p.name)}" draggable="false"></li>`).join('')}</ul>`;
    if (calm) { box.classList.add('still'); box.innerHTML = `<div class="belt">${set(0)}</div>`; btn.hidden = true; return; }
    box.innerHTML = `<div class="belt">${set(0)}${set(1)}${set(1)}</div><div class="rollers" aria-hidden="true">${'<i></i>'.repeat(Math.ceil(Math.max(innerWidth, screen.width) / 40))}</div>`;
    const belt = $('.belt', box), rollers = $('.rollers', box);
    const AUTO = -55; let x = 0, v = AUTO, w = 1, playing = true, hover = false, seen = true, drag = null, turn = 0, last = 0;
    const size = () => { w = belt.firstElementChild.getBoundingClientRect().width || 1; };
    new ResizeObserver(size).observe(belt); size();
    btn.onclick = () => { playing = !playing; btn.textContent = playing ? 'Pause' : 'Play'; };
    box.onpointerenter = e => { hover = e.pointerType === 'mouse'; }; box.onpointerleave = () => { hover = false; };
    box.onpointerdown = e => { if (e.button) return; drag = { x: e.clientX, t: performance.now() }; v = 0; box.setPointerCapture(e.pointerId); box.classList.add('drag'); };
    box.onpointermove = e => { if (!drag) return; const now = performance.now(), dx = e.clientX - drag.x, dt = Math.max(1, now - drag.t); move(dx); v = v * .6 + dx / dt * 1000 * .4; drag = { x: e.clientX, t: now }; };
    const drop = () => { if (!drag) return; if (performance.now() - drag.t > 90) v = 0; v = Math.max(-2600, Math.min(2600, v)); drag = null; box.classList.remove('drag'); };
    box.onpointerup = drop; box.onpointercancel = drop;
    const move = dx => { x += dx; while (x <= -w) x += w; while (x > 0) x -= w; turn += dx / 12; belt.style.transform = `translate3d(${x}px,0,0)`; rollers.style.setProperty('--r', turn + 'rad'); };
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
    // after a flick it eases back to its normal speed
    (function go(t) { requestAnimationFrame(go); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!seen || drag) return;
      const want = !playing || hover ? 0 : AUTO; v += (want - v) * (1 - Math.exp(-dt * (playing ? 2.2 : 9))); if (Math.abs(v) > .4) move(v * dt); })(0);
  })();

  /* ================= recycling machine ================= */
  (() => {
    const INK = '#23292e', LIME = '#7ab93d', GOLD = '#ffc928', RED = '#e8402f', PALE = '#e8eee5';
    const ITEMS = {
      Laptop: `<rect x="-24" y="-34" width="48" height="31" rx="3" fill="${INK}"/><rect x="-19" y="-30" width="38" height="22" fill="#9fc7ff"/><path d="M-31-3h62l-3 6h-56z" fill="#79858a"/>`,
      Phone: `<rect x="-12" y="-42" width="24" height="44" rx="4" fill="${INK}"/><rect x="-9" y="-37" width="18" height="32" fill="#9fc7ff"/><path d="M-6-34 2-22-3-16 6-7" stroke="${INK}" stroke-width="1.600" fill="none"/>`,
      Charger: `<path d="M12-12c18 0 16 13 2 13s-32-2-34 1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><rect x="-14" y="-32" width="28" height="26" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-6-34v-8M6-34v-8" stroke="${INK}" stroke-width="4"/>`,
      Keyboard: `<rect x="-34" y="-18" width="68" height="20" rx="3" fill="${INK}"/><path d="M-28-12h56M-28-5h56" stroke="#c5d0cb" stroke-width="4" stroke-dasharray="5 3"/>`
    };
    const PARTS = [
      ['a wheel', `<circle cy="-17" r="18" fill="${INK}"/><circle cy="-17" r="10" fill="${GOLD}"/><circle cy="-17" r="3" fill="${INK}"/>`],
      ['a motor', `<rect x="-22" y="-20" width="26" height="20" rx="3" fill="${GOLD}" stroke="${INK}" stroke-width="2.500"/><rect x="4" y="-18" width="16" height="16" rx="3" fill="#b8c0c4" stroke="${INK}" stroke-width="2.500"/>`],
      ['some LEDs', [[-12, RED], [0, GOLD], [12, '#3aa655']].map(([x, c]) => `<path d="M${x - 5}-12v-9a5 5 0 0 1 10 0v9z" fill="${c}" stroke="${INK}" stroke-width="1.500"/><path d="M${x - 2}-12v11M${x + 2}-12v8" stroke="${INK}" stroke-width="1.500"/>`).join('')],
      ['a sensor', `<rect x="-23" y="-23" width="46" height="22" rx="3" fill="#2465b5" stroke="${INK}" stroke-width="2"/><circle cx="-11" cy="-12" r="8" fill="#dfe6e8" stroke="${INK}" stroke-width="2"/><circle cx="11" cy="-12" r="8" fill="#dfe6e8" stroke="${INK}" stroke-width="2"/>`]
    ];
    const rolls = (a, b, y) => { let s = ''; for (let x = a; x <= b; x += 34) s += `<circle class="m-roll" cx="${x}" cy="${y}" r="9"/>`; return s; };
    const fig = $('#machine');
    fig.innerHTML = `<svg viewBox="0 0 520 430" role="img" aria-label="A machine. E-waste goes in at the top left, money drops out on the right, and the money buys parts that travel along a belt into a kit box.">
      <defs><clipPath id="m-in"><rect x="-80" y="0" width="286" height="200"/></clipPath><clipPath id="m-jar"><path d="M388 176h104v72H388z"/></clipPath></defs>
      <text class="m-text" x="8" y="66">E-waste in</text>
      <path class="m-belt" d="M10 146H214"/>${rolls(22, 192, 160)}
      <g id="m-items" clip-path="url(#m-in)"></g>
      <g id="m-box"><path d="M196 40h134a10 10 0 0 1 10 10v112H196z" fill="${LIME}" stroke="${INK}" stroke-width="5"/><rect x="196" y="92" width="14" height="56" fill="${INK}"/><path d="M338 104h36v24h-36z" fill="${INK}"/>
        <circle cx="272" cy="102" r="38" fill="#fff" stroke="${INK}" stroke-width="5"/><g id="m-arrows" transform="rotate(0 272 102)">${[0, 120, 240].map(a => `<g transform="rotate(${a} 272 102)"><path d="M257 82a25 25 0 0 1 32 2" fill="none" stroke="${LIME}" stroke-width="8"/><path d="M285 71l11 19-20 1z" fill="${LIME}"/></g>`).join('')}</g><rect x="222" y="22" width="20" height="18" fill="${INK}"/></g>
      <g id="m-coins"></g>
      <path d="M392 178v62a10 10 0 0 0 10 10h76a10 10 0 0 0 10-10v-62" fill="${GOLD}" fill-opacity=".25" stroke="var(--text)" stroke-width="5" stroke-linecap="round"/><g id="m-pile"></g>
      <text class="m-text" x="396" y="90">Money</text>
      <path d="M440 256v34" stroke="var(--text)" stroke-width="5" stroke-dasharray="7 7"/>
      <text class="m-text" x="308" y="296">Buys parts</text>
      <path class="m-belt" d="M176 372H500"/>${rolls(190, 494, 386)}
      <g id="m-parts"></g>
      <g id="m-kit"><g id="m-in-kit"></g><path d="M22 326h132l-8 74H30z" fill="${PALE}" fill-opacity=".45" stroke="var(--text)" stroke-width="5" stroke-linejoin="round"/><rect x="62" y="346" width="52" height="30" rx="4" fill="${LIME}"/><text x="88" y="367" text-anchor="middle" font-family="Anybody,sans-serif" font-weight="800" font-size="15" fill="#fff">Kit</text><path id="m-lid" d="M16 326h144" stroke="${LIME}" stroke-width="10" stroke-linecap="round" opacity="0"/></g>
    </svg><div class="feed" role="group" aria-label="Send something through">${Object.keys(ITEMS).map(k => `<button class="chip" type="button" data-item="${k}">${k}</button>`).join('')}</div><p class="say" aria-live="polite">Pick something to recycle.</p>`;
    const say = t => { $('.say', fig).textContent = t; }, NS = 'http://www.w3.org/2000/svg';
    const g = (parent, html) => { const e = document.createElementNS(NS, 'g'); e.innerHTML = html; $(parent).append(e); return e; };
    const at = (e, x, y, r = 0, s = 1) => e.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${s})`);
    const COIN = `<circle r="11" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><path d="M-4-4h8M-4 0h8M-3-4c6 0 6 5 0 5l4 4" fill="none" stroke="${INK}" stroke-width="1.800"/>`;
    const slots = [[52, 388], [124, 390], [56, 344], [122, 346]];
    let runs = [], next = 0, inKit = 0, leaving = 0, raf = 0, last = 0, arrows = 0;
    const settle = i => { const e = g('#m-in-kit', PARTS[i][1]); at(e, ...slots[inKit % 4], 0, .8); inKit++; };
    const clearKit = () => { $('#m-in-kit').innerHTML = ''; inKit = 0; };
    function send(name) {
      const part = next++ % 4;
      if (calm) { if (inKit >= 4) clearKit(); settle(part); say(`${name} recycled. The money bought ${PARTS[part][0]} for the kit.`); return; }
      if (runs.length > 5) return;
      // keep a gap between items on the belt
      const wait = Math.max(0, ...runs.map(r => .75 - r.t));
      runs.push({ name, part, t: -wait, item: g('#m-items', ITEMS[name]), coins: [], said: 0 });
      at(runs[runs.length - 1].item, -70, 143); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    const ease = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    function tick(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; let busy = false;
      runs.forEach(r => {
        r.t += dt; const t = r.t;
        if (t > 0 && r.said < 1) { r.said = 1; say(`${r.name} goes in to be recycled.`); }
        if (r.item) { at(r.item, -40 + Math.max(0, t) * 190, 143); if (t > 1.6) { r.item.remove(); r.item = null; } }
        if (t > 1.1 && t < 2.3) busy = true;
        for (let i = 0; i < 3; i++) { const s = 1.9 + i * .18, k = (t - s) / .65;
          if (k >= 0 && k < 1) { r.coins[i] = r.coins[i] || g('#m-coins', COIN); at(r.coins[i], 376 + 48 * k + i * 8 * k, 116 - 26 * k + 146 * k * k, k * 300); }
          else if (k >= 1 && r.coins[i] !== 0) { if (r.coins[i]) r.coins[i].remove(); r.coins[i] = 0; const c = g('#m-pile', COIN); at(c, 414 + i * 26, 236); (r.pile = r.pile || []).push(c); } }
        if (t > 2.1 && r.said < 2) { r.said = 2; say('The recycler pays us for it.'); }
        if (t > 3.1 && !r.bought) { r.bought = 1; (r.pile || []).forEach(c => c.remove()); r.pe = g('#m-parts', PARTS[r.part][1]); say(`That money buys ${PARTS[r.part][0]}.`); }
        if (r.pe) { const k = (t - 3.1);
          if (k < .35) at(r.pe, 440, 300 + 68 * (k / .35) ** 2);
          else if (k < 1.75) at(r.pe, 440 - 250 * (k - .35) / 1.4, 368);
          else if (k < 2.3) { const q = (k - 1.75) / .55; at(r.pe, 190 - 100 * q, 368 - 210 * q * (1 - q) - 4 * q, -140 * q); }
          else if (!leaving) { r.pe.remove(); r.done = 1; settle(r.part); say(inKit < 4 ? 'It goes into a STEM kit. Send something else through.' : 'That kit is full, so off it goes to a classroom.'); if (inKit >= 4) leaving = .001; } }
      });
      runs = runs.filter(r => !r.done);
      const m = $('#m-box'); m.classList.toggle('m-shake', busy);
      if (busy) { arrows += dt * 420; $('#m-arrows').setAttribute('transform', `rotate(${arrows} 272 102)`); }
      if (leaving) { leaving += dt; $('#m-lid').setAttribute('opacity', leaving > .5 ? 1 : 0); const k = leaving - 1;
        const kit = $('#m-kit'); if (k > 0 && k < .8) kit.setAttribute('transform', `translate(${-240 * ease(k / .8)} 0)`);
        else if (k >= .8 && k < 1.5) { if (inKit) { clearKit(); $('#m-lid').setAttribute('opacity', 0); leaving = 1.8; } kit.setAttribute('transform', `translate(0 ${90 * (1 - ease(Math.min(1, (leaving - 1.8) / .7)))})`); }
        else if (k >= 1.5) { kit.removeAttribute('transform'); leaving = 0; $('#m-lid').setAttribute('opacity', 0); say('New kit started. Send something through.'); } if (leaving > .5) $('#m-lid').setAttribute('opacity', inKit ? 1 : 0); }
      raf = runs.length || leaving ? requestAnimationFrame(tick) : 0;
    }
    $('.feed', fig).onclick = e => { const b = e.target.closest('[data-item]'); if (b) send(b.dataset.item); };
    // one run on its own the first time you scroll to it
    if (!calm) { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); if (!runs.length && !next) send('Laptop'); } }, { threshold: .6 }); o.observe($('svg', fig)); }
  })();

  /* ================= kit photo ================= */
  (() => {
    // x and y are percentages across and down the photo
    const K = [
      ['Fan', 21, 30.7, 'Give it power and it spins. A good first circuit to build.'],
      ['Jumper wires', 33.1, 32.1, 'They carry power and signals between all the other parts.'],
      ['Distance sensor', 68.1, 22.2, 'It sends out a sound too high to hear and times the echo. That tells a robot how far away the wall is.'],
      ['Breadboard', 62, 41, 'Push wires and parts into the holes to build a circuit. No soldering needed.'],
      ['Push button', 70.1, 38.5, 'The simplest input there is. Press it and the circuit closes.'],
      ['Weather sensor', 77.7, 43.9, 'It measures temperature and humidity. Breathe on it and the numbers go up.'],
      ['Wheel', 11, 79.9, 'Fits onto the motor so the robot can roll.'],
      ['Motor', 24.4, 86.9, 'The yellow part is full of gears. They slow the motor down and make it strong enough to turn a wheel.'],
      ['Arduino', 40.5, 72.6, 'The brain. You write a short program and it tells the motors and lights what to do.'],
      ['LEDs', 44.8, 87.3, 'Small lights that only work one way round. Try the LED lab further down this page.'],
      ['Remote', 76.2, 81.9, 'For controlling what you build from across the room.'],
      ['Batteries', 87.3, 87.9, 'They power everything, so a kit works even where there\'s no plug.']
    ];
    const fig = $('#kit'), Z = 2.5;
    fig.innerHTML = `<div class="kit-view"><div class="kit-move"><img src="images/stem-kit.webp" width="1754" height="748" loading="lazy" alt="A ReWire STEM kit: a clear plastic box holding a fan, wires, sensors, a breadboard, a wheel, a motor, an Arduino board, LEDs, a remote and batteries.">${K.map(([n, x, y], i) => `<button class="dot" type="button" data-k="${i}" style="left:${x}%;top:${y}%" aria-label="${n}" title="${n}"></button>`).join('')}</div><button class="btn kit-back" type="button" hidden>Whole kit</button></div>
      <div class="parts" role="group" aria-label="Kit parts">${K.map(([n], i) => `<button type="button" data-k="${i}" aria-pressed="false">${n}</button>`).join('')}</div><div class="part-card" aria-live="polite"></div>`;
    const view = $('.kit-view', fig), mv = $('.kit-move', fig), back = $('.kit-back', fig), card = $('.part-card', fig); let sel = -1;
    const clamp = v => Math.max(100 - 100 * Z, Math.min(0, v));
    const pick = i => {
      sel = i; const on = i >= 0;
      mv.style.transform = on ? `translate(${clamp(50 - Z * K[i][1])}%,${clamp(50 - Z * K[i][2])}%) scale(${Z})` : '';
      view.classList.toggle('zoom', on); back.hidden = !on; $$('.dot', fig).forEach(d => { d.tabIndex = on ? -1 : 0; });
      $$('.parts button', fig).forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      card.innerHTML = on ? `<p><strong>${K[i][0]}.</strong> ${K[i][3]}</p>` : `<p>There are ${K.length} parts to explore in this photo.</p>`;
    };
    fig.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { const i = +b.dataset.k; pick(i === sel ? -1 : i); if (b.classList.contains('dot')) back.focus({ preventScroll: true }); } else if (e.target.closest('.kit-back')) pick(-1); };
    pick(-1);
  })();
})();
