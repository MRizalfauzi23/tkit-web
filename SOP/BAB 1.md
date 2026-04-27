TECH STACK & TOOLS REQUIREMENT

Bab ini menguraikan seluruh tumpukan teknologi (Tech Stack), alat kerja (Tools), dan kebutuhan spesifikasi lokal (Local Requirements) yang wajib digunakan oleh seluruh anggota tim proyek Sistem Akademik UCIC. Tidak ada toleransi untuk penggunaan teknologi di luar spesifikasi ini tanpa persetujuan Project Manager.

 
A. Arsitektur Utama (The Core Stack)
Sistem ini mengadopsi arsitektur Pure Headless (Decoupled), memisahkan antarmuka pengguna secara mutlak dari logika basis data.
Frontend (VPS 1): React SPA (Vite)
Framework: React.js dengan bundler Vite
UI Library: Tailwind CSS dipadukan dengan komponen Shadcn UI.
Fungsi: Bertanggung jawab 100% atas rendering antarmuka di browser klien (Client-Side Rendering).
Backend API (VPS 2): Laravel Latest Version
Environment: Minimum PHP 8.3+.
Fungsi: Berjalan sebagai REST API murni. Tidak ada rendering view (Blade) yang diizinkan untuk antarmuka pengguna. Menangani seluruh komputasi bisnis dan logika.
Database (VPS 3): PostgreSQL
Versi: PostgreSQL 15+.
Ekstensi Wajib: pgvector (Disiapkan sejak awal untuk menampung memori Agentic AI di fase pengembangan selanjutnya).

 
B. Standar Keamanan & Komunikasi Data
Sistem Autentikasi (CORS & XSS Protection)
Dilarang keras menyimpan token (JWT/Plain) di localStorage.
Sistem wajib menggunakan Laravel Sanctum (SPA Authentication). Pengiriman token menggunakan mekanisme HTTP-Only Cookies untuk mencegah pencurian token melalui eksploitasi XSS.
Format Respons API Mutlak
Seluruh balikan data dari Backend wajib mematuhi kerangka JSON berikut, tanpa terkecuali:

 

 
C. Manajemen Proyek & Alat Kolaborasi (Tools)
Manajemen Tugas & Pelacakan Bug: ClickUp
Seluruh pekerjaan (UI, API, revisi bug) wajib memiliki tiket di ClickUp. Dilarang mengerjakan fitur yang tidak ada tiketnya.
Version Control System: GitHub
Repositori diproteksi. Wajib menggunakan mekanisme Pull Request (PR) sebelum kode bisa digabungkan (Merge).
Dokumentasi & Kontrak API: Postman
Workspace: UCIC API Specs
Tim UI dilarang meminta atau menebak URL endpoint kepada Tim API. Semua Headers, Request Body, dan Response Example wajib tersedia di Postman.

 
D. Kebutuhan Lingkungan Lokal
Bagian ini wajib dibaca dan diinstal oleh team di laptop masing-masing sebelum mulai bekerja.
Kebutuhan Developer Frontend:
Node.js: Versi 20.x (LTS) atau terbaru.
Package Manager: npm
Ekstensi VS Code: ESLint (untuk pengecekan eror JS), Prettier (untuk merapikan kode secara otomatis), dan Tailwind CSS IntelliSense.
Kebutuhan Developer Backend:
PHP: Versi 8.3 atau terbaru.
Composer: Untuk manajemen dependency Laravel.
Local Server Engine: Sangat disarankan menggunakan Laravel Herd (untuk Windows/Mac) agar tidak perlu repot mengatur Nginx/Apache dan PHP secara manual, atau menggunakan XAMPP/Laragon (PHP 8.3).
Database GUI: DBeaver atau pgAdmin (Untuk melihat data PostgreSQL secara visual).
Ekstensi VS Code: PHP Intelephense (Wajib, untuk auto-complete kode OOP).
