# Daily Task

Board ala Kanban untuk tugas harian, dengan pengingat. Next.js + Tailwind + Firebase (opsional).

## Jalankan

```
npm install
npm run dev
```

Tanpa konfigurasi Firebase, aplikasi jalan dalam mode lokal (data di browser).

## Aktifkan Firebase (gratis, sinkron antar perangkat)

1. Buat project di https://console.firebase.google.com (paket Spark, gratis).
2. **Build → Authentication → Sign-in method**: aktifkan **Google**.
3. **Build → Firestore Database → Create database** (mode production).
4. Tab **Rules** di Firestore: tempel isi `firestore.rules`, lalu **Publish**.
5. **Project settings → General → Your apps → Web app (`</>`)**: daftarkan app, salin nilai `firebaseConfig`.
6. Salin `.env.local.example` ke `.env.local` dan isi 4 nilainya.
7. **Authentication → Settings → Authorized domains**: tambahkan domain Vercel Anda (misalnya `nama-app.vercel.app`).

## Deploy ke Vercel

Di Vercel, **Settings → Environment Variables**: isi 4 variabel yang sama dengan `.env.local`, lalu redeploy.
