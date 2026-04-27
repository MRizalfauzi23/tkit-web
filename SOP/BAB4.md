SOP DOKUMENTASI SISTEM, KODE, DAN API

Dokumentasi adalah "Sumber Kebenaran Tunggal" (Single Source of Truth). Setiap anggota tim wajib mencatat alur, kode, dan API yang mereka bangun. Pekerjaan tidak dianggap selesai (tidak boleh digeser ke status Closed) jika dokumentasinya belum rampung.

 
A. Dokumentasi Sistem & Infrastruktur (System Documentation)
Semua panduan level tinggi dan arsitektur operasional wajib disimpan di ClickUp Docs (di dalam Space "Sistem Akademik UCIC").

 
Business Logic & Flowchart: Setiap modul krusial (seperti Alur Pendaftaran Mahasiswa atau Alur Pengisian KRS) wajib memiliki penjabaran logika bisnis atau flowchart di ClickUp sebelum kode dieksekusi.
Entity Relationship Diagram (ERD): Perubahan atau penambahan tabel baru pada PostgreSQL wajib diperbarui pada dokumen ERD utama tim.
Server & Deployment Guide: Dokumen rahasia yang berisi tata cara deployment, alamat IP VPS , port yang digunakan, dan perintah restart Nginx/Docker. Akses dokumen ini dibatasi hanya untuk Tim 1 (PM & Lead).

 
B. Dokumentasi Kode Repositori (Code Documentation)
Seluruh kode yang ditulis wajib memiliki dokumentasi inline (di dalam file kode) untuk memudahkan Code Review dan perawatan jangka panjang.

 
File README.md Repositori:
Setiap repositori GitHub (baik Frontend maupun Backend) wajib memiliki file README.md di root folder yang berisi:
Cara instalasi proyek di lokal (perintah npm install, composer install, dsb).
Cara menyalin .env.example ke .env beserta daftar variabel lingkungan (Environment Variables) yang dibutuhkan.
Cara menjalankan development server (perintah npm run dev, php artisan serve).

  2. Standar Komentar Backend (PHPDoc):
Setiap Controller dan Service di Laravel 13+ wajib memiliki PHPDoc di atas deklarasi fungsinya. Ini mutlak untuk mendeskripsikan parameter dan balikan data.

  3. Standar Komentar Frontend (JSDoc):
Setiap fungsi pemanggilan API di dalam folder src/services/ dan setiap komponen UI (Reusable Component) yang kompleks wajib memiliki JSDoc.

 
C. Dokumentasi API (Postman Contract)
Postman adalah satu-satunya jembatan komunikasi antara Backend dan Frontend. Tim UI dilarang menggunakan endpoint yang belum terdokumentasi sempurna di Postman.

 
Workspace & Collection:
Seluruh dokumentasi API disimpan di Team Workspace Postman: UCIC API Specs.
Koleksi dipecah berdasarkan modul (Contoh: 01 - Auth, 02 - Master Data, 03 - KRS).

 
Komponen Wajib Setiap Endpoint:
Tim Backend yang menambahkan endpoint baru wajib mengisi 5 elemen mutlak berikut:
Method & URL: Gunakan Environment Variable (Contoh: {{BASE_URL}}/api/v1/fakultas).
Deskripsi: Penjelasan singkat kegunaan endpoint.
Headers: Wajib mencantumkan Authorization: Bearer {{ACCESS_TOKEN}} untuk endpoint yang dilindungi Sanctum.
Request Body/Params: Menyediakan contoh parameter Query (untuk GET) atau raw JSON Body (untuk POST/PUT).
Response Examples (Sangat Krusial): Developer Backend wajib melakukan Save as Example untuk skenario "Sukses (200)" dan skenario "Error (400/404/500)". Hal ini memungkinkan Frontend melakukan proses Mocking Data meskipun Backend belum selesai di-deploy.

 
