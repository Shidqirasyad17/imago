# IMAGO

**IMAGO** adalah aplikasi web berbasis kecerdasan buatan (AI) untuk mengubah foto produk biasa menjadi foto katalog profesional, ditujukan khusus bagi pelaku UMKM yang belum sanggup menyewa studio foto maupun fotografer profesional. Proposal diajukan pada **Hackathon ARKAVIDIA** (tidak lolos tahap proposal); aplikasi dikembangkan mandiri sebagai purwarupa.

## Tampilan Aplikasi

| Landing Page | Halaman Editor |
| :---: | :---: |
| ![Landing Page IMAGO](docs/landing.png) | ![Halaman Editor IMAGO](docs/editor.png) |

## Contoh Hasil (Before & After)

### 1. Mode Individual — Kategori F&B (Meja Kayu Klasik)

| Foto Produk Asli (Before) | Hasil Generate IMAGO (After) |
| :---: | :---: |
| <img src="docs/bahan1.png" alt="Bahan 1" width="280" /> | <img src="docs/hasil1.png" alt="Hasil 1" width="280" /> |

### 2. Mode Gabungan — Kategori Beauty (Luxury / Elegant)

| Foto Produk Asli (3 Input) | Variasi Hasil 1 | Variasi Hasil 2 |
| :---: | :---: | :---: |
| <img src="docs/bahan2-1.jpeg" alt="Bahan 2-1" width="110" /><br/><img src="docs/bahan2-2.jpeg" alt="Bahan 2-2" width="110" /><br/><img src="docs/bahan2-3.jpeg" alt="Bahan 2-3" width="110" /> | <img src="docs/hasil2.png" alt="Hasil 2 Variasi 1" width="280" /> | <img src="docs/hasil2-2.png" alt="Hasil 2 Variasi 2" width="280" /> |

### 3. Ekspor Multi-Rasio (HTML5 Canvas)

| Instagram Post (`1080×1080`) | Instagram Story (`1080×1920`) |
| :---: | :---: |
| <img src="docs/hasil1.png" alt="Ekspor Instagram Post 1080x1080" width="280" /> | <img src="docs/imago-instagram-story.png" alt="Ekspor Instagram Story 1080x1920" width="160" /> |

## Arsitektur

Aplikasi ini terbagi menjadi dua komponen utama yang berjalan secara terpisah:

- **Frontend (`frontend/`)**: Dibangun menggunakan **React 19**, **Vite**, **Tailwind CSS**, dan **React Router**. Menangani tampilan landing page, drag-and-drop upload multi-file, pemilihan mode/kategori/preset gaya, tampilan hasil, serta resize gambar di sisi klien menggunakan HTML5 Canvas sebelum diunduh.
- **Backend (`backend/`)**: Dibangun menggunakan **FastAPI**, **Pillow (PIL)**, dan **Google GenAI SDK (`google-genai`)**. Menerima gambar dari frontend, merangkai instruksi prompt sesuai kategori dan gaya visual, lalu memanggil model **`gemini-2.5-flash-image`** untuk menghasilkan foto produk baru.

### Alur Kerja

```text
Upload foto produk (Frontend)
  → Kirim FormData ke POST /generate/ (Backend FastAPI)
  → Prompt dirangkai dari kategori produk + preset gaya visual
  → Diproses oleh Gemini 2.5 Flash Image
  → Hasil gambar dikembalikan sebagai Base64 PNG
  → Tampil di halaman Editor & siap diunduh sesuai rasio pilihan
```

## Fitur

| Fitur | Detail |
| :--- | :--- |
| **2 Mode Generate** | **Satu per satu (Individual)** untuk memproses tiap foto produk secara terpisah, atau **Gabungan** untuk menyatukan beberapa produk dalam satu komposisi pemotretan. |
| **6 Kategori Produk** | **Umum** (deteksi otomatis), **Fashion** (close-up dipakai model tanpa wajah), **F&B**, **Beauty**, **Tech**, dan **Home** — masing-masing dilengkapi prompt khusus di backend. |
| **6 Preset Gaya Visual** | **Studio Putih**, **Outdoor / Alam**, **Meja Kayu Klasik**, **Festive / Promo**, **Luxury / Elegant**, dan **Flat Lay**. |
| **Upload Multi-File** | Mendukung *drag & drop* maupun file picker untuk mengunggah beberapa foto produk sekaligus lengkap dengan pratinjau thumbnail. |
| **Ekspor Multi-Rasio (Canvas)** | Unduh hasil langsung sesuai ukuran platform: **Instagram Post** (`1080×1080`), **Instagram Story** (`1080×1920`), **Facebook / Marketplace** (`1200×1200`), **Shopee / Tokopedia** (`800×800`), atau **Original**. |

## Cara Menjalankan

### 1. Backend

Salin file contoh environment lalu isi `GOOGLE_API_KEY` di `backend/.env`:

```bash
cd backend
cp .env.example .env
```

```env
GOOGLE_API_KEY=your_google_api_key_here
```

(Disarankan menggunakan virtual environment) Install dependensi dan jalankan server FastAPI di port `8001`:

```bash
pip install -r requirements.txt
uvicorn main:app --port 8001
```

### 2. Frontend

Buka terminal baru, install dependensi, lalu jalankan development server:

```bash
cd frontend
npm install
npm run dev
```

Buka aplikasi di browser pada alamat default Vite: `http://localhost:5173`.

> **Catatan:** Secara default, frontend memanggil backend di `http://localhost:8001` (dapat diubah melalui environment variable `VITE_API_URL`). Pastikan server backend sudah berjalan sebelum melakukan generate.

## Catatan Biaya & Keamanan

- **Biaya API:** Setiap kali tombol **Generate** ditekan, backend memanggil API **Google Gemini (`gemini-2.5-flash-image`)** yang merupakan layanan berbayar (sesuai tarif/kuota Google AI Studio atau Google Cloud Billing). Mode *Individual* dengan beberapa file akan memanggil API sebanyak jumlah file yang diunggah.
- **Keamanan Deployment:** Backend ini **TIDAK ditujukan untuk di-deploy ke publik secara langsung** tanpa menambahkan mekanisme autentikasi pengguna, *rate limiting*, dan pembatasan kuota (*spend cap* / *usage quota*). CORS saat ini masih terbuka (`allow_origins=["*"]`) untuk kemudahan pengembangan lokal.
- **Kerahasiaan API Key:** Jangan pernah melakukan commit file `backend/.env` ke repositori publik.

## Batasan & Rencana

Projek ini merupakan purwarupa (*prototype*) mandiri dengan beberapa batasan yang disadari:

- Hanya memiliki **satu endpoint** (`POST /generate/`).
- **Tanpa autentikasi** dan manajemen pengguna.
- **Tanpa riwayat atau penyimpanan hasil** (hasil gambar hanya berada di memori browser selama sesi aktif).
- **Tanpa antrean (*job queue*)** — request diproses secara sinkron per panggilan HTTP.
- **Belum di-deploy** ke server produksi.
- **Belum memiliki unit test** maupun integration test otomatis.

Rencana pengembangan ke depan meliputi penambahan autentikasi & kuota per pengguna, penyimpanan riwayat hasil ke object storage, antrean proses asinkron, serta cakupan automated testing.

## Struktur Repo

```text
imago-app/
├── .gitignore
├── LICENSE
├── README.md
├── docs/
│   ├── landing.png
│   ├── editor.png
│   ├── bahan1.png
│   ├── hasil1.png
│   ├── imago-instagram-story.png
│   ├── bahan2-1.jpeg
│   ├── bahan2-2.jpeg
│   ├── bahan2-3.jpeg
│   ├── hasil2.png
│   └── hasil2-2.png
├── backend/
│   ├── .env.example
│   ├── main.py
│   └── requirements.txt
└── frontend/
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/
    │   └── vite.svg
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── assets/
        │   ├── product1.png
        │   ├── product2.png
        │   └── product3.png
        └── pages/
            ├── Editor.jsx
            └── Home.jsx
```

## Lisensi

Proyek ini dilisensikan di bawah **MIT License** — © 2026 **Shidqi Rasyad Firjatulah**. Lihat file [LICENSE](LICENSE) untuk detail selengkapnya.
