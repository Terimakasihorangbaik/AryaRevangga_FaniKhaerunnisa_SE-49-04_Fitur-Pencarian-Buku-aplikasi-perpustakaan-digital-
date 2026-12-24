# Fitur Pencarian Buku pada Aplikasi Perpustakaan Digital: Perbandingan Algoritma Linear Search (Iteratif) dan Binary Search (Rekursif)

## 1. Anggota Kelompok
* **Kelas:** SE-49-04
* **Kode Dosen:** OCH

| No | NIM | Nama Lengkap |
|---|---|---|
| 1 | 103022500082 | Arya Revangga (Ketua Kelompok) |
| 2 | 103022500027 | Fani Khaerunnisa |

## 2. Studi kasus

Pustakawan ingin memastikan apakah suatu judul tercatat di katalog. Aplikasi menampilkan satu entri yang cocok, penulis, kategori, penerbit, indeks, jumlah langkah, dan waktu pencarian. Keberadaan judul di katalog tidak menjamin buku sedang tersedia untuk dipinjam karena data tidak memuat status peminjaman.

Sumber data adalah [BooksDatasetClean.csv](src/BooksDatasetClean.csv) dari proyek kelompok. Sebanyak **103.063 entri** dipertahankan sesuai urutan semula. [Skrip ekspor](src/ekspor.py) menyalin empat kolom yang dipakai aplikasi ke berkas JavaScript lokal agar peramban dapat membacanya secara luring. Tidak ada judul buku buatan dalam koleksi.

Pencarian memerlukan judul lengkap. Program menghapus spasi di ujung teks dan mengubah huruf menjadi huruf kecil. Untuk judul berulang, pencarian linear mengembalikan kecocokan pertama pada urutan asli, sedangkan pencarian biner mengembalikan kecocokan yang pertama kali dijumpai saat membagi rentang. Edisi dan indeks dapat berbeda. Indeks dimulai dari nol.

## 3. Algoritma dan relevansinya

[Implementasi JavaScript](src/algorithms.js) menggunakan dua strategi dengan antarmuka yang sama. Keduanya ditulis manual tanpa fungsi pencarian atau pengurutan bawaan.

**Linear Search (iteratif).** Perulangan dimulai pada indeks 0. Jika kunci judul cocok, fungsi mengembalikan indeks saat itu. Jika semua entri sudah diperiksa, fungsi mengembalikan −1. Strategi ini cocok untuk katalog yang sering berubah atau hanya sesekali ditelusuri karena tidak memerlukan indeks terurut.

**Binary Search (rekursif).** Merge Sort membagi larik hingga setiap bagian berisi paling banyak satu elemen, lalu menggabungkan bagian-bagian tersebut menurut kunci judul. Pencarian memeriksa posisi tengah yang dibulatkan ke bawah. Jika target lebih kecil, fungsi memanggil dirinya pada bagian kiri. Jika lebih besar, fungsi melanjutkan pada bagian kanan. Rekursi berhenti saat judul cocok atau batas bawah melewati batas atas. Urutan kunci menjamin bagian yang dibuang tidak mungkin memuat target. Indeks terurut dapat dipakai berulang kali selama katalog tidak berubah.

## 4. Cara menjalankan

1. Ekstrak seluruh ZIP. Pertahankan semua berkas di folder masing-masing.
2. Buka folder **src** dan klik dua kali **index.html** menggunakan Chrome atau Edge. Tidak perlu memasang paket, mengimpor CSV, atau terhubung ke internet. Tunggu sampai jumlah entri muncul.
3. Ketik **Goat Brothers**, pilih **Linear Search (Iteratif)**, lalu klik **Cari buku**. Hasilnya berada pada indeks asli 0 dengan satu langkah. Ganti ke **Binary Search (Rekursif)** untuk mencari ulang judul yang sama.
4. Coba **Tidak ditemukan** untuk menguji pencarian gagal. Tombol **Average Case** memilih satu entri asli untuk demonstrasi.
5. Buka **Uji kinerja**, pilih skenario, lalu klik **Jalankan pengujian**. Biarkan tab aktif. Simpan grafik dengan **Unduh PNG** dan angka dengan **Unduh CSV**. Ulangi untuk skenario lain.

Alternatif localhost di Windows jika Python 3 tersedia, buka terminal di folder yang memuat README dan jalankan `py -m http.server 8000 --bind 127.0.0.1`. Buka [aplikasi lokal](http://127.0.0.1:8000/src/). Tekan Ctrl+C untuk menghentikan server.

Jika jumlah entri tidak muncul, periksa apakah ZIP sudah diekstrak dan koleksi.js berada di samping index.html. Jika CSV diganti dengan struktur yang sama, jalankan `py src/ekspor.py` dari folder utama lalu muat ulang halaman. Untuk menjalankan uji algoritma opsional, gunakan `node src/uji.cjs` dengan Node.js 20 atau lebih baru.

## 5. Tampilan aplikasi

<!--DEMO-->

Tab **Cari buku** menampilkan pratinjau 100 entri pertama. Klik judul untuk menjalankan pencarian terhadap seluruh koleksi. Satu langkah berarti satu entri yang diperiksa, termasuk saat judul cocok. Jika durasi satu pencarian terlalu kecil untuk dibaca oleh timer, gunakan tab **Uji kinerja**.

<details><summary>Tangkapan layar versi awal kelompok</summary>

![Hasil Pencarian](screenshots/cari.png)

Versi awal menemukan *I Hate School: How to Hang in and When to Drop Out* pada indeks 99 setelah 100 langkah. Saat itu impor dibatasi hingga 5.000 entri. Versi sekarang memuat seluruh katalog secara otomatis.

</details>

## 6. Metode pengujian

- Sampel terdiri atas 100, 200, 300, 600, 800, dan 1.000 entri pertama CSV. Setiap pasangan memakai entri yang sama. Sampel bertingkat ini mudah diulang, tetapi urutan awal CSV dapat memengaruhi hasil.
- **Best Case.** Target linear adalah entri pertama dan target biner adalah entri tengah pada data terurut. Target sengaja berbeda untuk mengukur batas terbaik masing-masing.
- **Average Case.** Setiap entri sampel menjadi kueri sekali per putaran untuk kedua algoritma dengan urutan kueri yang sama. Judul berulang memperoleh bobot sesuai frekuensinya.
- **Worst Case.** Kunci terbesar seluruh katalog diberi akhiran tambahan sehingga pasti tidak tersedia dan lebih besar daripada setiap kunci. Pencarian biner selalu menelusuri cabang kanan terdalam. Kunci ini hanya kueri pengujian.
- [Modul pengukuran](src/benchmark.js) memakai `performance.now()`. Pembacaan data, normalisasi, pembuatan sampel, pengurutan, dan tampilan berada di luar interval ukur. Kalibrasi menggandakan putaran hingga satu blok mencapai sekitar 8 ms atau batas putaran. Tujuh blok berikutnya diukur. Waktu per pencarian = total milidetik × 1.000 / jumlah pencarian terukur. Pengulangan dan penghitung langkah memberi sedikit biaya tambahan.
- Grafik di bawah berasal dari eksekusi fungsi pengukuran yang sama di Node.js 24.24.0 pada Linux (Intel Xeon Platinum 8573C). Grafik dibuat dengan fungsi gambar aplikasi melalui Canvas di Node.js. Satuan waktu mikrodetik (µs). Variasi perangkat, optimisasi mesin JavaScript dan proses lain dapat mengubah waktu.

## 7. Hasil dan grafik waktu

### Average Case

![Grafik rata-rata](screenshots/average.png)

| Entri | Linear (µs) | Langkah linear | Biner (µs) | Langkah biner |
|---:|---:|---:|---:|---:|
| 100 | 0,16171 | 50,50 | 0,11148 | 5,80 |
| 200 | 0,34732 | 100,50 | 0,16479 | 6,77 |
| 300 | 0,49709 | 150,50 | 0,14945 | 7,33 |
| 600 | 1,02891 | 300,24 | 0,30119 | 8,31 |
| 800 | 1,23634 | 400,31 | 0,37491 | 8,73 |
| 1.000 | 1,67110 | 500,34 | 0,44595 | 8,99 |

### Worst Case

![Grafik terburuk](screenshots/worst.png)

### Base Case

![Grafik terbaik](screenshots/best.png)

Data lengkap beserta jumlah pencarian per blok tersedia dalam CSV untuk [rata-rata](screenshots/average.csv), [terburuk](screenshots/worst.csv), dan [terbaik](screenshots/best.csv). Skala vertikal tiap grafik berbeda.

## 8. Analisis kompleksitas

Misalkan n adalah jumlah entri dan satu pemeriksaan kunci dianggap berbiaya konstan. Jika panjang judul ikut diperhitungkan, perbandingan dua kunci dapat memerlukan hingga O(L) waktu untuk panjang maksimum L.

| Algoritma | Terbaik | Rata-rata berhasil¹ | Terburuk | Ruang tambahan saat mencari |
|---|---|---|---|---|
| Linear Search | Θ(1) | Θ(n) | Θ(n) | Θ(1) |
| Binary Search | Θ(1) | Θ(log n) | Θ(log n) | Θ(log n) pada kedalaman maksimum |

¹ Model teoretis mengasumsikan judul unik dengan peluang akses yang sama.

**Iteratif.** Jika target berada pada posisi ke-i, ada i pemeriksaan. Rata-rata untuk n posisi adalah (1 + 2 + … + n)/n = (n + 1)/2. Judul pertama memerlukan satu pemeriksaan. Judul terakhir yang unik atau judul yang tidak ada memerlukan n pemeriksaan.

**Rekursif.** Pada kasus terburuk, T(n) = T(⌊n/2⌋) + Θ(1), dengan T(0) = Θ(1). Setelah k pembagian tersisa paling banyak n/2ᵏ elemen. Jumlah pemeriksaan maksimum untuk n ≥ 1 adalah ⌊log₂ n⌋ + 1. Sebagian besar posisi berada pada tingkat yang dalam karena tingkat ke-d menampung paling banyak 2ᵈ posisi. Akibatnya rata-rata pencarian berhasil tumbuh secara logaritmik. Jika posisi tengah langsung cocok, cukup satu pemeriksaan.

**Persiapan.** Merge Sort membutuhkan Θ(n log n) waktu dan Θ(n) ruang tambahan puncak. Aplikasi menyiapkan salinan terurut sekali saat dibuka sehingga pengguna bisa beralih strategi. Untuk q kueri dalam kasus terburuk, biaya strategi linear tanpa pengurutan adalah Θ(qn), sedangkan strategi biner termasuk persiapan adalah Θ(n log n + q log n). Jika koleksi berubah, urutannya harus dipelihara atau disusun kembali.

## 9. Pembahasan dan kesimpulan

Saat ukuran sampel meningkat sepuluh kali dari 100 ke 1.000, rata-rata langkah linear meningkat dari 50,50 menjadi 500,34. Nilai terakhir sedikit di bawah prediksi 500,50 karena kecocokan pertama dapat mendahului posisi judul duplikat. Langkah biner hanya meningkat dari 5,80 menjadi 8,99. Pada 1.000 entri, pencarian biner rata-rata sekitar **3,75 kali lebih cepat** setelah data terurut.

Saat judul tidak tersedia pada 1.000 entri, linear memeriksa 1.000 entri dalam sekitar 3,407 µs dan biner memeriksa 10 entri dalam 0,218 µs. Sebaliknya, dalam kasus terbaik keduanya hanya memeriksa satu entri. Pada ukuran tersebut linear memerlukan sekitar 0,009 µs dan biner 0,011 µs. Selisih kecil ini tidak menunjukkan perbedaan kelas pertumbuhan.

Penurunan waktu biner dari 200 ke 300 entri pada pencarian berhasil menunjukkan bahwa durasi tidak selalu naik bersama jumlah langkah. Biaya perbandingan teks, pemanggilan rekursif, dan variasi pengukuran turut memengaruhi hasil. Jumlah langkah memberi bukti lebih langsung mengenai pola pertumbuhan. Enam ukuran sampel mendukung analisis matematis, tetapi tidak membuktikan kelas kompleksitas dengan sendirinya.

Untuk katalog stabil yang sering ditelusuri, pencarian biner layak dipilih karena pengurutan dapat dimanfaatkan oleh banyak kueri. Pencarian linear tetap berguna untuk pemeriksaan satu kali pada data belum terurut. Grafik mengukur waktu pencarian setelah persiapan sehingga tidak menentukan jumlah kueri minimum untuk menutup biaya pengurutan.

## 10. Referensi

- Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to algorithms* (4th ed.). MIT Press.
- Tim pengampu Analisis Kompleksitas Algoritma. (2026). *Deskripsi tugas besar semester ganjil 2026/2027* [Materi perkuliahan].
- *Books Dataset* [Set data]. (t.t.). Kaggle. Salinan yang digunakan kelompok tersedia dalam [CSV asli](src/BooksDatasetClean.csv).
- MDN Web Docs. (t.t.). [Performance: now() method](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now).
