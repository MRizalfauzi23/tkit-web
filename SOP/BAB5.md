PANDUAN STANDARISASI PEMBUATAN CRUD (END-TO-END)

Bab ini adalah panduan praktis (Playbook) mutlak bagi seluruh Fullstack Developer. Setiap pembuatan fitur CRUD (Create, Read, Update, Delete) baru wajib mengikuti urutan 4 fase di bawah ini tanpa ada yang dilewati.

 
FASE 1: Fondasi Database & Model (Backend)
Pembuatan CRUD selalu dimulai dari struktur data, bukan dari antarmuka.
Migration (PostgreSQL):
Buat file migrasi menggunakan CLI: php artisan make:migration create_nama_tabel_table
Nama tabel wajib menggunakan snake_case dan berbentuk jamak (Contoh: fakultas, program_studi).
Model (Laravel 13+):
Buat file Model: php artisan make:model NamaModel
Nama Model wajib menggunakan PascalCase tunggal (Contoh: Fakultas).
Wajib mendefinisikan properti $fillable (untuk keamanan Mass Assignment) atau $guarded.

 
FASE 2: Kontrak API (Postman)
Sebelum menulis logika fungsi, developer wajib mendaftarkan rancangan endpoint di Postman agar Tim 1 bisa memvalidasi struktur datanya.
Buat folder khusus di Workspace Postman (Contoh: Master Fakultas).
Definisikan 5 endpoint standar CRUD:
GET /api/v1/fakultas (Menampilkan semua data)
POST /api/v1/fakultas (Menambah data baru)
GET /api/v1/fakultas/{id} (Menampilkan detail satu data)
PUT /api/v1/fakultas/{id} (Mengubah data)
DELETE /api/v1/fakultas/{id} (Menghapus data)
Wajib mengisi Example Response dengan format standar JSON { success, message, data, meta }.

 
FASE 3: Implementasi Pola 3-Layer (Backend)
Setelah kontrak Postman disetujui, eksekusi kode Backend wajib mengikuti hierarki 3 lapis secara berurutan:

 
Layer 1: Routing (routes/api.php)
Daftarkan route menggunakan fitur bawaan Laravel agar rapi.

 
Layer 2: Service Class (app/Services/FakultasService.php)
Pusat Logika: Seluruh manipulasi database (Eloquent ORM, validasi logika bisnis) wajib berada di sini.

 
Layer 3: Controller (app/Http/Controllers/FakultasController.php)
Tugas Controller: Hanya menerima Request, memvalidasi input (Form Request Validation), memanggil Service, dan memuntahkan Response JSON. Dilarang ada perintah Fakultas::create() di sini.

 
FASE 4: Integrasi Frontend (React Vite)
Setelah Backend selesai dan diuji di Postman, developer beralih ke Frontend.
Definisi API Service (src/services/api-fakultas.js)
Wajib membuat file service dengan kebab-case. Semua fungsi axios wajib dibungkus dengan JSDoc.

Integrasi Komponen UI (src/pages/master/data-fakultas.jsx)
Buat file UI dengan kebab-case. Panggil fungsi dari api-fakultas.js.
