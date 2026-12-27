import * as THREE from './three.module.min.js';
const MASK = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf4AP/gAAAAAAAAAAAAAAAAAAAAAAAX/z///+AAAAAAAABAAAAAAAAAAAAAYd8P///wAA+AAAAAA8AAAAAAAAAAAwAnw////4AAIAAAAAAGAAAAAAAAAAADivwAf//wAAAAADAAf/wAHYAAAAAADoi3sAP//gAAAAAMAD///sAAAAgBgACfwz/AD/+gAAA4AEHf///+/8gBAP/7/nJdjwD/+AAAH/AA7f///////f4P//////h8H/gAAAf/6//f////////Mf/////9H4D8AeAA+ev///////////AP/////4A0B4AAAD5/////////////Af3////gHgA4AAAH5///////////LwAHgH///gHkAAAAAH4/////////+CIAABAB///4D+AAAAGCx/////////4A8AAIAAf///n/gAAAOCD/////////wA4AAAAAf///n/wAAAbP///////////AgAAAAAP/////wAAADf//////////9AAAAAAAF////0YAAAB///////////9AAAAAAAD////8EAAAB///////////5AAAAAAAD////2AAAAB/f5fP//////wAAAAAAAD////gAAAAfxnwPP//////jAAAAAAAD////AAAAAPCb3/n/////+CAAAAAAAD///8AAAAAfALf/n////+ECAAAAAAAB///8AAAAAGHQP/n/////mMAAAAAAAA///8AAAAAH+Ai///////E8AAAAAAAAf//wAAAAAP/AA///////BgAAAAAAAAP//gAAAAAf/73///////gAAAAAAAAAD/AQAAAAAf////f/////gAAAAAAAAAF+AQAAAAB///+/n/////AAAAAAAAAAC+AAAAAAB///+f0H////AAAAAAAAAAAeAwAAAAD////f/B///8gAAAAAAAAAAeGEAAAAH////v+B/z/AAAAAAAAAAAAPMAgAAAD////n+A/B+gAAAAAAAAAAAD8AAAAAD////n4AeB/AgAAAAAAAAAAAPAAAAAH////3gAcAfAgAAAAAAAAAAADAAAAAD////6AAcAfggAAAAAAAAAAABDwAAAD////8wAMATAIAAAAAAAAAAAAr/AAAB/////gAKASAAAAAAAAAAAAAAH/gAAA/////gACAAAIAAAAAAAAAAAAH/8AAAaH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAUOAAAAAAAAAAAAAP/+AAAAB//8AAAAYegAAAAAAAAAAAAP//gAAAD//4AAAAMeBgAAAAAAAAAAAP//8AAAB//wAAAAGdiuAAAAAAAAAAAf///AAAA//wAAAACAQHgAAAAAAAAAAP///gAAA//wAAAABwAHwgAAAAAAAAAH///AAAA//wAAAAACIDQIAAAAAAAAAH//+AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//wgAAAAAPxgBAAAAAAAAAA//8AAAA//jgAAAAAf5gAAAAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAAf/DAAAAAD//4CAAAAAAAAAAf/wAAAAf/DAAAAAH//4AAAAAAAAAAAf/AAAAAf+CAAAAAH//8AAAAAAAAAAAf/AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/gAAAAAAAAAAAAACAH4AIAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB+AAAAAAAAAAAAAAAAAAAGAAAAAAAAB6AAAAAAAAAAAAAAAAAwAMAAAAAAAAA8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAACAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAeAAIP+f/gAAAAAAAAAAAMAAAAAAABP/+H//////AAAAAAAAAAA+AAAAAf////8////////AAAAAAAOEAPAAAB///////////////gAAAP//T//8AAAH//////////////+AAAH/////4AAAH///////////////8AAE//////4ABw////////////////8AAAD//////gCA////////////////wAAAf/////////////////////////+A/4A///////////////////////////////////////////////////////////////////////////////////////';
const host = document.getElementById('globe'), tip = document.getElementById('globeTip');
function ok() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (host && ok()) start(); else if (host) { const c = host.closest('.globe-card'); if (c) c.style.display = 'none'; }

function start() {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = 1;
  const ll = (lat, lon, r = R) => { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); };
  const CITIES = [
    ['Dhaka', 23.81, 90.41, true], ['Mumbai', 19.08, 72.88], ['Singapore', 1.35, 103.82], ['Tokyo', 35.68, 139.69], ['Sydney', -33.87, 151.21],
    ['Frankfurt', 50.11, 8.68], ['London', 51.51, -0.13], ['N. Virginia', 38.9, -77.4], ['Oregon', 45.6, -122.7], ['São Paulo', -23.55, -46.63], ['Cape Town', -33.92, 18.42], ['Seoul', 37.57, 126.98]
  ];

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.5 : 2)); renderer.setClearColor(0, 0);
  host.appendChild(renderer.domElement);
  const cv = renderer.domElement; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20); camera.position.z = 3.6;
  const globe = new THREE.Group(); scene.add(globe);

  /* sphere body */
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 32), new THREE.MeshBasicMaterial({ color: 0x0a1226 })));
  /* land dots from the embedded mask */
  const bin = atob(MASK), pts = [];
  for (let j = 0; j < 90; j++) for (let i = 0; i < 180; i++) {
    const idx = j * 180 + i; if ((bin.charCodeAt(idx >> 3) >> (7 - (idx & 7))) & 1) { const v = ll(90 - (j + .5) * 2, -180 + (i + .5) * 2); pts.push(v.x, v.y, v.z); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  globe.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xa9bcf0, size: 0.027, sizeAttenuation: true })));
  /* faint atmosphere */
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.08, 40, 28), new THREE.MeshBasicMaterial({ color: 0x4a6fd6, transparent: true, opacity: 0.08, side: THREE.BackSide }));
  scene.add(atm);

  /* cities + arcs out of Dhaka */
  const dhaka = ll(CITIES[0][1], CITIES[0][2]);
  const marks = [], arcs = [];
  CITIES.forEach((c, i) => {
    const p = ll(c[1], c[2], R * 1.004);
    const m = new THREE.Mesh(new THREE.SphereGeometry(c[3] ? 0.034 : 0.022, 12, 10), new THREE.MeshBasicMaterial({ color: c[3] ? 0xff9900 : 0xffd08a }));
    m.position.copy(p); m.userData.name = c[0]; globe.add(m); marks.push(m);
    if (c[3]) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.062, 28), new THREE.MeshBasicMaterial({ color: 0xff9900, transparent: true, opacity: .7, side: THREE.DoubleSide })); ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2)); globe.add(ring); m.userData.ring = ring; return; }
    const a = ll(CITIES[0][1], CITIES[0][2]), b = ll(c[1], c[2]);
    const mid = a.clone().add(b).multiplyScalar(.5); const lift = 1 + a.distanceTo(b) * 0.38;
    mid.normalize().multiplyScalar(lift);
    const curve = new THREE.QuadraticBezierCurve3(a.clone().multiplyScalar(1.004), mid, b.clone().multiplyScalar(1.004));
    const pts2 = curve.getPoints(64);
    const g2 = new THREE.BufferGeometry().setFromPoints(pts2);
    const line = new THREE.Line(g2, new THREE.LineBasicMaterial({ color: 0xff9900, transparent: true, opacity: .85 }));
    g2.setDrawRange(0, 0); globe.add(line);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); globe.add(dot);
    arcs.push({ line, g2, pts: pts2, dot, off: i * 0.55, speed: .22 + (i % 3) * .05 });
  });

  /* start facing Dhaka */
  const faceLon = CITIES[0][2], faceLat = CITIES[0][1];
  let rotY = -(faceLon + 180) * Math.PI / 180 + Math.PI * 1.5 + 0.0, rotX = faceLat * Math.PI / 180 * .6;
  /* rotate so Dhaka's vector points at +z */
  function faceDhaka() {
    const v = dhaka.clone().normalize();
    rotY = Math.atan2(-v.x, v.z) * -1; rotX = Math.asin(v.y) * .8;
    rotY = Math.atan2(v.x, v.z) * -1;
  }
  faceDhaka();
  let velY = 0, dragging = false, lx = 0, ly = 0, idle = 0, moved = 0, ptr = new THREE.Vector2(-9, -9), hoverM = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  cv.addEventListener('pointerdown', e => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    tipX = e.clientX - r.left; tipY = e.clientY - r.top;
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.006; velY = dx * 0.006; rotX = clamp(rotX + dy * 0.004, -1.1, 1.1); idle = 0;
  });
  const up = () => { dragging = false; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { ptr.set(-9, -9); });
  let tipX = 0, tipY = 0;

  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = w / h < 1 ? 3.6 / Math.max(.62, w / h) * .78 : 3.6; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  let running = false, t0 = performance.now();
  function frame(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    if (!dragging) { idle += 1 / 60; rotY += velY; velY *= 0.95; if (!reduce && idle > 1.2) rotY += 0.0022; }
    globe.rotation.y = rotY; globe.rotation.x = rotX;
    arcs.forEach(a => {
      const k = ((t * a.speed + a.off) % 2.2);
      const grow = clamp(k / 1.2, 0, 1), n = Math.floor(grow * 64);
      a.g2.setDrawRange(0, n + 1);
      a.line.material.opacity = k > 1.2 ? clamp(1 - (k - 1.2) / 1.0, 0, 1) * .85 : .85;
      const p = a.pts[Math.min(63, n)]; a.dot.position.copy(p); a.dot.visible = k < 1.25;
    });
    marks[0].userData.ring.scale.setScalar(1 + (t % 1.6) / 1.6 * 1.6); marks[0].userData.ring.material.opacity = .7 * (1 - (t % 1.6) / 1.6);
    /* hover label */
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(marks, false)[0];
    let facing = null;
    if (hit) { const wp = hit.object.getWorldPosition(new THREE.Vector3()); if (wp.dot(camera.position) > 0.2) facing = hit.object; }
    if (facing !== hoverM) {
      hoverM = facing;
      if (hoverM) { tip.textContent = hoverM.userData.name === 'Dhaka' ? 'Dhaka, home' : hoverM.userData.name + ' (AWS region)'; tip.style.opacity = 1; cv.style.cursor = 'pointer'; }
      else { tip.style.opacity = 0; cv.style.cursor = dragging ? 'grabbing' : 'grab'; }
    }
    if (hoverM) { tip.style.transform = 'translate(' + (tipX + 14) + 'px,' + (tipY - 8) + 'px)'; }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => { const on = es[0].isIntersecting; if (on && !running) { running = true; requestAnimationFrame(frame); } else if (!on) running = false; }).observe(host);
  renderer.render(scene, camera);
}
