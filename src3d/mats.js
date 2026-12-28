// Материалы: фольга с радугой, матовое стекло, смола, тиснение, драже, мех.
import * as T from 'three';
export const time = { value: 0 };
let sd = 7; export const rnd = (a = 1, b = 0) => { sd = sd * 16807 % 2147483647; return b + (a - b) * sd / 2147483647; }; export const seed = n => { sd = n; };
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+3.1)*.27+vn(p*4.1+9.2)*.15;}
vec3 spec(float t){t=fract(t);vec3 c=vec3(.5)+.5*cos(6.28318*(t+vec3(0.,.67,.34)));return c*c*(1.15);}`;
// p: координата узора; отдаёт угол решётки, фазу и яркость, как у настоящей голографической фольги
const PAT = {
  facet: `vec2 g=q*3.4,ci=floor(g);float md=9.;vec2 best=vec2(0.);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 c=ci+vec2(a,b),o=h22(c);float d=length(c+o-g);if(d<md){md=d;best=c;}}
    float s=h21(best);vec2 rel=g-best-h22(best);float sec=floor((atan(rel.y,rel.x)+3.1416)/1.05+s*5.);float r=h21(best+sec*3.7);ang=r*6.283;pha=r*2.+md*.5;amp=.35+1.5*pow(h21(best*1.7+sec),2.);`,
  water: `vec2 w=vec2(fbm(q*1.6+4.),fbm(q*1.6+17.));float f=fbm(q*1.5+w*3.2);ang=f*9.;pha=f*3.4+w.x;amp=.25+1.9*smoothstep(.3,.75,abs(sin(f*13.)));`,
  stella: `ang=0.;pha=0.;amp=.16;for(int k=0;k<3;k++){float sc=2.6+float(k)*2.3;vec2 g=q*sc+float(k)*7.3,ci=floor(g);vec2 o=.3+.4*h22(ci);vec2 r=fract(g)-o;float s=h21(ci+3.3);float a=atan(r.y,r.x)+s*6.;float pt=k==1?8.:5.;float rad=.27*(.55+.45*s)*(k==1?mix(.2,1.,pow(abs(cos(a*pt*.5)),7.)):mix(.45,1.,pow(abs(cos(a*pt*.5)),1.6)));if(length(r)<rad&&s>.25){ang=s*6.28;pha=s*4.+length(r);amp=1.6;}}`,
  confetti: `vec2 g=q*15.,ci=floor(g);vec2 o=.25+.5*h22(ci);float s=h21(ci+1.7);float d=length(fract(g)-o);ang=s*6.283;pha=s*3.;amp=.3+2.*step(d,.12+.26*s)*step(.35,s);`,
  lens: `vec2 g=q*2.2;g.x+=.5*mod(floor(g.y),2.);vec2 r=fract(g)-.5;float a=atan(r.y,r.x);ang=a;pha=length(r)*1.6;amp=.35+1.5*pow(abs(cos(a*2.+.8)),5.);`,
  line: `ang=1.1;pha=q.y*.35+q.x*.12;amp=.9;`
};
export function foil({ color = '#d6d9e0', pattern = 'facet', scale = 1, power = 1, rough = .24, uv = false, flat = false, metal = 1, side = T.FrontSide, map = null, bump = null, bumpScale = 1 } = {}) {
  const m = new T.MeshPhysicalMaterial({ color, metalness: metal, roughness: rough, flatShading: flat, side, map, bumpMap: bump, bumpScale, clearcoat: .5, clearcoatRoughness: .12, envMapIntensity: 1.15 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;varying vec3 vON;varying vec2 vOU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vON=normal;vOU=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;varying vec3 vON;varying vec2 vOU;' + NOISE)
      .replace('#include <opaque_fragment>', `{
        vec3 an=abs(vON);vec2 q=${uv ? 'vOU*4.' : '(an.z>=an.x&&an.z>=an.y?vOP.xy:an.x>an.y?vOP.zy+3.:vOP.xz+7.)'}*${scale.toFixed(3)};
        float ang=0.,pha=0.,amp=1.;${PAT[pattern]}
        vec3 V=normalize(vViewPosition),N=normalize(normal);
        vec3 X=normalize(cross(vec3(0.,1.,.13),N)),Y=cross(N,X),G=X*cos(ang)+Y*sin(ang);
        vec3 L1=normalize(vec3(-.5,.8,.6)),L2=normalize(vec3(.8,.15,.55));
        float d1=dot(V+L1,G),d2=dot(V+L2,G);
        vec3 rb=spec(d1*1.7+pha)*smoothstep(1.5,.1,abs(d1))+spec(d2*1.4+pha+.4)*.6*smoothstep(1.4,.1,abs(d2));
        float lum=dot(outgoingLight,vec3(.3,.5,.2));
        outgoingLight=mix(outgoingLight,outgoingLight*(.5+rb*1.5)+rb*amp*(.1+lum*.55),${power.toFixed(3)}*clamp(amp,.25,1.));
      }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => ['foil', pattern, scale, power, uv].join();
  return m;
}
export const glass = (o = {}) => new T.MeshPhysicalMaterial({ transmission: 1, thickness: .8, roughness: .03, ior: 1.45, color: '#ffffff', metalness: 0, envMapIntensity: 1.2, specularIntensity: 1, ...o });
export const candy = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: 1, clearcoatRoughness: .07, ...o });
export const satin = (o = {}) => new T.MeshPhysicalMaterial({ color: '#c39a52', metalness: .82, roughness: .4, clearcoat: .15, clearcoatRoughness: .5, ...o });
export const matte = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
export const canvas = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
// тиснёный словарь: определения из маминых тем
const DICT = [['WISH [verb]', '1. To want the past to be different.', '2. What you do after the last train.', 'WISH: a small door in a sentence. Behind it', 'everything happened the other way round.'],
  ['DISAPPEAR [verb]', '1. To stop being seen.', '2. Something nobody can do to you.', 'DISAPPEAR: it needs no help and no “was”.', 'It simply goes, and takes its coat with it.'],
  ['SHOULD HAVE [phrase]', '1. The right thing, too late.', '2. A favourite song of the wardrobe.', 'SHOULD HAVE: spoken quietly, usually at night,', 'usually to the ceiling.'],
  ['MUST HAVE [phrase]', '1. I did not see it, but I am sure.', '2. The lighting man’s way of thinking.', 'MUST HAVE: a torch pointed at yesterday.']];
export const emboss = (w = 2048, h = 1024) => canvas(w, h, (c) => {
  c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); const fs = 25; c.textBaseline = 'top'; let y = 14, k = 0;
  for (let col = 0; col < 4; col++) { y = 10 + col * 17 % 40; k = col; while (y < h) { for (const [i, l] of DICT[k % 4].entries()) { c.font = `${i ? 400 : 700} ${i ? fs : fs * 1.12}px Georgia, serif`; for (const [o, s] of [[2.5, '#4c4c4c'], [0, '#ffffff']]) { c.fillStyle = s; c.fillText(l, col * w / 4 + 14 + o + (i === 1 || i === 2 ? 20 : 0), y + o); } y += fs * 1.5; } y += fs * 1.1; k++; } }
  c.filter = 'blur(1.2px)'; c.drawImage(c.canvas, 0, 0);
}, false);
export function cross(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.roundRect(-s / 2, -s * 1.5, s, s, s * .14); c.fill(); } c.restore(); }
export const COBALT = '#1636d6', PINK = '#ff1f98';
// странные печатные лица
export function grin(c, x, y, s, v = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = c.strokeStyle = '#0b0b10'; c.lineWidth = .03; c.lineCap = 'round';
  for (const k of [-1, 1]) { c.save(); c.translate(k * .36, -.2 + (v === 1 ? k * .05 : 0)); c.rotate(k * (v === 2 ? -.25 : .18)); c.beginPath(); c.ellipse(0, 0, .24, v === 3 ? .1 : .16, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.arc(.04 * (v - 1.5), .02, v === 3 ? .09 : .12, 0, 7); c.fillStyle = '#0b0b10'; c.fill(); c.beginPath(); c.arc(-.03, -.04, .03, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.lineWidth = .06; c.arc(0, .06, .3, 3.7, 5.7); c.stroke(); c.lineWidth = .02; c.beginPath(); c.arc(0, -.03, .26, .5, 2.5); c.stroke(); c.restore(); }
  c.save(); c.translate(0, .38); c.rotate([.05, -.1, .14, 0][v]); c.fillStyle = '#0b0b10'; c.beginPath(); c.ellipse(0, 0, .5, .2, 0, 0, 7); c.fill(); c.clip(); c.fillStyle = '#fff';
  for (const r of [-1, 1]) for (let i = -4; i <= 4; i++) { c.beginPath(); c.roundRect(i * .115 - .05, r > 0 ? .02 : -.15, .1, .12, .03); c.fill(); } c.restore(); c.restore();
}
// глаз-протез: радужка с прожилками
export const eyeTex = (iris, dark = '#07070c', slit = 0) => canvas(1024, 512, (c, w, h) => {
  c.fillStyle = '#f6f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(205,60,70,.28)'; for (let i = 0; i < 40; i++) { const a = rnd(6.28), x = w / 4, y = h / 2; c.lineWidth = rnd(2, .6); c.beginPath(); c.moveTo(x + Math.cos(a) * 200, y + Math.sin(a) * 200); c.quadraticCurveTo(x + Math.cos(a + .1) * 160, y + Math.sin(a - .1) * 160, x + Math.cos(a + .06) * 118, y + Math.sin(a + .06) * 118); c.stroke(); }
  const x = w / 4, y = h / 2, g = c.createRadialGradient(x, y, 20, x, y, 92); g.addColorStop(0, '#fff3b8'); g.addColorStop(.5, iris); g.addColorStop(1, dark); c.fillStyle = g; c.beginPath(); c.arc(x, y, 92, 0, 7); c.fill();
  for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; c.strokeStyle = i % 2 ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.25)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36); c.lineTo(x + Math.cos(a) * rnd(88, 66), y + Math.sin(a) * rnd(88, 66)); c.stroke(); }
  c.fillStyle = '#050508'; c.beginPath(); c.ellipse(x, y, slit ? 60 : 42, slit ? 17 : 42, 0, 0, 7); c.fill();
});
// мех: много тонких оболочек, на каждой остаются только «волоски»
export function fur(geo, { color = '#f07a1c', tip = '#ffd9a0', len = .16, n = 26, dens = 62, belly = null } = {}) {
  const g = new T.InstancedBufferGeometry(); g.index = geo.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, geo.attributes[k]); g.instanceCount = n;
  g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i / (n - 1))), 1));
  const m = new T.MeshStandardMaterial({ color: '#fff', roughness: .85, envMapIntensity: .8 });
  m.onBeforeCompile = s => { s.uniforms.uT = time; s.uniforms.cA = { value: new T.Color(color) }; s.uniforms.cB = { value: new T.Color(tip) }; s.uniforms.cC = { value: new T.Color(belly || color) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS;varying float vS;varying vec3 vB;varying vec3 vNo;uniform float uT;').replace('#include <begin_vertex>', `vS=aS;vB=position;vNo=normal;vec3 comb=vec3(sin(position.y*9.+position.x*5.)*.35,-.75,-.3+sin(position.x*7.)*.3+sin(uT*1.4+position.y*4.)*.06);vec3 transformed=position+normal*aS*${len.toFixed(3)}+comb*aS*aS*${(len * .75).toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS;varying vec3 vB;varying vec3 vNo;uniform vec3 cA,cB,cC;' + NOISE + 'float h31(vec3 p){return h21(p.xy+p.z*17.13);}')
      .replace('#include <map_fragment>', `vec3 c0=vB*${dens.toFixed(1)};vec3 ci=floor(c0);float hs=h31(ci);float dd=length(fract(c0)-.5);if(vS>.02&&(dd>.62*(1.05-vS)||hs<vS*.92))discard;
        float st=smoothstep(.35,.6,sin(vB.y*15.+sin(vB.x*6.+vB.z*3.)*1.3+vB.z*5.)*.5+.5);vec3 bs=mix(cA,cA*vec3(.62,.36,.25),st*.55);bs=mix(bs,cC,smoothstep(.45,.95,vNo.z)*smoothstep(1.,.45,vB.y));
        diffuseColor.rgb=mix(bs*(.32+.68*vS),cB,vS*vS*.55)*(.8+.4*hs);`); };
  m.customProgramCacheKey = () => 'fur' + len + dens; const me = new T.Mesh(g, m); me.frustumCulled = false; return me;
}
export const RAINBOW = canvas(256, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y / h, col = new T.Color().setHSL((.98 - t * .8 + 1) % 1, 1, .55), e = Math.sin(Math.PI * t) ** .7 * (1 - x / w) ** 1.2 * Math.min(1, x / w * 30), i = (y * w + x) * 4; im.data.set([col.r * 255 * e, col.g * 255 * e, col.b * 255 * e, 255], i); } c.putImageData(im, 0, 0); });
export const glow = (map, op = 1) => new T.MeshBasicMaterial({ map, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
