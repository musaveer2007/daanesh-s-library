# Daanesh Durriya's Library

> *"Every Book Holds a Universe."*

A refined, publishing-house-inspired React + TypeScript + Tailwind CSS frontend for **Daanesh Durriya's Library**—a personal physical book lending library with a public editorial catalogue, customer account dashboard, and curator administration interface.

---

## 1. Quick Start

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher

### Installation & Development
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build
```bash
npm run build
npm run preview
```

---

## 2. Design System

Inspired by international university press catalogues (minimal horizontal navigation, generous whitespace, thin `#EAEAEA` rules, rectangular 2:3 book covers, and restrained visual hierarchy):

| Token | Value | Usage |
| :--- | :--- | :--- |
| Primary Background | `#FFFFFF` | Main canvas |
| Secondary Background | `#F8F8F6` | Subtle cards, sidebars, editorial panels |
| Muted Beige | `#F2EEE8` | Editorial highlights (Daanesh's Pick, Book of the Month) |
| Primary Typography | `#242424` | Headings & primary body |
| Secondary Typography | `#777777` | Authors, metadata, supporting copy |
| Subtle Border | `#EAEAEA` | Thin editorial hairlines |
| Accent Burgundy | `#812D42` | Primary CTAs, active filters, selected states |

**Typography**
- **Playfair Display** — Large editorial headings and book titles
- **Inter** — Minimal interface controls, navigation, tables, and forms
- **Cormorant Garamond** — Literary subtitles, pull quotes, and editorial accents

---

## 3. Adding Daanesh's Portrait & Real Book Covers

This project is architected so real photographs can be added with **zero code changes**:

1. **Daanesh Durriya's Editorial Portrait**:
   Save her actual photograph to:
   ```
   public/images/daanesh-portrait.jpg
   ```
   The `EditorialPortrait` component on both the Homepage Hero and the About Daanesh page will automatically display her unedited portrait in a clean 4:5 rectangular editorial frame.

2. **Physical Book Cover Images**:
   Save rectangular 2:3 cover photographs to:
   ```
   public/covers/<book-slug>.jpg
   ```
   For example: `public/covers/the-kite-runner.jpg`, `public/covers/divine-rivals.jpg`, `public/covers/the-sealed-nectar.jpg`.
   Until a cover image is placed in `public/covers/`, `BookCover.tsx` renders a cohesive publishing-house typographic jacket. You can also upload cover previews directly inside **Admin → Add Book / Edit Book**.

---

## 4. Complete Page Map

### Public Website
- `/` — Editorial Homepage (Hero with Daanesh's portrait, Featured Books, Explore the Collection, Recently Added, Daanesh's Pick, Reading Journal, About, Footer)
- `/books` — Explore Books (15+ category filters, discreet sorting, expandable search, responsive 5/4/3/2 column grid)
- `/books/:slug` — Book Details (Full metadata, live rental fee + deposit calculator, borrower request form without registration, email/WhatsApp confirmation, Reader Reviews, Same Author / Similar / Related books)
- `/categories` — Subject Directory
- `/about` — About Daanesh (*"Behind Every Collection, There's a Story."*)
- `/journal` & `/journal/:slug` — Reading Journal & Article Reader
- `/book-of-the-month` — Book of the Month Feature
- `/wishlist` — Personal Wishlist (stored locally in `localStorage`)
- `/contact` — Contact & Borrowing Guidelines
- `/index` — Alphabetical A–Z Catalogue Index (Title & Author views)

### Administration Interface (`/admin`)
- `/admin/login` — Separate, secure Administrator Sign In
- `/admin` — Admin Overview (8 minimal operational metrics + pending requests)
- `/admin/books` — Manage Books (search, filter, edit, delete)
- `/admin/books/new` — Add New Book (with cover upload preview)
- `/admin/books/:id/edit` — Edit Book
- `/admin/categories` — Manage Categories
- `/admin/requests` — Rental Requests (View Request modal, Approve, Reject)
- `/admin/rentals` — Active Rentals
- `/admin/returns` — Returns Management (check-in condition & deposit refund queue)
- `/admin/customers` — Customer Management
- `/admin/payments` — Payments & Security Deposit Ledger
- `/admin/journal` — Reading Journal Management (publish, edit, draft, delete)
- `/admin/settings` — Website Settings (configurable 3/7/14/30-day rental durations, delivery fee, Daanesh's Pick & Book of the Month)

---

## 5. Folder Architecture

```text
src/
├── assets/          # Media path resolver (media.ts)
├── components/
│   ├── books/       # BookCover, BookCard, BookGrid
│   ├── common/      # Button, StatusBadge, Modal, EmptyState, EditorialPortrait, Toast
│   ├── journal/     # JournalCard
│   └── navigation/  # PublicNavbar, Footer
├── context/         # LibraryContext (centralized reactive state)
├── data/            # Structured mock data (books, categories, journal, operations)
├── hooks/           # useBookFilter, useScrollToTop
├── layouts/         # PublicLayout, AuthLayout, AdminLayout
├── pages/
│   ├── public/      # 11 public editorial pages
│   └── admin/       # AdminLoginPage + 12 administration pages
├── services/        # supabase.ts (Supabase client, RPC calls & admin auth)
├── types/           # TypeScript domain models (index.ts)
└── utils/           # INR currency, date, slug, WhatsApp, and fee formatters
```

---

## 6. Supabase Integration Setup

1. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor to create tables, Storage buckets (`book-covers`, `library-media`), RLS policies, and server-validated RPCs (`submit_rental_request`, `approve_rental`, `reject_rental`, `mark_rental_returned`).
3. Create Daanesh's administrator user in Supabase Authentication and insert her `auth.users.id` into `public.admin_users`.
