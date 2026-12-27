# Cat Mayor: paket kode utuh
1080x1920, 30 fps, 1836 frame = 61,20 detik. Voiceover asli 60,90 detik, tidak diubah. Video berhenti 0,43 detik setelah kata terakhir.

## Render di GitHub
1. Unggah SELURUH isi folder ini ke akar repo, termasuk folder tersembunyi `.github` dan folder `work`.
2. Tab **Actions** > **Render Cat Mayor** > **Run workflow**.
3. Hasilnya ada di artifact **catmayor-final** (`catmayor.mp4` + `lembar-cek.jpg`).

Pekerjaan dibagi 20 mesin dan baru mulai bila gerbang pemeriksaan lolos. Bila satu segmen gagal, pilih *Re-run failed jobs*.

## Render di komputer sendiri
```
npm install && npx playwright install chromium
node render.mjs check                 # gerbang: 37 pemeriksaan atas 1836 frame, termasuk tabrakan antarobjek, tanpa render
node render.mjs stills/a "95,500,1660" # still frame tertentu
bash segmen.sh 0 1 && bash gabung.sh  # penuh; bisa dilanjutkan bila terputus
```
Mesin berGPU: `ANGLE=gl` (Linux), `ANGLE=d3d11` (Windows), `ANGLE=metal` (Mac). Tepi lebih halus: `SCALE=1.5`.

## Kebutuhan
| Alat | Untuk |
|---|---|
| Node 22, Playwright 1.63.0 + Chromium | render |
| ffmpeg | encode dan suara |
| Python 3 + numpy | musik/efek (hasilnya sudah ada di `work/mix.wav`) |
| scipy | hanya bila voiceover diganti (`timing.py`) |

Tidak memakai three.js, model 3D, gambar, atau sampel suara dari luar. Font Anton (SIL OFL) disertakan.

## Sebelas teknik render
| Teknik | Letak |
|---|---|
| 01 Procedural Noise, 02 Bump Mapping (`timbul`), 03 Roughness Map (`ro`) | `FS` di `web/shaders.js` |
| 04 Ambient Occlusion | `SSAO_FS`, `AOMUL_FS` |
| 05 Directional Shadow | `pcf` |
| 06 Subsurface Scattering (`tembus`): daun, kain, lilin, salju | `FS` |
| 07 Planar Reflection: dunia dan tokoh dirender terbalik lewat lantai | `lukis` di `web/main.js`, `uRef` |
| 08 Fresnel Rim: tepi benda dan tepi tokoh | `FS`, `CARD_FS` |
| 09 Distance Fog | `fogIt` |
| 10 Emissive Bloom + halo lampu | `DOWN_FS`, `BLUR_FS`, `FX_FS` |
| 11 ACES Tone Mapping | `GRADE_FS` |

Dipakai menurut adegan: tidak ada genangan karena tidak ada hujan; pantulan lantai hanya di kayu berpernis, ubin dapur, dan vinil klinik; kabut tipis hanya memberi jarak pada pegunungan; salju hanya di dua adegan musim dingin; berkas cahaya hanya bila ada jendela menghadap matahari; aurora hanya di malam mengenang.

## Objek kunci
Gelas anggur berisi air catnip dibuat oleh `gelas()` di `web/story.js`, dilukis bening oleh `GELAS_FS` di `web/shaders.js`.

## Isi
| Berkas | Isi |
|---|---|
| `web/story.js` | babak, kamera, transisi, pose per kata, suasana, daftar sentuhan. **Paling sering diedit** |
| `web/kucing.js`, `web/anjing.js` | Stubbs (anak, dewasa, tua; selempang, perban) dan anjing penyerang |
| `web/tabrak.js` | **pemeriksa tabrakan**: siluet tiap tokoh, benda bergerak, dan kamera diuji terhadap semua benda pejal di setiap frame |
| `web/cast.js` | narator, pemilik toko, pelayan, koki, dokter hewan, warga, turis, semua papan dan banner |
| `web/world.js` | kota Talkeetna + pegunungan, toko umum, restoran, dapur, klinik hewan, sudut jendela; jala gelas anggur dan medan gunung |
| `web/shaders.js`, `web/main.js`, `web/engine.js`, `web/motion.js` | bahan dan cahaya, perakit frame, mesin WebGL2 kecil, kurva gerak |
| `check.mjs` | **gerbang checklist**; `audio.py` menolak jalan bila belum lolos |
| `web/words.js`, `work/words.json`, `work/sfx.json` | waktu tiap kata, daftar efek suara yang sentuhannya terukur |
| `timing.py`, `audio.py`, `mix.py`, `suara.sh` | penyelaras kata, musik satu tema, efek, campuran suara |
| `segmen.sh`, `gabung.sh`, `.github/` | render bertahap dan penggabungan |

## Penyetelan cepat
- Tinggi subtitle dan watermark: `SUB_Y` di `story.js`, satu angka untuk seluruh video. Kamera menunduk sendiri agar wajah dan badan tidak masuk jalur itu.
- Cahaya, kabut, pantulan, dan cuaca per suasana: `SUASANA` (`kf` kabut, `pantul` pantulan lantai, `terang` lampu, `turun` hujan/salju/daun).
- Transisi: `masuk` pada tiap gambar (`potong`, `whip`, `larut`, `tembus`, `luncur`).
- Level: musik -17 dB dan efek -9 dB di `mix.py`.

Setelah mengubah apa pun jalankan `node render.mjs check` lalu `bash suara.sh`.
Setelah mengganti voiceover/naskah, jalankan `python3 timing.py assets/voiceover.wav assets/naskah.txt` lebih dulu; kata baru harus punya ejaan bunyi di kamus `EN` di `timing.py`.
