# Penggunaan AI dalam pengembangan Bhumi Kasongan

Tim memilih gerabah Kasongan, mengulas prototipe dari sisi pembeli, mengirim tangkapan layar saat tampilan bermasalah, memilih identitas visual, serta mengembangkan bagian katalog dan pemesanan bersama. Gemini digunakan pada eksplorasi awal. Codex membantu iterasi kode, integrasi, pengecekan, dan penyiapan draf materi demo. Uraian berikut merangkum proses, tanpa memuat percakapan pribadi.

## Keputusan desain dan implementasi

| Masalah yang ditemukan | Arahan dan keputusan tim | Bantuan AI dan cara memeriksa hasil |
| --- | --- | --- |
| Terlalu banyak teks dan tombol mengalihkan perhatian dari gerabah. | Utamakan satu benda, deskripsi pendek, lalu kontrol untuk bentuk dan permukaan. | Menyederhanakan galeri dan memisahkan rincian ke katalog. Periksa urutan baca di HP dan desktop. |
| Saat pertama dibuka, guci sempat tampak jingga, kecil dan melayang. | Pakai glasir sejak awal dan jaga posisi benda terhadap bayangan. | Menyelaraskan pemuatan model, material dan tampilan awal. Muat ulang halaman sebelum berinteraksi, lalu bandingkan dengan gambar setelah siap. |
| Tiga produk tambahan belum dapat diputar. | Lengkapi pot anggrek, anglo dan kuali agar katalog konsisten. | Membantu menulis skrip Blender. Tes memeriksa struktur GLB dan gambar pengganti. Buka juga ketujuh model di peramban. |
| Tim memerlukan pilihan bahasa dan cara membedakan ongkir dengan ambil langsung. | Pertahankan bahasa Indonesia sebagai bawaan. Jaga agar pilihan dan harga konsisten saat berpindah bahasa. | Mengintegrasikan perubahan kontributor dengan antarmuka dua bahasa, serta menguji ongkir, jumlah dan ringkasan pesanan. |
| Nomor WhatsApp masih berupa contoh. | Dalam purwarupa, pengunjung cukup meninjau rincian. | Mengalihkan tombol ke pratinjau lokal. Uji dengan data kosong dan bandingkan unduhan teks dengan isi layar. |

## Contoh pemeriksaan yang bisa diulang

Di katalog, buka Pot Terakota Bertatakan, ubah permukaan ke terakota, pilih ukuran M, lalu pilih 10 buah. Bandingkan tarif jarak DIY 10–20 km dengan ambil langsung. Buka draf dan ganti bahasa. Periksa nama produk, jumlah dan nilai total. Simpan draf dalam kedua bahasa dan cocokkan dengan pratinjau.

Pengujian otomatis tersedia di `tests/`. Pengujian browser dilakukan pada Chromium dengan emulasi ukuran layar. Hasil ini belum mengukur pengalaman pengrajin atau pembeli di lapangan. Tim perlu meninjau kembali keterangan produk, hak aset, dan materi final sebelum menyatakan keaslian karya.
