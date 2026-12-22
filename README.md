# Project Board

Kanban board bergaya ClickUp (dark mode). Next.js 14 + React 18 + Tailwind CSS + Lucide Icons.
Data disimpan di LocalStorage browser (key `pm-clickup:v1`).

## Jalankan

```
npm install
npm run dev
```

## Struktur

```
app/                  layout, halaman, CSS global
components/
  AppShell.tsx        susunan sidebar + header + konten
  layout/             Sidebar, Header (breadcrumb, tab view, filter, search, Add Task)
  board/BoardView     Kanban + drag and drop (dnd-kit)
  views/              ListView, TableView, Home/Inbox/My Tasks
  task/TaskModal      detail tugas (judul, deskripsi, status, prioritas, tanggal, subtasks)
  ui.tsx              Avatar, PriorityFlag
lib/
  types.ts            tipe data + daftar member dan prioritas
  seed.ts             data awal
  store.tsx           state + aksi + penyimpanan LocalStorage
  utils.ts            helper
```

Untuk reset data, hapus key `pm-clickup:v1` di DevTools → Application → Local Storage.
