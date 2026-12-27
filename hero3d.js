import * as THREE from './three.module.min.js';
const hero = document.getElementById('hero'), blobw = document.getElementById('blobwrap');
function ok(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}}
if (hero && blobw && ok()) {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.className = 'h3d'; cv.setAttribute('aria-hidden', 'true');
  hero.appendChild(cv);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50); camera.position.z = 10;
  const g = new THREE.Group(); scene.add(g);
  const mat = new THREE.LineBasicMaterial({ color: 0x101828, transparent: true, opacity: 0.9 });
  const mat2 = new THREE.LineBasicMaterial({ color: 0xe8650a, transparent: true, opacity: 0.95 });
  const outer = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1, 1)), mat);
  const inner = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.62, 1)), mat2);
  const dots = new THREE.Points(new THREE.IcosahedronGeometry(1, 1), new THREE.PointsMaterial({ color: 0xff9900, size: 0.07 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.008, 6, 90), new THREE.MeshBasicMaterial({ color: 0xe8650a }));
  ring.rotation.x = 1.2;
  g.add(outer, inner, dots, ring);
  let mx = 0, my = 0, running = false, w = 1, h = 1;
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - .5) * 2; my = ((e.clientY - r.top) / r.height - .5) * 2; });
  function resize() { w = hero.clientWidth; h = hero.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(hero); resize();
  let tx = 0, ty = 0;
  function frame(now) {
    if (!running) return;
    const t = now / 1000;
    const dark = document.documentElement.dataset.theme === 'dark';
    mat.color.setHex(dark ? 0xf3efe6 : 0x101828);
    /* follow the portrait blob wherever the scroll moves it */
    const b = blobw.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    const cx = b.left + b.width / 2 - hr.left, cy = b.top + b.height / 2 - hr.top;
    const half = Math.tan(THREE.MathUtils.degToRad(20)) * 10;
    g.position.set((cx / w * 2 - 1) * half * camera.aspect, -(cy / h * 2 - 1) * half, 0);
    const worldW = b.width / h * 2 * half;
    g.scale.setScalar(worldW * 0.62);
    tx += ((reduce ? 0 : my * 0.5) - tx) * 0.06; ty += ((reduce ? 0 : mx * 0.7) - ty) * 0.06;
    const sp = reduce ? 0 : 1;
    g.rotation.y = t * 0.25 * sp + ty + scrollY * 0.003;
    g.rotation.x = Math.sin(t * 0.3) * 0.25 * sp + tx;
    inner.rotation.y = -t * 0.5 * sp; inner.rotation.z = t * 0.3 * sp;
    ring.rotation.z = t * 0.4 * sp;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => { const on = es[0].isIntersecting; if (on && !running) { running = true; requestAnimationFrame(frame); } else if (!on) running = false; }).observe(hero);
}
