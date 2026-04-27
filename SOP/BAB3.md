ARSITEKTUR, STRUKTUR FOLDER, & KONVENSI KODE

Bab ini memuat aturan teknis mutlak (Technical Golden Rules) yang wajib dipatuhi oleh seluruh pengembang. Pelanggaran terhadap salah satu poin di bawah ini akan mengakibatkan penolakan otomatis (Auto-Reject) pada saat Pull Request.

 
A. Arsitektur Makro (Pure Headless)
Sistem berjalan pada topologi server terpisah (Decoupled):
Frontend (UI): React SPA (Vite). Murni menangani interaksi pengguna dan rendering antarmuka. Dilarang memiliki akses langsung ke database.
Backend (API): Laravel 13+. Bertindak sebagai Headless API. Menangani keamanan (Sanctum), validasi, dan logika bisnis.
Database: PostgreSQL. Hanya menerima koneksi internal dari server Backend.

 
B. Standar Penamaan Global (Naming Conventions)
Konsistensi penamaan wajib diikuti di seluruh ekosistem:
File Backend (PHP): Wajib PascalCase (Contoh: MahasiswaController.php, MahasiswaService.php). Pengecualian untuk file konfigurasi bawaan Laravel.
File Frontend (React/JS): Wajib kebab-case (Contoh: data-mahasiswa.jsx, api-mahasiswa.js, ui-button.jsx).
Fungsi & Variabel: Wajib camelCase (Contoh: getMahasiswaData(), totalSks).
Model & Interface: Wajib PascalCase (Contoh: MahasiswaModel, IUserCredentials).
Tabel Database (PostgreSQL): Wajib snake_case dalam bentuk jamak/plural (Contoh: users, program_studi).

 
C. Struktur Folder & Kode Backend (Laravel 13)
Backend wajib menerapkan Pola 3-Layer (Route ➔ Controller ➔ Service). Dilarang keras memanggil model atau melakukan komputasi database langsung di dalam Controller.

 
Hierarki Folder Wajib:

Standar Respons JSON API Mutlak:
Setiap fungsi Controller wajib mengembalikan format struktur berikut:

Contoh Implementasi Kode (Sesuai SOP):

 
D. Struktur Folder & Kode Frontend (React Vite)
Frontend wajib memisahkan antara komponen tampilan (UI) dan logika pemanggilan jaringan (API). Dilarang keras melakukan impor axios atau memanggil fungsi fetch langsung di dalam komponen View/Page.

 
Hierarki Folder Wajib:

Isolasi Logika API (Folder Services):
Semua panggilan API harus dibungkus dalam fungsi di dalam folder src/services/ dan dilengkapi dengan JSDoc comments.

 
Pemanggilan di Komponen UI:
