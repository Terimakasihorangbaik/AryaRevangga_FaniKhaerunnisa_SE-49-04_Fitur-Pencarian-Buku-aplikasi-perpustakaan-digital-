# Fitur Pencarian Buku pada Aplikasi Perpustakaan Digital: Perbandingan Algoritma Linear Search (Iteratif) dan Binary Search (Rekursif)

## 1. Anggota Kelompok
* **Kelas:** SE-49-04
* **Kode Dosen:** OCH

| No | NIM | Nama Lengkap |
| 1 | 103022500082 | Arya Revangga (Ketua Kelompok) |
| 2 | 103022500027 | Fani Khaerunnisa |

---

## 2. Deskripsi Studi Kasus Permasalahan
Seorang pustakawan digital perlu memverifikasi ketersediaan koleksi buku berdasarkan **Title (judul buku)** dari dataset *Books Dataset* yang memuat hingga **103.063 buku** (beserta atribut pendukung seperti *Authors*, *Category*, dan *Publisher*). Menelusuri data satu per satu secara manual tidak efisien dan rawan kesalahan. Oleh karena itu, dibangun aplikasi perpustakaan digital berbasis web yang menyediakan fitur pencarian buku berdasarkan `Title` dengan dua mode algoritma yang dapat dipilih pengguna (*dropdown*) melalui arsitektur **Strategy Pattern**, sehingga kedua algoritma dapat ditukar tanpa mengubah kode pemanggil.

## 3. Deskripsi Algoritma dan Relevansinya

### a. Linear Search (Iteratif)
* **Cara Kerja:** Memeriksa elemen data satu per satu secara berurutan dari indeks pertama (`0`) hingga indeks terakhir (`n - 1`) menggunakan perulangan (*loop*) sampai judul yang dicari ditemukan atau seluruh elemen habis diperiksa.
* **Relevansi:** Tidak memerlukan proses pengurutan (*pre-sorting*) terlebih dahulu sehingga cocok digunakan pada data buku yang sifatnya dinamis (sering ditambah/diubah) atau berukuran kecil.

### b. Binary Search (Rekursif)
* **Cara Kerja:** Menerapkan pendekatan *divide and conquer* pada data yang **sudah terurut** berdasarkan `Title` (menggunakan *Merge Sort* manual). Algoritma membandingkan target dengan elemen tengah (`mid`); jika belum cocok, ruang pencarian diperkecil menjadi separuh bagian kiri atau kanan secara rekursif hingga elemen ditemukan atau batas pencarian habis (`low > high`).
* **Relevansi:** Sangat efisien untuk pencarian berulang pada koleksi perpustakaan berskala besar karena memangkas setengah ruang pencarian di setiap langkah.

---

## 4. Cara Menjalankan Aplikasi Secara Lokal

### Prasyarat
* Web browser modern (Google Chrome, Microsoft Edge, atau Firefox).
* (Opsional) Visual Studio Code dengan ekstensi **Live Server**.
* Dataset **Books Dataset** dari Kaggle (`BooksDatasetClean.csv`).

### Langkah Menjalankan
1. *Clone* atau unduh repositori ini ke komputer lokal:
   ```bash
   git clone <URL_REPOSITORI_GITHUB_ANDA>
