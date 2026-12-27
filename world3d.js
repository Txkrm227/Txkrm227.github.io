import * as THREE from './three.module.min.js';
const sec = document.getElementById('world'), host = document.getElementById('wstage');
function ok() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (sec && host) {
  if (!ok()) { sec.style.display = 'none'; const a = document.querySelector('#pill a[href="#world"]'); if (a) a.remove(); }
  else start();
}

function start() {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const coarse = matchMedia('(pointer:coarse)').matches;
  const info = document.getElementById('wInfo'), countEl = document.getElementById('wCount'), hint = document.getElementById('wHint');
  hint.textContent = coarse ? 'Tap the ground to walk there.' : 'Move with W A S D or the arrow keys. You can also click the ground.';

  const FACTS = [
    { h: 'Nazrul Academy', d: 'Founding member of the IT Department. I was Software Engineer and Team Leader for nazrulacademybd.org, and I still look after it.', l: ['https://nazrulacademybd.org', 'Visit the site'], p: [3.4, -2.6], c: 0xff9900 },
    { h: 'Manarat clubs', d: 'I founded the Creative Writing Club and the ICT Club at Manarat, and organized STEM Fest 2025 with about 4,000 students.', p: [-4.4, 0.6], c: 0x22d3ee },
    { h: '6th place', d: 'My team came 6th at the AI & Business Innovation Competition run by BERI and UTS College. We won BDT 15,000.', p: [1.4, 3.9], c: 0xffd08a },
    { h: 'Cybersecurity', d: 'In 2026 I started a cybersecurity internship at Networkwalks.', p: [-1.0, -5.0], c: 0xff7a59 },
    { h: 'Learning right now', d: 'AWS fundamentals and intermediate Python, plus LeetCode and statistics for AI.', p: [4.2, 1.6], c: 0x22d3ee },
    { h: 'The plan', d: 'Finish my A Levels, then a BSc in Computer Science, AI or Data Science abroad, and later work on AI and cloud systems.', p: [-3.6, 4.0], c: 0xff9900 }
  ];

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const cv = renderer.domElement; cv.tabIndex = 0; cv.setAttribute('aria-label', 'A small 3D island you can walk around. Find the six glowing crystals.');
  host.prepend(cv);

  const scene = new THREE.Scene();
  /* dusk sky */
  const sc = document.createElement('canvas'); sc.width = 4; sc.height = 256;
  const sx = sc.getContext('2d'), sg = sx.createLinearGradient(0, 0, 0, 256);
  sg.addColorStop(0, '#16224a'); sg.addColorStop(.55, '#6a5a8f'); sg.addColorStop(1, '#ffb27a');
  sx.fillStyle = sg; sx.fillRect(0, 0, 4, 256);
  const skyTex = new THREE.CanvasTexture(sc); skyTex.colorSpace = THREE.SRGBColorSpace; scene.background = skyTex;
  scene.fog = new THREE.Fog(0x9a7a98, 26, 70);
  const camera = new THREE.PerspectiveCamera(45, 2, 0.1, 120);

  scene.add(new THREE.HemisphereLight(0xc4d2ff, 0x4a3a55, 1.0));
  const sun = new THREE.DirectionalLight(0xffd9a8, 2.4);
  sun.position.set(7, 11, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  scene.add(sun);

  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, flatShading: true }, o || {}));
  const island = new THREE.Group(); scene.add(island);
  function add(mesh, x, y, z, cast = true) { mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; island.add(mesh); return mesh; }
  add(new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.5, 48), M(0x74b86e)), 0, -0.25, 0, false);
  add(new THREE.Mesh(new THREE.CylinderGeometry(7, 6.2, 0.7, 48), M(0x8a6a4a)), 0, -0.85, 0, false);
  const rock = new THREE.Mesh(new THREE.ConeGeometry(6.2, 6, 20), M(0x5d5668)); rock.rotation.x = Math.PI; add(rock, 0, -4.2, 0, false);
  function tree(x, z, s) {
    add(new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .16 * s, .6 * s, 6), M(0x6b4a2f)), x, .3 * s, z);
    add(new THREE.Mesh(new THREE.ConeGeometry(.7 * s, 1.2 * s, 7), M(0x3f9a5a)), x, 1.1 * s, z);
    add(new THREE.Mesh(new THREE.ConeGeometry(.5 * s, 1 * s, 7), M(0x4aa866)), x, 1.75 * s, z);
  }
  [[-5.6, 2.3, 1.1], [-4.2, -3.9, 1], [5.4, -1.5, 1.2], [2.2, -5.3, .9], [-1.4, 5.5, 1.1], [3.6, 5.0, 1], [0.6, -6.0, .8], [-6, -0.9, .9], [5.9, 3.4, .8]].forEach(t => tree(...t));
  /* little house */
  add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1.2), M(0xf3efe6)), -2.7, 0.5, -2.7);
  const roof = add(new THREE.Mesh(new THREE.ConeGeometry(1.2, .8, 4), M(0xe8650a)), -2.7, 1.4, -2.7); roof.rotation.y = Math.PI / 4;
  add(new THREE.Mesh(new THREE.BoxGeometry(.3, .55, .05), M(0x3a2a22)), -2.7, .28, -2.07);
  [[1.5, 1.5], [-1.2, 2.3], [-5.2, -2.2]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.DodecahedronGeometry(.28, 0), M(0x9a97a6)), x, .18, z));
  /* clouds */
  const clouds = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.9 + Math.random() * .8, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff1e6, roughness: 1, flatShading: true, transparent: true, opacity: .92 })); s.position.set(k * 1.1 - 1.6, Math.random() * .4, Math.random() * .6); g.add(s); }
    g.position.set(-24 + i * 10, -3 + Math.random() * 7, -12 - Math.random() * 14); scene.add(g); clouds.push(g);
  }

  /* the walker */
  const me = new THREE.Group(); scene.add(me);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.27, .5, 4, 10), M(0xff9900, { flatShading: false, roughness: .6 })); body.position.y = .55; body.castShadow = true; me.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.27, 16, 14), M(0xf1c7a0, { flatShading: false })); head.position.y = 1.2; head.castShadow = true; me.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.285, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), M(0x1b1b24, { flatShading: false })); hair.position.y = 1.23; me.add(hair);
  [-.1, .1].forEach(x => { const gl = new THREE.Mesh(new THREE.TorusGeometry(.07, .014, 6, 14), new THREE.MeshBasicMaterial({ color: 0x101828 })); gl.position.set(x, 1.2, .25); me.add(gl); });
  me.position.set(0, 0, 0.5);

  /* crystals */
  const crystals = FACTS.map((f, i) => {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.34, 0), new THREE.MeshStandardMaterial({ color: f.c, emissive: f.c, emissiveIntensity: .9, roughness: .25, flatShading: true }));
    m.position.set(f.p[0], 1.0, f.p[1]); m.castShadow = true; island.add(m);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.5, .62, 32), new THREE.MeshBasicMaterial({ color: f.c, transparent: true, opacity: .55, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(f.p[0], .02, f.p[1]); island.add(ring);
    return { m, ring, f, got: false, ph: i * 1.3 };
  });
  let found = 0;

  /* bursts */
  const bits = [];
  function burst(pos, color) {
    for (let i = 0; i < 18; i++) {
      const b = new THREE.Mesh(new THREE.TetrahedronGeometry(.08), new THREE.MeshBasicMaterial({ color }));
      b.position.copy(pos); const a = Math.random() * 6.28, up = 2 + Math.random() * 3;
      b.userData = { v: new THREE.Vector3(Math.cos(a) * 2.2 * Math.random(), up, Math.sin(a) * 2.2 * Math.random()), life: 1 };
      scene.add(b); bits.push(b);
    }
  }

  function setInfo(f, final) {
    info.textContent = '';
    const h = document.createElement('h3'); h.textContent = final ? 'You found all six.' : f.h;
    const p = document.createElement('p'); p.textContent = final ? 'Thanks for walking around my island. If you want to talk about tech, say hi.' : f.d;
    info.append(h, p);
    if (!final && f.l) { const a = document.createElement('a'); a.href = f.l[0]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = f.l[1] + ' \u2197'; info.appendChild(a); }
    if (final) { const a = document.createElement('a'); a.href = '#contact'; a.textContent = 'Say hi \u2193'; info.appendChild(a); }
  }
  function collect(c) {
    c.got = true; found++; countEl.textContent = found + ' / ' + FACTS.length + ' found';
    burst(c.m.position.clone().add(island.position), c.f.c);
    c.ring.visible = false; if (window.sfx) window.sfx.pop();
    setInfo(c.f);
    if (found === FACTS.length) setTimeout(() => setInfo(null, true), 3500);
  }

  /* camera modes */
  let mode = 'follow';
  const modes = { follow: 'Follow', over: 'Overview', top: 'Top' };
  document.querySelectorAll('#wModes button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));
  function setMode(m) { mode = m; document.querySelectorAll('#wModes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); }
  setMode('follow');
  const camPos = new THREE.Vector3(0, 6, 11), camLook = new THREE.Vector3();
  camera.position.copy(camPos);

  /* input */
  const keys = new Set(); let hover = false, target = null;
  host.addEventListener('mouseenter', () => hover = true); host.addEventListener('mouseleave', () => hover = false);
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (!(hover || document.activeElement === cv)) return;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === '1') setMode('follow'); if (k === '2') setMode('over'); if (k === '3') setMode('top');
    keys.add(k); target = null;
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let dx0 = 0, dy0 = 0, mv = 0, down = false;
  cv.addEventListener('pointerdown', e => { down = true; mv = 0; dx0 = e.clientX; dy0 = e.clientY; cv.focus({ preventScroll: true }); });
  cv.addEventListener('pointermove', e => { if (down) mv = Math.max(mv, Math.abs(e.clientX - dx0) + Math.abs(e.clientY - dy0)); });
  cv.addEventListener('pointerup', e => {
    if (!down) return; down = false; if (mv > 8) return;
    const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); const p = new THREE.Vector3();
    if (ray.ray.intersectPlane(ground, p)) { const d = Math.hypot(p.x, p.z); if (d > 6.4) p.multiplyScalar(6.4 / d); target = p; }
  });
  cv.addEventListener('pointercancel', () => down = false);

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();

  let running = false, last = performance.now(), walk = 0;
  const dir = new THREE.Vector3();
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    dir.set(0, 0, 0);
    if (keys.has('w') || keys.has('arrowup')) dir.z -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dir.z += 1;
    if (keys.has('a') || keys.has('arrowleft')) dir.x -= 1;
    if (keys.has('d') || keys.has('arrowright')) dir.x += 1;
    let moving = false;
    if (dir.lengthSq() > 0) { dir.normalize(); moving = true; }
    else if (target) {
      const dx = target.x - me.position.x, dz = target.z - me.position.z, d = Math.hypot(dx, dz);
      if (d > .12) { dir.set(dx / d, 0, dz / d); moving = true; } else target = null;
    }
    if (moving) {
      me.position.x += dir.x * 4 * dt; me.position.z += dir.z * 4 * dt;
      const r = Math.hypot(me.position.x, me.position.z); if (r > 6.4) { me.position.x *= 6.4 / r; me.position.z *= 6.4 / r; }
      const ty = Math.atan2(dir.x, dir.z); let dy = ty - me.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); me.rotation.y += dy * Math.min(1, dt * 12);
      walk += dt * 12;
    } else walk *= .9;
    me.position.y = Math.abs(Math.sin(walk)) * .09; body.rotation.z = Math.sin(walk) * .08;
    island.position.y = reduce ? 0 : Math.sin(t * .6) * .12;
    crystals.forEach(c => {
      if (c.got) { c.m.scale.multiplyScalar(.86); if (c.m.scale.x < .02) c.m.visible = false; return; }
      c.m.position.y = 1.0 + Math.sin(t * 1.6 + c.ph) * .14; c.m.rotation.y = t * 1.2 + c.ph;
      c.ring.material.opacity = .35 + Math.sin(t * 2 + c.ph) * .2;
      if (Math.hypot(me.position.x - c.f.p[0], me.position.z - c.f.p[1]) < .85) collect(c);
    });
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i], u = b.userData; u.life -= dt * 1.2; u.v.y -= 9 * dt; b.position.addScaledVector(u.v, dt); b.scale.setScalar(Math.max(0.01, u.life));
      if (u.life <= 0) { scene.remove(b); b.geometry.dispose(); b.material.dispose(); bits.splice(i, 1); }
    }
    clouds.forEach((c, i) => { if (!reduce) c.position.x += dt * (.25 + i * .04); if (c.position.x > 34) c.position.x = -34; });
    /* camera */
    let tp, tl;
    if (mode === 'follow') { tp = new THREE.Vector3(me.position.x * .6, 5.2, me.position.z + 9.2); tl = new THREE.Vector3(me.position.x, .8, me.position.z - 0.5); }
    else if (mode === 'over') { tp = new THREE.Vector3(0, 8.5, 15.5); tl = new THREE.Vector3(0, 0, 0); }
    else { tp = new THREE.Vector3(0, 17, 0.1); tl = new THREE.Vector3(0, 0, 0); }
    const wide = camera.aspect < 1.2 ? 1.0 + (1.2 - camera.aspect) * .9 : 1; tp.sub(tl).multiplyScalar(wide).add(tl);
    camPos.lerp(tp, 1 - Math.pow(.001, dt)); camLook.lerp(tl, 1 - Math.pow(.001, dt));
    camera.position.copy(camPos); camera.lookAt(camLook);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => {
    const on = es[0].isIntersecting;
    if (on && !running) { running = true; last = performance.now(); resize(); requestAnimationFrame(frame); }
    else if (!on) { running = false; keys.clear(); }
  }).observe(host);
  camLook.set(0, .8, 0); camera.position.copy(camPos); camera.lookAt(camLook); renderer.render(scene, camera);
}
