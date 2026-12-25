# Simulator Tolok Tekanan Rendah R32

Aplikasi web interaktif Bahasa Melayu untuk melatih pelajar membaca tolok tekanan rendah R32. Skala dilukis berdasarkan gambar muka tolok VALUE.

## Modul

| Modul | Kandungan |
|---|---|
| Kenali tolok | Nama dan fungsi setiap bahagian |
| Cara membaca skala | Nilai garisan dan langkah membaca |
| Simulasi jarum | Gerakkan jarum, lihat psi, bar, MPa dan suhu tepu |
| Penukaran unit | psi kepada bar dan MPa |
| Suhu tepu R32 | Graf dan jadual tekanan-suhu |
| Latihan bacaan | Soalan rawak dengan semakan automatik |
| Penilaian | 10 soalan, markah 20/40/40 |
| Keselamatan dan had | R32 kelas A2L dan had bacaan tekanan |

Untuk mengajar dengan projektor, gunakan **Zum jarum** dan **Anak panah penunjuk** di bawah tolok.

## Terbitkan dengan GitHub Pages

1. Cipta repositori baharu di GitHub, contohnya `simulator-tolok-r32`. Pilih **Public**.
2. Tekan **uploading an existing file**, muat naik semua fail dalam folder ini, kemudian tekan **Commit changes**. `index.html` mesti berada di aras paling atas, bukan di dalam folder lain.
3. Buka **Settings**, kemudian **Pages**.
4. Di bawah **Branch**, pilih `main` dan `/ (root)`, kemudian tekan **Save**.
5. Tunggu sebentar dan muat semula halaman itu. Alamatnya berbentuk `https://NAMA-PENGGUNA.github.io/simulator-tolok-r32/`.

## Guna tanpa internet

Buka `index.html` dalam pelayar. Semua fungsi berjalan tanpa internet; hanya fon bertukar kepada fon peranti.

## Fail

| Fail | Kegunaan |
|---|---|
| `index.html` | Struktur halaman |
| `style.css` | Warna dan susun atur |
| `app.js` | Tolok, modul, latihan dan penilaian |
| `data-pt.js` | Data tekanan-suhu bahan pendingin |
| `bg.jpg` | Gambar latar |

Tiada pemasangan atau proses binaan diperlukan. Edit fail, kemudian muat semula halaman.

## Had

- Bahan bantu mengajar sahaja. Ia tidak menggantikan pengukuran sebenar atau jadual P-T pengeluar.
- Nilai garisan skala perlu disahkan pada tolok fizikal.
- Data suhu tepu dikira dengan [CoolProp](http://www.coolprop.org).
- Markah tidak dihantar ke mana-mana pelayan. Hanya markah terbaik dan modul yang telah dibuka disimpan dalam pelayar pelajar.
- Projek ini bukan produk rasmi VALUE. Nama jenama milik pemiliknya.
