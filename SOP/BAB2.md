ATURAN & TATA CARA PENGGUNAAN GITHUB

Sistem kontrol versi (GitHub) adalah area dengan pengawasan ketat. Tidak ada satupun anggota tim yang diizinkan melakukan perintah git push secara langsung ke cabang utama (main, staging, atau development). Seluruh perubahan wajib melalui skema Pull Request (PR).

 
A. Hierarki & Proteksi Cabang (Branching Strategy)
Repositori dibagi menjadi 4 level cabang untuk melindungi server operasional dari kode yang belum teruji:

 
main (Production - Tahap Akhir):
Berisi kode final yang sudah disetujui pihak kampus. Terhubung langsung ke VPS Production.
Akses Merge: Hanya Project Manager.

 
staging (UAT & Testing Server):
Berisi fitur gabungan yang siap didemonstrasikan ke kampus dan diuji akhir oleh Bug Hunter.
Akses Merge: Hanya Tim 1 (Project Manager dan Fullstack Developer)

 
development (Integration Branch):
Cabang pertemuan seluruh fitur yang dikerjakan oleh Tim 1 dan Tim 2. Lingkungan tempat Bug Hunter melakukan pengujian awal secara brutal.
Akses Merge: Hanya Tim 1 setelah lolos Code Review.

 
feature/ & bugfix/ (Cabang Kerja Developer):
Cabang isolasi tempat masing-masing Fullstack Developer menulis kode. Dibuat dengan mencabangkan kode dari development.

 
B. Aturan Penamaan Cabang (Branch Naming)
Setiap membuat cabang kerja baru, developer wajib menyertakan ID Tiket ClickUp agar riwayat pekerjaan dapat dilacak silang.

 
Fitur Baru: feature/[ID-ClickUp]-[deskripsi-singkat]
Contoh: feature/CU-105-crud-data-dosen
Perbaikan Bug: bugfix/[ID-ClickUp]-[deskripsi-singkat]
Contoh: bugfix/CU-112-fix-error-login-sanctum

 
C. Standar Penulisan Commit (Conventional Commits)
Setiap melakukan commit, pesan wajib menggunakan format standar Enterprise agar log sejarah mudah dibaca. Dilarang keras menggunakan pesan commit asal (seperti: "update", "fix bug", "test").

 
feat: ➔ Menambahkan fitur atau endpoint baru. (Contoh: feat: add GET list program studi)
fix: ➔ Memperbaiki bug atau error. (Contoh: fix: resolve CORS issue on login)
refactor: ➔ Merapikan kode tanpa mengubah fungsi. (Contoh: refactor: move query to MahasiswaService)
docs: ➔ Memperbarui dokumentasi (Readme/Postman).
ui: ➔ Khusus untuk perubahan tampilan di React Vite tanpa menyentuh API.

 
D. Prosedur Pull Request (PR) & Sinkronisasi
Saat developer selesai mengerjakan tiket, urutan komando berikut wajib dijalankan:

 
Sinkronisasi Lokal (Wajib Sebelum PR):
Developer wajib menarik pembaruan terbaru dari cabang development ke cabang fitur mereka untuk mengecek apakah ada bentrok kode (Merge Conflict).
git checkout development
git pull origin development
git checkout feature/CU-105-crud-data-dosen
git merge development 2. Penyelesaian Konflik: Jika terjadi bentrok kode (indikator merah di VS Code), Developer yang bersangkutan yang wajib menyelesaikan konflik tersebut di laptopnya, bukan Tim 1. 3. Membuka Pull Request: Setelah aman, Push ke GitHub dan buka PR menuju cabang development. 4. Deskripsi PR: PR wajib mencantumkan tautan ke tiket ClickUp dan penjelasan singkat fitur yang dibuat. 5. Review Assignment: Tambahkan PM atau Lead Fullstack 1 sebagai Reviewers. Pindahkan tiket di ClickUp ke kolom CODE REVIEW.

 
E. Kebijakan Penolakan (Reject Policy)
Tim 1 memiliki hak veto penuh untuk langsung menutup/menolak PR tanpa kompromi jika menemukan hal berikut:
Developer mencoba Merge kode yang masih memiliki bentrok (Merge Conflict).
Kode melanggar Pola 3-Layer (Logika bisnis berada di Controller atau Route).
Balikan API tidak menggunakan format standar { success, message, data, meta }.
Rahasia kredensial (seperti password DB atau API Keys) ikut ter-commit ke GitHub.

 
