/* Wiring game and LED lab */
(() => {
  const $ = s => document.querySelector(s);

  /* ================= wiring game ================= */
  // Each tile stores its open sides as bits: up 1, right 2, down 4, left 8
  const DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  const turn = m => ((m << 1) | (m >> 3)) & 15;
  const board = $('#board');
  let level = 1, n, tiles, start, moves, won;
  try { level = Math.max(1, +localStorage.getItem('rewire-level') || 1); } catch (e) {}
  const size = l => Math.min(7, 3 + Math.ceil(l / 2));

  function build() {
    n = size(level); moves = 0; won = false; start = Math.floor(n / 2) * n + Math.floor(n / 2);
    tiles = Array.from({ length: n * n }, () => ({ answer: 0, mask: 0, rot: 0 }));
    // grow a random tree from the battery so every board can be solved
    const seen = new Set([start]), open = [start];
    while (open.length) {
      const k = Math.random() < .7 ? open.length - 1 : Math.floor(Math.random() * open.length), c = open[k], x = c % n, y = c / n | 0;
      const go = DIR.map(([dx, dy, a, b]) => ({ i: (y + dy) * n + x + dx, ok: x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n, a, b })).filter(o => o.ok && !seen.has(o.i));
      if (!go.length) { open.splice(k, 1); continue; }
      const o = go[Math.random() * go.length | 0];
      tiles[c].answer |= o.a; tiles[o.i].answer |= o.b; seen.add(o.i); open.push(o.i);
    }
    do tiles.forEach(t => { t.mask = t.answer; t.rot = 0; for (let r = Math.random() * 4 | 0; r--;) { t.mask = turn(t.mask); t.rot++; } }); while (live().size === n * n);
    draw();
  }
  function live() {
    const on = new Set([start]), todo = [start];
    while (todo.length) { const c = todo.pop(), x = c % n, y = c / n | 0;
      for (const [dx, dy, a, b] of DIR) { const X = x + dx, Y = y + dy, i = Y * n + X;
        if (X >= 0 && X < n && Y >= 0 && Y < n && !on.has(i) && tiles[c].mask & a && tiles[i].mask & b) { on.add(i); todo.push(i); } } }
    return on;
  }
  const isBulb = i => i !== start && [1, 2, 4, 8].includes(tiles[i].answer);
  function draw() {
    board.style.gridTemplateColumns = `repeat(${n},1fr)`; board.style.gridTemplateRows = `repeat(${n},1fr)`;
    board.innerHTML = tiles.map((t, i) => {
      const a = t.answer, p = (a & 1 ? 'M50 50V0' : '') + (a & 2 ? 'M50 50H100' : '') + (a & 4 ? 'M50 50V100' : '') + (a & 8 ? 'M50 50H0' : '');
      const mid = i === start ? '<rect x="24" y="30" width="52" height="40" rx="6" fill="#e8402f"/><path d="M35 50h10M55 50h10M60 45v10" stroke="#fff" stroke-width="4"/>' : isBulb(i) ? '<circle class="bulb" cx="50" cy="50" r="23"/>' : '';
      return `<button type="button" class="tile" data-i="${i}"><svg viewBox="0 0 100 100" aria-hidden="true" style="transform:rotate(${t.rot * 90}deg)"><path class="t" d="${p}"/>${mid}</svg></button>`;
    }).join('');
    check();
  }
  function check() {
    const on = live(), bulbs = tiles.map((_, i) => i).filter(isBulb), lit = bulbs.filter(i => on.has(i)).length;
    [...board.children].forEach((b, i) => { b.classList.toggle('live', on.has(i));
      b.setAttribute('aria-label', `Row ${(i / n | 0) + 1}, column ${i % n + 1}: ${i === start ? 'battery' : isBulb(i) ? 'light' : 'wire'}, open ${['up', 'right', 'down', 'left'].filter((_, k) => tiles[i].mask >> k & 1).join(' and ')}, ${on.has(i) ? 'on' : 'off'}`); });
    won = on.size === n * n;
    board.classList.toggle('won', won);
    $('#level-title').textContent = 'Level ' + level;
    $('#score').textContent = won ? `All ${bulbs.length} lights are on. You used ${moves} ${moves === 1 ? 'turn' : 'turns'}.` : `${lit} of ${bulbs.length} lights on`;
    $('#next').hidden = !won; $('#hint').hidden = won;
    if (won) try { localStorage.setItem('rewire-level', level + 1); } catch (e) {}
  }
  function spin(i) { const t = tiles[i]; t.mask = turn(t.mask); t.rot++; board.children[i].firstChild.style.transform = `rotate(${t.rot * 90}deg)`; }
  board.onclick = e => { const b = e.target.closest('.tile'); if (!b || won) return; spin(+b.dataset.i); moves++; check(); };
  board.onkeydown = e => { const d = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key], b = e.target.closest('.tile'); if (!d || !b) return; e.preventDefault(); const t = board.children[+b.dataset.i + d]; t && t.focus(); };
  $('#hint').onclick = () => { const bad = tiles.map((t, i) => i).filter(i => tiles[i].mask !== tiles[i].answer); if (!bad.length) return; const on = live(), i = bad.find(i => on.has(i)) ?? bad[0]; let g = 4; while (tiles[i].mask !== tiles[i].answer && g--) spin(i); moves++; check(); };
  $('#reset').onclick = build;
  $('#next').onclick = () => { level++; build(); board.firstChild.focus({ preventScroll: true }); };
  build();

  /* ================= LED lab ================= */
  // Simple model: the LED holds a fixed voltage, the resistor takes the rest. I = (V - Vled) / R
  const LED = { Red: [2, '#ff5a48'], Green: [2.2, '#35e08d'], Blue: [3.1, '#6f9bff'] }, V = [3, 5, 9];
  let v = 5, col = 'Red', dead = false;
  const R = () => { const raw = 22 * Math.pow(100, $('#ohm').value / 100); return raw < 100 ? Math.round(raw) : Math.round(raw / 10) * 10; };
  $('#lab-svg').innerHTML = `<svg viewBox="0 0 520 300" role="img" aria-label="A battery, a resistor and an LED joined in one loop">
    <path id="loop" d="M80 150V50H440V250H80Z" fill="none" stroke="#79a983" stroke-width="8" stroke-linejoin="round"/>
    <g id="dots" fill="#ffc928"></g>
    <rect x="50" y="105" width="60" height="90" rx="6" fill="#e8402f"/><rect x="66" y="94" width="28" height="12" fill="#e8eee5"/><text id="vt" x="80" y="160" fill="#fff" font-size="24" font-weight="700" text-anchor="middle"></text>
    <rect x="200" y="32" width="120" height="36" rx="16" fill="#e8d2a0"/><path d="M225 32v36M245 32v36M265 32v36M297 32v36" stroke="#8a4b12" stroke-width="8"/>
    <circle id="halo" cx="440" cy="150" r="76"/><path d="M412 178v-34a28 28 0 0 1 56 0v34z" id="led"/><rect x="404" y="176" width="72" height="12" rx="3" fill="#e8eee5"/>
    <path id="smoke" d="M440 100c-16-14 14-22 0-38s12-20 2-36" fill="none" stroke="#c5d3c7" stroke-width="7" stroke-linecap="round"/></svg>`;
  const loop = $('#loop'), L = loop.getTotalLength ? loop.getTotalLength() : 0;
  $('#dots').innerHTML = '<circle r="5"/>'.repeat(16); const dots = [...$('#dots').children];
  $('#volts').innerHTML = V.map(x => `<button type="button" class="chip" data-v="${x}">${x} V</button>`).join('');
  $('#ledcol').innerHTML = Object.keys(LED).map(x => `<button type="button" class="chip" data-l="${x}">${x}</button>`).join('');
  let mA = 0;
  function lab() {
    const [vf, hex] = LED[col], r = R(), want = Math.max(0, (v - vf) / r * 1000);
    if (want > 30) dead = true;
    mA = dead ? 0 : want;
    document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v));
    document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === col));
    $('#ohms').textContent = `${r} Ω`; $('#vt').textContent = v + 'V'; $('#newled').hidden = !dead;
    const glow = Math.min(1, Math.sqrt(mA / 20));
    $('#led').setAttribute('fill', dead ? '#3a3f55' : hex); $('#led').setAttribute('opacity', dead ? 1 : .35 + glow * .65);
    $('#halo').setAttribute('fill', hex); $('#halo').setAttribute('opacity', glow * .4); $('#smoke').setAttribute('opacity', dead ? 1 : 0);
    const say = dead ? (want > 30 ? `${want.toFixed(0)} mA went through it. Most small LEDs are rated for about 20. Raise the resistance, then fit a new one.` : 'This LED is burnt out. Your settings are safe now, so fit a new one.')
      : v <= vf ? `A ${col.toLowerCase()} LED needs about ${vf} V before it lights at all.`
      : mA < 4 ? 'It works, but it\'s dim. Try a smaller resistor.' : mA <= 20 ? 'That\'s a good, safe brightness.' : 'Very bright, but it won\'t last long like this.';
    $('#readout').innerHTML = `<b>${dead ? 'Burnt out' : mA.toFixed(1) + ' mA'}</b>${say}`;
  }
  $('#volts').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { v = +b.dataset.v; lab(); } };
  $('#ledcol').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { col = b.dataset.l; lab(); } };
  $('#ohm').oninput = lab;
  $('#newled').onclick = () => { dead = false; lab(); };
  lab();
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let s = 0, last = 0;
  (function flow(t) { requestAnimationFrame(flow); if ($('#panel-led').hidden) { last = t; return; } const dt = Math.min(50, t - last || 0); last = t; if (!calm) s += dt * mA * .012;
    dots.forEach((d, i) => { const p = loop.getPointAtLength((s + i * L / dots.length) % L); d.setAttribute('cx', p.x); d.setAttribute('cy', p.y); d.setAttribute('opacity', mA ? 1 : .25); }); })(0);
})();
