# Product Requirements Document (PRD) — Srimukti Dashboard

> **Versi Dokumen:** 1.1 (Disusun dari Figma *Srimukti – Dashboard*: halaman *Konsep Web*, *Visual Guideline*, & *Functional Requirements*)  
> **Tanggal:** 30 Desember 2026  
> **Target Platform:** Web Application Responsif (Desktop `1440px`, Tablet `768px`, Mobile `390px`)

---

## 1. Ringkasan Eksekutif

**Srimukti Dashboard** adalah aplikasi web monitoring lahan sawah terpadu yang membantu petani dan pengelola lahan memantau kondisi cuaca, kesehatan tanaman, perangkat IoT (sensor, kamera, aktuator), menjadwalkan kegiatan tanam, berdiskusi di forum petani, serta membeli perangkat IoT dan kebutuhan tani melalui marketplace resmi Srimukti.

Dokumen ini mengonsolidasikan seluruh elemen yang sudah dirancang di Figma (*Beranda*, *Menu IoT*, *Marketplace*, *Login*) dan melengkapi modul yang masih berstatus *Sebagian* atau *Belum didesain* (*Registrasi*, *Profil & Pengaturan*, *Tambah Perangkat IoT*, *Detail Produk & Checkout/Riwayat Pesanan*, *Kalender Tanam*, dan *Forum Petani*) agar aplikasi berjalan sebagai **web dinamis end-to-end**.

### 1.1 Tujuan Produk
1. **Visibilitas Real-Time:** Menyajikan status cuaca mikro, radar hujan per jam, kelembapan tanah, suhu, angin, dan kesehatan tanaman per blok lahan dalam satu layar.
2. **Otomasi & Kendali IoT:** Memungkinkan petani memantau kamera petak sawah, menganalisis tren sensor 24 jam, serta mengendalikan pompa air, irigasi otomatis, dan lampu perangkap hama.
3. **Keputusan Tani Berbasis Data:** Memberikan saran tindakan (seperti penjadwalan ulang pemupukan saat hujan lebat) dan asisten AI (*Asisten Srimukti*) yang kontekstual.
4. **Ekosistem Belanja & Komunitas:** Menyediakan marketplace perangkat IoT dengan rekomendasi asisten otomatis di keranjang, disertai kalender tanam dan forum diskusi petani.

---

## 2. Persona & Target Pengguna

| Persona | Peran | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Petani / Pemilik Lahan** | Mengelola 1–5 blok sawah (mis. *Sawah Blok A, B, C*) | Cek cuaca sebelum memupuk/menyemprot, kontrol pompa jarak jauh, cek tugas harian |
| **Operator Teknis / Kelompok Tani** | Mengelola perangkat sensor & aktuator di lapangan | Deteksi sensor putus/baterai lemah, tambah perangkat LoRa, pantau kamera tiap petak |

---

## 3. Arsitektur Informasi & Navigasi (FR5)

Aplikasi menggunakan tata letak adaptif sesuai *Visual Guideline*:
- **Desktop (`>= 1024px`):** Sidebar vertikal kiri (`76px`) dengan Logo Srimukti (`#1FA155`), 5 menu utama (*Beranda*, *Menu IoT*, *Marketplace*, *Kalender*, *Forum*), dan 2 tombol utilitas bawah (*Pengaturan* & *Profil*). Area konten memiliki Header (`56px`) berisi Judul + Subjudul kontekstual, Pencarian global, Dropdown *Pilih Lahan*, Tombol *Peringatan* (`#14281C`), dan Avatar Pengguna (`P`).
- **Tablet (`768px – 1023px`):** Sidebar ringkas (`72px`) dengan konten grid 2 kolom / bertumpuk.
- **Mobile (`< 768px`):** Header ringkas, bar Pencarian & Pilih Lahan, kartu bertumpuk (tile metrik 2×2), dan **Sticky Bottom Navigation** (`68px`) di bawah layar.

---

## 4. Alur Pengguna Utama

```mermaid
flowchart LR
    Start(["Buka Aplikasi"]) --> Auth{"Sudah Login?"}
    Auth -- "Belum" --> Login["Halaman Login / OTP / Registrasi (FR1)"]
    Login --> Beranda["Beranda · Monitoring Lahan (FR2)"]
    Auth -- "Sudah" --> Beranda

    Beranda --> Lahan["Ganti Lahan di Header (FR2.1)"]
    Lahan --> Beranda

    Beranda --> IoT["Menu IoT (FR3)"]
    Beranda --> Market["Marketplace (FR4)"]
    Beranda --> Kalender["Kalender Tanam (FR5.4)"]
    Beranda --> Forum["Forum Petani (FR5.5)"]
    Beranda --> Alert["Drawer Peringatan Global (FR5.2)"]
    Beranda --> Profile["Pengaturan & Profil (FR1.4, FR5.3)"]
```

---

## 5. Spesifikasi Kebutuhan Fungsional (Functional Requirements)

### 5.1 FR1 — Autentikasi & Akun
*Status Desain Figma: Layar Login tersedia untuk Desktop/Tablet/Mobile; Registrasi, Lupa Sandi, dan Profil perlu dibangun dinamis.*

| ID | Kebutuhan | Prioritas | Status Desain | Spesifikasi Dinamis & Kriteria Penerimaan |
| :--- | :--- | :--- | :--- | :--- |
| **FR1.1** | **Login** | Must | Ada di desain | Form email/nomor ponsel + kata sandi (toggle lihat/sembunyikan sandi), checkbox *Ingat saya*, validasi input & pesan kesalahan. Menyediakan mode demo/masuk cepat agar penguji dapat langsung mengakses dasbor. |
| **FR1.2** | **Registrasi** | Must | Belum didesain | Modal/view daftar akun baru: Nama lengkap, email/no. ponsel, kata sandi, serta data lahan pertama (nama lahan, luas/lokasi). Setelah daftar, user otomatis login dan lahan barunya muncul di dropdown. |
| **FR1.3** | **Lupa Kata Sandi & Login OTP** | Should | Sebagian (tombol OTP ada di desain) | Tombol *Masuk dengan kode OTP* & tautan *Lupa kata sandi?* membuka alur verifikasi nomor ponsel/email dengan input 6-digit OTP simulasi. |
| **FR1.4** | **Profil & Keluar** | Should | Sebagian (avatar & ikon user ada) | Klik avatar `P` di header atau ikon user di sidebar membuka panel/modal profil: ubah nama, kontak, daftar lahan, serta tombol *Keluar* yang mengarahkan kembali ke halaman Login. |

---

### 5.2 FR2 — Beranda: Monitoring Lahan
*Status Desain Figma: Lengkap di `Web · Beranda` (`7:2`).*

| ID | Kebutuhan | Prioritas | Status Desain | Spesifikasi Dinamis & Kriteria Penerimaan |
| :--- | :--- | :--- | :--- | :--- |
| **FR2.1** | **Pilih Lahan** | Must | Ada di desain | Dropdown *Lahan: Sawah Blok A / Sawah Blok B / Sawah Blok C* di header. Mengubah lahan langsung memperbarui seluruh metrik, posisi marker peta, radar cuaca, daftar tugas, perangkat IoT, dan konteks Asisten Srimukti. |
| **FR2.2** | **Peta Cuaca Interaktif** | Must | Ada di desain | Menampilkan peta area Jawa Tengah–Timur (Semarang, Yogyakarta, Surabaya) dan marker *Lahan Sawah Blok A/B/C* dengan cincin radar. Mendukung 4 layer: **Hujan**, **Angin**, **Suhu**, **Awan** (warna kontur & legenda menyesuaikan layer aktif), tombol zoom `+`/`-`, tombol `locate` (pusatkan ke lahan aktif), serta kartu ringkasan lokasi mengambang (`27 °C · Hujan ringan · Angin 8 km/jam · Lembap 78%`). |
| **FR2.3** | **Timeline Radar** | Should | Ada di desain | Slider waktu per jam (`Min 22.00` s.d. `Sen 03.00`) + tombol **Play/Pause** (`▶`) yang menganimasikan pergeseran kontur radar dan memperbarui badge waktu di pojok kanan atas peta (`Radar hujan · 22.30 WIB`). |
| **FR2.4** | **Ringkasan Metrik Lahan** | Must | Ada di desain | 4 tile metrik: **Kesehatan** (kartu gradien hijau, `94% Baik`), **Angin** (`8 km/jam`), **Suhu** (`27 °C`), **Kelembapan** (`65%`). Klik tombol panah `↗` pada tile menavigasi langsung ke tab analitik terkait di *Menu IoT*. |
| **FR2.5** | **Prediksi Cuaca 5 Hari** | Must | Ada di desain | Menampilkan 5 kolom hari (`Sen 2` s.d. `Jum 6`) berisi ikon cuaca, suhu, progress bar peluang hujan, dan persentase (`Hujan 50%`, `85%`, `80%`, `40%`, `15%`). |
| **FR2.6** | **Saran Lahan** | Should | Ada di desain | Banner peringatan kuning lembut (`#FDF3DC`) berisi rekomendasi dinamis berdasar prakiraan cuaca & lahan aktif (mis. menggeser pemupukan susulan ke Jumat 6 Nov karena hujan deras). |
| **FR2.7** | **Tugas Hari Ini** | Must | Ada di desain | Daftar tugas harian dengan jam & deskripsi, tombol centang interaktif yang menghitung ulang persentase & progress bar secara real-time (mis. `2/5` `40%` → `3/5` `60%`), plus tombol tambah tugas cepat / navigasi ke Kalender. |
| **FR2.8** | **Berita Pertanian & Cuaca** | Could | Ada di desain | 3 berita terbaru dengan thumbnail ikon berwarna, sumber, dan waktu (`BMKG · 2 jam lalu`, `Antara · 5 jam lalu`, `Kementan · kemarin`), klik item atau *Lihat semua* membuka modal daftar/baca berita lengkap. |
| **FR2.9** | **Asisten Srimukti** | Should | Ada di desain | Kartu chat gradien hijau dengan status online, riwayat percakapan, input *Tulis pertanyaan…*, tombol kirim, serta tombol tutup/minimize. Menjawab pertanyaan seputar cuaca, pemupukan, hama, dan kondisi sensor lahan aktif secara dinamis. |

---

### 5.3 FR3 — Menu IoT
*Status Desain Figma: Lengkap untuk daftar perangkat, kamera, analitik, kontrol, peringatan, dan status jaringan (`8:2`).*

| ID | Kebutuhan | Prioritas | Status Desain | Spesifikasi Dinamis & Kriteria Penerimaan |
| :--- | :--- | :--- | :--- | :--- |
| **FR3.1** | **Daftar Perangkat** | Must | Ada di desain | Menampilkan ringkasan jumlah (**Sensor: 5**, **Kamera: 2**, **Aktuator: 1**) dan daftar perangkat lengkap ID & tipe (mis. `Sensor Kelembapan Tanah H10 · #SM201 · Sensor`). Klik perangkat menampilkan detail atau fokus ke kontrol/analitik terkait. |
| **FR3.2** | **Tandai Perangkat Bermasalah** | Must | Ada di desain | Perangkat dengan sinyal terputus (`Sensor Suhu & Lembap ACE · #TH011`) atau baterai rendah (`WS004`) ditandai indikator titik kuning/merah, ikon WiFi peringatan, dan badge `⚠ Sinyal terputus sejak 08.02`. |
| **FR3.3** | **Status Jaringan** | Should | Ada di desain | Menampilkan status *Gateway LoRa* (`Terhubung`), *Baterai sensor (rata-rata)* (`82%`), dan *Sinkron terakhir* (`22.29 WIB`) + tombol sinkronisasi ulang manual. |
| **FR3.4** | **Kamera Lahan** | Must | Ada di desain | Visualisasi kamera petak sawah (`1/2 · Kamera 1 · Petak Utara`), tombol navigasi `<` `>` untuk berpindah antara Kamera 1 & Kamera 2, label zona interaktif **Petak 1–4** (klik petak menampilkan detail kelembapan/status petak), tombol **Ambil Gambar** (snapshot tersimpan dengan toast notifikasi), dan toggle **Notifikasi Kamera**. |
| **FR3.5** | **Analitik Lahan** | Must | Ada di desain | 4 tab interaktif: **Tanaman**, **Tanah**, **Air**, **Cuaca**. Setiap tab menampilkan skor/nilai utama + badge status (`92% Baik`), grafik area interaktif 24 jam terakhir (`00.00` s.d. `Sekarang`) dengan hover tooltip nilai per jam, serta 3 kartu mini metrik (`pH tanah: 6,8`, `Nitrogen: Cukup`, `Risiko hama: Rendah` — menyesuaikan tab yang dipilih). |
| **FR3.6** | **Kontrol Perangkat** | Must | Ada di desain | 4 saklar (toggle) interaktif: **Pompa air** (Tenaga surya · Aktif), **Irigasi otomatis** (`Jika tanah < 55%` — bisa atur ambang batas %), **Lampu perangkap hama** (`Jadwal 18.00–05.00`), dan **Peringatan hujan** (`Notifikasi ke ponsel`). Perubahan toggle langsung memperbarui status aktuator di daftar perangkat. |
| **FR3.7** | **Daftar Peringatan** | Must | Ada di desain | Menampilkan jumlah peringatan aktif (`3 aktif`) beserta ikon kategori, judul, sumber, dan waktu. Klik peringatan dapat menandai selesai atau langsung menuju kontrol terkait. |
| **FR3.8** | **Tambah & Atur Perangkat** | Should | Belum didesain | Tombol panah/tambah pada kartu *Perangkat* membuka modal **Tambah / Kelola Perangkat IoT** (isi nama, ID perangkat, tipe Sensor/Kamera/Aktuator, koneksi LoRa/WiFi) serta opsi hapus/reconnect perangkat. |

---

### 5.4 FR4 — Marketplace
*Status Desain Figma: Lengkap untuk filter, banner promo, grid produk, keranjang, dan saran asisten (`8:357`).*

| ID | Kebutuhan | Prioritas | Status Desain | Spesifikasi Dinamis & Kriteria Penerimaan |
| :--- | :--- | :--- | :--- | :--- |
| **FR4.1** | **Pencarian Produk** | Must | Ada di desain | Kolom pencarian di header (*Cari perangkat IoT*) memfilter produk secara real-time berdasarkan nama, deskripsi, atau tipe koneksi. |
| **FR4.2** | **Filter Produk** | Must | Ada di desain | Panel filter kiri (dan bottom sheet di mobile): checkbox kategori (*Sensor Tanah*, *Sensor Cuaca*, *Sensor Air*, *Gateway*, *Kontroler*, *Paket lengkap*) dengan counter dinamis, dual-slider rentang harga (`Rp100 rb` – `Rp2 jt`), radio koneksi (*LoRa*, *WiFi*, *4G / Seluler*), tombol **Terapkan filter** dan **Atur ulang**. Tersedia juga chip kategori cepat & dropdown **Urutkan** (*Terlaris*, *Harga Termurah*, *Harga Termahal*, *Rating Tertinggi*). |
| **FR4.3** | **Daftar Produk** | Must | Ada di desain | Kartu produk berisi thumbnail ikon berwarna, tombol favorit (`♡`), judul, subjudul koneksi, rating & jumlah terjual, harga (`Rp...`), dan tombol `+` untuk menambah ke keranjang. |
| **FR4.4** | **Banner Promo** | Could | Ada di desain | Banner gradien hijau *Paket perdana: Sensor sawah diskon 20% untuk pembelian di atas Rp500.000 · berlaku sampai 31 Januari 2027* dengan tombol **Belanja sekarang ↗** yang memfilter kategori promo/sensor. |
| **FR4.5** | **Keranjang Dinamis** | Must | Ada di desain | Daftar item di keranjang dengan stepper `-` / `+` jumlah, tombol tutup/kosongkan, hitung otomatis **Subtotal**, **Diskon 20% sensor** (otomatis aktif jika subtotal sensor/keranjang > Rp500.000), **Ongkir** (`Rp15.000`), dan **Total**. |
| **FR4.6** | **Checkout** | Must | Sebagian (tombol Checkout ada) | Klik **Checkout ↗** membuka modal/langkah Checkout: alamat pengiriman lahan, pilihan metode bayar (Transfer Bank / QRIS / COD), ringkasan total, dan konfirmasi pesanan berhasil beserta nomor pesanan. |
| **FR4.7** | **Rekomendasi Asisten** | Could | Ada di desain | Kotak *Saran Asisten Srimukti* di bawah Checkout (*"Hujan deras sepekan ke depan. Pasang sensor level air di Blok A agar genangan terpantau."*), dengan klik cepat untuk menambahkan *Sensor Level Air Sawah* ke keranjang. |
| **FR4.8** | **Detail Produk & Riwayat Pesanan** | Should | Belum didesain | Klik kartu produk membuka modal detail spesifikasi teknis, rating, stok, dan tombol tambah ke keranjang dengan jumlah. Tersedia tab/modal **Riwayat Pesanan** untuk melihat pesanan yang telah dibuat. |

---

### 5.5 FR5 — Fitur Umum & Lanjutan
| ID | Kebutuhan | Prioritas | Status Desain | Spesifikasi Dinamis & Kriteria Penerimaan |
| :--- | :--- | :--- | :--- | :--- |
| **FR5.1** | **Navigasi Sidebar & Bottom Nav** | Must | Ada di desain | Berpindah mulus antar halaman *Beranda*, *Menu IoT*, *Marketplace*, *Kalender*, dan *Forum* dengan indikator aktif hijau (`#1FA155`). |
| **FR5.2** | **Peringatan Global** | Must | Ada di desain | Tombol `3 Peringatan ↗` di header membuka drawer/modal daftar seluruh peringatan aktif dari semua halaman dan memungkinkan tindak lanjut atau tandai sudah dibaca. |
| **FR5.3** | **Pengaturan** | Should | Sebagian (tombol gear ada) | Tombol gear di sidebar membuka modal/halaman Pengaturan: kelola daftar lahan, preferensi satuan & notifikasi hujan/baterai, serta mode sinkronisasi sensor. |
| **FR5.4** | **Kalender Tanam** | Should | Belum didesain | Halaman jadwal kegiatan tani bulanan/mingguan per lahan aktif (penyiraman, pemupukan, pengecekan hama, panen), tambah kegiatan baru, dan sinkron dengan *Tugas hari ini* di Beranda. |
| **FR5.5** | **Forum Petani** | Could | Belum didesain | Halaman diskusi komunitas petani: daftar topik (hama, pupuk, cuaca, IoT), pencarian & filter kategori, buat topik baru, suka/upvote, dan kirim balasan komentar. |

---

## 6. Spesifikasi Sistem Desain (Visual Guideline)

| Kategori | Token | Nilai | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Warna Primer** | `Green 500` | `#1FA155` | Logo, tombol primer, menu aktif, toggle aktif |
| | `Green 700` | `#15803D` | Teks badge sukses, tautan, total harga |
| | `Green 50` | `#E3F4E9` | Latar badge sukses, rekomendasi asisten, thumbnail |
| | `Gradient` | `linear-gradient(#2DB766, #148A47)` | Banner promo, kartu Kesehatan, panel Asisten & Login |
| **Warna Netral** | `Ink` | `#17211B` | Teks utama, angka metrik |
| | `Slate` | `#3A4A40` | Teks sekunder, label form |
| | `Muted` | `#77837C` | Label, caption, placeholder |
| | `Border` | `#E3E9E5` | Garis pemisah & border input |
| | `Surface Alt` | `#E8EEE9` | Latar luar dasbor |
| | `Canvas` | `#F4F7F5` | Latar input, item list dalam kartu |
| | `White` | `#FFFFFF` | Kartu dan input utama |
| | `Forest` | `#14281C` | Tombol Peringatan, label lahan di peta |
| **Warna Status** | `Warning Soft` / `Warning` | `#FDF3DC` / `#A06A16` | Peringatan cuaca & sinyal terputus |
| | `Info Soft` | `#DDEBF7` | Latar ikon berita/sensor air |
| **Tipografi** | `Font Family` | `Inter` (Light 300, Regular 400, Medium 500, SemiBold 600) | Display angka 40px Light, Judul halaman 26px Medium, Judul kartu 16px SemiBold, Item 13px SemiBold, Body 13px Regular/Medium, Label 12px, Caption 11px |
| **Bentuk & Efek** | `Card Radius` / `Shadow` | `20px – 24px` / `0px 4px 20px rgba(23, 51, 33, 0.06)` | Konsisten di seluruh kartu |

---

## 7. Kebutuhan Non-Fungsional (NFR)
1. **Responsivitas:** Layout menyesuaikan mulus di Desktop (`1440px`), Tablet (`768px`), dan Mobile (`390px`) tanpa horizontal overflow.
2. **Persistensi State Lokal:** Perubahan tugas selesai, kontrol perangkat IoT, perangkat baru, keranjang belanja, riwayat pesanan, kegiatan kalender, dan topik forum tersimpan di `localStorage` browser agar terasa seperti aplikasi nyata.
3. **Performa & Aksesibilitas:** Rendering cepat (Next.js App Router / React), kontras teks memenuhi standar keterbacaan, seluruh elemen interaktif dapat diakses lewat keyboard dan memiliki `aria-label` yang jelas.
