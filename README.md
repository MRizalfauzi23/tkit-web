# TKIT Web

Sistem PPDB, Angket, E-Raport, Website sekolah, FCM push notification, dan PWA untuk admin panel.

## Requirement

- PHP 8.2+
- Composer
- Node.js 20+
- MySQL / MariaDB

## Setup Lokal

```bash
cp .env.example .env
composer install
npm install
php artisan key:generate
php artisan migrate
npm run build
```

Jalankan aplikasi:

```bash
php artisan serve
```

## Queue Worker (Wajib untuk push notification job)

```bash
php artisan queue:work
```

## Konfigurasi Penting

- Midtrans di menu admin: `Setting Midtrans`
- Firebase/FCM di menu admin: `Setting FCM`
- Pastikan browser akses via HTTPS untuk PWA dan Web Push.

## Persiapan Push ke GitHub

Repository ini sudah disiapkan agar file sensitif tidak ikut push (`.env`, key, service account JSON).

Langkah push:

```bash
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

## Catatan Keamanan

- Jangan pernah commit `.env`.
- Jika private key Firebase sempat terekspos, segera rotate key di Firebase Console.

