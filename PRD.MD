# PRD — Certificate Generator

> Web aplikasi satu halaman (SPA) untuk menghasilkan e-sertifikat secara massal, beroperasi sepenuhnya di sisi klien.

---

## 1. Product Overview

Sebuah web aplikasi satu halaman (SPA) untuk menghasilkan **e-sertifikat secara massal**. Aplikasi ini beroperasi sepenuhnya di sisi klien (*client-side*) untuk memastikan **privasi data** dan **kecepatan proses** tanpa memerlukan database atau backend.

---

## 2. User Persona

| Aspek | Detail |
| --- | --- |
| **Role** | Admin Webinar / Tim Operasional Kantor |
| **Pain Point** | Capek edit nama satu-satu di Canva/Photoshop untuk puluhan peserta setiap minggu |
| **Need** | Upload template, upload list nama (CSV), atur posisi, lalu download semua sekaligus |

---

## 3. Core Features (Functional Requirements)

### A. Template & Layout Management

- **Upload Image** — Mendukung format **PNG / JPG** sebagai base design sertifikat.
- **Visual Editor (Canvas-based)**
  - Pengguna dapat menambahkan **layer teks** (Nama Peserta, Nama Event, Nama Penyelenggara).
  - Fitur **Drag-and-Drop** untuk memposisikan teks di atas template.
- **Pengaturan Style**
  - Font size
  - Font family (Google Fonts integration)
  - Color picker
  - Text alignment
- **Dynamic Scaling** — Menghitung lebar teks secara otomatis agar tidak keluar dari area sertifikat (*auto-font-size scaling*).

### B. Data Processing

- **CSV Parser** — Menggunakan **PapaParse** untuk memproses file CSV menjadi *array of objects*.
- **Variable Mapping** — User dapat memilih kolom mana dari CSV yang akan dipetakan ke field "Nama Peserta" di template.

### C. Bulk Generation & Export

- **Live Preview** — Menampilkan satu contoh hasil sertifikat sebelum proses bulk dimulai.
- **Browser-Side Rendering** — Menggunakan `html2canvas` atau **Canvas API** untuk menggabungkan gambar dan teks.
- **Export Options**
  - **Single PDF** — Satu file PDF berisi semua sertifikat (menggunakan `jsPDF`).
  - **ZIP Images** — Kumpulan file JPG/PNG yang dipacking dalam satu `.zip` (menggunakan `JSZip`).

---

## 4. Technical Stack

| Kategori | Teknologi |
| --- | --- |
| **Framework** | React.js (Vite) |
| **Styling** | Tailwind CSS |
| **CSV Parsing** | PapaParse |
| **PDF Generation** | jsPDF |
| **HTML-to-Image** | html2canvas / Canvas API (Native Browser) |
| **File Packaging** | JSZip |
| **Icons** | Lucide-react |

---

## 5. User Flow (UX)

```
┌─────────────────────────────────────────────────────────────────┐
│  1. User masuk ke dashboard                                     │
│     └─▶ Upload Template (PNG)                                   │
│                                                                 │
│  2. Tambah layer teks                                           │
│     └─▶ Geser posisi sesuai desain                              │
│     └─▶ Atur font & warna                                      │
│                                                                 │
│  3. Upload CSV                                                  │
│     └─▶ Pilih kolom "Nama"                                      │
│                                                                 │
│  4. Klik "Generate Preview"                                     │
│     └─▶ Validasi visual                                         │
│                                                                 │
│  5. Klik "Download All"                                         │
│     └─▶ Browser memproses semua baris CSV                       │
│     └─▶ File ZIP / PDF terunduh otomatis                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Non-Functional Requirements

| Requirement | Detail |
| --- | --- |
| **Privacy** | Tidak ada data yang dikirim ke server — *Pure Client-Side*. |
| **Performance** | Mampu menangani hingga **100–200 baris** data tanpa membuat browser freeze. Gunakan *Web Workers* jika diperlukan untuk proses rendering berat. |
| **Responsive** | Dashboard dapat diakses nyaman di **desktop**. |
