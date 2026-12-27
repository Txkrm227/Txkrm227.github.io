import * as THREE from './three.module.min.js';

const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const host = $('#stage3d'), old = $('#stage'), info = $('#labInfo');

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}
if (host && hasWebGL()) start();

function start() {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const coarse = matchMedia('(pointer:coarse)').matches;

  /* swap the 2D fallback for the 3D scene */
  host.style.display = 'block';
  old.style.display = 'none';
  const ctl = $('#labCtl'); if (ctl) ctl.style.display = 'none';
  const lead = $('#labLead');
  if (lead) lead.textContent = 'Everything here is a real project or skill from this site, floating in a dark room. Move the light and watch the shadows move.';
  const cues = $('#cues');
  if (cues) {
    cues.style.display = 'flex';
    cues.innerHTML = '';
    (coarse
      ? ['Drag to move the light', 'Two fingers to rotate', 'Hold to pull closer', 'Tap to open']
      : ['Move to steer the light', 'Drag to rotate', 'Hold to pull closer', 'Click to open']
    ).forEach(t => { const s = document.createElement('span'); s.textContent = t; cues.appendChild(s); });
  }

  const DATA = [
    { t: 'Nazrul Academy', k: 'p', p: [-4.7, 0.8, 0], h: 'Nazrul Academy website', d: "I helped start the Academy's IT department and led the team behind its website. It's live, works in Bangla and English, and I still look after it.", l: ['https://nazrulacademybd.org', 'Visit nazrulacademybd.org'] },
    { t: 'Manarat CWC site', k: 'p', p: [-1.7, 2.0, -1.2], h: 'Manarat Creative Writing Club website', d: 'I founded the club and was its president. We launched its first website with a literary hub, a leaderboard, an archive and a page for submitting work.' },
    { t: '6th place, AI competition', k: 'p', p: [1.9, 1.3, -0.2], h: '6th place, AI & Business Innovation Competition', d: 'My team came 6th at the competition run by BERI and UTS College, supported by Google for Education. We won BDT 15,000.' },
    { t: 'Cyber security intern', k: 'p', p: [5.0, 0.2, -1.4], h: 'Cybersecurity at Networkwalks', d: 'I started a cybersecurity internship at Networkwalks in 2026.' },
    { t: '', k: 'me', r: 1.15, p: [0.1, -0.5, 1.3], h: "That's me", d: 'The watercolor portrait. The real one is slightly less colourful.' },
    { t: 'Python', k: 'a', r: 0.85, p: [-5.6, -2.0, -0.8], h: 'Python', d: "My main language. I'm working through intermediate topics and practising on LeetCode." },
    { t: 'AWS', k: 'a', r: 0.8, p: [-2.7, -1.5, 0.5], h: 'AWS and cloud', d: 'Learning the core services and how cloud setups fit together. Certifications come next.' },
    { t: 'Linux', k: 's', r: 0.7, p: [3.0, -1.6, 0.4], h: 'Linux', d: 'Comfortable in the terminal and with bash scripts.' },
    { t: 'Node.js', k: 's', r: 0.75, p: [5.6, -2.0, 0.6], h: 'Web and Node.js', d: 'I built nazrulacademybd.org with HTML, JavaScript and Node.js.' },
    { t: 'Maths & stats', k: 's', r: 0.85, p: [-6.5, 2.0, -1.6], h: 'Maths and statistics', d: 'A-Level Maths with Statistics, after Additional Maths at O Level. Machine learning runs on probability.' },
    { t: 'Computer Science', k: 's', r: 0.95, p: [0.2, -2.4, -0.6], h: 'Computer Science', d: 'Algorithms, data structures and networking. The subject I enjoy most.' },
    { t: 'Clubs', k: 's', r: 0.7, p: [3.8, 2.4, -1.8], h: 'School clubs', d: 'Founder of the ICT Club and the Creative Writing Club, Deputy Coordinator of the Science Club, and Organizing Secretary of STEM Fest 2025.' }
  ];

  /* renderer / scene */
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  const cv = renderer.domElement;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1122);
  scene.fog = new THREE.Fog(0x0b1122, 12, 26);
  const camera = new THREE.PerspectiveCamera(45, 2, 0.1, 60);
  const world = new THREE.Group();
  scene.add(world);

  /* back wall that catches the shadows */
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: 0x1c2848, roughness: 0.95 }));
  wall.position.z = -4; wall.receiveShadow = true; world.add(wall);

  /* light you steer */
  scene.add(new THREE.AmbientLight(0x8c98c4, 1.15));
  const light = new THREE.PointLight(0xffb454, 70, 40, 1.6);
  light.position.set(0, 1, 5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0008;
  light.shadow.camera.near = 0.5; light.shadow.camera.far = 24;
  scene.add(light);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }));
  scene.add(bulb);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 20), new THREE.MeshBasicMaterial({ color: 0xff9900, transparent: true, opacity: 0.22 }));
  bulb.add(halo);

  /* object textures */
  function wrap(ctx, text, maxW) {
    const words = text.split(' '), lines = []; let l = '';
    words.forEach(w => { const t = l ? l + ' ' + w : w; if (ctx.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; });
    lines.push(l); return lines;
  }
  function tex(text, kind) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d');
    const pal = { p: ['#fffaf0', '#ddd4bf', '#101828'], s: ['#3a4f86', '#16213a', '#f3efe6'], a: ['#ffc46b', '#ff9900', '#101828'] }[kind];
    const g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.fillStyle = pal[2]; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = kind === 'p' ? 70 : 84; const font = s => `700 ${s}px "Bricolage Grotesque",system-ui,-apple-system,"Segoe UI",sans-serif`;
    x.font = font(fs);
    const maxW = kind === 'p' ? 400 : 330;
    let lines = wrap(x, text, maxW);
    while ((lines.length > 3 || lines.some(l => x.measureText(l).width > maxW + 20)) && fs > 30) { fs -= 4; x.font = font(fs); lines = wrap(x, text, maxW); }
    lines.forEach((l, i) => x.fillText(l, 256, 256 + (i - (lines.length - 1) / 2) * fs * 1.12));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  const meshes = [];
  function build() {
    DATA.forEach((d, i) => {
      let mesh;
      if (d.k === 'p') {
        const side = new THREE.MeshStandardMaterial({ color: 0xd9d1bd, roughness: 0.7 });
        const face = new THREE.MeshStandardMaterial({ map: tex(d.t, 'p'), roughness: 0.5 });
        mesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 0.3), [side, side, side, side, face, side]);
      } else {
        const g = new THREE.CylinderGeometry(d.r, d.r, 0.34, 56); g.rotateX(Math.PI / 2);
        const sideCol = d.k === 'a' ? 0xc96a00 : d.k === 's' ? 0x0e1730 : 0xe8e2d2;
        const side = new THREE.MeshStandardMaterial({ color: sideCol, roughness: 0.55 });
        let faceMat;
        if (d.k === 'me') {
          const t = new THREE.TextureLoader().load('images/takrim-art.png'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
          t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; faceMat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 });
        } else { const tt = tex(d.t, d.k); tt.center.set(0.5, 0.5); tt.rotation = Math.PI / 2; faceMat = new THREE.MeshStandardMaterial({ map: tt, roughness: 0.45 }); }
        mesh = new THREE.Mesh(g, [side, faceMat, side]);
      }
      mesh.position.set(d.p[0], d.p[1], d.p[2]);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.userData = { d, base: new THREE.Vector3(...d.p), ph: i * 1.7, hov: 0, pulse: 0, sel: 0, ox: 0, oy: 0, vx: 0, vy: 0 };
      world.add(mesh); meshes.push(mesh);
    });
  }

  /* sizing */
  let baseZ = 9;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    baseZ = 9.2 * Math.max(1, Math.pow(1.9 / camera.aspect, 0.85));
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);

  /* input */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3.4);
  const lightTarget = new THREE.Vector3(0, 1, 5);
  function toNdc(e) { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
  function steer(e) {
    toNdc(e); ray.setFromCamera(ndc, camera);
    const p = new THREE.Vector3();
    if (ray.ray.intersectPlane(plane, p)) { lightTarget.set(clamp(p.x, -9, 9), clamp(p.y, -4.5, 4.5), 5); }
  }
  function pick(e) {
    toNdc(e); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(meshes, false)[0];
    return hit ? hit.object : null;
  }
  const rot = { x: 0, y: 0, tx: 0, ty: 0, last: 0 };
  const ptrs = new Map();
  let downT = 0, moved = 0, pulled = false, holdT = null, hovered = null, selected = null;

  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 1) {
      downT = performance.now(); moved = 0; clearTimeout(holdT);
      holdT = setTimeout(() => { if (moved < 8 && ptrs.size === 1) pulled = true; }, 380);
    } else clearTimeout(holdT);
    steer(e);
  });
  cv.addEventListener('pointermove', e => {
    const prev = ptrs.get(e.pointerId);
    if (prev) {
      const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      moved += Math.abs(dx) + Math.abs(dy);
      const rotating = e.pointerType === 'mouse' ? ptrs.size >= 1 : ptrs.size >= 2;
      if (rotating) {
        const k = e.pointerType === 'mouse' ? 1 : 0.5;
        rot.ty = clamp(rot.ty + dx * 0.004 * k, -0.7, 0.7);
        rot.tx = clamp(rot.tx + dy * 0.003 * k, -0.35, 0.35);
        rot.last = performance.now();
        if (moved > 8) { pulled = false; clearTimeout(holdT); }
      }
    }
    if (e.pointerType === 'mouse') {
      const m = pick(e);
      if (m !== hovered) { hovered = m; cv.style.cursor = m ? 'pointer' : 'grab'; if (m && window.sfx) window.sfx.tick(); }
    }
    if (e.pointerType !== 'mouse' ? ptrs.size === 1 : true) steer(e);
  });
  const up = e => {
    const had = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); clearTimeout(holdT);
    if (had && ptrs.size === 0) {
      const wasPulled = pulled; pulled = false;
      if (moved < 8 && performance.now() - downT < 380 && !wasPulled) {
        const m = pick(e);
        if (m) open(m);
      }
    }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { if (!ptrs.size) { hovered = null; } });

  function open(m) {
    if (selected) selected.userData.sel = 0;
    selected = m; m.userData.sel = 1; m.userData.pulse = 1; if (window.sfx) window.sfx.pop();
    const d = m.userData.d;
    info.textContent = '';
    const h = document.createElement('h3'); h.textContent = d.h;
    const p = document.createElement('p'); p.textContent = d.d;
    info.append(h, p);
    if (d.l) { const a = document.createElement('a'); a.href = d.l[0]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = d.l[1] + ' \u2197'; info.appendChild(a); }
  }

  /* loop */
  let running = false, t0 = performance.now();
  const tmp = new THREE.Vector3();
  function frame(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    /* camera: dolly when held */
    const tz = baseZ * (pulled ? 0.66 : 1);
    camera.position.z += (tz - camera.position.z) * 0.08;
    camera.position.y += ((pulled ? 0 : 0) - camera.position.y) * 0.08;
    camera.lookAt(0, 0, 0);
    /* orbit eases home when left alone */
    if (!ptrs.size && now - rot.last > 2600) { rot.tx *= 0.97; rot.ty *= 0.97; }
    rot.x += (rot.tx - rot.x) * 0.1; rot.y += (rot.ty - rot.y) * 0.1;
    const hr = host.getBoundingClientRect(), pp = clamp((innerHeight - hr.top) / (innerHeight + hr.height), 0, 1) - 0.5;
    camera.position.x += ((reduce ? 0 : -pp * 3) - camera.position.x) * 0.06;
    world.rotation.x = rot.x; world.rotation.y = rot.y + (reduce ? 0 : pp * 0.4);
    /* light chases the pointer */
    light.position.lerp(lightTarget, 0.14);
    bulb.position.copy(light.position);
    /* objects */
    meshes.forEach(m => {
      const u = m.userData;
      const hov = (m === hovered) ? 1 : 0;
      u.hov += (hov - u.hov) * 0.15; u.pulse *= 0.92;
      const bob = reduce ? 0 : Math.sin(t * 0.8 + u.ph) * 0.14;
      /* the light shoves things aside, then they spring back */
      let tx = 0, ty = 0;
      if (!reduce) {
        const dx = u.base.x - light.position.x, dy = u.base.y - light.position.y, dd = Math.hypot(dx, dy) || 1, R = 3.4;
        if (dd < R) { const k = (1 - dd / R) * 1.3; tx = dx / dd * k; ty = dy / dd * k; }
      }
      u.vx += (tx - u.ox) * 0.1; u.vy += (ty - u.oy) * 0.1; u.vx *= 0.8; u.vy *= 0.8;
      u.ox += u.vx; u.oy += u.vy;
      m.position.x = u.base.x + u.ox;
      m.position.y = u.base.y + bob + u.oy;
      m.position.z += ((u.base.z + u.sel * 1.0 + u.hov * 0.25) - m.position.z) * 0.1;
      const s = 1 + u.hov * 0.06 + u.pulse * 0.14 + u.sel * 0.08;
      m.scale.setScalar(s);
      m.rotation.y = (reduce ? 0 : Math.sin(t * 0.5 + u.ph) * 0.16) + (light.position.x - m.position.x) * -0.012;
      m.rotation.x = (reduce ? 0 : Math.cos(t * 0.45 + u.ph) * 0.07) + (light.position.y - m.position.y) * 0.012;
    });
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => {
    const on = es[0].isIntersecting;
    if (on && !running) { running = true; resize(); requestAnimationFrame(frame); }
    else if (!on) running = false;
  }, { threshold: 0 }).observe(host);

  cv.style.cursor = 'grab';
  resize();
  camera.position.set(0, 0, baseZ);
  const go = () => { build(); resize(); renderer.render(scene, camera); };
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(go);
}
