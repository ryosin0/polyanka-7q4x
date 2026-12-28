// 3D-театр для игры: вертящаяся сцена, близкий план героя, поиск ключей. Собирается в ../stage3d.js.
import * as T from 'three';
import { CAST } from './cast.js'; import { theatre } from './theatre.js'; import { environment, hall, portrait } from './studio.js'; import { time } from './mats.js';
// свет и камера крупного плана: [x, y, расстояние, куда смотрим]; tag: где висит табличка с именем
const WHO = {
  gloria: { disc: true, bg: '#5a2c26', cam: [0, 1.75, 8.6, 1.16], tag: [0, -.12, .9] }, again: { bg: '#4a3a2c', cam: [0, 1.9, 9.6, 1.42], tag: [0, 3, 0] },
  elsewhere: { wall: 150, bg: '#3d5a4c', cam: [0, 1.7, 9.4, 1.12], tag: [0, 2.3, 0] }, lumen: { wall: 34, bg: '#33261c', cam: [.12, 1.9, 9, 1.2], tag: [0, 2.6, 0] },
  pins: { bg: '#2c4a42', cam: [0, 1.8, 8.6, 1.16], tag: [0, 2.35, 0] }, footnote: { bg: '#4d3222', cam: [0, 1.6, 8.4, 1.08], tag: [0, -.32, 0] }
};
export async function start(canvas) {
  // буквы на арке рисуются один раз, поэтому ждём их шрифт, но недолго
  for (const t0 = performance.now(); performance.now() - t0 < 3000;) { const f = await Promise.race([document.fonts.load('900 40px "Grenze Gotisch"').catch(() => []), new Promise(r => setTimeout(() => r([]), 1200))]); if (f.length) break; await new Promise(r => setTimeout(r, 120)); }
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02; R.transmissionResolutionScale = .5;
  let ratio = Math.min(devicePixelRatio, 2), W = 0, H = 0; const size = () => { W = innerWidth; H = innerHeight; R.setPixelRatio(ratio); R.setSize(W, H, false); }; size(); addEventListener('resize', size);
  const env = environment(R), cam = new T.PerspectiveCamera(26, 1, .1, 120), home = new T.Scene(); home.environment = env; home.environmentIntensity = .34; home.background = new T.Color('#080503'); const air = hall(home), th = theatre(2); home.add(th.G);
  let pad = 0, tags = {}, mode = 'off', el = null, who = null, rot = 0, vel = 0, tilt = .2, fly = 0, flyTo = null, busy = false, drag = null, hop = 0, last = 0, onWho = null, onKey = null, frozen = null;
  /* комнаты крупного плана: держим две последние, остальные освобождаем */
  const rooms = new Map();
  function room(id) {
    if (rooms.has(id)) { const r = rooms.get(id); rooms.delete(id); rooms.set(id, r); return r; }
    const s = new T.Scene(), w = WHO[id]; s.environment = env; portrait(s, w.bg, w.wall, w.disc); const c = CAST[id](64, false, 2), h = new T.Group(); h.add(c.g); s.add(h); const r = { s, c, h }; rooms.set(id, r);
    if (rooms.size > 2) { const [k, o] = rooms.entries().next().value; rooms.delete(k); o.s.traverse(m => { m.geometry?.dispose(); m.shadow?.dispose(); for (const x of [m.material].flat()) if (x) for (const v of Object.values(x)) if (v && v.isTexture && v !== env) v.dispose(); }); }
    return r;
  }
  const v = new T.Vector3(), look = new T.Vector3(), eye = new T.Vector3();
  const box = () => { const r = el && el.isConnected ? el.getBoundingClientRect() : null; return r && r.width > 4 && r.height > 4 ? r : { left: 0, top: 0, width: W, height: H, bottom: H }; };
  const port = b => { R.setScissorTest(true); R.setViewport(b.left, H - b.top - b.height, b.width, b.height); R.setScissor(b.left, H - b.top - b.height, b.width, b.height); cam.aspect = b.width / b.height; };
  function drawHome() {
    const b = box(); port(b); th.G.rotation.y = rot; const a = cam.aspect; cam.fov = a > 1 ? 26 : a > .6 ? 41 : 57; cam.updateProjectionMatrix();
    const d = (a > 1 ? Math.max(21.5, 27 / a) : Math.min(25, 5.7 / (Math.tan(cam.fov * Math.PI / 360) * a))) * (a > 1 ? 1 / (1 - pad / b.height) : 1), lift = pad / b.height * d * Math.tan(cam.fov * Math.PI / 360); eye.set(0, 4 + Math.sin(tilt) * d * .62, Math.cos(tilt) * d); look.set(0, (a > 1 ? 3.15 : 2.4) + lift, 0); eye.y += lift;
    if (flyTo) { const k = fly * fly * (3 - 2 * fly), m = th.minis[flyTo]; m.h.getWorldPosition(v); v.y += m.s; const e = v.clone(); e.y += .35; e.z += 5.2; eye.lerp(e, k); look.lerp(v, k); }
    cam.position.copy(eye); cam.lookAt(look); R.render(home, cam);
    document.querySelectorAll('.pal3').forEach(t => { const m = th.minis[t.dataset.who]; if (!m) return; v.set(...(tags[t.dataset.who] || WHO[t.dataset.who].tag)); m.h.localToWorld(v); const c = Math.cos(rot), roof = m.h.position.y > 5, on = !flyTo && (roof ? Math.abs(c) > .3 : m.back ? c < -.25 : c > .3); v.project(cam); t.style.transform = `translate(-50%,-50%) translate(${b.left + (v.x * .5 + .5) * b.width}px,${b.top + (-v.y * .5 + .5) * b.height}px)`; t.classList.toggle('off', !on); });
  }
  function drawTalk() {
    const { s, c, h } = room(who), [x, y, z, ly] = WHO[who].cam, b = box(); port(b); c.update(time.value); const tall = b.height > b.width;
    // радуется: подпрыгивает и чуть кружится
    const k = Math.max(0, 1 - (performance.now() - hop) / 1100); h.position.y = Math.abs(Math.sin(k * 9.4)) * .22 * k; h.rotation.y = Math.sin(k * 6.28) * .28 * k;
    cam.fov = 26; cam.updateProjectionMatrix(); const dz = z * (tall ? Math.max(1, .74 / cam.aspect) : 1.1), up = tall ? .42 : .42; cam.position.set(x + Math.sin(time.value * .3) * .5, y + .1, dz); cam.lookAt(x, ly + up, 0); R.render(s, cam);
  }
  // подстройка под устройство: сначала чёткость, потом тени
  let slow = 0, seen = 0; const adapt = ms => { if (busy || document.hidden || ms > 300) return; slow += ms; if (++seen < 30) return; const avg = slow / seen; slow = seen = 0; if (avg < 44) return; if (ratio > 1) ratio = Math.max(1, ratio - .25); else if (R.shadowMap.enabled) { R.shadowMap.enabled = false; for (const s of [home, ...[...rooms.values()].map(r => r.s)]) s.traverse(o => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; }); } else if (ratio > .7) ratio = .7; else return; size(); };
  function frame(now) {
    if (mode === 'off') return; const active = drag || flyTo || Math.abs(vel) > .02 || now - hop < 1200; if (!active && now - last < 30) return; // в покое хватает 30 кадров, меньше греется
    adapt(now - last); const dt = Math.min(.05, (now - last) / 1000); last = now; time.value = frozen ?? now / 1000; if (flyTo) fly = Math.min(1, fly + dt / .75); if (!drag) { rot += vel * dt; vel *= Math.exp(-dt * 2.2); }
    if (mode === 'home') { air(time.value); th.update(time.value); drawHome(); } else drawTalk();
  }
  const veil = document.createElement('div'); veil.id = 'veil3'; document.body.append(veil); const wait = ms => new Promise(r => setTimeout(r, ms));
  let spin = 0; const turn = (to, ms) => new Promise(r => { const my = ++spin, from = rot, st = performance.now(); vel = 0; let d = (to - from) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; (function go() { if (my !== spin) return r(); const k = Math.min(1, (performance.now() - st) / ms), e = k * k * (3 - 2 * k); rot = from + d * e; k < 1 ? setTimeout(go, 15) : r(); })(); });
  canvas.addEventListener('pointerdown', e => { if (mode !== 'home' || busy) return; spin++; drag = { x: e.clientX, y: e.clientY, mx: 0, t: performance.now() }; vel = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, n = performance.now(); rot += dx * .0065; tilt = Math.max(-.02, Math.min(.62, tilt + dy * .002)); vel = dx * .0065 / Math.max(.008, (n - drag.t) / 1000); drag.mx += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.t = n; });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  const ray = new T.Raycaster(); canvas.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d) return; vel = performance.now() - d.t > 80 ? 0 : Math.max(-5, Math.min(5, vel)); if (d.mx > 10) return; vel = 0; const b = box(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
    if (th.kg.visible) { const h = ray.intersectObject(th.kg, true)[0]; if (h && onKey) onKey(h.object.userData.key); return; }
    for (const h of ray.intersectObject(th.G, true)) { const w = h.object.userData.who; if (w) { if (th.minis[w].h.visible && onWho) onWho(w); return; } if (h.object.material.transmission) continue; return; } });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); mode = 'off'; R.setAnimationLoop(null); api.lost?.(); });
  R.setAnimationLoop(frame);
  const api = {
    // сцена целиком; node: в каком месте экрана рисовать (по умолчанию на весь)
    theatre({ node = null, scene = {}, keys = null, finale = false, pick = null, keep = false, top = 0 } = {}) { spin++; el = node; pad = top; tags = scene.tags || {}; const was = mode; mode = 'home'; flyTo = null; fly = 0; busy = false; last = 0; th.arrange(scene); th.kg.visible = !!keys; for (const k of Object.values(th.keys)) k.hot = 0; onKey = keys; onWho = pick; th.conf.visible = finale; if (!keep || was === 'off') { rot = (scene.rot || 0) - .12; tilt = scene.tilt ?? .2; vel = 0; } },
    async talk(id, node) { el = node; flyTo = null; fly = 0; if (mode === 'talk' && who === id) return; const fresh = !rooms.has(id); if (fresh) { veil.className = 'on'; await wait(30); } room(id); who = id; mode = 'talk'; busy = false; last = 0; if (el !== node && el) return; drawTalk(); veil.className = ''; },
    async fly(id) { if (busy || mode !== 'home') return; busy = true; const m = th.minis[id]; flyTo = id; fly = 0; await turn(m.back ? Math.PI : 0, 700); veil.className = 'on'; await wait(260); busy = false; },
    happy() { hop = performance.now(); },
    async reveal(key) { const k = th.keys[key]; if (!k) return; k.hot = 1; const back = k.p[2] < -1.2; await turn(back ? Math.PI : 0, 800); },
    stop() { mode = 'off'; veil.className = ''; },
    debug: { bench(n) { const g = R.getContext(), b = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) { time.value += .016; if (mode === 'home') { air(time.value); th.update(time.value); drawHome(); } else drawTalk(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); } return (performance.now() - t) / n; }, set(r, t = .2) { rot = r; tilt = t; vel = 0; }, freeze(t) { frozen = t; }, where(key) { const g = th.keys[key].g.getWorldPosition(new T.Vector3()).project(cam), b = box(); return [b.left + (g.x * .5 + .5) * b.width, b.top + (-g.y * .5 + .5) * b.height]; }, get mode() { return mode; }, get ratio() { return ratio; }, get mem() { return [R.info.memory.geometries, R.info.memory.textures]; } }
  };
  return api;
}
