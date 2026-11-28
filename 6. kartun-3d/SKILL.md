---
name: kartun-3d
description: Bikin Shorts/Reels 9:16 (30-35 detik) berupa cerita kisah nyata yang absurd, dengan karakter kartun 2D datar (kepala bulat, garis tinta) yang hidup di dunia 3D berwarna dengan garis tinta hitam, depth-of-field, kamera meluncur dan narasi energik. Dibikin pakai Remotion + three.js (engine kartun + karakter Canvas2D). Pakai skill ini kalau user minta "kartun 3D", "video cerita kartun", "kayak video perang emu / bug komputer / Napoleon kelinci", "sejarah absurd", atau cerita lucu dari sejarah, sains atau orang terkenal dengan karakter kartun.
---

# Kartun 3D: kisah nyata yang absurd (9:16)

Template ada di `template/`. Tiga contoh yang bisa langsung dirender:
- **K1** "Australia pernah kalah sama emu" (1932) · 33 detik
- **K2** "Bug komputer pertama, serangga beneran" (1947) · 35 detik
- **K3** "Napoleon diserang kelinci" (1807) · 30 detik

Ini gaya paling berat dan paling "wah". Render ±3-6 menit per video.

Hasil render finalnya ada di `contoh/` (MP4). Kalau perlu acuan kualitas, ambil beberapa frame (`ffmpeg -ss 5 -i contoh/<file>.mp4 -frames:v 1 acuan.png`) lalu bandingkan dengan still buatanmu.

## Struktur kode

| File | Isi |
|---|---|
| `cartoon/engine.tsx` | `ToonCanvas` (render + post: ink → lens blur → bloom → tone map → grade), `Story`, `Sprite` (kartu karakter), `Poses`, `FxCard`, `shotAt` (tabel shot + kamera smootherstep), helper `mesh`, `ctex`, `rng`, `smooth` |
| `cartoon/lib/toon.ts` | API gambar karakter `Pen` (kanvas 600×1000, telapak di y=975), `bodyFront`, `bodySide`, `soldier`, `townsfolk`, ekspresi `Expr`, kostum `Outfit` |
| `cartoon/critters.ts` | hewan (emu, kelinci samping/depan, ngengat) + efek (debu, kilat, percikan) + `blinkAt`, `flipFor` |
| `cartoon/props3d.ts` | properti dunia: tanah, bukit, pohon, pagar, rumah, truk, dll. |
| `cartoon/overlay.tsx` | lapisan 2D: hook, tag, penghitung, nomor seri, outro, `Sound` |
| `cartoon/lib/*` | tampilan: tinta, lensa, grade, cahaya, shading kartu |

## Alur kerja

1. **Siapin proyek.** Kalau belum ada `package.json`:
   1. Copy `template/` ke folder kerja.
   2. `npm install`.
   3. Tes dengan `npx remotion render src/index.tsx K1 out/K1.mp4 --gl=angle --concurrency=2`.
2. **Cerita.** Satu kejadian nyata yang absurd dengan sebab-akibat fisik yang bisa digambar.
   - Fakta + tahun + tempat + sumber di `naskah/<ID>.md`.
   - Lelucon harus dari fakta nyata, bukan dikarang.
3. **Naskah** 75-90 kata (energik, ±2,8 kata/detik):
   - **Hook:** fakta absurd dalam 1 kalimat.
   - **Setting:** tahun, tempat, siapa.
   - **Eskalasi:** 3 beat, makin besar.
   - **Puncak / gagal.**
   - **Kalimat datar ganda:** "Untungnya… / Sayangnya…".
   - **Penutup twist.**
   - Jangan mendeskripsikan apa yang sudah terlihat di layar. Tunggu oke dari user.
4. **Narasi** di `public/vo_k/<ID>.mp3`.
   - Contoh dipercepat 1,07× (ffmpeg `atempo=1.07`) agar lebih energik. Itu sebabnya `T(detik)` di `overlay.tsx` membagi waktu dengan 1,07.
   - Kalau suara tidak dipercepat, ubah pembaginya jadi 1.
   - Catat waktu kata-kata kunci dari file asli.
5. **Tabel shot** (`SHOTS: ShotKey[]`):
   - Tiap shot punya `a`/`b` (detik), kamera `from` → `to` (`pos`, `look`, `fov`, `roll` opsional), `cInf` (blur lensa) dan `focus`.
   - Potongan ditaruh 2 frame sebelum kata (`CUT`).
   - `KICKS` untuk guncangan saat benturan.
   - `light: "golden"` untuk sore atau penutup.
6. **Dunia dan karakter.**
   - Bangun dunia statis dari `props3d`.
   - Karakter sebagai `Sprite` (kartu menghadap kamera) yang digambar dengan `Pen`/`bodyFront`/`bodySide`, dengan pose per frame lewat `Poses`.
   - Ekspresi berubah sesuai beat. Kedipan lewat `blinkAt`.
7. **Overlay.** `Overlay` dengan `hook`, `tags` (kata atau angka yang muncul), `counts` (penghitung) dan `outro`. `Sound` dengan musik + SFX.
8. **Cek still** di tiap shot (`npx remotion still ... --frame=N`). Cek karakter tidak terpotong, tinta rapi, dan objek terlalu dekat lensa tidak jadi gumpalan besar.
9. **Render dan finishing:**
   - `npx remotion render src/index.tsx K4 out/K4.mp4 --gl=angle --concurrency=2`
   - `node tools/finish.mjs out/K4.mp4`

## Aturan tampilan

- **Dunia:**
  - Warna jenuh sedang dengan shading dua nada.
  - Garis tinta hitam (#030303) di siluet dan lipatan.
  - Langit biru cerah (siang) atau oranye-ungu (golden).
  - Kabut warna horizon di kejauhan.
- **Karakter:**
  - Kepala bulat seperti kacang, ±3,5 kepala tinggi badan, anggota badan stik.
  - Garis tinta ungu gelap `#241726`. Tanpa blush, tanpa kilau mata.
  - Kartu karakter **tidak** ikut diberi tinta dunia (layer `NOINK`).
- **Kamera:**
  - Potongan keras untuk lompatan besar. Selain itu luncuran smootherstep 18-40 frame.
  - Setiap shot diam tetap merayap (push-in 0,15-0,35 %/frame).
  - Roll 3-5° untuk momen lucu.
  - Guncangan berganti arah tiap frame dan meredam dalam 7 frame.
- **Depth of field:** close-up `cInf` 12-16, medium 8-12, wide 0. Fokus ke mata karakter depan.
- **Teks:** hook 2 baris di atas. Tag untuk angka/kata kunci (≥ 56 px). 25 % bagian bawah layar kosong.
- **Audio:**
  - Musik `music_k1.mp3` dst. (`musicVol` ±0,2).
  - SFX kartun: `boing`, `squawk`, `rattle`, `thump`, `zap`, `flutter`.

## Jebakan yang sering terjadi

- Properti < 2 m dari kamera berubah jadi gumpalan raksasa di tepi frame. Cek setiap kali kamera dipindah.
- Semak atau objek terpotong tepi frame terbaca sebagai "bola hijau". Bikin utuh atau hapus.
- Shot diam ≥ 12 frame terbaca sebagai frame beku. Selalu beri push-in.
- Bendera dan simbol harus sesuai zaman dan negara.
- Disk penuh: Remotion menyalin `public/` ke folder temp setiap render. Bersihkan folder `remotion-webpack-bundle-*` di temp setelah selesai.

## Checklist

- [ ] Semua lelucon berasal dari fakta yang ada sumbernya.
- [ ] Setiap reaksi visual muncul 0-3 frame sebelum katanya.
- [ ] Tidak ada shot benar-benar diam, tidak ada gumpalan di tepi frame.
- [ ] Teks di area aman.
- [ ] `finish.mjs` sukses tanpa peringatan frame beku.
