// Anjing penyerang: 2D bergaya lembar standar, rangka sama dengan Stubbs supaya langkah dan tabrakannya dihitung dengan cara yang sama.
// Rangkanya tiga dimensi (maju, samping, atas) lalu diproyeksikan ke kartu, jadi bisa dilihat dari samping, depan, dan belakang tanpa gambar terpisah.
const INK = '#15110f', TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const line = (g, p, w, c = INK) => { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i++) g.lineTo(...p[i]); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const fs = (g, f, w = 9, c = INK) => { if (f) { g.fillStyle = f; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(); } };
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r, 0, TAU); };
const ik = (a, b, l1, l2, bend) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const k = Math.max(1, d / (l1 + l2 - .5)); l1 *= k; l2 *= k; const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)) * bend; return [a[0] + dx / d * q - dy / d * h, a[1] + dy / d * q + dx / d * h]; };
// [maju, atas] untuk empat sikap dasar: berdiri, duduk, berbaring, tegak dua kaki
const R = {
  C: [[70, 214], [34, 214], [66, 80], [30, 322]], H: [[-82, 212], [-46, 92], [-86, 74], [-34, 150]], K: [[140, 356], [62, 372], [158, 116], [58, 476]],
  fp: [[82, 0], [70, 0], [176, 0], [118, 300]], hp: [[-100, 0], [16, 0], [-6, 0], [-62, 0]], rH: [[66], [84], [74], [72]], rC: [[73], [75], [72], [72]],
};
export const SIKAP = (d, b, t) => { const w = [Math.max(0, 1 - d - b - t), d, b, t], s = w[0] + w[1] + w[2] + w[3]; return Object.fromEntries(Object.entries(R).map(([k, v]) => [k, v[0].map((_, i) => v.reduce((a, q, j) => a + q[i] * w[j], 0) / s)])); };
export const KEPALA = { rx: 114, ry: 100 };
/** p: {tr,c (arah badan), th,ch (arah kepala), sk, S (rangka), paws:[[x,y]x4: depan kiri, depan kanan, belakang kiri, belakang kanan], K:[x,y], e, telinga, ekor, kibas, lidah, blink, tua, anak, salju, basah, kalung} */
export function drawDog(g, p) {
  const { tr, c, S } = p, W = p.tua ? '#f1ebe0' : '#6b625c', far = p.tua ? '#cfc7ba' : '#4a433f', krem = p.tua ? '#dccdb4' : '#b98a5e', X = (f, l = 0) => f * tr + l * c, C = [X(S.C[0]), -S.C[1] + p.by], H = [X(S.H[0]), -S.H[1] + p.by], K = p.K, rc = S.rC[0], rh = S.rH[0]; g.save(); g.scale(p.sk, p.sk);
  if (p.hanya) { for (const i of [0, 1]) if (p.hanya.includes(i ? 'R' : 'L')) kakiDepan(g, p, i, C, W, 2); g.restore(); return; }
  const dekat = (i) => (i % 2 ? 1 : -1) * -tr >= 0 ? 1 : 0, urut = Math.abs(tr) < .25 ? [] : [0, 1].map((i) => dekat(i)); // sisi mana yang dekat kamera
  const depanBadan = c > 0, ekorBelakang = depanBadan;
  if (ekorBelakang) ekor(g, p, H, W, krem);
  // kaki jauh
  const jauhF = [0, 1].filter((i) => (urut.length ? !dekat(i) : !depanBadan)), jauhH = [2, 3].filter((i) => (urut.length ? !dekat(i - 2) : depanBadan && S.H[1] > 130));
  for (const i of jauhH) kakiBelakang(g, p, i, H, far, 0); for (const i of jauhF) kakiDepan(g, p, i, C, far, 0);
  const nearF = [0, 1].filter((i) => !jauhF.includes(i)), nearH = [2, 3].filter((i) => !jauhH.includes(i));
  // badan + kaki dekat menyatu: garis luar dulu, lalu isi
  const badan = (w, f) => { const d = [C[0] - H[0], C[1] - H[1]], L = Math.hypot(...d) || 1, n = [-d[1] / L, d[0] / L]; g.beginPath(); g.moveTo(H[0] + n[0] * rh, H[1] + n[1] * rh); g.quadraticCurveTo((H[0] + C[0]) / 2 + n[0] * (rh + rc) * .47, (H[1] + C[1]) / 2 + n[1] * (rh + rc) * .47, C[0] + n[0] * rc, C[1] + n[1] * rc); g.arc(C[0], C[1], rc, Math.atan2(n[1], n[0]), Math.atan2(-n[1], -n[0]), true); g.quadraticCurveTo((H[0] + C[0]) / 2 - n[0] * (rh + rc) * .47, (H[1] + C[1]) / 2 - n[1] * (rh + rc) * .47, H[0] - n[0] * rh, H[1] - n[1] * rh); g.arc(H[0], H[1], rh, Math.atan2(-n[1], -n[0]), Math.atan2(n[1], n[0]), true); g.closePath(); fs(g, f, w); };
  const leher = (w, f) => { line(g, [[C[0], C[1] - 18], [mix(C[0], K[0], .8), mix(C[1], K[1], .8)]], 108 + w, f); };
  badan(20, INK); leher(20, INK); for (const i of nearH) kakiBelakang(g, p, i, H, W, 1); for (const i of nearF) kakiDepan(g, p, i, C, W, 1); badan(0, W); leher(0, W); for (const i of nearH) kakiBelakang(g, p, i, H, W, 2); for (const i of nearF) kakiDepan(g, p, i, C, W, 2);
  // bulu dan bayangan badan
  g.save(); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, Math.min(C[1], H[1]) - 70, 0, 0); q.addColorStop(0, 'rgba(255,240,214,.35)'); q.addColorStop(.35, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(70,80,130,.34)'); g.fillStyle = q; g.fillRect(-460, -700, 920, 720); const q2 = g.createRadialGradient(C[0] - 20, C[1] - 10, 20, C[0], C[1], 130); q2.addColorStop(0, 'rgba(255,255,255,.55)'); q2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q2; g.fillRect(-460, -700, 920, 720); g.restore();
  const helai = (x, y, a, l = 17) => line(g, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 4.5, '#b9b0a6'); if (depanBadan || Math.abs(tr) > .3) for (let i = 0; i < 5; i++) helai(C[0] + (i - 2) * 19 + tr * 22, C[1] + 4 + (i % 2) * 20, 1.57 + (i - 2) * .16); for (let i = 0; i < 4; i++) helai(mix(H[0], C[0], .1 + i * .18), mix(H[1], C[1], .1 + i * .18) - rh * .45 + (i % 2) * 14, .5 * Math.sign(tr || 1) + (tr < 0 ? 3.14 : 0) + .2);
  if (S.H[1] < 130 && Math.abs(tr) > .3) { g.beginPath(); g.arc(H[0] + 4 * tr, H[1] + 6, rh * .74, tr > 0 ? -2.3 : -.84, tr > 0 ? .15 : 3.0, tr < 0); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  // kalung / tali badan
  { const x0 = mix(C[0], K[0], .42), y0 = mix(C[1], K[1], .42), a = Math.atan2(K[1] - C[1], K[0] - C[0]) + Math.PI / 2, w = 66; if (p.kalung !== 'tidak') { g.save(); g.translate(x0, y0); g.rotate(a); g.beginPath(); g.moveTo(-w, -8); g.quadraticCurveTo(0, 16 * (depanBadan ? 1 : -.4), w, -8); g.lineTo(w, 12); g.quadraticCurveTo(0, 38 * (depanBadan ? 1 : .2), -w, 12); g.closePath(); fs(g, p.kalung === 'kulit' ? '#7a4a26' : '#c8202b', 7); g.restore(); if (c > -.25) { ell(g, x0 + tr * 34 + 0, y0 + 26, 12, 13); fs(g, '#f0b429', 6); } } if (p.kalung === 'kulit') { line(g, [[C[0] - 60 * tr - 34, C[1] - 54], [C[0] - 10 * tr, C[1] + rc - 6]], 21); line(g, [[C[0] - 60 * tr - 34, C[1] - 54], [C[0] - 10 * tr, C[1] + rc - 6]], 10, '#8a5a30'); } }
  if (!ekorBelakang) ekor(g, p, H, W, krem);
  if (p.salju > .05 && Math.abs(tr) > .55) { g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const u = i / 5; ell(g, mix(H[0], C[0], u), mix(H[1], C[1], u) - mix(rh, rc, u) * .88, 30, 15 * p.salju); fs(g, '#ffffff', 5, '#a9bfd8'); } }
  kepala(g, p, W, krem); g.restore();
}
function kakiDepan(g, p, i, C, W, m) { const q = p.paws[i], l = i ? 1 : -1, a = [C[0] + l * p.c * 30 + 6 * p.tr, C[1] + 26], b = [q[0], q[1] - 16], k = ik(a, b, 78, 84, p.tr > 0 ? 1 : -1); k[1] = Math.min(k[1], -20 + Math.min(0, p.by)); const P = [a, k, b], w = 42; if (m < 2) { line(g, P, w + 18); tapak(g, q, p.tr, INK, 9); } if (m !== 1) { line(g, P, w, W); tapak(g, q, p.tr, W, 0, 1); } }
function kakiBelakang(g, p, i, H, W, m) { const q = p.paws[i], l = i % 2 ? 1 : -1, sit = p.S.H[1] < 130, a = [H[0] + l * p.c * 34 - 4 * p.tr, H[1] + 14], hk = sit ? [q[0] - 46 * p.tr, q[1] - 20] : [q[0] - 22 * p.tr, q[1] - 62], k = sit ? hk : ik(a, hk, 74, 74, p.tr > 0 ? -1 : 1), P = sit ? [hk, [q[0], q[1] - 16]] : [a, k, hk, [q[0], q[1] - 16]], w = 42; if (m < 2) { if (!sit) line(g, [a, k], 92); line(g, P, w + 18); tapak(g, q, p.tr, INK, 9); } if (m !== 1) { if (!sit) line(g, [a, k], 74, W); line(g, P, w, W); tapak(g, q, p.tr, W, 0, 1); } }
function tapak(g, q, tr, f, o, jari) { const x = q[0] + tr * 12, y = q[1] - 15; ell(g, x, y, 33 + o, 17 + o); g.fillStyle = f; g.fill(); if (jari) for (const k of [-1, 1]) line(g, [[x + tr * 14 + k * 8, y + 2], [x + tr * 16 + k * 8, y + 13]], 4.5); }
function ekor(g, p, H, W, krem) {
  const { tr, c } = p, u = cl(p.ekor), kb = p.kb * 26, sx = Math.sign(tr || 1) * Math.max(.42, Math.abs(tr)), T = []; const b = [-p.S.rH[0] * .72, p.S.H[1] < 130 && p.S.H[1] > 84 ? 6 : 30];
  for (let i = 0; i <= 12; i++) { const s = i / 12, a = mix(2.6, -2.5, s), cx = -8, cy = 74, r = mix(56, 30, s), up = [cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r], dn = [-34 - 46 * Math.sin(s * 1.5), -20 - s * 96]; const x = mix(dn[0], up[0], u), y = mix(dn[1], up[1], u); T.push([H[0] + (b[0] + x) * sx + kb * s * (1.3 - .4 * Math.abs(tr)), H[1] - Math.max(-(p.S.H[1] - 20), b[1] + y)]); }
  for (let i = 0; i < 12; i++) line(g, [T[i], T[i + 1]], mix(66, 40, i / 12)); for (let i = 0; i < 12; i++) line(g, [T[i], T[i + 1]], mix(48, 23, i / 12), i > 8 ? '#fff' : i > 4 ? krem : W);
}
function kepala(g, p, W, krem) {
  const [x, y] = p.K, t = p.th, at = Math.abs(t), bk = p.ch < -.28, e = p.e, { rx, ry } = KEPALA, E = p.telinga, kp = p.anak ? 1.12 : 1; g.save(); g.translate(x, y); g.rotate((p.miring || 0) * Math.PI / 180); g.scale(kp, kp);
  const kuping = (s) => { const v = cl(E[s < 0 ? 0 : 1], -.2, 1.15), bx = s * 68 + t * 14, a = [bx - s * 34, -78], b = [bx + s * 32, -46], tip = [mix(s * 158, s * 96, v) + t * 26, mix(-38, -178, v)], m = s * t > .3 ? .86 : 1; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(mix(a[0], tip[0], .5) - s * 10, mix(a[1], tip[1], .5) - 22 * (1 - v) - 8, tip[0] * m, tip[1]); g.quadraticCurveTo(mix(b[0], tip[0], .5) + s * 14, mix(b[1], tip[1], .55), ...b); g.closePath(); fs(g, bk ? krem : W, 11); if (!bk) { g.beginPath(); g.moveTo(mix(a[0], b[0], .3), -72); g.lineTo(mix(tip[0], bx, .22), mix(tip[1], -62, .22)); g.lineTo(mix(a[0], b[0], .78), -58); g.closePath(); fs(g, '#eeb7a0', 0); } };
  for (const s of [-1, 1]) kuping(s);
  const mx = t * 82, my = 36, bentuk = (o) => { ell(g, 0, 0, rx + o, ry + o); g.fill(); if (!bk) { ell(g, mx, my, 58 + o, 44 + o); g.fill(); } for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (rx - 14), 4); g.lineTo(s * (rx + 17 + o * .8), 34 + o * .3); g.lineTo(s * (rx - 6 + o * .4), 44 + o * .3); g.lineTo(s * (rx + 2 + o * .7), 66 + o * .6); g.lineTo(s * 52, 84); g.closePath(); g.fill(); } };
  g.fillStyle = INK; bentuk(11); g.fillStyle = W; bentuk(0); g.save(); ell(g, 0, 0, rx, ry); g.clip(); g.fillStyle = krem; g.globalAlpha = bk ? .75 : .62; g.beginPath(); g.moveTo(-130, -130); g.lineTo(130, -130); g.lineTo(130, -30); g.quadraticCurveTo(70 + t * 40, -58, 22 + t * 58, -42); g.quadraticCurveTo(t * 62, -6, -22 + t * 58, -42); g.quadraticCurveTo(-70 + t * 40, -58, -130, -30); g.fill(); g.globalAlpha = 1; const sh = g.createRadialGradient(-30, -34, 40, 0, 0, 132); sh.addColorStop(.6, 'rgba(120,120,165,0)'); sh.addColorStop(1, 'rgba(110,110,160,.42)'); g.fillStyle = sh; g.fillRect(-140, -140, 280, 280); g.restore();
  if (p.tua && !bk) { g.save(); ell(g, mx, my, 56, 42); g.clip(); g.fillStyle = 'rgba(160,155,150,.35)'; g.fillRect(-200, 0, 400, 100); g.restore(); }
  if (bk) { for (let i = -2; i < 3; i++) line(g, [[i * 24, -44 + Math.abs(i) * 6], [i * 26, -24 + Math.abs(i) * 6]], 4.5, '#b9a888'); g.restore(); return; }
  if (p.salju > .05) for (const [a, b, r] of [[-46, -92, 26], [0, -101, 34], [44, -93, 26]]) { ell(g, a, b, r, 15 * p.salju); fs(g, '#fff', 5, '#a9bfd8'); }
  // mata
  const ox = t * 56, ey = -16, sp = 47 * (1 - .22 * at); for (const s of [-1, 1]) {
    const kx = s * t > 0 ? 1 - .46 * at : 1, ex = ox + s * sp, op = Math.max(0, e.eye * (1 - p.blink)); g.save(); g.translate(ex, ey); g.scale(kx, 1);
    if (e.tawa > .5 || op < .16) { g.beginPath(); if (e.tawa > .5) { g.moveTo(-18, 6); g.quadraticCurveTo(0, -20, 18, 6); } else { g.moveTo(-18, 2); g.quadraticCurveTo(0, 13, 18, 2); } fs(g, null, 7.5); }
    else { const B = e.big; if (B > .05) { ell(g, 0, 0, 24 + 5 * B, 28 + 6 * B); fs(g, '#fff', 6); } const lx = cl(p.look || 0, -1, 1) * 7, ly = cl(p.lookY || 0, -1, 1) * 7, r = 1 - .18 * B; ell(g, lx, ly, 17 * r, 23 * r * op); fs(g, '#0d0b0b', 0); if (p.pantul) { g.save(); ell(g, lx, ly, 16 * r, 22 * r * op); g.clip(); p.pantul(g, lx, ly); g.restore(); } g.fillStyle = '#fff'; ell(g, lx - 6, ly - 9 * op, 6.5, 7.5 * op); g.fill(); ell(g, lx + 6, ly + 8 * op, 3.4, 4 * op); g.fill(); if (e.lid > .08) { g.fillStyle = W; g.fillRect(-32, -36, 64, 12 + 26 * e.lid); const y0 = -24 + 26 * e.lid; line(g, [[-s * 21, y0 + e.brow * 5], [s * 21, y0 - e.brow * 4]], 6.5); } }
    g.restore(); const by = ey - 41 - e.by * 12 - e.big * 7; g.beginPath(); g.moveTo(ex - s * 15 * kx, by + e.brow * 10); g.quadraticCurveTo(ex, by - 6, ex + s * 17 * kx, by - e.brow * 7); fs(g, null, 7.5, '#6b5638');
  }
  if (p.tears) for (const s of [-1, 1]) { const q = (p.tears + (s > 0 ? .5 : 0)) % 1; g.save(); g.translate(ox + s * sp, 12 + q * 58); g.globalAlpha = 1 - q * .7; g.beginPath(); g.moveTo(0, -13); g.quadraticCurveTo(11, 5, 0, 10); g.quadraticCurveTo(-11, 5, 0, -13); fs(g, '#7fd0f5', 4.5); g.restore(); }
  // moncong
  const nx = t * 104, ny = 14, o = Math.max(p.lidah || 0, e.gasp * .7); if (o > .08) { g.beginPath(); g.moveTo(nx * .92 - 26, 42); g.quadraticCurveTo(nx * .92, 48, nx * .92 + 26, 42); g.quadraticCurveTo(nx * .92 + 22, 46 + 40 * o, nx * .92, 48 + 42 * o); g.quadraticCurveTo(nx * .92 - 22, 46 + 40 * o, nx * .92 - 26, 42); fs(g, '#5a1420', 7); if (p.lidah > .1) { const d = 26 + 34 * p.lidah + 4 * Math.sin((p.f || 0) * .55); g.beginPath(); g.moveTo(nx * .92 - 14, 50); g.lineTo(nx * .92 - 15, 40 + d); g.quadraticCurveTo(nx * .92, 58 + d, nx * .92 + 15, 40 + d); g.lineTo(nx * .92 + 14, 50); g.closePath(); fs(g, '#f08a9a', 6); line(g, [[nx * .92, 54], [nx * .92, 40 + d]], 4, '#c9566a'); } }
  const cu = e.cur; g.beginPath(); g.moveTo(nx * .95 - 40, 38 - cu * 11); g.quadraticCurveTo(nx * .95 - 20, 50 + cu * 5, nx, 38); g.quadraticCurveTo(nx * .95 + 20, 50 + cu * 5, nx * .95 + 40 * (1 - Math.max(0, t) * .4), 38 - cu * 11); fs(g, null, 7); line(g, [[nx, 26], [nx, 38]], 7); g.beginPath(); g.moveTo(nx - 23, ny - 10); g.quadraticCurveTo(nx, ny - 20, nx + 23, ny - 10); g.quadraticCurveTo(nx + 17, ny + 13, nx, ny + 15); g.quadraticCurveTo(nx - 17, ny + 13, nx - 23, ny - 10); fs(g, '#16110f', 4); ell(g, nx - 7, ny - 7, 7, 3.6); fs(g, 'rgba(255,255,255,.75)', 0);
  g.restore();
}
/** dari keadaan sikap ke semua titik gambar. o: {tr,c,th,ch,duduk,baring,tegak,ky,by,sk,pawF:[4] geser maju dari posisi istirahat, pawU:[4] angkat} */
export function susun(o) {
  const S = SIKAP(cl(o.duduk || 0), cl(o.baring || 0), cl(o.tegak || 0)), { tr, c } = o, by = o.by || 0, F = o.pawF || [0, 0, 0, 0], U = o.pawU || [0, 0, 0, 0], X = (f, l) => f * tr + l * c;
  const paws = [0, 1, 2, 3].map((i) => { const l = i % 2 ? 1 : -1, r = i < 2 ? S.fp : S.hp, lat = i < 2 ? 32 : S.H[1] < 130 ? 62 : 40, near = (i % 2 ? 1 : -1) * -tr >= 0; return [X(r[0] + F[i] + (i < 2 ? l * 9 : l * 7) * Math.min(1, Math.abs(tr) * 1.4), l * lat) , -r[1] - U[i] - (near ? 0 : 7 * Math.abs(tr)) + (r[1] > 40 ? by : 0)]; });
  const K = [X(S.K[0], 0), -S.K[1] + by - (o.ky || 0)];
  return { ...o, S, by, paws, K, ekor: o.ekor ?? 1, kb: o.kb || 0, telinga: o.telinga || [1, 1], blink: o.blink || 0, sk: o.sk || 1 };
}
