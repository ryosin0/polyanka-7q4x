// Лица не из мультика: предметы вместо лиц.
import * as T from 'three';
import { ell, cone, sym, blend, sculpt, front, normalAt } from './sdf.js';
import * as M from './mats.js';
const V = (x, y, z) => new T.Vector3(x, y, z), { rnd, COBALT, PINK } = M;
const put = (g, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1) => { const m = new T.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const tube = (p, r, n = 60, c = false) => new T.TubeGeometry(new T.CatmullRomCurve3(p, c), n, r, 8, c), sph = (r, a = 32, b = 24) => new T.SphereGeometry(r, a, b);
const blink = (t, o = 0) => { const k = (t + o) % 5.7; return k < .2 ? Math.sin(k / .2 * Math.PI) : 0; };

const paper = map => new T.MeshPhysicalMaterial({ map, alphaTest: .5, roughness: .75, side: T.DoubleSide, clearcoat: .15 });
// наклейка повторяет рельеф тела
function stick(g, zf, map, x, y, w, h, rot = 0, off = .03) {
  const G = new T.PlaneGeometry(w, h, 26, 18), p = G.attributes.position, c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), X = x + u * c - v * s, Y = y + u * s + v * c, curl = .05 * Math.max(0, Math.hypot(u / w, v / h) - .42) * 4; p.setXYZ(i, X, Y, zf(X, Y) + off + curl); } G.computeVertexNormals(); return put(g, G, paper(map));
}
const zOf = f => (x, y) => { const z = front(f, x, y).z; return z < -1.5 ? 0 : z; };
/* ---------- набор 2: предметы ---------- */
// гипсовая голова с опущенными веками
let MASK; const plaster = () => MASK || (MASK = (() => {
  const add = blend(.075, ell(0, -.02, 0, .345, .5, .2), ell(0, .2, .07, .27, .2, .15), sym(ell(.13, .125, .165, .115, .028, .05)), sym(ell(.18, -.09, .09, .1, .13, .1)), ell(0, -.37, .115, .1, .085, .09)), fine = blend(.028, cone([0, .13, .17], .026, [0, -.055, .275], .04), sym(ell(.04, -.07, .235, .026, .024, .036)));
  const sock = sym(ell(.13, .062, .245, .085, .056, .085)), lids = sym(ell(.13, .052, .148, .078, .044, .052)), lipU = sym(ell(.034, -.182, .205, .056, .02, .036)), lipL = ell(0, -.222, .2, .066, .026, .036), cut = ell(0, -.2015, .245, .1, .006, .04);
  const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; }, smin = (a, b, k) => -smax(-a, -b, k);
  const f = (x, y, z) => { let d = add(x, y, z); d = smax(d, -sock(x, y, z), .05); d = smin(d, fine(x, y, z), .05); d = smin(d, lids(x, y, z), .012); d = smin(d, Math.min(lipU(x, y, z), lipL(x, y, z)), .022); return smax(d, -cut(x, y, z), .008); };
  // помада двадцатых: рисунок у́же настоящих губ, сверху две острые дуги «бантиком», снизу маленькая полная капля
  const bow = (x, y) => { const X = Math.abs(x), k = Math.min(1, X / .062), top = -.166 + .021 * Math.exp(-(((X - .021) / .0165) ** 2)) - .034 * k ** 2.2, low = -.2 - .044 * Math.sqrt(Math.max(0, 1 - (X / .05) ** 2)); return Math.max(y - top, (X < .05 ? low : -.2) - y, X - .062); };
  const lips = (x, y, z) => Math.max(f(x, y, z) - .0065, bow(x, y) * .8, .12 - z);
  return [sculpt(f, [-.4, -.56, -.24], [.4, .52, .36], 118), sculpt(lips, [-.08, -.26, .12], [.08, -.13, .28], 84)];
})());
const porcelain = () => new T.MeshStandardMaterial({ color: '#efe8dc', roughness: 1, envMapIntensity: .6 });

export const FACE = {
  gloria(g, f, set) {
    const h = new T.Group(); h.position.set(0, 1.34, .63); h.scale.setScalar(1.12); h.rotation.set(-.06, 0, .05); g.add(h); const [face, lips] = plaster(); put(h, face, porcelain()); put(h, lips, M.matte('#5c0a1e', { roughness: .62 }));
    return t => { h.position.y = 1.34 + Math.sin(t * .7) * .018; h.rotation.y = Math.sin(t * .33) * .16; h.rotation.z = .05 + Math.sin(t * .5) * .025; };
  },
  again(g, f, set) {
    // вместо лица динамик, в середине острый хромовый клюв
    const h = new T.Group(); h.position.set(0, 1.72, .56); h.rotation.x = .04; g.add(h); put(h, new T.CylinderGeometry(.43, .3, .42, 48, 1, true), M.foil({ color: '#c9ccd8', pattern: 'facet', scale: 2.2, side: T.DoubleSide }), [0, 0, -.17], [Math.PI / 2, 0, 0]); const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(new T.Vector2(.07 + k * .27, -.1 + k ** 1.6 * .1)); } const cone1 = put(h, new T.LatheGeometry(pts, 64), M.matte('#17171f', { roughness: .85, side: T.DoubleSide }), [0, 0, .06], [Math.PI / 2, 0, 0]);
    const rub = put(h, new T.TorusGeometry(.36, .042, 14, 64), M.candy('#0c0c12', { roughness: .5 }), [0, 0, .06]); put(h, new T.TorusGeometry(.42, .03, 12, 64), M.foil({ color: '#dfe2ee', pattern: 'lens', scale: 2.4 }), [0, 0, .045]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; put(h, sph(.017, 12, 8), M.satin({ color: '#ffc23d' }), [Math.cos(a) * .42, Math.sin(a) * .42, .08]); } for (const r of [.15, .21, .27]) put(cone1, new T.TorusGeometry(r, .005, 6, 60), M.matte('#33333f'), [0, -.096 + ((r - .07) / .27) ** 1.6 * .1 + .004, 0], [Math.PI / 2, 0, 0]);
    const chrome = M.satin({ color: '#ffcf4a', roughness: .16, metalness: .9, flatShading: true }), bk = (r, l) => { const c = new T.ConeGeometry(r, l, 4); c.rotateY(Math.PI / 4); c.scale(1, 1, .75); c.translate(0, l * .38, 0); return c; }, up = put(h, bk(.15, .46), chrome, [0, .05, .02], [Math.PI / 2 + .62, 0, 0]), lo = put(h, bk(.1, .3), chrome, [0, -.07, .02], [Math.PI / 2 + .5, 0, 0]);
    return t => { const b = Math.max(0, Math.sin(t * 5.2)) * (Math.sin(t * .8) > .1 ? 1 : 0), v = b * Math.sin(t * 60) * .012; cone1.position.z = .06 + v; rub.scale.setScalar(1 + v * .5); up.rotation.x = Math.PI / 2 + .62 - b * .14; lo.rotation.x = Math.PI / 2 + .5 + b * .4; };
  },
  elsewhere(g, f, set) {
    // расколотая жеода: камень снаружи, полосы агата по краю, внутри кристаллы
    const rock = M.matte('#3b3644', { roughness: 1, flatShading: true }), agate = M.canvas(512, 512, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512); const cs = ['#efe6f5', '#5a2a8c', '#f7c6e4', '#2a1a5e', '#ffffff', '#c23a9a', '#efe6f5', '#7a4ac0', '#1c1040']; cs.forEach((q, i) => { c.fillStyle = q; c.beginPath(); for (let k = 0; k <= 90; k++) { const a = k / 90 * 6.283, r = 250 - i * 17 + Math.sin(a * 5 + i * .4) * 7 + Math.sin(a * 11 + i) * 4; c[k ? 'lineTo' : 'moveTo'](256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } c.fill(); }); });
    const E = [1, -1].map(k => { const p = new T.Group(); p.position.set(.88, 1.42, k * .3); g.add(p); const s = new T.Group(); p.add(s); const sg = new T.IcosahedronGeometry(.225, 4), q = sg.attributes.position; for (let i = 0; i < q.count; i++) { const v = V(q.getX(i), q.getY(i), q.getZ(i)), n = 1 + Math.sin(v.x * 40 + v.y * 23) * .025 + Math.sin(v.z * 51 - v.y * 37) * .025; q.setXYZ(i, v.x * n, v.y * n, Math.min(v.z * n, .1)); } sg.computeVertexNormals(); put(s, sg, rock); put(s, new T.CircleGeometry(.2, 60), new T.MeshPhysicalMaterial({ map: agate, roughness: .12, clearcoat: 1 }), [0, 0, .104]);
      const xt = new T.MeshPhysicalMaterial({ color: '#6a16c4', roughness: .08, metalness: .2, flatShading: true, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.7, emissive: '#7a1fd0', emissiveIntensity: .45 }), xw = xt.clone(); xw.color.set('#e0218a'); xw.emissive.set('#ff3aa8'); for (let i = 0; i < 26; i++) { const r = Math.sqrt(i / 26) * .115, a = i * 2.4, l = .15 - r * .6 + (i * 7 % 5) * .008, m = put(s, new T.CylinderGeometry(0, .024, l, 6), i % 4 ? xt : xw, [Math.cos(a) * r, Math.sin(a) * r, .1 + l * .42], [Math.PI / 2 - Math.sin(a) * r * 4, 0, -Math.cos(a) * r * 4]); m.castShadow = false; } return [s, k, xt]; });
    return t => E.forEach(([s, k, xt]) => { const q = Math.round(Math.sin(t * (k > 0 ? .7 : .95) + k) * 2.2) / 2.2; s.rotation.y += ((k > 0 ? .25 : 2.9) + q * .5 - s.rotation.y) * .06; s.rotation.x += (Math.sin(t * .5 + k * 2) * .25 - s.rotation.x) * .05; xt.emissiveIntensity = .4 + Math.sin(t * 1.6 + k) * .25; });
  },
  lumen(g, f, set) {
    // звездонос: лучи-щупальца вместо лица, глаза только названы словами
    const h = new T.Group(); h.position.set(0, 1.17, 1.07); g.add(h); const flesh = new T.MeshPhysicalMaterial({ color: '#ff5f9e', roughness: .28, clearcoat: 1, clearcoatRoughness: .1, sheen: .5, iridescence: .7, iridescenceIOR: 1.5 }), rays = []; put(h, sph(.13), flesh, [0, 0, .02], [0, 0, 0], [1, 1, .6]);
    const ray = new T.CapsuleGeometry(.034, .26, 8, 14); ray.translate(0, .19, 0); { const p = ray.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - .55 * Math.max(0, y - .05) / .32; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k + y * y * .9); } ray.computeVertexNormals(); }
    for (let i = 0; i < 22; i++) { const s = i % 2, a = (i + .5) / 22 * 6.283, r = new T.Group(); r.rotation.z = a; r.position.z = s * .035; h.add(r); const m = put(r, ray, flesh, [0, .055, 0], [0, 0, 0], [1, s ? .78 : 1.02, 1]); rays.push([m, i]); } for (const k of [-1, 1]) put(h, sph(.026, 12, 8), M.matte('#3a0018'), [k * .045, -.01, .09]);
    const word = (txt, x, y, r) => { const m = stick(g, zOf(f), M.canvas(420, 190, c => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 420, 190); c.fillStyle = '#11174a'; c.font = 'italic 700 150px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 210, 84); }), x, y, .34, .154, r, .02); m.castShadow = false; return m; }; word('eye', -.33, 1.46, .1); word('eye', .31, 1.5, -.06);
    return t => { rays.forEach(([m, i]) => { m.rotation.x = Math.sin(t * 2.4 + i * 1.9) * .2 + Math.sin(t * 7 + i) * .05 * (Math.sin(t * .7) > .3 ? 1 : 0); m.rotation.z = Math.sin(t * 1.7 + i * 2.3) * .08; }); h.rotation.z = Math.sin(t * .4) * .1; };
  },
  pins(g, f, set) {
    // молния через всё лицо, под ней блестящая подкладка
    const N = 46, P = [], top = 1.72, bot = .9; for (let i = 0; i <= N; i++) { const k = i / N, y = top + (bot - top) * k, x = .06 * Math.sin(k * 5), p = front(f, x, y), n = normalAt(f, p); P.push({ p: p.addScaledVector(n, .13), n, w: .23 * Math.max(0, 1 - k / .62) ** .8 + .016 }); }
    const strip = (a, b, dz = 0) => { const v = [], ix = [], uv = []; P.forEach(({ p, n, w }, i) => { const sa = a(w), sb = b(w); v.push(p.x + sa, p.y + n.y * dz, p.z + dz - Math.abs(sa) * .35, p.x + sb, p.y + n.y * dz, p.z + dz - Math.abs(sb) * .35); uv.push(0, i / 8, 1, i / 8); if (i < N) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals(); return G; };
    put(g, strip(w => -w, w => w, -.035), M.foil({ color: '#ff3aa8', pattern: 'stella', scale: 3.2, side: T.DoubleSide })); const tape = M.matte('#101018', { side: T.DoubleSide, roughness: .9 }); put(g, strip(w => -w - .075, w => -w - .004), tape); put(g, strip(w => w + .004, w => w + .075), tape);
    const tooth = new T.BoxGeometry(.036, .012, .022), brass = M.satin({ color: '#ffc23d', roughness: .22 }); { const im = new T.InstancedMesh(tooth, brass, P.length * 2), mx = new T.Matrix4(); P.forEach(({ p, w }, i) => [-1, 1].forEach((k, j) => im.setMatrixAt(i * 2 + j, mx.makeTranslation(p.x + k * w, p.y + (k > 0 ? .009 : 0), p.z - w * .35 + .008)))); g.add(im); }
    const s = P[Math.round(N * .63)], sl = new T.Group(); sl.position.copy(s.p); sl.position.z += .03; g.add(sl); put(sl, new T.CapsuleGeometry(.045, .05, 6, 14), brass, [0, 0, 0], [0, 0, 0], [1, 1, .5]); const pull = new T.Group(); pull.position.set(0, -.02, .025); sl.add(pull); put(pull, new T.TorusGeometry(.035, .008, 8, 24), brass, [0, -.03, 0]); put(pull, new T.CapsuleGeometry(.026, .13, 6, 12), M.candy(COBALT), [0, -.15, .005], [0, 0, 0], [1, 1, .4]);
    // две чёрные булавочные головки, посаженные слишком далеко друг от друга
    for (const [x, y, r] of [[-.42, 1.33, .047], [.43, 1.36, .047]]) { const p = front(f, x, y), n = normalAt(f, p); put(g, sph(r, 20, 16), M.candy('#050508', { roughness: .08 }), p.addScaledVector(n, .17).toArray()); }
    return t => { pull.rotation.z = Math.sin(t * 1.9) * .22; pull.rotation.x = -.1 + Math.sin(t * 1.3) * .06; };
  },
  // конверт: z(x, y) приходит формулой, окно вырезается в самом конверте
  footnote(box, z, set, gold) {
    // глаз нарисован карандашом прямо на конверте: две линии и зрачок, всё плоское, двигается только рисунок
    const CW = 640, CH = 400, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const c = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    const w = .98, h = w * CH / CW, G = new T.PlaneGeometry(w, h, 40, 26), p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, z(p.getX(i), p.getY(i) + .19) + .02); G.computeVertexNormals();
    const pm = put(box, G, new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), [0, .19, 0]); pm.castShadow = false;
    const hs = n => { const q = Math.sin(n * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
    // штрих: несколько тонких неровных проводок по одной линии, с зерном
    const stroke = (pt, sd, wd) => { for (let k = 0; k < 5; k++) { c.beginPath(); for (let i = 0; i <= 44; i++) { const u = i / 44, [x, y] = pt(u), X = x + (hs(sd + k * 31) - .5) * wd + Math.sin(u * 9 + k * 2 + sd) * 1.3, Y = y + (hs(sd + k * 17) - .5) * wd + Math.sin(u * 13 + k * 3 + sd) * 1.3; c[i ? 'lineTo' : 'moveTo'](X, Y); } c.lineWidth = 2.6 + hs(sd + k) * 2.6; c.globalAlpha = .5; c.stroke(); } c.globalAlpha = 1; };
    const L = [52, 232], Rr = [590, 206], bz = (a, b, d, e) => u => { const v = 1 - u; return [0, 1].map(n => v ** 3 * a[n] + 3 * v * v * u * b[n] + 3 * v * u * u * d[n] + u ** 3 * e[n]); };
    let last = -1; const draw = (px, py, bl, sd) => { c.clearRect(0, 0, CW, CH); c.strokeStyle = c.fillStyle = '#241c1a'; c.lineCap = c.lineJoin = 'round';
      const lo = bz([40, 226], [190, 344], [430, 352], [600, 200]), dn = (a, b) => a + (b - a) * bl, up = bz(L, [170, dn(20, 322)], [420, dn(6, 330)], Rr);
      c.save(); c.beginPath(); for (let i = 0; i <= 40; i++) { const q = up(i / 40); c[i ? 'lineTo' : 'moveTo'](...q); } for (let i = 40; i >= 0; i--) c.lineTo(...lo(i / 40)); c.closePath(); c.clip();
      const x = 318 + px * 118, y = 196 + py * 46, r = 62; c.globalAlpha = .82; c.beginPath(); c.arc(x, y, r - 5, 0, 7); c.fill(); c.globalAlpha = .55; c.lineWidth = 3.2; for (let i = 0; i < 26; i++) { const k = (i / 25 - .5) * 2 * r, q = Math.sqrt(Math.max(0, r * r - k * k)) + hs(sd + i) * 7; c.beginPath(); c.moveTo(x + k * .8 - q * .6, y + k * .6 + q * .8); c.lineTo(x + k * .8 + q * .6, y + k * .6 - q * .8); c.stroke(); } c.restore();
      stroke(up, sd, 6); stroke(lo, sd + 5, 5);
      // зерно: бумага проступает сквозь грифель
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { c.globalAlpha = .55; c.fillRect(hs(i + 3) * CW, hs(i * 1.7 + 9) * CH, 1 + hs(i) * 2.4, 1.2); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; tx.needsUpdate = true; };
    // застёжка на нитке
    const ds = r => { const d = new T.CylinderGeometry(r, r, .03, 40); d.rotateX(Math.PI / 2); return d; }; for (const y of [-.2, -.45]) { put(box, ds(.075), M.candy('#0c0c10', { roughness: .45, clearcoat: .4 }), [0, y, z(0, y) + .02]); put(box, ds(.014), brassy(), [0, y, z(0, y) + .037]); } const l = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; l.push(V(Math.sin(a) * .045, -.325 + Math.cos(a) * .165, z(0, -.32) + .035)); } put(box, tube(l, .006, 120, true), M.matte('#0c0c10'));
    let gx = 0, gy = 0; return t => { const f = Math.floor(t * 12); if (f === last) return; last = f; // двенадцать рисунков в секунду, как в старой мультипликации
      const sx = Math.floor(t / 1.7), tx0 = (hs(sx) - .5) * 2, ty0 = (hs(sx + 50) - .5) * 1.6; gx += (tx0 - gx) * .45; gy += (ty0 - gy) * .45; draw(gx, gy, blink(t), Math.floor(t * 4) % 3 * 7); };
  }
};
const brassy = () => M.satin({ color: '#ffc23d', roughness: .25 });
