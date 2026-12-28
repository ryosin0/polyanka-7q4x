// Шесть героев, у каждого свой материал. Рост около 2, ноги на y = 0, смотрят на +z.
import * as T from 'three';
import { ell, cone, sym, blend, chain, sculpt, front, hit, normalAt } from './sdf.js';
import * as M from './mats.js';
import { FACE } from './faces.js';
const { rnd, seed, COBALT, PINK } = M;
const V = (x, y, z) => new T.Vector3(x, y, z), D = Math.PI / 180;
const add = (g, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1) => { const m = new T.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const tube = (pts, r, seg = 80, closed = false, rs = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed), seg, r, rs, closed);
const sph = (r, a = 32, b = 24) => new T.SphereGeometry(r, a, b);
// моргание: раз в несколько секунд
const wink = (t, o = 0) => { const k = (t + o) % 4.3; return k < .16 ? Math.sin(k / .16 * Math.PI) : 0; };
function eye(g, tex, r, p, { lid = null, open = .55, look = [0, 0], lash = 0 } = {}) {
  const e = new T.Group(); e.position.set(...p); g.add(e);
  const ball = add(e, sph(r), new T.MeshPhysicalMaterial({ map: tex, roughness: .12, clearcoat: 1, clearcoatRoughness: .03 })), upper = new T.Group(); e.add(upper);
  if (lid) { const cap = add(upper, new T.SphereGeometry(r * 1.07, 36, 18, 0, 6.2832, 0, Math.PI / 2), lid); cap.material.side = T.DoubleSide; for (let i = 0; i < lash; i++) { const a = (i / (lash - 1) - .5) * 2.1; add(upper, new T.ConeGeometry(r * .035, r * .62, 5), M.matte('#0a0a12'), [Math.sin(a) * r * 1.3, r * .06, Math.cos(a) * r * 1.3], [1.35, 0, -a], 1).rotation.set(Math.PI / 2 - .35, 0, -a, 'YXZ'); } }
  return { e, ball, set(t, o = 0) { ball.rotation.set(look[1] + Math.sin(t * .7 + o) * .07, look[0] + Math.sin(t * .43 + o) * .16, 0); upper.rotation.x = .12 - open * .95 + wink(t, o) * 1.25; } };
}
const mouthTube = (f, x0, x1, y, r, off = .01, n = 26) => { const p = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push(front(f, x, y(x), off)); } return tube(p, r, 90); };

/* Дама Глория: матовое стекло, внутри плавают проглоченные рыбы */
function gloria(q, lite, face = 1) {
  const g = new T.Group(); seed(11);
  const warts = Array.from({ length: 16 }, () => { const a = rnd(6.28), y = rnd(1.25, .5), r = .93; return ell(Math.sin(a) * r * .98, y, Math.cos(a) * r * .7, .1, .1, .1); });
  const f = blend(.22, ell(0, .72, 0, 1, .74, .74), ell(0, 1.34, .1, .9, .46, .62), sym(ell(.48, 1.7, .18, .27, .25, .26)), ell(0, 1, .34, .66, .34, .42), sym(ell(.86, .36, .05, .46, .38, .54)), sym(cone([.7, .1, .35], .16, [1.02, .06, .86], .1)), sym(cone([1.02, .06, .86], .1, [1.26, .05, .98], .055)), sym(cone([1.02, .06, .86], .1, [.98, .05, 1.12], .055)), sym(cone([.86, .92, .26], .17, [.8, .5, .66], .12)), sym(cone([.8, .5, .66], .12, [.34, .62, .86], .1)), sym(ell(.24, .64, .9, .15, .1, .08)));
  const f2 = blend(.06, f, ...warts), geo = sculpt(f2, [-1.5, -.1, -1], [1.5, 2.1, 1.35], q);
  const body = add(g, geo, M.glass({ color: '#dcfff8', roughness: .26, thickness: .55, attenuationColor: new T.Color('#12b3a6'), attenuationDistance: .85, ior: 1.13, iridescence: .5, iridescenceIOR: 1.6, clearcoat: .6, clearcoatRoughness: .18 }));
  // рыбы
  const fishes = [], fm = M.candy('#0a3cae', { roughness: .4, emissive: '#04206b', emissiveIntensity: .5 }), fg = sculpt(blend(.09, ell(0, 0, 0, .3, .135, .075), cone([-.25, 0, 0], .05, [-.42, 0, 0], .03), cone([-.42, 0, 0], .03, [-.56, .15, 0], .018), cone([-.42, 0, 0], .03, [-.56, -.15, 0], .018), cone([0, .1, 0], .04, [-.12, .21, 0], .012)), [-.65, -.25, -.12], [.35, .28, .12], 40);
  for (const [r, y, s, sp, o] of [[.42, .36, 1, .42, 0], [.62, 1.22, .85, -.5, 2.4], [.5, .8, .8, .6, 4]]) { const m = add(g, fg, fm, [0, y, 0], [0, 0, 0], s); m.castShadow = false; fishes.push([m, r, y, sp, o]); }
  let eyes = [], own = null; if (face > 1) own = FACE.gloria(g, f, face); else {
  // губы, веки, глаза
  add(g, mouthTube(f, -.74, .74, x => 1.235 - .2 * x * x + .035 * Math.cos(x * 9), .043, .02), M.candy(PINK, { roughness: .15, iridescence: 1 }));
  const lid = M.foil({ color: '#ff7ac4', pattern: 'confetti', scale: 1.6, side: T.DoubleSide }), tx = M.eyeTex('#d8a72c', '#5a2a06', 1);
  eyes = [-1, 1].map(k => eye(g, tx, .225, [k * .48, 1.83, .33], { lid, open: .72, lash: lite ? 0 : 7, look: [k * -.05, -.05] }));
  }
  // жемчуг и хрустальная тиара
  const pearl = new T.MeshPhysicalMaterial({ color: '#fff4ee', roughness: .18, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, sheen: 1 });
  for (let i = 0; i < 34; i++) { const a = (i / 34 - .5) * 5.2, dir = [Math.sin(a), 0, Math.cos(a)], y = .98 - .16 * Math.cos(a) ** 2 * (Math.cos(a) > 0 ? 1 : 0), p = hit(f, [dir[0] * 3, y, dir[2] * 3], [-dir[0], 0, -dir[2]]); add(g, sph(i % 2 ? .05 : .062, 16, 12), pearl, [p[0] + dir[0] * .035, p[1], p[2] + dir[2] * .035]); }
  const cr = M.glass({ dispersion: 6, ior: 1.9, thickness: .3, color: '#ffe6f6', iridescence: .7, flatShading: true });
  for (let i = -3; i <= 3; i++) { const h = .46 - Math.abs(i) * .085; add(g, new T.ConeGeometry(.055, h, 5), cr, [i * .085, 1.76 + h / 2 - Math.abs(i) * .012, .1], [0, i, -i * .14]); }
  return { g, update(t) { const b = Math.sin(t * 1.3); body.scale.set(1 + b * .008, 1 - b * .006, 1 + b * .014); for (const [m, r, y, sp, o] of fishes) { const a = t * sp + o, s = Math.sign(sp); m.position.set(Math.cos(a) * r, y + Math.sin(t * .9 + o) * .07, Math.sin(a) * r * .55 + .06); m.rotation.y = -a - s * Math.PI / 2 + Math.sin(t * 5 + o) * .12; } eyes.forEach((e, i) => e.set(t, i * .03)); own?.(t); } };
}

/* Мистер Эгейн: мятая голографическая фольга */
function again(q, lite, face = 1) {
  const g = new T.Group(); seed(23); const bird = new T.Group(); g.add(bird);
  const f = blend(.24, ell(0, .98, 0, .52, .68, .46), ell(0, 1.66, .08, .42, .42, .42), ell(0, .55, -.1, .36, .4, .34));
  const crumple = (c, det, jit, mat) => { const G = new T.IcosahedronGeometry(1, det), p = G.attributes.position, seen = new Map(), v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = v.toArray().map(x => x.toFixed(3)).join(); if (!seen.has(k)) { v.x += rnd(jit, -jit); v.y += rnd(jit, -jit); v.z += rnd(jit, -jit); v.normalize(); const h = hit(f, [c[0] + v.x * 2.4, c[1] + v.y * 2.4, c[2] + v.z * 2.4], [-v.x, -v.y, -v.z]), w = rnd(.022, -.03); seen.set(k, [h[0] + v.x * w, h[1] + v.y * w, h[2] + v.z * w]); } p.setXYZ(i, ...seen.get(k)); } G.computeVertexNormals(); return add(bird, G, mat); };
  crumple([0, 1.15, 0], lite ? 6 : 9, .05, M.foil({ color: '#c9ccd8', pattern: 'facet', scale: 1.1, flat: true, rough: .16 }));
  // перья
  const leaf = (w, l) => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w, l * .15, w * 1.1, l * .7, 0, l); s.bezierCurveTo(-w * 1.1, l * .7, -w, l * .15, 0, 0); return new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false, curveSegments: 10 }); };
  const wm = [M.foil({ color: '#6f8cff', pattern: 'water', scale: 1.5 }), M.foil({ color: '#ff4a62', pattern: 'facet', scale: 1.8 }), M.foil({ color: '#e8e6ff', pattern: 'lens', scale: 1.4 })], wings = [];
  for (const k of [-1, 1]) { const w = new T.Group(); w.position.set(k * .47, 1.34, .02); w.rotation.set(.1, k * .62, 0); bird.add(w); wings.push([w, k]);
    wm.forEach((m, r) => { for (let i = 0; i < 5; i++) add(w, leaf(.115 - r * .012, .86 - r * .2), m, [(i - 2) * .1, -r * .015, .02 + r * .035 + i * .004], [0, 0, Math.PI + (i - 2) * .17 * k]); }); }
  for (let i = -3; i <= 3; i++) add(bird, leaf(.085, 1.15 - Math.abs(i) * .12), wm[(i + 6) % 3], [i * .05, .42, -.3 - Math.abs(i) * .01], [.42, 0, Math.PI + i * .1]);
  // хохолок: тонкие полоски фольги
  const crest = []; for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 1.7, l = .62 - Math.abs(a) * .16, p = V(Math.sin(a) * .2, 1.98, -.04), s = new T.Group(); s.position.copy(p); s.rotation.z = -a; bird.add(s); add(s, new T.BoxGeometry(.032, l, .01), wm[i % 3], [0, l / 2, 0]); add(s, sph(.03, 10, 8), M.candy(i % 2 ? '#14b8a6' : '#ffd21f'), [0, l, 0]); crest.push([s, a]); }
  let up = new T.Group(), ey = [], own = null; const low = new T.Group(); if (face > 1) own = FACE.again(bird, f, face); else {
  // клюв, внутри второй клюв: он повторяет за первым
  const beak = new T.Group(); beak.position.set(0, 1.63, .4); bird.add(beak); const bm = M.candy('#ffc400', { roughness: .22 });
  up = add(beak, sculpt(blend(.05, cone([0, .1, 0], .22, [0, .06, .28], .16), cone([0, .06, .28], .16, [0, -.12, .42], .07), cone([0, -.12, .42], .07, [0, -.24, .4], .02)), [-.3, -.35, -.3], [.3, .4, .55], 40), bm);
  beak.add(low); add(low, sculpt(blend(.05, cone([0, -.12, 0], .14, [0, -.18, .22], .07)), [-.2, -.35, -.2], [.2, .1, .35], 24), M.candy('#0b0b12')); add(low, sculpt(blend(.03, cone([0, -.03, .06], .06, [0, -.05, .2], .03)), [-.1, -.15, -.05], [.1, .08, .28], 18), M.candy(PINK));
  // глаза: печатные наклейки, разного размера
  const st = v => M.canvas(256, 256, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = '#0b0b12'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.stroke(); for (let r = 100; r > 40; r -= 12) { c.lineWidth = 2.4; c.beginPath(); c.arc(128 + v * 5, 128, r, 0, 7); c.stroke(); } c.fillStyle = '#0b0b12'; c.beginPath(); c.arc(128 + v * 10, 132, 40, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(114 + v * 10, 116, 11, 0, 7); c.fill(); });
  ey = [[-.27, 1.78, .2], [.29, 1.75, .165]].map(([x, y, r], i) => { const p = front(f, x, y), n = normalAt(f, p), m = add(bird, new T.CircleGeometry(r, 40), new T.MeshPhysicalMaterial({ map: st(i ? -1 : 1), transparent: true, roughness: .3, clearcoat: 1 }), p.addScaledVector(n, .05).toArray()); m.lookAt(p.clone().add(n)); m.castShadow = false; return m; });
  }
  // жёрдочка на верёвках
  add(bird, new T.CylinderGeometry(.045, .045, 1.7, 16), M.candy(COBALT), [0, .24, .06], [0, 0, Math.PI / 2]); for (const k of [-1, 1]) { add(bird, tube([V(k * .78, .24, .06), V(k * .74, 1.6, .02), V(k * .62, 3.2, 0)], .022), M.matte('#d8c8a0')); add(bird, sph(.085, 16, 12), M.candy(PINK), [k * .85, .24, .06]); for (let j = -1; j <= 1; j++) add(bird, new T.CapsuleGeometry(.032, .12, 4, 8), M.candy('#ffc400'), [k * .17 + j * .06, .26, .12], [.9, 0, 0]); }
  bird.position.y = .1;
  return { g, update(t) { bird.position.y = .1 + Math.sin(t * 1.1) * .02; bird.rotation.z = Math.sin(t * .9) * .045; bird.rotation.y = Math.sin(t * .6) * .16; const ta = Math.max(0, Math.sin(t * 5.2)) * (Math.sin(t * .8) > .1 ? 1 : 0); low.rotation.x = .08 + ta * .32; up.rotation.x = -ta * .1; crest.forEach(([s, a], i) => { s.rotation.z = -a + Math.sin(t * 2.2 + i * .5) * .035 - ta * a * .12; }); wings.forEach(([w, k]) => { w.rotation.z = k * (.24 + Math.abs(Math.sin(t * .9)) * .07); }); ey.forEach((e, i) => { e.rotation.z = Math.sin(t * .5 + i * 2) * .5; }); own?.(t); } };
}

/* Мисс Элсуэр: прозрачная смола с призматическим краем, внутри застыли пропавшие вещи */
function elsewhere(q, lite, face = 1) {
  const g = new T.Group(), c = new T.Group(); g.add(c); seed(31);
  const sp = []; for (let i = 0; i <= 44; i++) { const k = i / 44, a = 1.0 - k * 11.2, r = .5 * (1 - k) ** .85 + .06; sp.push([-1.02 + Math.cos(a) * r, .64 + Math.sin(a) * r, k * .1, .155 * (1 - k * .74)]); }
  const f = blend(.16, ell(-.02, 1.02, 0, .74, .43, .33), ell(.8, 1.28, 0, .42, .3, .3), cone([.78, 1.42, 0], .23, [.38, 1.74, 0], .1), cone([1, 1.2, 0], .2, [1.26, 1.14, 0], .12), chain(sp, .05), ...[-1, 1].flatMap(k => [cone([.42, .84, k * .2], .13, [.6, .54, k * .4], .075), cone([.6, .54, k * .4], .075, [.52, .28, k * .16], .06), cone([-.4, .84, k * .2], .14, [-.3, .5, k * .42], .08), cone([-.3, .5, k * .42], .08, [-.42, .28, k * .16], .06)]));
  const body = add(c, sculpt(f, [-1.75, .02, -.65], [1.5, 2, .65], Math.round(q * 1.25)), M.glass({ color: '#f2fbff', roughness: .02, ior: 1.42, thickness: .5, dispersion: lite ? 2 : 7, iridescence: 1, iridescenceIOR: 1.45, iridescenceThicknessMinimum: 120, iridescenceThicknessMaximum: 480, attenuationColor: new T.Color('#ffc2ee'), attenuationDistance: 1.1, clearcoat: 1, clearcoatRoughness: .02, specularIntensity: 1 })); body.castShadow = !lite;
  // вещи внутри
  const it = new T.Group(); c.add(it); const put = (geo, mat, p, r = [0, 0, 0], s = 1) => { const m = add(it, geo, mat, p, r, s); m.castShadow = false; return m; };
  const gold = M.satin({ color: '#ffc23d', roughness: .25 });
  put(new T.TorusGeometry(.07, .022, 10, 24), gold, [-.36, 1.12, .06]); put(new T.CylinderGeometry(.02, .02, .22, 10), gold, [-.36, .95, .06]); put(new T.BoxGeometry(.07, .03, .02), gold, [-.33, .88, .06]); put(new T.BoxGeometry(.05, .03, .02), gold, [-.335, .93, .06]);
  const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + Math.PI / 2, r = i % 2 ? .05 : .12; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } put(new T.ExtrudeGeometry(star, { depth: .03, bevelSize: .008, bevelThickness: .008 }), M.candy(PINK), [.04, 1.2, .05], [0, .2, .2]);
  put(new T.BoxGeometry(.24, .16, .02), M.matte('#fff'), [.32, .98, .1], [.1, .2, -.2]); put(sph(.026, 12, 8), M.candy('#e11'), [.32, .98, .125]);
  put(new T.TorusGeometry(.1, .034, 10, 24, 4.2), M.candy('#ffd21f'), [-.02, .86, .1], [0, 0, 2.4]); put(sph(.085), M.candy('#14b8a6'), [-.58, 1.04, .02]); put(new T.OctahedronGeometry(.09), M.candy('#ff6a1a'), [.6, 1.24, .02]); put(new T.ConeGeometry(.07, .15, 24), M.candy(COBALT), [.88, 1.32, 0], [0, 0, .5]); put(sph(.05), M.candy('#ff9ccf'), [-.2, 1.26, .04]); put(new T.TorusKnotGeometry(.045, .016, 50, 8), M.candy('#7a3cff'), [.18, 1.16, -.08]);
  for (let i = 0; i < (lite ? 10 : 34); i++) put(sph(rnd(.016, .006), 8, 6), M.candy('#ffffff'), [rnd(.6, -.6), rnd(1.25, .82), rnd(.18, -.18)]);
  let eyes = [], own = null; if (face > 1) own = FACE.elsewhere(c, f, face); else {
  // глаза-башенки смотрят в разные стороны
  const tx = M.eyeTex('#ff3d9a', '#3a0a5e'); eyes = [1, -1].map(k => { const p = new T.Group(); p.position.set(.9, 1.38, k * .24); c.add(p); const s = new T.Group(); p.add(s); const hood = add(s, new T.SphereGeometry(.17, 32, 20, 0, 6.283, .62, 2.6), M.foil({ color: '#d9d2ff', pattern: 'water', scale: 3, side: T.DoubleSide })); hood.rotation.x = Math.PI / 2; add(s, sph(.145), new T.MeshPhysicalMaterial({ map: tx, roughness: .1, clearcoat: 1 })); return [s, k]; });
  const mp = []; for (let i = 0; i <= 14; i++) { const x = .84 + i * .035, y = 1.13 - Math.sin(i / 14 * 3.14) * .05 + (i < 4 ? (4 - i) * .014 : 0), p = hit(f, [x, y, 2], [0, 0, -1]); mp.push(V(x, y, p[2] + .008)); } add(c, tube(mp, .013), M.candy('#2a0a3a'));
  }
  // ветка: серебряная труба с кристаллами
  add(c, tube([V(-1.9, .12, 0), V(-.6, .2, 0), V(.5, .19, 0), V(1.7, .3, 0)], .085), M.foil({ color: '#c8ccd6', pattern: 'line', scale: 3 }));
  const cr = M.glass({ dispersion: 8, ior: 1.7, thickness: .4, flatShading: true, iridescence: .8 }); for (const [x, y, z, h, r] of [[1.35, .4, .02, .52, -.4], [1.5, .38, .06, .34, -.8], [1.2, .36, -.04, .36, .1], [-1.62, .22, .02, .4, .5]]) { const m = add(c, new T.CylinderGeometry(0, .075, h, 6), cr, [x, y + h * .3, z], [0, x, r]); m.castShadow = false; }
  c.rotation.y = -.42; c.position.x = .08;
  return { g, update(t) { body.material.opacity = 1; c.rotation.y = -.42 + Math.sin(t * .35) * .16; c.position.y = Math.sin(t * .8) * .015; it.children.forEach((m, i) => { m.rotation.y += .002 * (i % 3 - 1); }); eyes.forEach(([s, k]) => { const a = Math.sin(t * (k > 0 ? .8 : 1.1) + k), q = Math.round(a * 2.4) / 2.4; s.rotation.y += ((k > 0 ? .35 : 2.8) + q * .75 - s.rotation.y) * .08; s.rotation.x += (Math.sin(t * .6 + k * 2) * .35 - s.rotation.x) * .06; }); const v = .5 + .5 * Math.sin(t * .5); body.material.iridescenceIOR = 1.3 + v * .35; own?.(t); } };
}

/* Старый Люмен: серебряный картон с тиснёным словарём и синей печатью */
let EM; const embossTex = () => EM || (EM = M.emboss());
function lumen(q, lite, face = 1) {
  const g = new T.Group(); seed(41);
  const f = blend(.24, ell(0, .82, 0, .82, .84, .7), ell(0, 1.36, .06, .6, .5, .52), cone([0, 1.24, .4], .3, [0, 1.16, .98], .12), sym(ell(.42, .12, .3, .3, .13, .42)));
  const tops = c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2048, 1024); c.fillStyle = COBALT; for (let r = 0; r < 6; r++) for (let i = 0; i < 27; i++) M.cross(c, 40 + i * 75.8, 215 + r * 76, 22, (i + r) % 2 ? .78 : .05); }, print = M.canvas(2048, 1024, tops);
  const mk = M.canvas(1024, 512, c => { c.scale(.5, .5); tops(c); c.globalCompositeOperation = 'source-over'; const d = c.getImageData(0, 0, 1024, 512); for (let i = 0; i < d.data.length; i += 4) { const m = d.data[i] > 140 ? 255 : 40; d.data[i] = 0; d.data[i + 1] = m > 100 ? 95 : 130; d.data[i + 2] = m; } c.putImageData(d, 0, 0); }, false);
  const body = add(g, sculpt(f, [-1, -.06, -.85], [1, 2, 1.25], q), new T.MeshPhysicalMaterial({ color: '#e3e6ec', map: print, metalness: 1, metalnessMap: mk, roughness: 1, roughnessMap: mk, bumpMap: embossTex(), bumpScale: 3.2, clearcoat: .25, clearcoatRoughness: .3, envMapIntensity: 1.1 }));
  // розовый нос-драже, лапы-лопаты
  let nose = new T.Group(), own = null; if (face > 1) own = FACE.lumen(g, f, face); else { nose = add(g, sph(.17), M.candy(PINK, { roughness: .2 }), [0, 1.17, 1.06]); for (const k of [-1, 1]) add(g, sph(.028, 10, 8), M.matte('#2a0018'), [k * .055, 1.13, 1.215]); }
  const paw = sculpt(blend(.05, ell(0, 0, 0, .24, .2, .1), ...[-2, -1, 0, 1, 2].map(i => cone([i * .085, .1, .02], .058, [i * .125, .36 - Math.abs(i) * .035, .09], .018))), [-.45, -.3, -.2], [.45, .5, .25], lite ? 34 : 54), pm = M.candy('#ff7fc0', { roughness: .25, iridescence: .6 }), paws = [];
  for (const k of [-1, 1]) { const p = new T.Group(); p.position.set(k * .86, .96, .46); p.rotation.set(.15, k * -.2, k * -.5); g.add(p); add(p, paw, pm); add(g, new T.CapsuleGeometry(.13, .3, 6, 16), body.material, [k * .74, .9, .3], [.7, 0, k * 1]); paws.push([p, k]); }
  if (face === 1) {
  // очки из фольги, усы
  const lens = M.foil({ color: '#1b1b2c', pattern: 'water', scale: 2.4, rough: .06 }); for (const k of [-1, 1]) { const p = front(f, k * .23, 1.5); const m = add(g, sph(.165, 32, 20), lens, [p.x, p.y, p.z + .015], [0, k * .3, 0], [1, 1, .28]); add(m, new T.TorusGeometry(.165, .02, 10, 40), M.satin({ color: '#ffc23d' })).scale.z = 3; } add(g, tube([V(-.08, 1.53, .6), V(0, 1.57, .64), V(.08, 1.53, .6)], .018, 20), M.satin({ color: '#ffc23d' }));
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) add(g, tube([V(k * .1, 1.14 - i * .03, .95), V(k * .4, 1.2 - i * .1, 1.05), V(k * .66, 1.16 - i * .16, .98)], .006, 20, false, 5), M.matte('#101018'));
  }
  // фонарь на голове, луч, призма, радуга
  const lamp = new T.Group(); lamp.position.set(-.05, 1.92, .16); g.add(lamp); add(g, new T.TorusGeometry(.52, .04, 10, 60), M.matte('#111'), [0, 1.66, .06], [Math.PI / 2 + .15, 0, 0], [1, .9, 1]);
  const lh = new T.Group(); lamp.add(lh); add(lh, new T.CylinderGeometry(.2, .12, .34, 32), M.satin({ color: '#ffc23d', roughness: .25 }), [0, 0, 0], [0, 0, -Math.PI / 2]); add(lh, new T.CylinderGeometry(.17, .17, .02, 32), new T.MeshBasicMaterial({ color: '#fffbe6', toneMapped: false }), [.18, 0, 0], [0, 0, -Math.PI / 2]);
  const pr = new T.Group(); pr.position.set(.86, 1.62, .72); g.add(pr); const pgeo = new T.CylinderGeometry(.3, .3, .78, 3), prism = add(pr, pgeo, M.glass({ dispersion: 10, ior: 1.5, thickness: .35, iridescence: 1, iridescenceIOR: 1.9, flatShading: true, emissive: '#6d78c8', emissiveIntensity: .1 })); prism.add(new T.LineSegments(new T.EdgesGeometry(pgeo), new T.LineBasicMaterial({ color: '#ffffff' }))); pr.rotation.set(.5, 0, -.25);
  const from = V(.14, 1.94, .2), to = V(.76, 1.6, .78), len = from.distanceTo(to), wh = M.canvas(64, 64, (c) => { const gr = c.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#000'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, '#000'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const beam = new T.Mesh(new T.PlaneGeometry(len, .14), M.glow(wh, .85)); beam.position.copy(from).lerp(to, .5); beam.quaternion.setFromUnitVectors(V(1, 0, 0), to.clone().sub(from).normalize()); g.add(beam);
  // радуга падает из призмы на пол
  const fan = new T.BufferGeometry(), F = V(.84, 1.5, .8); { const p = [], u = [], ix = [], n = 24; for (let i = 0; i <= n; i++) { const k = i / n; p.push(F.x - .05 + k * .1, F.y, F.z, .25 + k * 1.15, .015, 1.55 - k * .5); u.push(.03, k, .72, k); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } fan.setAttribute('position', new T.Float32BufferAttribute(p, 3)); fan.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); fan.setIndex(ix); }
  const rb = new T.Mesh(fan, M.glow(M.RAINBOW, 1)); g.add(rb);
  const spot = new T.Mesh(new T.PlaneGeometry(1.1, 1.25), M.glow(M.RAINBOW, 1)); spot.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 - .41); spot.position.set(1.02, .02, 1.75); g.add(spot);
  return { g, update(t) { body.scale.y = 1 + Math.sin(t * 1.2) * .006; nose.position.x = Math.sin(t * 6) * .012 * (Math.sin(t * .7) > 0 ? 1 : 0); paws.forEach(([p, k]) => { p.rotation.z = k * -.5 + Math.sin(t * 1.1 + k) * .06; }); prism.rotation.y = t * .5; rb.material.opacity = .62 + Math.sin(t * 2.1) * .1; spot.material.opacity = .9 + Math.sin(t * 2.1) * .1; lh.rotation.z = -.4 + Math.sin(t * .9) * .02; own?.(t); } };
}

/* Миссис Пинс: мех, верёвки, хрустальные иглы */
function pins(q, lite, face = 1) {
  const g = new T.Group(); seed(53);
  const f = blend(.2, ell(0, .82, -.06, .8, .78, .7), ell(0, 1.16, .3, .5, .46, .46), cone([0, 1.1, .6], .22, [0, 1.02, .98], .1), sym(ell(.36, .1, .3, .24, .12, .36)), sym(ell(.42, 1.5, .22, .15, .17, .09)), sym(cone([.66, .92, .3], .15, [.5, .62, .7], .11)));
  const geo = sculpt(f, [-1, -.05, -.95], [1, 1.95, 1.25], Math.round(q * .8)), skin = add(g, geo, M.matte('#8a3208')), coat = M.fur(geo, { color: '#ff6f12', tip: '#ffe3b5', belly: '#fff0d8', len: .15, n: lite ? 10 : 30, dens: lite ? 34 : 58 }); coat.receiveShadow = true; g.add(coat);
  // верёвки
  const rt = M.canvas(64, 128, (c) => { c.fillStyle = '#5a3414'; c.fillRect(0, 0, 64, 128); for (let i = -2; i < 6; i++) { const gr = c.createLinearGradient(0, i * 32, 0, i * 32 + 32); gr.addColorStop(0, '#2d1606'); gr.addColorStop(.5, '#a8713a'); gr.addColorStop(1, '#2d1606'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, i * 32); c.lineTo(64, i * 32 + 32); c.lineTo(64, i * 32 + 64); c.lineTo(0, i * 32 + 32); c.fill(); } }); rt.repeat.set(70, 1); rt.rotation = 0;
  const rm = new T.MeshStandardMaterial({ map: rt, bumpMap: rt, bumpScale: 2, roughness: .8 });
  for (const [y, tx, tz] of [[.42, .06, .1], [.62, -.1, -.16], [.8, .14, .12], [.98, -.08, -.1], [.6, .28, .34]]) { const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, d = V(Math.sin(a), 0, Math.cos(a)), yy = y + d.z * tx + d.x * tz, h = hit(f, [d.x * 2.4, yy, d.z * 2.4], [-d.x, 0, -d.z]); p.push(V(h[0] + d.x * .1, yy, h[2] + d.z * .1)); } add(g, tube(p, .034, 200, true, 8), rm); }
  // иглы: хрусталь и булавки
  const q1 = M.glass({ dispersion: 5, ior: 1.6, thickness: .25, flatShading: true, iridescence: 1, color: '#fff', transmission: .5, roughness: .06, clearcoat: 1 }), n = lite ? 60 : 190, cg = new T.CylinderGeometry(0, .055, 1, 5); cg.translate(0, .5, 0);
  const inst = new T.InstancedMesh(cg, q1, n), o = new T.Object3D(), cols = ['#ffffff', '#ff9fd6', '#9cc4ff', '#9af5dc', '#ffe48a']; inst.castShadow = true; let k = 0, guard = 0; const pin = new T.CylinderGeometry(.009, .009, 1, 6); pin.translate(0, .5, 0); const steel = M.satin({ color: '#dfe3ea', roughness: .2 });
  while (k < n && guard++ < 4000) { const y = rnd(1, -.25), a = rnd(6.283), r = Math.sqrt(1 - y * y), d = V(Math.sin(a) * r, y, Math.cos(a) * r); if (d.z > .12 - (y > .72 ? .25 : 0) || y < -.15) continue; const h = hit(f, [d.x * 2.6, .85 + d.y * 2.6, d.z * 2.6], [-d.x, -d.y, -d.z]); if (h[1] < .3) continue; const l = rnd(.85, .42); o.position.set(...h); o.quaternion.setFromUnitVectors(V(0, 1, 0), V(d.x + rnd(.2, -.2), d.y + .28, d.z - .35).normalize()); o.scale.set(1, l, 1); o.updateMatrix(); inst.setMatrixAt(k, o.matrix); inst.setColorAt(k, new T.Color(cols[k % 5]));
    if (k % 6 === 0) { const m = add(g, pin, steel, h, [0, 0, 0], [1, l * 1.12, 1]); m.quaternion.copy(o.quaternion); const e = V(0, l * 1.14, 0).applyQuaternion(o.quaternion); add(g, sph(.055, 14, 10), M.candy([PINK, '#14b8a6', COBALT, '#ffd21f'][k / 6 % 4]), [h[0] + e.x, h[1] + e.y, h[2] + e.z]); } k++; }
  inst.count = k; g.add(inst);
  let ey = [], own = null; if (face > 1) own = FACE.pins(g, f, face); else {
  // глаза-пуговицы, нос, нитка с иголкой
  const btn = (h, r, col) => { const d = new T.CylinderGeometry(r, r * .96, .05, 48); d.rotateX(Math.PI / 2); const m = M.candy(col, { roughness: .18 }); add(h, d, m); add(h, new T.TorusGeometry(r * .88, r * .13, 12, 48), m, [0, 0, .025]); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(h, new T.CircleGeometry(r * .12, 16), M.matte('#000'), [x * r * .28, y * r * .28, .027]); };
  ey = [[-.23, 1.36, .16, '#101018'], [.24, 1.34, .195, COBALT]].map(([x, y, r, col]) => { const p = front(f, x, y), nn = normalAt(f, p), h = new T.Group(); h.position.copy(p).addScaledVector(nn, .25); h.lookAt(h.position.clone().add(nn)); g.add(h); btn(h, r, col); for (const s of [-1, 1]) add(h, new T.CapsuleGeometry(.012, r * .72, 3, 6), M.matte('#ffe9c9'), [0, 0, .032], [0, 0, s * Math.PI / 4]); return h; });
  add(g, sph(.115), M.candy('#111118', { roughness: .1 }), [0, 1.05, 1.08]); add(g, tube([V(-.14, .9, .93), V(-.05, .86, 1), V(.04, .885, 1), V(.13, .87, .94)], .014, 30), M.matte('#3a1206'));
  }
  add(g, tube([V(.5, .62, .84), V(.8, .4, .95), V(1.05, .75, .8), V(1.0, 1.15, .75)], .011, 60, false, 6), M.matte(PINK)); add(g, new T.CylinderGeometry(.004, .017, .62, 8), steel, [1.0, 1.42, .75], [0, 0, .1]);
  return { g, update(t) { const b = Math.sin(t * 1.4); skin.scale.set(1 + b * .005, 1, 1 + b * .008); coat.scale.copy(skin.scale); inst.rotation.x = -Math.max(0, Math.sin(t * .8) - .8) * .25; ey.forEach((e, i) => { e.scale.y = 1 - wink(t, i * .05) * .8; }); own?.(t); } };
}

/* Мистер Футнот, автор: золотой конверт, глаза-застёжки, страница внутри */
function footnote(q, lite, face = 1) {
  const g = new T.Group(), b = new T.Group(); g.add(b); seed(61);
  const W = 1.72, H = 1.24, pillow = (z0, sgn, res = 70) => { const G = new T.PlaneGeometry(W, H, res, res), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = Math.abs(x / W * 2), v = Math.abs(y / H * 2), k = Math.pow(Math.max(0, (1 - u ** 5) * (1 - v ** 5)), .42), w = Math.sin(x * 21 + y * 6) * .006 * u ** 3 + Math.sin(y * 24 - x * 5) * .006 * v ** 3 + Math.sin(x * 4 + y * 7) * .008; p.setXYZ(i, x * (1 - .015 * v ** 4), y * (1 - .02 * u ** 4), sgn * (k * z0 + w * k)); } if (sgn < 0) { const ix = G.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } G.computeVertexNormals(); return G; };
  const grain = M.canvas(512, 512, (c) => { c.fillStyle = '#808080'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const v = 128 + rnd(26, -26); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(rnd(512), rnd(512), rnd(7, 1), 1.4); } }, false), gold = M.satin({ color: '#e2b45a', metalness: .68, roughness: .42, envMapIntensity: 1.3, bumpMap: grain, bumpScale: .5, side: T.DoubleSide });
  const box = new T.Group(); box.position.y = 1.02; b.add(box); const zz = (x, y) => .24 * Math.pow(Math.max(0, (1 - Math.abs(x / W * 2) ** 5) * (1 - Math.abs(y / H * 2) ** 5)), .42) + .008; add(box, pillow(.24, 1, 110), gold); add(box, pillow(.24, -1), gold);
  // печать розовым по углам: THE END ?
  const pt = M.canvas(1400, 1008, (c, w, h) => { c.fillStyle = PINK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 330px "Grenze Gotisch", Georgia, serif'; for (const [ch, x, y] of [['E', 170, 190], ['N', w - 180, 190], ['D', 180, h - 170], ['?', w - 170, h - 170]]) c.fillText(ch, x, y); });
  add(box, pillow(.246, 1), new T.MeshPhysicalMaterial({ map: pt, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 })).castShadow = false;
  // клапан и страница, которая из-под него торчит
  const flap = new T.Shape(); flap.moveTo(-W / 2 + .02, 0); flap.lineTo(-W / 2 + .1, -.36); flap.quadraticCurveTo(-W / 2 + .14, -.42, -W / 2 + .22, -.42); flap.lineTo(W / 2 - .22, -.42); flap.quadraticCurveTo(W / 2 - .14, -.42, W / 2 - .1, -.36); flap.lineTo(W / 2 - .02, 0);
  const pg = M.canvas(700, 420, (c) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 700, 420); c.fillStyle = '#222'; c.font = 'italic 42px Georgia, serif'; ['ACT FOUR. The last page.', '…and if she had opened the door,', 'she would have seen'].forEach((l, i) => c.fillText(l, 44, 70 + i * 62)); }), page = add(box, new T.PlaneGeometry(1.1, .66, 12, 4), new T.MeshStandardMaterial({ map: pg, side: T.DoubleSide, roughness: .9 }), [.1, .72, -.02], [-.05, 0, -.07]);
  const thread = M.matte('#0c0c10'); let ey = [], own = null; if (face > 1) own = FACE.footnote(box, zz, face, gold); else {
  // глаза: два диска на нитке
  const disc = r => { const G = new T.CylinderGeometry(r, r, .035, 48); G.rotateX(Math.PI / 2); return G; }; ey = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * .27, .13, .285); box.add(e); add(e, disc(.165), M.candy('#0c0c10', { roughness: .45, clearcoat: .4 })); const p = add(e, disc(.045), M.candy('#fff'), [0, 0, .016]); add(e, new T.TorusGeometry(.162, .009, 8, 48), M.matte('#2a2a30'), [0, 0, .02]); return [e, p, k]; });
  const loop = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283; loop.push(V(Math.sin(a) * .425, .13 + Math.sin(2 * a) * .13, .325)); } add(box, tube(loop, .009, 160, true, 6), thread);
  add(box, sph(.075), M.candy(PINK), [0, -.09, .3]); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) add(box, tube([V(k * .07, -.1 - i * .02, .3), V(k * .3, -.08 - i * .07, .36), V(k * .5, -.13 - i * .1, .3)], .005, 16, false, 5), thread); add(box, tube([V(-.1, -.24, .25), V(-.03, -.21, .27), V(.04, -.23, .27), V(.12, -.2, .25)], .01, 24), thread);
  }
  const ears = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * .66, .7, -.1); e.rotation.set(-.05, k * -.25, k * -.25); box.add(e); const G = sph(.34, 40, 24); add(e, G, gold, [0, .12, 0], [0, 0, 0], [1, 1, .18]); add(e, G, M.foil({ color: '#ff5ab4', pattern: 'lens', scale: 1.8 }), [0, .11, .035], [0, 0, 0], [.7, .7, .14]); return [e, k]; });
  const wire = M.matte('#0c0c10', { roughness: .4 }); for (const k of [-1, 1]) { add(g, tube([V(k * .36, .5, 0), V(k * .4, .28, .06), V(k * .36, .06, .02)], .02, 20), wire); add(g, sph(.12), M.candy(COBALT), [k * .38, .07, .09], [0, 0, 0], [1, .6, 1.6]); }
  const arms = [-1, 1].map(k => { const a = new T.Group(); a.position.set(k * .84, .95, .04); g.add(a); add(a, tube(k < 0 ? [V(0, 0, 0), V(-.26, -.16, .12), V(-.16, -.36, .3)] : [V(0, 0, 0), V(.26, .1, .1), V(.2, .42, .16)], .018, 24), wire); const e = k < 0 ? [-.16, -.36, .3] : [.2, .42, .16]; for (let i = -1; i <= 1; i++) add(a, new T.CapsuleGeometry(.016, .08, 3, 6), wire, [e[0] + i * .035, e[1] + (k > 0 ? .05 : -.03), e[2]], [0, 0, -i * .5]); return a; });
  add(arms[1], new T.CylinderGeometry(.022, .022, .5, 12), M.candy('#ffd21f'), [.2, .55, .18], [0, 0, .8]); add(arms[1], new T.ConeGeometry(.022, .07, 12), M.matte('#222'), [.4, .355, .18], [0, 0, Math.PI + .8]);
  const tail = add(g, tube([V(.3, .55, -.2), V(.9, .3, -.35), V(1.2, .55, -.3), V(1.05, .9, -.25), V(1.35, 1.1, -.3)], .012, 70, false, 6), thread);
  return { g, update(t) { b.rotation.z = Math.sin(t * .8) * .022; b.position.y = Math.abs(Math.sin(t * 1.6)) * .012; const sq = 1 + Math.sin(t * 1.5) * .02; box.scale.set(1, 1, sq); page.position.y = .7 + Math.sin(t * .6) * .035; ey.forEach(([e, p, k]) => { p.position.set(Math.sin(t * .7) * .05, Math.cos(t * .5) * .03, .016); e.scale.y = 1 - wink(t) * .92; }); ears.forEach(([e, k]) => { e.rotation.z = k * -.25 + Math.sin(t * 2.1 + k) * .03; }); arms[1].rotation.z = Math.sin(t * 2.4) * .07; tail.rotation.y = Math.sin(t) * .08; own?.(t); } };
}
export const CAST = { gloria, again, elsewhere, lumen, pins, footnote };
