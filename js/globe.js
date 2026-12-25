// The metal globe: a real 3D ball. It turns while the pointer is over it, and can be dragged or flicked.
import * as T from './vendor/three.slim.min.js';

// A painted studio: the reflections stay put while the ball turns under them.
function studio() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1024; c.height = 512;
  const sky = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#96989c'], [.28, '#5c5e62'], [.54, '#141517'], [.7, '#2c2d30'], [1, '#75777b']].forEach(s => sky.addColorStop(...s));
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  const glow = (x, y, rx, ry, a, tilt = 0) => {
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(rx, ry);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    r.addColorStop(0, `rgba(255,255,255,${a})`); r.addColorStop(.55, `rgba(255,255,255,${a * .8})`); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
  };
  GLOWS.forEach(a => glow(...a));
  const t = new T.CanvasTexture(c);
  t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace;
  return t;
}
const GLOWS = [[225, 140, 150, 105, 1, .4], [330, 250, 45, 120, .75, .5], [70, 350, 130, 45, .95, -.5], [450, 350, 110, 50, .95, .6], [440, 130, 70, 90, .7, -.3], [700, 160, 180, 100, .9], [900, 290, 90, 130, .8], [256, 440, 260, 34, .75], [250, 330, 120, 16, .35]];

export async function makeGlobe(host, { calm, mouse }) {
  const gl = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  gl.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .1, 20);
  cam.position.z = 5.4;
  const pm = new T.PMREMGenerator(gl);
  scene.environment = pm.fromEquirectangular(studio()).texture;
  scene.environmentIntensity = 1.6;
  const load = new T.TextureLoader();
  const [normalMap, map] = await Promise.all(['globe-normal', 'globe-shade'].map(n => load.loadAsync(`assets/img/${n}.webp`)));
  [normalMap, map].forEach(t => { t.wrapS = T.RepeatWrapping; t.anisotropy = 8; });
  const ball = new T.Mesh(new T.SphereGeometry(1, 96, 64), new T.MeshPhysicalMaterial({
    color: 0xf1f1f3, metalness: 1, roughness: .16, normalMap, normalScale: new T.Vector2(1.4, 1.4), map, clearcoat: .4, clearcoatRoughness: .1
  }));
  scene.add(ball);

  // Same view as the design: the Atlantic, with Africa on the right.
  const HOME = { x: .32, y: -1.22 };
  let yaw = HOME.y, pitch = HOME.x, vel = 0, aim = 0, lean = 0, drag = null, over = false, live = false, raf = 0, then = 0;
  const SPIN = 1.5; // radians a second under the pointer

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); draw();
  };
  const draw = () => { ball.rotation.set(pitch + lean, yaw, 0); gl.render(scene, cam); };
  const tick = now => {
    raf = 0;
    const dt = Math.min((now - then) / 1000, .05); then = now;
    if (!drag) {
      vel += ((over ? aim : 0) - vel) * (1 - Math.exp(-dt * (over ? 2.6 : 1.1)));
      yaw += vel * dt;
    }
    draw();
    if (live && (drag || over || Math.abs(vel) > .002)) wake(); 
  };
  const wake = () => { if (!raf && live) raf = requestAnimationFrame(tick); };
  const start = () => { if (!raf) then = performance.now(); wake(); };

  if (mouse && !calm) {
    host.addEventListener('pointerenter', () => { over = true; aim = aim || SPIN; start(); });
    host.addEventListener('pointermove', e => {
      const b = host.getBoundingClientRect(), side = (e.clientX - b.left) / b.width - .5;
      // It turns the way you push it: toward the side the pointer is on.
      aim = SPIN * (side < 0 ? -1 : 1) * (.55 + Math.abs(side) * 1.6);
    });
    host.addEventListener('pointerleave', () => { over = false; start(); });
  }
  host.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; vel = 0; host.setPointerCapture(e.pointerId); host.classList.add('is-held'); start(); });
  host.addEventListener('pointermove', e => {
    if (!drag) return;
    const now = performance.now(), dx = (e.clientX - drag.x) / host.clientWidth * 2.6, dt = Math.max(now - drag.t, 1) / 1000;
    yaw += dx; lean = Math.max(-.5, Math.min(.5, lean + (e.clientY - drag.y) / host.clientHeight * 1.4));
    vel = vel * .6 + Math.max(-9, Math.min(9, dx / dt)) * .4;
    drag = { x: e.clientX, y: e.clientY, t: now };
  });
  const drop = () => { if (drag && (calm || performance.now() - drag.t > 90)) vel = 0; drag = null; host.classList.remove('is-held'); start(); };
  host.addEventListener('pointerup', drop); host.addEventListener('pointercancel', drop);

  new IntersectionObserver(e => { live = e[0].isIntersecting; if (live) start(); }).observe(host);
  new ResizeObserver(size).observe(host);
  gl.domElement.setAttribute('aria-hidden', 'true');
  host.append(gl.domElement); size(); host.classList.add('is-3d');
}
