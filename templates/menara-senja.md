# Menara Senja / The Dusk Tower

Template ulang tahun interaktif untuk Gutta Moments. Satu file HTML mandiri, tanpa aset eksternal.

- **File unggah:** `templates/menara-senja.html`
- **Demo lokal:** `templates/menara-senja-demo.html` (data contoh Nara / Raka)
- **Build ulang:** `node scripts/build-template-menara.mjs`
- **Sumber:** `scripts/template-menara/src.html`, `scripts/template-menara/app.js`, `scripts/template-menara/fonts/`

## Template Identity

| Item | Isi |
|---|---|
| Nama | Menara Senja (ID) / The Dusk Tower (EN) |
| Kategori | Ulang Tahun (bisa dipakai untuk momen personal lain) |
| Occasion | Ulang tahun, anniversary, ucapan personal |
| Arah visual | Cerita buku bergambar heraldik: langit malam navy, kertas gading, emas, wine. Logo/crest Gutta Moments dipakai sebagai segel. |
| Konsep | Penerima berdiri di depan gerbang menara. Ia menarik pita, masuk, lalu membuka 4 ruang: surat, galeri, jendela, meja. Setelah semua terbuka, ia naik ke ruang puncak dan meniup lilin. |
| Nada emosional | Hangat, penasaran, khidmat di akhir |
| Palet | Navy `#081226` / `#14233f`, kertas `#f5ecd8`, emas `#e2b463`, wine `#8e3b3a` |
| Tipografi | Cormorant Garamond (judul), Caveat (tulisan tangan), Manrope (teks UI) |
| Interaksi utama | Tarik pita (gerbang), geser/ketuk foto, tahan tombol (tirai), tahan tombol (tiup lilin) |
| Konsep penutup | Crest Gutta Moments turun, kalimat penutup, nama pengirim, lagu, tombol kembali ke gerbang |

## Field yang dipakai (kunci = BIRTHDAY_FIELDS)

| Kunci | Tipe | Wajib | Catatan |
|---|---|---|---|
| `recipientName` | text | ya | Nama penerima: gerbang, surat, ruang puncak, penutup |
| `senderName` | text | ya | Nama pengirim: tanda tangan surat, rahasia, penutup |
| `message` | textarea | ya | Surat di ruang 4F, tampil per paragraf (pisahkan dengan baris baru) |
| `specialDate` | date | ya | Tanggal di ruang puncak dan penutup |
| `photos` | photos | tidak | Opsional, maks. 8 foto (disarankan 3–8). Tanpa foto, template memakai kartu kutipan dan ilustrasi malam |
| `hiddenNote` | textarea | tidak | Rahasia di balik tirai (bintang kecil di jendela) |
| `voiceNote` | voice | tidak | Muncul di meja 1F bila diisi |
| `music` | music | ya | Musik latar; baru diputar setelah penerima menarik pita |

Fallback: tanpa foto, galeri memakai tiga kartu kutipan langit dan jendela memakai ilustrasi malam; tanpa voice note, meja tetap utuh; tanpa pesan rahasia, tombol bintang disembunyikan.

## Interaction inventory (lebih dari 10 interaksi bermakna)

1. Tarik pita gerbang ke bawah; klik atau Enter/Space menjadi alternatif aksesibel.
2. Pindah antar-ruang menggunakan tab lantai 4F–1F.
3. Ketuk segel lilin untuk membuka amplop.
4. Lanjutkan surat per paragraf agar pesan dibaca bertahap.
5. Geser tumpukan foto dengan sentuhan atau pointer.
6. Gunakan tombol sebelumnya/berikutnya pada galeri.
7. Ketuk foto untuk membuka lightbox.
8. Tutup lightbox melalui tombol tutup, klik backdrop, atau tombol Escape.
9. Tahan tombol untuk membuka tirai; cincin progres memberi umpan balik.
10. Ketuk bintang tersembunyi untuk membuka pesan rahasia (jika diisi).
11. Ketuk kotak hadiah untuk mengungkap voice note dan kontrol musik.
12. Putar/jeda voice note dan musik secara manual.
13. Tahan tombol meniup lilin untuk menyelesaikan adegan puncak.
14. Buka kalimat terakhir dan lanjut ke penutup.
15. Putar ulang untuk mengembalikan seluruh ruang ke keadaan awal.

Setiap kontrol yang terlihat sebagai interaksi memiliki handler nyata; field opsional menyembunyikan kontrol yang tidak relevan.

## Animation Storyboard

| Scene | Visual | Aksi pengguna | Respons animasi |
|---|---|---|---|
| 01 Gerbang | Langit malam, menara, crest di pucuk, pita emas di depan gerbang | Tarik pita ke bawah (± 40 px), ketuk pita, atau Enter/Space | Pita turun, gerbang terbuka, cahaya hangat keluar (1050 ms), masuk ke menara |
| 02A Surat (4F) | Amplop tersegel lilin "G" | Ketuk segel | Flap terbuka (620 ms), kertas terbuka, paragraf muncul satu per satu lewat "Lanjut baca" |
| 02B Galeri (3F) | Tumpukan foto | Geser/tarik kartu, tombol panah, ketuk foto | Kartu bergeser miring mengikuti jari; ketuk foto membuka lightbox |
| 02C Jendela (2F) | Tirai merah tertutup | Tahan tombol "Buka tirai" 1,1 dtk | Cincin progres terisi, tirai membuka (1150 ms), foto/ilustrasi malam terlihat, bintang tersembunyi muncul → rahasia |
| 02D Meja (1F) | Kotak hadiah berpitа | Ketuk kotak | Tutup terangkat (420 ms), voice note/lagu dan kalimat muncul |
| 03 Puncak | Kue tiga lilin, cahaya lilin | Tahan tombol "Tiup lilin" 1,25 dtk | Lilin padam, asap naik, bintang jatuh, kalimat harapan muncul, tombol "Satu kata terakhir" |
| 04 Penutup | Crest, kalimat penutup, nama, lagu | Klik "Kembali ke gerbang" | Semua ruang dan audio direset |

Navigasi ruang: tombol lantai 4F–1F (tab). Ruang puncak terbuka setelah keempat ruang selesai. Tombol ulang di kanan atas selalu tersedia.

## Standar teknis

- Satu file HTML mandiri (± 324 KB), font tertanam sebagai base64, tanpa `<script src>`, `<link href>`, atau `<iframe>`.
- Membaca `window.__GUTTA_DATA__` (`fields`, `settings.musicOptions`, `locale`, `assetsBase`) dan `window.__GUTTA_ASSETS__`.
- Bahasa mengikuti `data.locale` (`id` / `en`).
- Melaporkan tinggi elemen lewat `postMessage({ type: 'gutta:resize', height })` agar iframe menyesuaikan.
- Mobile-first 320–760 px, tidak ada overflow horizontal; `prefers-reduced-motion` dipatuhi; tombol memakai pointer events, keyboard (Enter/Space), dan `aria-label`.
- Audio baru diputar setelah interaksi pengguna (tarik pita); ada tombol jeda musik.
- Font, ikon, crest, dan semua dekorasi ada di dalam file (berkas gambar hanya dari field foto pengguna).

## Cara pasang di dashboard admin

1. Buka **Admin → Templates → Template baru**.
2. Isi slug `menara-senja`, momen Ulang Tahun, nama ID/EN, deskripsi, dan fitur.
3. Pilih jenis harga: **Gratis** atau **Berbayar** lalu isi harga template (harga ini ditambahkan ke paket saat checkout).
4. Tambahkan field sesuai tabel di atas (`photos` → Maks. foto 8).
5. Simpan data template, lalu unggah `templates/menara-senja.html` di panel unggah kode.
6. Aktifkan template dan cek demo di halaman publik.
