# HomeFix – Home Repair and Maintenance Booking System

> **"Your home, our priority."**

HomeFix is a full-stack multi-role web marketplace that connects homeowners with skilled repair and maintenance technicians. Built with **React + Vite**, **Tailwind CSS**, and **Supabase (PostgreSQL + Auth + Row Level Security)**, and hosted on **Vercel**.

---

## Live Deployment

* **Production URL (Vercel):** `https://<your-homefix-app>.vercel.app` *(Update after Vercel deployment)*
* **Repository:** `https://github.com/zhiemjaylamonon5-max/homefix`

---

## Key Features & User Roles

### 1. Customer
* Register, sign in, and manage account profile
* Browse 6 core home repair categories (*Plumbing, Electrical, Carpentry, Air Conditioning Repair, Painting, Home Cleaning*)
* Search and filter technicians by name, service area, availability, service offered, and minimum rating
* View technician profiles, custom service prices, and verified reviews
* Book appointments with multiple services, service address, preferred date/time, and issue description
* Track booking lifecycle (`pending` -> `accepted` -> `in_progress` -> `completed`), cancel pending requests, record payments, and submit ratings/reviews after completed jobs

### 2. Technician
* Register as a technician and toggle real-time availability
* Full CRUD management of offered services and custom prices (`technician_services`)
* Accept, reject, start, and complete incoming customer bookings
* View customer reviews and job KPIs

### 3. Administrator
* Real-time platform KPI summary powered by `admin_dashboard_summary` SQL view
* Full CRUD on service categories and catalog services
* Manage user accounts, roles, active flags, and technician verification statuses
* Monitor all bookings, payments, and customer reviews

---

## Technology Stack

* **Frontend:** React 19, Vite 8, TypeScript, React Router DOM
* **Styling & UI:** Tailwind CSS v4 (`Poppins` + `Inter`), Lucide Icons
* **Backend & Database:** Supabase (PostgreSQL, Supabase Auth, PostgREST, Row Level Security)
* **Version Control & Hosting:** Git, GitHub, Vercel (SPA rewrite via `vercel.json`)

---

## Database Architecture (9 Tables in 3NF)

All SQL scripts are organized in `/supabase/`:
1. `supabase/schema.sql` — 9 normalized tables (`profiles`, `technicians`, `service_categories`, `services`, `technician_services`, `bookings`, `booking_services`, `payments`, `reviews`), PK/FK/CHECK/UNIQUE constraints, indexes, and RLS activation.
2. `supabase/functions.sql` — Security helpers (`is_admin()`, `is_technician()`) and trigger functions.
3. `supabase/triggers.sql` — Auto-profile signup trigger (`on_auth_user_created`), role escalation guard, technician-service offer validator, completed-booking review validator, and timestamp triggers.
4. `supabase/views.sql` — `technician_directory_view`, `public_reviews_view`, `booking_summary_view`, and `admin_dashboard_summary`.
5. `supabase/policies.sql` — Schema/table `GRANT` statements and granular RLS policies across all 9 tables.
6. `supabase/seed.sql` — Initial catalog data for 6 service categories and 18 services.

Supporting documentation in `/docs/`:
* `docs/data_dictionary.md`
* `docs/normalization_proof.md`
* `docs/school_project_guide.md`

---

## Local Setup Guide

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Create a `.env.local` file in the project root (never commit `.env.local` to GitHub):
   ```env
   VITE_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
   VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY"
   ```
   *(Security note: Never place a Supabase `service_role` or secret key in any `VITE_*` variable.)*
3. **Run the development server:**
   ```bash
   npm run dev
   ```
4. **Build for production:**
   ```bash
   npm run build
   ```
