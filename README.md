# Bhumi Kasongan

Galeri gerabah interaktif untuk UMKM Kasongan di Bantul, Yogyakarta. Purwarupa ini dibuat untuk VibeIT 2026.

Foto tunggal sering menyisakan pertanyaan pembeli. Seberapa lebar mulut pot? Bagaimana bentuk pegangannya? Berapa biaya bila memesan sepuluh buah? Bhumi Kasongan menempatkan model 3D dan simulasi biaya dalam satu alur. Pembeli bisa menyimpan rincian pilihannya agar pengrajin punya acuan saat membahas pesanan.

## Coba alurnya

1. Seret guci untuk memutarnya, lalu ganti glasir dengan arang. Tombol ID dan EN mengganti bahasa tanpa mengubah pilihan.
2. Buka **Struktur** untuk memisahkan bagian model utama. Buka **Proses** untuk menjelajahi lima tahap pembuatan gerabah.
3. Di **Katalog**, pilih **Pot & Taman**, lalu buka Pot Terakota Bertatakan. Gunakan tampilan atas untuk memeriksa bukaan pot. Ketujuh produk dapat diputar. Empat model utama mendukung konfigurasi pesanan.
4. Pilih terakota, ukuran M dan 10 buah. Pada jarak DIY 10–20 km, simulasi menghasilkan subtotal Rp850.000 dan ongkir Rp49.000. Beralih ke ambil langsung akan menghapus ongkir.
5. Kosongkan data pribadi. Pilih **Tinjau draf WhatsApp** atau **Simpan draf**. Dalam mode demo, draf ditampilkan atau diunduh sebagai teks di perangkat pengguna. Tidak ada pengiriman pesan, pembayaran, atau pencatatan pesanan oleh situs.

Bhumi Kasongan adalah konsep galeri untuk sentra kerajinan. Harga, spesifikasi, ongkir dan waktu kunjungan perlu dikonfirmasi kepada pengrajin. Proyek ini belum menyatakan kemitraan dengan toko tertentu atau dampak penjualan yang terukur.

## Menjalankan proyek

Gunakan Node.js 24 dan npm. Koneksi internet diperlukan saat memasang dependensi dan mengambil font pada build pertama. Tidak perlu kunci API.

```sh
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Gunakan peramban dengan WebGL untuk interaksi tiga dimensi. Jika WebGL tidak tersedia, situs menyediakan gambar pengganti.

| Perintah | Fungsi |
| --- | --- |
| `npm test` | Memeriksa aset 3D, perhitungan biaya dan konsistensi bahasa |
| `npm run lint` | Memeriksa tipe TypeScript |
| `npm run build` | Membuat build produksi Next.js |
| `npm start` | Menjalankan build produksi standar di port 3000 |

Untuk ekspor statis, tetapkan `NEXT_PUBLIC_BASE_PATH` sesuai subdirektori situs, misalnya `/bhumi-kasongan`, sebelum menjalankan build. Hasilnya ada di `out/`. Sajikan folder itu di subdirektori yang sama.

## Isi proyek

- Next.js, React dan TypeScript menyusun halaman dan kontrol. Three.js menampilkan model GLB. Lenis menangani gulir dan Lucide menyediakan ikon.
- `src/components` berisi galeri, struktur, katalog, proses, simulasi, dan informasi lokasi.
- `src/data` memuat data produk serta bahasa Indonesia dan Inggris. Perhitungan terpisah di `src/lib/estimator.ts`.
- `public/models`, `public/textures` dan `public/images` memuat aset visual. Skrip Blender opsional di `scripts/catalog-models.py` membuat ulang tiga model tambahan. Model siap pakai sudah tersedia.

Baca [catatan penggunaan AI](PROSES-AI.md), [catatan aset](ASET.md), [ketentuan penggunaan](LICENSE.md), dan [lisensi komponen pihak ketiga](public/licenses/).
