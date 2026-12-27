#!/usr/bin/env python3
"""Musik + efek suara orisinal (disintesis, tanpa sampel luar).
Efek suara HANYA dibuat dari work/sfx.json, yaitu daftar sentuhan yang sudah diukur jaraknya oleh `node render.mjs check`.
Kalau gerbang belum lolos, skrip ini menolak jalan. Musik: satu tema pendek yang berubah mengikuti nasib tokohnya."""
import json, os, sys, wave, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
if not os.path.exists('work/sfx.json'): sys.exit('Belum ada work/sfx.json. Jalankan dulu: node render.mjs check')
G = json.load(open('work/sfx.json'))
if not G['lolos']: sys.exit('Gerbang belum lolos: perbaiki dulu butir yang GAGAL di node render.mjs check')
if any(not k['ok'] for k in G['kontak']): sys.exit('Ada efek suara tanpa penyebab di gambar')
SR = 48000; DUR = G['TOTAL'] / 30; N = int(round(SR * DUR)); rng = np.random.default_rng(1997)
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, lo=0, hi=20000):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / max(lo, 1)) ** 4) if lo else 1); return np.fft.irfft(X, len(x))
noise = lambda d: rng.standard_normal(int(d * SR))
def put(b, s, t, g=1.):
    i = int(round(t * SR)); j = min(N, i + len(s))
    if j > i >= 0: b[i:j] += s[:j - i] * g
E = lambda t, k: np.exp(-np.clip(t, 0, None) * k)
sweep = lambda f0, f1, t, k=30: np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR)
# ---------- alat musik ----------
def petik(m, d=.5, k=9): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * h * t) * E(t, k * (.7 + .35 * h)) / h ** 1.25 for h in range(1, 7)) * np.minimum(1, t / .003)
def piano(m, d=1.8): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * h * (1 + .0004 * h * h) * t) * E(t, 1.5 + .8 * h) / h ** 1.6 for h in range(1, 8)) * np.minimum(1, t / .004)
def klarinet(m, d): t = T(d); v = 1 + .004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .3); p = 2 * np.pi * np.cumsum(hz(m) * v) / SR; return (np.sin(p) + .38 * np.sin(3 * p) + .16 * np.sin(5 * p)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .06).clip(0)
def pad(ms, d, a=.5): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * r * t + m) / (1 + h) for m in ms for h, r in enumerate((1, 1.003, 2.001, 3.002))) * np.minimum(1, t / a) * np.minimum(1, (d - t) / a).clip(0) / len(ms)
def drum(f=60, d=.4): t = T(d); return sweep(f * 2.4, f, t, 32) * E(t, 9)
def sikat(): t = T(.12); return filt(noise(.12), 3500, 9000) * E(t, 34)
# ---------- satu tema delapan nada; alat, tempo, dan mayor/minornya ikut nasib Stubbs ----------
def gitar(m, d=1.4):
    n = int(SR / hz(m)); b = rng.uniform(-1, 1, n); L = int(d * SR); o = np.zeros(L); b = np.convolve(np.r_[b, b[:3]], np.ones(4) / 4, 'valid')[:n]
    for i in range(0, L, n): k = min(n, L - i); o[i:i + k] = b[:k]; b = .5 * (b + np.roll(b, 1)) * .9965
    return o * 2.2 * np.minimum(1, T(d)[:L] / .002) * np.minimum(1, (d - T(d)[:L]) / .1)
def senar(ms, d, a=.7): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * h * t * (1 + .0012 * np.sin(2 * np.pi * 5.1 * t + m)) + m * h) / h ** 1.35 for m in ms for h in range(1, 6)) * np.minimum(1, t / a) * np.minimum(1, (d - t) / a).clip(0) / len(ms)
MIN, MAY = [0, 3, 7, 8, 7, 3, 2, 0], [0, 4, 7, 9, 7, 5, 4, 2]; D = 55
# (mulai, suasana, mayor, ketukan detik)
BABAK = [(0, 'lucu', 1, .50), (1.0, 'lucu', 1, .50), (3.46, 'megah', 1, .50), (5.40, 'sepi', 1, .74), (9.4, 'hangat', 1, .62), (12.86, 'lucu', 1, .52), (15.42, 'naik', 1, .50), (17.66, 'megah', 1, .50), (19.98, 'lucu', 1, .50), (23.30, 'riang', 1, .48), (29.46, 'pulang', 1, .52), (31.86, 'hangat', 1, .66), (35.40, 'lucu', 0, .46), (37.96, 'tekad', 0, .44), (39.88, 'lari', 0, .22), (41.0, 'akhir', 0, .86), (42.64, 'harap', 1, .66), (45.56, 'bulan', 1, .50), (49.30, 'lucu', 1, .50), (51.66, 'sepi', 1, .96), (53.30, 'akhir', 1, 1.05), (55.10, 'cahaya', 1, .84), (58.76, 'megah', 1, .44)]
KERAS = {'diam': .40, 'sepi': .8, 'akhir': .75, 'megah': 1.15, 'naik': 1.05, 'malam': .75, 'riang': 1.0, 'cahaya': .9}; music = np.zeros(N)
for i, (a, s, my, st) in enumerate(BABAK):
    b = BABAK[i + 1][0] if i + 1 < len(BABAK) else DUR; seg = np.zeros(N); n = 0; t = a; tema = MAY if my else MIN; ak = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]] if my else [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-2, 2, 5]]
    while t < b - .02:
        m = D + tema[n % 8]; c = [D + q for q in ak[(n // 4) % 4]]
        if n % 4 == 0 and s not in ('lari', 'diam', 'tekad', 'sepi', 'lucu', 'riang'): put(seg, senar([c[0] - 12] + c, min(4 * st + 1.2, b - t + .8), .5), t, {'naik': .34, 'megah': .40, 'bulan': .34, 'harap': .32}.get(s, .24))
        if s in ('sepi', 'akhir', 'cahaya', 'malam', 'harap'): put(seg, piano(m + 12, 2.2), t, .46); n % 4 == 0 and put(seg, piano(c[0] - 12, 2.6), t, .34)
        if s in ('hangat', 'pulang', 'bulan', 'tekad', 'megah', 'mesin', 'riang'): put(seg, gitar(m + 12), t, .40); n % 2 == 1 and put(seg, gitar(c[(n // 2) % 3], 1.0), t + st / 2, .20)
        if s in ('bulan', 'pulang') and n % 8 < 6: put(seg, piano(m + 24, 1.6), t, .16)
        if s in ('tekad', 'lari', 'riang', 'mesin', 'lucu'): put(seg, petik(c[0] - 12 + (0 if n % 2 == 0 else 7), .4, 9), t, .42); put(seg, sikat(), t, .05)
        if s == 'lari': put(seg, gitar(m + 12, .5), t, .42); n % 4 == 0 and put(seg, drum(56), t, .45)
        if s == 'naik': put(seg, gitar(m + 12, .8), t, .30 + .02 * n); n % 2 == 0 and put(seg, drum(50), t, .22 + .02 * n)
        if s == 'lucu': put(seg, petik(m + 12, .22, 20), t, .5)
        if s in ('megah', 'mesin', 'riang') and n % 4 == 0: put(seg, drum(48, .6), t, .55)
        if s == 'diam' and n == 0: put(seg, senar([D - 12, D - 9, D - 5], b - t, .9), t, .30)
        t += st; n += 1
    x = np.arange(N) / SR; seg *= (np.clip((x - a) / .05 + 1e-3, 0, 1) if a else 1) * np.clip((b + .55 - x) / .55, 0, 1); r = np.sqrt(np.mean(seg[int(a * SR):int(b * SR)] ** 2) + 1e-12); music += seg * (.12 / r) * KERAS.get(s, 1)
for q in (D, D + 4, D + 7, D + 12): put(music, piano(q + 12, 1.1), DUR - 1.05, .16)
music[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR)) ** 1.4
# ---------- efek: setiap bunyi mulai tepat di frame sentuh ----------
def lapis(*p): L = max(len(x) for x in p); o = np.zeros(L); [o.__setitem__(slice(0, len(x)), o[:len(x)] + x) for x in p]; return o
def tok(f, d=.22, k=26, n=.4): t = T(d); return sweep(f * 1.8, f, t, 60) * E(t, k) + n * filt(noise(d), 500, 5000) * E(t, 90)
def kresek(d=.4, k=9): t = T(d); g = (rng.random(len(t)) < .012).astype(float); return filt(np.convolve(g, np.exp(-np.arange(400) / 60), 'same') * noise(d), 1500, 9000) * E(t, k) * 1.6
def logam(fs, d, k): t = T(d); return sum(np.sin(2 * np.pi * f * t + i) * E(t, k * (1 + .35 * i)) for i, f in enumerate(fs)) / len(fs) * 2
def suara(f0, f1, d, form=900, k=4): t = T(d); p = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * t / d) / SR; return filt(sum(np.sin(h * p) / h for h in range(1, 14)), form * .5, form * 1.7) * np.minimum(1, t / .02) * E(t, k)
def ha(f=210, n=5, form=1000): o = np.zeros(int((n * .155 + .2) * SR)); [o.__setitem__(slice(int(i * .155 * SR), int(i * .155 * SR) + int(.13 * SR)), suara(f * (1.12 - .05 * i), f * (.95 - .05 * i), .13, form, 14) + .15 * filt(noise(.13), 800, 3500) * E(T(.13), 18)) for i in range(n)]; return o
nafas = lambda d, k, lo, hi: filt(noise(d), lo, hi) * E(T(d), k) * np.minimum(1, T(d) / .02)
P = lambda x, t: np.pad(x, (int(t * SR), 0))
def pantul(f, n=.4): return lapis(sweep(f * 1.5, f, T(.20), 40) * E(T(.20), 20), filt(noise(.05), 600, 4500) * E(T(.05), 80) * n, logam([f * 4.1, f * 6.3], .12, 34) * .12)
def degup(): return lapis(sweep(95, 46, T(.22), 26) * E(T(.22), 15), P(sweep(120, 58, T(.18), 30) * E(T(.18), 20) * .7, .17))
def meong(f=620, d=.42, v=1.): t = T(d); u = t / d; g = f * (1 + .34 * np.sin(np.pi * np.minimum(1, u * 1.15)) - .18 * u); ph = 2 * np.pi * np.cumsum(g) / SR; x = sum(np.sin(ph * k) * a for k, a in ((1, .55), (2, 1.0), (3, .75), (4, .42), (5, .22), (6, .12))); return filt(x, 500, 3600) * np.sin(np.pi * np.minimum(1, u * 1.02)) ** .7 * v * .55
S = {
 'geser': lambda: lapis(filt(noise(.34), 900, 5200) * np.sin(np.pi * T(.34) / .34) ** 1.2 * .5, logam([1480, 2230], .34, 9) * .10), 'tangkap': lambda: lapis(tok(190, .14, 30, .5), P(logam([1560, 2480, 3920], .42, 9) * .34, .01)), 'denting': lambda: lapis(logam([1620, 2590, 4180], .60, 7) * .45, tok(260, .07, 60, .5) * .6), 'kardus': lambda: lapis(kresek(.22, 14) * .6, tok(150, .14, 30, .5)),
 'meong': lambda: meong(), 'angkat': lambda: nafas(.32, 9, 200, 1500), 'mendarat': lambda: lapis(tok(120, .16, 26, .6), filt(noise(.08), 600, 3600) * E(T(.08), 50) * .5), 'cakar': lambda: lapis(*[P(tok(980, .03, 130, .9) * a, q) for q, a in ((0, 1), (.012, .7), (.03, .5))]), 'cakarbaja': lambda: lapis(*[P(logam([2100, 3350], .07, 45) * a, q) for q, a in ((0, 1), (.02, .7))], tok(320, .06, 60, .4) * .6), 'pita': lambda: filt(noise(.30), 900, 6000) * np.sin(np.pi * T(.30) / .30) ** 1.6,
 'plakat': lambda: lapis(tok(140, .22, 22, .8) * 1.1, P(logam([880, 1320, 1980], .7, 5) * .30, .02)), 'cap': lambda: lapis(tok(105, .24, 22, .9) * 1.2, P(tok(420, .06, 70, .7) * .5, .01)), 'rebah': lambda: lapis(tok(80, .26, 16, .4), nafas(.42, 8, 120, 900) * .6), 'tos': lambda: lapis(tok(560, .07, 60, 1.), filt(noise(.06), 900, 6500) * E(T(.06), 60) * .8), 'jepret': lambda: lapis(tok(1900, .03, 140, 1.), P(tok(1300, .04, 110, 1.) * .8, .07)),
 'jilat': lambda: lapis(*[P(filt(noise(.09), 700, 3400) * np.sin(np.pi * T(.09) / .09) ** 1.4 * a, q) for q, a in ((0, 1), (.22, .8), (.44, .7))]), 'sepatu': lambda: lapis(tok(150, .14, 36, .5), filt(noise(.09), 700, 3600) * E(T(.09), 60) * .5), 'cemplung': lambda: lapis(sweep(420, 980, T(.13), 16) * E(T(.13), 22) * .7, P(sweep(620, 1240, T(.10), 16) * E(T(.10), 30) * .4, .09), P(filt(noise(.16), 1800, 7000) * E(T(.16), 26) * .25, .01)),
 'kaleng': lambda: lapis(logam([1240, 2080, 3370, 4900], .42, 11) * .8, tok(700, .04, 90, 1.)), 'pletak': lambda: lapis(tok(860, .05, 90, 1.), P(meong(900, .22, .6), .05)), 'cebur': lambda: lapis(tok(90, .3, 15, .5) * 1.1, filt(noise(.55), 260, 3000) * E(T(.55), 7) * .8, *[P(sweep(300 + 90 * k, 620 + 90 * k, T(.09), 20) * E(T(.09), 28) * .35, .16 + .09 * k) for k in range(3)]),
 'geram': lambda: lapis(filt(np.sign(np.sin(2 * np.pi * np.cumsum(82 + 14 * np.sin(2 * np.pi * 21 * T(.62))) / SR)) * (.6 + .4 * noise(.62)), 90, 1500) * np.sin(np.pi * T(.62) / .62) ** .6, *[P(filt(np.sign(np.sin(2 * np.pi * np.cumsum(330 * np.exp(-T(.14) * 5) + 120) / SR)), 250, 2300) * E(T(.14), 14) * .9, q) for q in (.30, .56)]), 'usap': lambda: filt(noise(.42), 500, 2600) * np.sin(np.pi * T(.42) / .42) ** 2, 'bip': lambda: np.sin(2 * np.pi * 980 * T(.11)) * np.minimum(1, T(.11) / .006) * np.minimum(1, (.11 - T(.11)) / .02) * .5,
 'kertas': lambda: lapis(kresek(.26, 12) * .8, filt(noise(.18), 1200, 7000) * E(T(.18), 20) * .4), 'koin': lambda: lapis(*[P(logam([2650 + 330 * k, 4100 + 270 * k], .28, 14) * .5, .055 * k) for k in range(4)]), 'bingkai': lambda: lapis(tok(210, .18, 26, .9), P(tok(330, .08, 50, .9) * .5, .03), logam([2300, 3700], .12, 30) * .16), 'embus': lambda: nafas(.70, 5, 200, 1400) * .8, 'kain': lambda: filt(noise(.6), 180, 1700) * (E(T(.6), 8) + .5 * np.sin(2 * np.pi * 9 * T(.6)) ** 2 * E(T(.6), 6)),
}
sfx = np.zeros(N)
for k in G['kontak']:
    if k['b'] not in S: sys.exit('Bunyi tidak dikenal: ' + k['b'])
    x = S[k['b']](); x = x / np.abs(x).max(); f = round(k['t'] * 30) / 30; put(sfx, x * (.9 if k['jenis'] != 'wajah' else .55), f, k['v'])
for p, x in (('work/music.wav', music), ('work/sfx.wav', sfx)):
    x = x / np.abs(x).max() * .9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
print(f"stem siap {DUR:.2f} dtk, {len(G['kontak'])} bunyi dari sentuhan yang terukur")
