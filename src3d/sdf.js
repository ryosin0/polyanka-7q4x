// Лепка: фигуры задаются формулами расстояния, плавно сливаются и превращаются в сетку.
import * as T from 'three';
export const ell = (x, y, z, a, b, c) => (px, py, pz) => { const dx = (px - x) / a, dy = (py - y) / b, dz = (pz - z) / c, k0 = Math.hypot(dx, dy, dz), k1 = Math.hypot(dx / a, dy / b, dz / c); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
export const cone = (a, r1, b, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz || 1e-9; return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / l2)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r1 + (r2 - r1) * t); }; };
export const sym = f => (x, y, z) => f(Math.abs(x), y, z);
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const blend = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) d = smin(d, fs[i](x, y, z), k); return d; };
export const chain = (pts, k = .03) => blend(k, ...pts.slice(1).map((p, i) => cone(pts[i].slice(0, 3), pts[i][3], p.slice(0, 3), p[3])));
const grad = (f, x, y, z, e = .004) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
// шаг от точки снаружи по направлению до поверхности
export const hit = (f, o, d, max = 6) => { let t = 0; for (let i = 0; i < 90 && t < max; i++) { const v = f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (v < .001) break; t += v * .85; } return [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]; };
export const front = (f, x, y, off = 0) => { const p = hit(f, [x, y, 3], [0, 0, -1]); p[2] += off; return new T.Vector3(...p); };
export const normalAt = (f, p) => new T.Vector3(...grad(f, p.x, p.y, p.z));
export function sculpt(f, min, max, n = 64) {
  const s = [0, 1, 2].map(i => max[i] - min[i]), h = Math.max(...s) / n, N = s.map(v => Math.ceil(v / h) + 1), [nx, ny, nz] = N, g = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  // сначала грубо, блоками 4×4×4: далеко от поверхности точный расчёт не нужен
  const B = 4, reach = h * B * 1.6; for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(min[0] + (i + 1.5) * h, min[1] + (j + 1.5) * h, min[2] + (k + 1.5) * h), far = Math.abs(c) > reach;
    for (let z = k; z < Math.min(k + B, nz); z++) for (let y = j; y < Math.min(j + B, ny); y++) for (let x = i; x < Math.min(i + B, nx); x++) g[at(x, y, z)] = far ? c : f(min[0] + x * h, min[1] + y * h, min[2] + z * h); }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], uv = [], idx = [];
  const E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let neg = 0; for (let c = 0; c < 8; c++) { v[c] = g[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))]; if (v[c] < 0) neg++; }
    if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t; m++; }
    x = min[0] + (i + x / m) * h; y = min[1] + (j + y / m) * h; z = min[2] + (k + z / m) * h;
    let q = grad(f, x, y, z); for (let r = 0; r < 2; r++) { const d = f(x, y, z); x -= q[0] * d * .8; y -= q[1] * d * .8; z -= q[2] * d * .8; } q = grad(f, x, y, z);
    id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(...q); uv.push(Math.atan2(x, z) / (2 * Math.PI) + .5, (y - min[1]) / s[1]);
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = g[at(i, j, k)] < 0;
    if (v !== g[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], v);
    if (v !== g[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], v);
    if (v !== g[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], v);
  }
  // проверка обхода: треугольники должны смотреть наружу
  { let v = 0; for (let t = 0; t < idx.length; t += Math.max(3, Math.floor(idx.length / 300) * 3)) { const P = i => new T.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), a = P(idx[t]), c = P(idx[t + 1]).sub(a).cross(P(idx[t + 2]).sub(a)), i = idx[t] * 3; v += Math.sign(c.x * nor[i] + c.y * nor[i + 1] + c.z * nor[i + 2]); } if (v < 0) for (let t = 0; t < idx.length; t += 3) [idx[t], idx[t + 1]] = [idx[t + 1], idx[t]]; }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(idx);
  return G;
}
