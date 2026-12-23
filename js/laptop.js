/* The 3D laptop. Built from simple shapes, no model file needed. */
(() => {
  const $ = s => document.querySelector(s);
  const PARTS = {
    screen: ['Screen', 'Every pixel is a red, a green and a blue light. Mixing just those three makes every colour you see.'],
    keyboard: ['Keyboard', 'Each key is a switch. Press one and it closes a gap in a circuit.'],
    fan: ['Fan', 'A small motor with blades. It only needs a few volts, so it makes a good first motor.'],
    speakers: ['Speakers', 'A coil of wire next to a magnet. Change the current in the coil and it moves, and that makes sound.'],
    memory: ['Memory', 'Billions of tiny cells that each hold a one or a zero. A good way into binary.'],
    drive: ['Hard drive', 'Inside is a spinning disc, a motor and a strong magnet. Wipe your files before you give one away.'],
    board: ['Motherboard', 'Follow one copper line with your finger and you\'re already reading a circuit.'],
    battery: ['Battery', 'The one part nobody should open. Lithium batteries can catch fire if they\'re bent or pierced, so they need a proper recycler.']
  };
  const bar = $('#parts'), card = $('#part-card'), slider = $('#explode');
  bar.innerHTML = Object.entries(PARTS).map(([k, [n]]) => `<button type="button" data-part="${k}" aria-pressed="false">${n}</button>`).join('');
  let sel = null, choose3d = () => {};
  const choose = k => {
    sel = k; bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.part === k));
    card.innerHTML = k ? `<p><strong>${PARTS[k][0]}.</strong> ${PARTS[k][1]}</p>` : '<p>Pick a part to see what it can teach.</p>'; choose3d(k);
  };
  bar.onclick = e => { const b = e.target.closest('[data-part]'); if (b) choose(b.dataset.part === sel ? null : b.dataset.part); };
  choose(null);

  const T = window.THREE, canvas = $('#laptop'); let gl;
  try { gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { $('.bench').classList.add('no3d'); return; }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), spin = new T.Group(); scene.add(spin);
  const hemi = new T.HemisphereLight(0xffffff, 0xa5b39c, 2.2), sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 6, 5); scene.add(hemi, sun);

  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .65, metalness: .05, ...o });
  const INK = 0x23292e, groups = {}, edge = new T.LineBasicMaterial({ color: INK });
  const part = (k, y, up, back = 0, side = 0) => { const g = new T.Group(); g.position.y = y; g.userData = { k, y, up, back, side, lift: 0, seen: 1 }; spin.add(g); (groups[k] = groups[k] || []).push(g); return g; };
  const add = (g, geo, m, x = 0, y = 0, z = 0, lines = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (lines) o.add(new T.LineSegments(new T.EdgesGeometry(geo, 30), edge)); g.add(o); return o; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r, h, s = 32) => new T.CylinderGeometry(r, r, h, s);

  // base shell
  const base = part('base', 0, -1.55); add(base, box(3.4, .07, 2.3), mat(0x737d80));
  add(base, box(3.4, .13, .05), mat(0x737d80), 0, .08, 1.125); add(base, box(3.4, .13, .05), mat(0x737d80), 0, .08, -1.125); add(base, box(.05, .13, 2.2), mat(0x737d80), 1.675, .08); add(base, box(.05, .13, 2.2), mat(0x737d80), -1.675, .08);
  // battery
  const bat = part('battery', .1, -1.05, .45); for (let i = 0; i < 4; i++) add(bat, box(.62, .1, .72), mat(0xe8402f), -.99 + i * .66, 0, .65);
  add(bat, box(.25, .07, .1), mat(0xffffff), 0, 0, .24);
  // motherboard
  const brd = part('board', .1, -.42, -.05); add(brd, box(2.1, .05, 1.15), mat(0x1b6b3c), .1, 0, -.42);
  add(brd, box(.42, .06, .42), mat(INK), .15, .05, -.45); add(brd, box(.28, .05, .28), mat(INK), .72, .05, -.62);
  for (let i = 0; i < 7; i++) add(brd, box(.09, .05, .05), mat(0xffc928), -.75 + i * .16, .05, -.08, false);
  for (let i = 0; i < 6; i++) add(brd, box(.62 - i * .06, .006, .014), mat(0xc9f5e0), -.42, .03, -.62 + i * .06, false);
  add(brd, box(.14, .09, .2), mat(0xeef2ec), 1.1, .06, -.75); add(brd, box(.14, .09, .2), mat(0xeef2ec), 1.1, .06, -.45);
  // memory
  const ram = part('memory', .16, -.02, -.05); add(ram, box(.75, .03, .26), mat(0x2b5cff), .62, 0, -.2); for (let i = 0; i < 4; i++) add(ram, box(.13, .03, .16), mat(INK), .36 + i * .175, .03, -.2, false);
  // fan
  const fan = part('fan', .12, -.15, -.1, -.5); add(fan, box(.72, .1, .72), mat(0xeef2ec), -1.28, 0, -.68); add(fan, cyl(.31, .11), mat(0x55605a), -1.28, .005, -.68);
  const blades = new T.Group(); blades.position.set(-1.28, .07, -.68); fan.add(blades); add(blades, cyl(.09, .05), mat(0xffffff));
  for (let i = 0; i < 9; i++) { const b = new T.Mesh(box(.2, .02, .07), mat(0xffc928)); const a = i / 9 * 6.283; b.position.set(Math.cos(a) * .18, 0, Math.sin(a) * .18); b.rotation.set(.5, -a, 0); blades.add(b); }
  // hard drive
  const hd = part('drive', .11, -.15, .1, .75); add(hd, box(.52, .1, .74), mat(0xeef2ec), 1.33, 0, .05); add(hd, cyl(.21, .02), mat(0xb3bdb6), 1.33, .055, -.05); add(hd, cyl(.05, .03), mat(INK), 1.33, .06, -.05, false);
  // speakers
  const spk = part('speakers', .12, 0, .35); [-1.42, 1.42].forEach(x => { add(spk, box(.36, .1, .36), mat(INK), x, 0, .85); const r = new T.Mesh(new T.TorusGeometry(.11, .03, 10, 28), mat(0xffc928)); r.rotation.x = Math.PI / 2; r.position.set(x, .06, .85); spk.add(r); add(spk, cyl(.06, .03), mat(0xe8402f), x, .06, .85, false); });
  // keyboard deck
  const kb = part('keyboard', .2, .8); add(kb, box(3.4, .06, 2.3), mat(0xeef2ec)); add(kb, box(1, .012, .56), mat(0xb3bdb6), 0, .035, .74);
  const keys = new T.InstancedMesh(box(.19, .05, .17), mat(INK), 70), mx = new T.Matrix4(); for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) keys.setMatrixAt(r * 14 + c, mx.makeTranslation(-1.43 + c * .22, .05, -.82 + r * .22)); kb.add(keys);
  // screen
  const scr = part('screen', .26, 1.08, -.3), hinge = new T.Group(); hinge.position.set(0, 0, -1.12); hinge.rotation.x = -.32; scr.add(hinge);
  add(hinge, box(3.4, 2.15, .07), mat(0x737d80), 0, 1.1, 0);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const c2 = cv.getContext('2d'); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const logo = new Image();
  const paint = () => { c2.fillStyle = '#fff'; c2.fillRect(0, 0, 1024, 640); if (logo.width) { const h = 520, w = h * logo.width / logo.height; c2.drawImage(logo, 512 - w / 2, 60, w, h); } tex.needsUpdate = true; dirty = true; };
  const pane = new T.Mesh(new T.PlaneGeometry(3.18, 1.93), new T.MeshBasicMaterial({ map: tex })); pane.position.set(0, 1.1, .04); hinge.add(pane);

  // give each part its own materials so the others can fade when one is picked
  const all = Object.values(groups).flat(), lineMats = [];
  all.forEach(g => { const line = edge.clone(); lineMats.push(line); g.userData.mats = new Set([line]); g.traverse(o => { if (o.isLineSegments) o.material = line; else if (o.material) g.userData.mats.add(o.material); }); });
  let open = 0, goal = 0, rx = .42, ry = -.55, vy = 0, auto = !calm, seen = true, dirty = true, fanA = 0;
  const lights = () => { const off = document.documentElement.dataset.lights === 'off'; lineMats.forEach(m => m.color.set(off ? 0x07140b : INK)); hemi.intensity = off ? 1.5 : 2.2; sun.intensity = off ? 1.6 : 2.2; dirty = true; };
  addEventListener('lights', lights); lights(); logo.onload = paint; logo.src = window.REWIRE_LOGO || ''; paint();
  const size = () => { const r = canvas.parentNode.getBoundingClientRect(); if (!r.width) return; gl.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); dirty = true; };
  new ResizeObserver(size).observe(canvas.parentNode); size();
  choose3d = k => { if (k && goal < .55) { goal = .8; slider.value = 80; } auto = false; dirty = true; };
  slider.oninput = () => { goal = slider.value / 100; auto = false; dirty = true; };

  // drag to turn, tap to pick
  let down = null; const ray = new T.Raycaster(), pt = new T.Vector2();
  canvas.onpointerdown = e => { down = { x: e.clientX, y: e.clientY, rx, ry, moved: false }; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); };
  canvas.onpointermove = e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 6) down.moved = true; if (down.moved) { ry = down.ry + dx * .009; if (e.pointerType === 'mouse') rx = Math.max(-.15, Math.min(1.25, down.rx + dy * .006)); dirty = true; } };
  const up = () => { down = null; canvas.classList.remove('drag'); };
  canvas.onpointercancel = up;
  canvas.onpointerup = e => { const tap = down && !down.moved; up(); if (!tap) return; const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(all, true).find(h => !h.object.isLineSegments); let o = hit && hit.object; while (o && !o.userData.k) o = o.parent; if (o && PARTS[o.userData.k]) choose(o.userData.k === sel ? null : o.userData.k); };

  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(canvas);
  if (calm) { open = goal = .8; slider.value = 80; } else setTimeout(() => { if (auto) goal = .8; }, 700);
  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame); if (!seen) { last = t; return; }
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    const k = calm ? 1 : 1 - Math.exp(-dt * 4.5);
    if (Math.abs(goal - open) > .0005) { open += (goal - open) * k; dirty = true; if (auto) slider.value = Math.round(open * 100); }
    all.forEach(g => { const u = g.userData, want = sel === u.k ? 1 : 0; if (Math.abs(want - u.lift) > .002) { u.lift += (want - u.lift) * (calm ? 1 : 1 - Math.exp(-dt * 9)); dirty = true; }
      const see = sel && !want ? .14 : 1; if (Math.abs(see - u.seen) > .004) { u.seen += (see - u.seen) * (calm ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(see - u.seen) < .01) u.seen = see; u.mats.forEach(m => { m.opacity = u.seen; const f = u.seen < 1; if (m.transparent !== f) { m.transparent = f; m.depthWrite = !f; m.needsUpdate = true; } }); dirty = true; }
      g.position.set(u.side * open, u.y + u.up * open, u.back * open + u.lift * .28 * open); const s = 1 + u.lift * .1; g.scale.set(s, s, s);
    });
    if (sel === 'fan' && !calm) { fanA += dt * 14; blades.rotation.y = fanA; dirty = true; }
    if (!dirty) return; dirty = false;
    spin.rotation.set(rx, ry, 0, 'XYZ'); const wide = Math.max(1, .95 / cam.aspect); cam.position.set(0, .55, (7.9 + open * 4.6) * wide); cam.lookAt(0, .75 - open * .1, 0); gl.render(scene, cam);
  }
  requestAnimationFrame(frame);
})();
