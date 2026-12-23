/* Page behaviour: theme, menu, numbers, steps, map, form, photos */
(() => {
  const D = window.REWIRE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- lights switch ---------- */
  const root = document.documentElement, sw = $('.lights');
  const showLights = () => {
    const off = root.dataset.lights === 'off';
    sw.setAttribute('aria-pressed', off);
    sw.setAttribute('aria-label', off ? 'Turn lights on' : 'Turn lights off');
    $('.lights-text').textContent = off ? 'Lights off' : 'Lights on';
  };
  sw.onclick = () => {
    root.dataset.lights = root.dataset.lights === 'off' ? 'on' : 'off';
    try { localStorage.setItem('rewire-lights', root.dataset.lights); } catch (e) {}
    showLights(); dispatchEvent(new Event('lights'));
  };
  showLights();

  /* ---------- mobile menu ---------- */
  const nav = $('#nav'), burger = $('.burger');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; };
  burger.onclick = () => menu(!nav.classList.contains('open'));
  nav.onclick = e => e.target.closest('a') && menu(false);

  /* ---------- numbers you can count ---------- */
  const rep = (n, svg) => svg.repeat(n);
  const block = '<svg width="34" height="24" viewBox="0 0 34 24"><rect width="34" height="24" rx="3" fill="#5a9a2a"/><path d="M7 8h20M7 16h20" stroke="#fff" stroke-width="2.5" opacity=".6"/></svg>';
  const many = D.stats.kits > 150, box = '<svg width="' + (many ? 13 : 22) + '" height="' + (many ? 12 : 20) + '" viewBox="0 0 22 20"><path d="M1 6h20v13H1z" fill="#ffc928" stroke="#23292e" stroke-width="1.6"/><path d="M1 6l3-5h14l3 5M11 1v9" fill="none" stroke="#23292e" stroke-width="1.6"/></svg>';
  const person = '<svg width="26" height="34" viewBox="0 0 26 34"><circle cx="13" cy="8" r="7" fill="#e8402f"/><path d="M1 34V28a12 12 0 0 1 24 0v6z" fill="#e8402f"/></svg>';
  const tally = (n, words, bits, note) => `<div class="tally"><p><b>${n}</b>${words}</p><div class="bits" aria-hidden="true">${bits}</div><p class="small">${note}</p></div>`;
  $('#count-grid').innerHTML =
    tally(D.stats.kits + '+', 'STEM kits given out', rep(D.stats.kits, box), 'One box for each of the first ' + D.stats.kits + '.') +
    tally(D.stats.kg + '+ kg', 'of e-waste recycled', rep(Math.floor(D.stats.kg / 10), block), 'One block for every 10 kg.') +
    tally(D.stats.volunteers + '+', `volunteers in ${D.cities.length} cities`, rep(D.stats.volunteers, person), 'And more joining.');
  $$('.tally')[2].querySelector('.small').textContent = 'One figure for each of the first ' + D.stats.volunteers + '.';

  /* ---------- the kit box ---------- */
  const wire = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
  $('#kit').innerHTML = `<svg viewBox="0 0 480 400" role="group" aria-label="A STEM kit with a fan, an LED and a speaker you can switch on">
    <path d="M40 150 90 60h300l50 90z" fill="#d99f00"/><rect x="40" y="150" width="400" height="220" rx="6" fill="#ffc928"/>
    <rect x="62" y="170" width="356" height="180" rx="4" fill="#23292e"/>
    ${wire('M150 300c30 40 60 40 90 5', '#e8402f')}${wire('M262 305c30 35 60 30 84 0', '#7ab93d')}${wire('M85 325c20-10 30 10 60 5', '#5a9a2a')}
    <g data-kit="fan" tabindex="0" role="button" aria-pressed="false" aria-label="Fan"><rect x="84" y="196" width="106" height="106" rx="12" fill="#e8eee5"/><circle cx="137" cy="249" r="45" fill="#9aa59f"/>
      <g class="blades">${[0, 72, 144, 216, 288].map(a => `<path d="M137 249c-6-20 4-40 20-40 6 14-2 32-20 40z" fill="#23292e" transform="rotate(${a} 137 249)"/>`).join('')}<circle cx="137" cy="249" r="43" fill="none"/></g><circle cx="137" cy="249" r="10" fill="#fff"/></g>
    <g data-kit="led" tabindex="0" role="button" aria-pressed="false" aria-label="LED"><circle class="glow" cx="248" cy="232" r="54" fill="#ff8a7d"/><path d="M226 262v-32a22 22 0 0 1 44 0v32z" fill="#e8402f"/><rect x="220" y="262" width="56" height="10" rx="3" fill="#b52a1c"/><path d="M238 272v40M258 272v32" stroke="#e8eee5" stroke-width="5"/></g>
    <g data-kit="speaker" tabindex="0" role="button" aria-pressed="false" aria-label="Speaker"><circle cx="350" cy="249" r="50" fill="#e8eee5"/><circle cx="350" cy="249" r="38" fill="#55605a"/><circle cx="350" cy="249" r="15" fill="#e8eee5"/><g class="waves" fill="none" stroke="#ffc928" stroke-width="6" stroke-linecap="round"><path d="M322 186c18-10 38-10 56 0"/><path d="M394 222c8 18 8 36 0 54"/><path d="M306 222c-8 18-8 36 0 54"/></g></g>
  </svg>`;
  let audio;
  const beep = () => { try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    [523, 659, 784].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .13;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .25); });
  } catch (e) {} };
  $$('[data-kit]').forEach(g => {
    const flip = () => { const on = g.classList.toggle('on'); g.setAttribute('aria-pressed', on); if (on && g.dataset.kit === 'speaker') beep(); };
    g.onclick = flip;
    g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } };
  });

  /* ---------- the red wire that follows your scroll ---------- */
  const work = $('.work'), svg = $('#wire'), pathOff = $('.wire-off'), pathOn = $('.wire-on'), pins = $$('.pin');
  let len = 0, marks = [];
  const drawWire = () => {
    const b = work.getBoundingClientRect();
    const p = pins.map(e => { const r = e.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    const narrow = innerWidth <= 900;
    let d = `M${p[0]}`, x0 = p[0][0]; marks = [0];
    p.slice(1).forEach(([x, y], i) => {
      const py = p[i][1], m = (py + y) / 2, s = narrow ? 0 : (i % 2 ? -1 : 1) * 70;
      d += `C${x0 + s} ${py + (y - py) * .35} ${x - s} ${m + (y - py) * .15} ${x} ${y}`; x0 = x;
      pathOff.setAttribute('d', d); marks.push(pathOff.getTotalLength());
    });
    pathOn.setAttribute('d', d); len = marks[marks.length - 1]; pathOn.style.strokeDasharray = len; wireTo();
    wireTo.p = p;
  };
  const wireTo = () => {
    const y = innerHeight * .62 - work.getBoundingClientRect().top;
    const p = pins.map(e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 - work.getBoundingClientRect().top; });
    let at = 0;
    if (y >= p[p.length - 1]) at = len;
    else for (let i = 0; i < p.length - 1; i++) if (y >= p[i]) at = marks[i] + (marks[i + 1] - marks[i]) * Math.min(1, (y - p[i]) / (p[i + 1] - p[i]));
    pathOn.style.strokeDashoffset = len - at; pathOn.style.visibility = at > 0 ? 'visible' : 'hidden';
    pins.forEach((e, i) => e.classList.toggle('on', y >= p[i]));
  };
  let tick = 0;
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; wireTo(); }); }, { passive: true });
  new ResizeObserver(drawWire).observe(work);

  /* ---------- city map ---------- */
  const C = D.cities, K = 27, cos = Math.cos(21 * Math.PI / 180);
  const pos = C.map(c => [(c.lon - 70.2) * cos * K + 70, (31 - c.lat) * K + 20]);
  const near = (a, b) => Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]) < 40;
  C.forEach((_, a) => C.forEach((_, b) => { if (a < b && near(a, b)) { pos[a][0] -= 32; pos[b][0] += 42; } }));
  const km = (a, b) => { const r = Math.PI / 180, s = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(s))); };
  // circuit-board style route: straight, then 45 degrees
  const route = (a, b) => { let [x, y] = pos[a], [X, Y] = pos[b], dx = X - x, dy = Y - y, q = Math.min(Math.abs(dx), Math.abs(dy)), sx = Math.sign(dx), sy = Math.sign(dy);
    if (Math.abs(dy) >= Math.abs(dx)) { const s = (Math.abs(dy) - q) / 2; return `M${x} ${y}V${y + sy * s}L${X} ${y + sy * (s + q)}V${Y}`; }
    const s = (Math.abs(dx) - q) / 2; return `M${x} ${y}H${x + sx * s}L${x + sx * (s + q)} ${Y}H${X}`; };
  const pairs = []; C.forEach((_, a) => C.forEach((_, b) => a < b && pairs.push([a, b])));
  let holes = ''; for (let y = 14; y < 550; y += 24) for (let x = 14; x < 480; x += 24) holes += `<circle cx="${x}" cy="${y}" r="2.4"/>`;
  $('#map').innerHTML = `<svg viewBox="0 0 480 550" role="group" aria-label="Map of our four cities"><g class="holes">${holes}</g>
    ${pairs.map(([a, b]) => `<path class="trace" data-p="${a}-${b}" d="${route(a, b)}"/>`).join('')}<g id="pulses"></g>
    ${C.map((c, i) => { const up = pos[i][1] < 120, side = !up && pos[i][0] < 200; return `<g class="node" data-c="${i}"><circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="26" fill="transparent"/><circle class="pad" cx="${pos[i][0]}" cy="${pos[i][1]}" r="13"/><text x="${pos[i][0] - (side ? 24 : 0)}" y="${pos[i][1] + (side ? 8 : up ? -28 : 44)}" text-anchor="${side ? 'end' : 'middle'}">${esc(c.name)}</text></g>`; }).join('')}</svg>`;
  $('#city-chips').innerHTML = C.map((c, i) => `<button class="chip" type="button" data-c="${i}">${esc(c.name)}</button>`).join('');
  const pickCity = (i, quiet) => {
    $$('#city-chips .chip').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    $$('.node').forEach((n, j) => n.classList.toggle('on', i === j));
    const mine = $$('.trace').filter(t => { const on = t.dataset.p.split('-').includes(String(i)); t.classList.toggle('on', on); return on; });
    mine.forEach(t => t.parentNode.insertBefore(t, $('#pulses')));
    $('#city-card').innerHTML = `<h3>From ${esc(C[i].name)}</h3><table><tbody>${C.map((c, j) => j === i ? '' : `<tr><td>${esc(c.name)}</td><td>${km(C[i], c).toLocaleString('en-IN')} km</td></tr>`).join('')}</tbody></table><a class="btn" href="#join" data-volunteer="${esc(C[i].name)}">Volunteer in ${esc(C[i].name)}</a>`;
    if (quiet || calm) return;
    $('#pulses').innerHTML = mine.map(() => '<circle class="pulse" r="9"/>').join('');
    const dots = $$('.pulse'), t0 = performance.now(), run = ++pickCity.id;
    (function go(t) { if (run !== pickCity.id) return; const k = Math.max(0, Math.min(1, (t - t0) / 1100));
      mine.forEach((m, n) => { const L = m.getTotalLength(), p = m.getPointAtLength(L * (m.dataset.p.startsWith(i + '-') ? k : 1 - k)); dots[n].setAttribute('cx', p.x); dots[n].setAttribute('cy', p.y); });
      k < 1 ? requestAnimationFrame(go) : $('#pulses').innerHTML = ''; })(t0);
  };
  pickCity.id = 0;
  document.addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (c) pickCity(+c.dataset.c); });
  pickCity(0, true);

  /* ---------- photos ---------- */
  if (D.gallery.length) {
    $('#photos').hidden = false; $('[data-gallery-link]').hidden = false;
    $('#gallery-grid').innerHTML = D.gallery.map(g => `<figure><button class="photo" data-full="${esc(g.src)}"><img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy"></button>${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('');
  }
  const lb = $('#lightbox');
  document.addEventListener('click', e => { const p = e.target.closest('.photo'); if (!p) return;
    const im = $('img', p), cap = $('figcaption', p.parentNode);
    $('#lb-img').src = p.dataset.full; $('#lb-img').alt = im.alt; $('#lb-cap').textContent = cap ? cap.textContent : ''; lb.showModal(); });
  $('#lb-close').onclick = () => lb.close();
  lb.onclick = e => e.target === lb && lb.close();

  /* ---------- volunteer quote (only once approved) ---------- */
  const T = D.testimonial;
  if (T && T.approved) { $('#voice').hidden = false; $('#voice').innerHTML = `<img src="${esc(T.photo)}" alt="${esc(T.name)}" width="574" height="574"><div><blockquote>“${esc(T.quote)}”</blockquote><p>${esc(T.name)}, ${esc(T.role)}</p></div>`; }

  /* ---------- get involved ---------- */
  const items = ['Laptop', 'Phone', 'Tablet', 'Charger', 'Cables', 'Keyboard', 'Mouse', 'Printer', 'Speaker', 'Power bank', 'Broken toy', 'Something else'];
  const hasBattery = ['Laptop', 'Phone', 'Tablet', 'Power bank'], qty = {};
  const modes = { give: 'Give e-waste', volunteer: 'Volunteer', ngo: 'Invite us to your NGO' };
  let mode = 'give';
  $('#modes').innerHTML = Object.entries(modes).map(([k, v]) => `<button class="chip" type="button" data-mode="${k}">${v}</button>`).join('');
  $('#drawer-items').innerHTML = items.map(n => `<div class="item"><span>${n}</span><span class="qty"><button type="button" data-d="-1" data-n="${n}" aria-label="One less: ${n}">&minus;</button><output>0</output><button type="button" data-d="1" data-n="${n}" aria-label="One more: ${n}">+</button></span></div>`).join('');
  $('#f-city').innerHTML = C.map(c => `<option>${esc(c.name)}</option>`).join('') + '<option>Another city</option>';
  const text = () => {
    const name = $('#f-name').value.trim(), city = $('#f-city').value, note = $('#f-note').value.trim(), where = city === 'Another city' ? ($('#f-city-other').value.trim() ? 'in ' + $('#f-city-other').value.trim() : 'outside your four cities') : 'in ' + city;
    const thing = $('#f-item-other').value.trim(), help = $('#f-interest-other').value.trim(), pick = $('#f-interest');
    const list = items.filter(n => qty[n]).map(n => `  ${qty[n]} x ${n === 'Something else' && thing ? thing : n.toLowerCase()}`).join('\n');
    const first = { give: `I'm ${where} and I have some e-waste to give:\n${list || '  (add items from the list)'}`, volunteer: `I'm ${where} and I'd like to volunteer with ReWire.\nI'd like to help with: ${pick.value === 'other' ? help || 'something else' : pick.selectedOptions[0].text.toLowerCase()}.`, ngo: `We're an NGO ${where} and we'd like ReWire to run a workshop with our kids.` }[mode];
    return `Hi ReWire,\n\n${first}${note ? '\n\n' + note : ''}\n\nThanks${name ? ',\n' + name : ''}`;
  };
  // "Something else" and "Another city" open a box so people can type what they mean
  const otherItem = () => mode === 'give' && qty['Something else'] > 0, otherHelp = () => mode === 'volunteer' && $('#f-interest').value === 'other', otherCity = () => $('#f-city').value === 'Another city';
  const update = () => {
    $$('#modes .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    $('#drawer').hidden = mode !== 'give';
    $('#battery-warn').hidden = !(mode === 'give' && hasBattery.some(n => qty[n]));
    $('#preview').textContent = text();
    $('#interest-row').hidden = mode !== 'volunteer';
    $('#item-other-row').hidden = !otherItem(); $('#interest-other-row').hidden = !otherHelp(); $('#city-other-row').hidden = !otherCity();
  };
  $('#modes').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) { mode = b.dataset.mode; update(); } };
  $('#drawer-items').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = b.dataset.n; qty[n] = Math.max(0, Math.min(99, (qty[n] || 0) + +b.dataset.d)); b.parentNode.querySelector('output').textContent = qty[n]; const had = !$('#item-other-row').hidden; update(); if (n === 'Something else' && !had && otherItem()) $('#f-item-other').focus(); };
  $('#form').oninput = e => { e.target.classList.remove('bad'); update(); }; $('#form').onsubmit = e => e.preventDefault();
  document.addEventListener('click', e => { const v = e.target.closest('[data-volunteer]'); if (v) { mode = 'volunteer'; $('#f-city').value = v.dataset.volunteer; update(); } });
  $('#copy').onclick = async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(text()); } catch (e) { const r = document.createRange(); r.selectNodeContents($('#preview')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); if (ok) s.removeAllRanges(); }
    $('#copy').textContent = ok ? 'Copied' : 'Select the text and copy it'; setTimeout(() => $('#copy').textContent = 'Copy message', 1800);
  };
  const link = (href, t) => `<a href="${esc(href)}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a>`;
  const ways = [D.email && link('mailto:' + D.email, D.email), D.phone && link('tel:' + D.phone.replace(/\s/g, ''), D.phone), D.linkedin && link(D.linkedin, 'ReWire India on LinkedIn'), D.instagram && link(D.instagram, 'Instagram')].filter(Boolean);
  $('#contact-lines').innerHTML = ways.join('');
  $('#foot-links').className = 'foot-links contact'; $('#foot-links').innerHTML = ways.join('');

  // Sends through EmailJS, using the same account and field names as the old volunteer form
  const say = html => { $('#status').innerHTML = html; };
  $('#send').onclick = async () => {
    const name = $('#f-name'), email = $('#f-email'), needs = [];
    name.classList.toggle('bad', !name.value.trim()); email.classList.toggle('bad', !email.value.trim() || !email.checkValidity());
    if (name.classList.contains('bad')) needs.push('your name'); if (email.classList.contains('bad')) needs.push('a working email address');
    if (mode === 'give' && !items.some(n => qty[n]) && !$('#f-note').value.trim()) needs.push('at least one item');
    [[otherItem(), '#f-item-other', 'what the other item is'], [otherHelp(), '#f-interest-other', 'what you want to help with'], [otherCity(), '#f-city-other', 'your city']].forEach(([on, id, words]) => { const no = on && !$(id).value.trim(); $(id).classList.toggle('bad', no); if (no) needs.push(words); });
    if (needs.length) { say('Add ' + needs.join(needs.length > 2 ? ', ' : ' and ') + ' first.'); const b = $('#form .bad'); if (b) b.focus(); return; }
    const btn = $('#send'); btn.disabled = true; btn.textContent = 'Sending'; say('');
    const interest = { give: 'donate e-waste', volunteer: otherHelp() ? 'other: ' + $('#f-interest-other').value.trim() : $('#f-interest').value, ngo: 'NGO workshop' }[mode];
    try {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: D.emailjs.service, template_id: D.emailjs.template, user_id: D.emailjs.publicKey,
          template_params: { name: name.value.trim(), email: email.value.trim(), phone: $('#f-phone').value.trim(), interest,
            time: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            // contact details go in the message too, because the template only prints name, time and message
            message: `${text()}\n\nEmail: ${email.value.trim()}\nPhone: ${$('#f-phone').value.trim() || 'not given'}\nAbout: ${interest}` } }) });
      if (!r.ok) throw new Error(await r.text());
      say('Message sent. Thank you!'); Object.keys(qty).forEach(k => qty[k] = 0); $$('.qty output').forEach(o => o.textContent = 0); $('#f-note').value = $('#f-item-other').value = ''; update();
    } catch (e) {
      console.warn('EmailJS:', e.message);
      say(`It didn't send. <a href="mailto:${esc(D.email)}?subject=${encodeURIComponent('ReWire: ' + modes[mode])}&body=${encodeURIComponent(text())}">Send it from your own email instead</a>.`);
    }
    btn.disabled = false; btn.textContent = 'Send message';
  };
  // links from the old volunteer.html and contact.html pages land here
  const want = new URLSearchParams(location.search).get('join'); if (modes[want]) mode = want;
  update();

  /* ---------- tabs ---------- */
  const tabs = $$('[role=tab]');
  const pick = t => { tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; }); };
  tabs.forEach((b, i) => { b.onclick = () => pick(b); b.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + 1) % tabs.length]; pick(n); n.focus(); } }; });
})();
