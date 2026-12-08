# HomeFix – School Documentation Reference Draft

Use this reference alongside `docs/data_dictionary.md`, `docs/normalization_proof.md`, and your `/supabase/*.sql` files to complete your book-bound `.docx` final documentation.

---

## Chapter 1: Introduction

### 1.1 Background of the Study
Homeowners frequently rely on informal word-of-mouth referrals, scattered social media messages, and manual phone logs to hire plumbers, electricians, carpenters, AC technicians, painters, and cleaners. This leads to unclear pricing, missed schedules, no status visibility, and unverified service quality. **HomeFix – Home Repair and Maintenance Booking System** ("Your home, our priority.") digitizes the end-to-end service discovery, booking, payment tracking, and review workflow in a single unified relational web application.

### 1.2 Statement of the Problem
1. Customers lack a centralized directory to compare technician specialties, availability, ratings, and transparent prices.
2. Technicians lack structured tools to manage offered services, set custom pricing, toggle availability, and update appointment progress.
3. Manual booking logs fail to enforce referential integrity (such as ensuring a customer only books services a technician actually offers) and provide no real-time administrative reporting.

### 1.3 Objectives of the Project
* **General Objective:** To design, build, and deploy a secure, responsive full-stack home repair and maintenance marketplace using React + Vite, Supabase PostgreSQL, GitHub, and Vercel.
* **Specific Objectives (Database):**
  1. Design a 9-table relational schema in Third Normal Form (3NF) including two Many-to-Many junction tables (`technician_services` and `booking_services`).
  2. Enforce data integrity using Primary Keys, Foreign Keys (`ON DELETE CASCADE` / `RESTRICT`), `NOT NULL`, `UNIQUE`, and `CHECK` constraints.
  3. Secure every table with Row Level Security (RLS), role-based helper functions, PostgreSQL triggers, and summary SQL Views.
* **Specific Objectives (Web Development):**
  1. Implement Supabase Auth and Role-Based Access Control (RBAC) for **Customer**, **Technician**, and **Administrator** accounts.
  2. Deliver complete CRUD, keyword search, multi-filter controls, and live database-powered KPI dashboards across desktop and mobile viewports.

### 1.4 Scope and Limitations
* **Included:** User registration & login, 3 role-specific dashboards, service & technician search/filtering, multi-service appointment booking, booking lifecycle tracking (`pending` -> `accepted` -> `in_progress` -> `completed`), simulated payment recording, completed-job reviews, and Admin catalog/user moderation.
* **Limitations:** Payment processing in this release records simulated checkout confirmations (GCash, Card, Bank Transfer, Cash) rather than connecting to a live external payment gateway merchant API.

---

## Chapter 2: Database Design Summary

### Business Rules
1. Every authenticated user in `auth.users` has exactly one profile in `profiles` with a role of `customer`, `technician`, or `admin`.
2. Only users with `role = 'technician'` may hold an extended profile in `technicians` (1:1).
3. Each `service_categories` record groups one or more `services` (1:N).
4. Each technician may offer many services, and each service may be offered by many technicians (`M:N` resolved via `technician_services` with `custom_price`).
5. A customer may create zero or many `bookings` for a selected technician (`customer_id <> technician_id`).
6. Each booking may include one or more services (`M:N` resolved via `booking_services`), and a database trigger enforces that every booked service is actively offered by the chosen technician.
7. Each booking has at most one `payments` record (1:1) and at most one `reviews` record (1:1).
8. A customer may submit a review only after their booking status reaches `completed` (enforced by both RLS policy and database trigger).

---

## Chapter 3: System Architecture & Tech Stack
* **Client Browser (React 19 + Vite 8 + Tailwind CSS v4 on Vercel)** <-> **Supabase Auth & PostgREST API** <-> **Supabase PostgreSQL (9 3NF Tables, 4 Views, 7 Triggers, RLS Policies)**.
* SPA client-side routing (`react-router-dom`) is supported in production via `vercel.json` rewrites.

---

## Chapter 4: Environment Variables Table (Vercel)
| Variable Name | Configured In | Exposed to Browser? | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Vercel Env Vars + `.env.local` | Yes (Public URL) | Connects React frontend to Supabase API endpoint |
| `VITE_SUPABASE_ANON_KEY` | Vercel Env Vars + `.env.local` | Yes (Publishable Key; protected by RLS) | Authenticates browser requests under PostgreSQL RLS |

---

## Chapter 5: User Guide Summary
* **Customers:** Register/Login -> Browse **Services** or **Technicians** -> Select offered services -> Submit booking -> Track in **Customer Dashboard** -> Pay & Review after completion.
* **Technicians:** Register/Login -> Open **Technician Dashboard** -> Add offered services with custom prices -> Toggle availability -> Accept, Start, and Complete incoming bookings.
* **Administrators:** Login -> Open **Admin Dashboard** -> Monitor live KPIs -> Manage categories, services, user roles, technician verification, bookings, and payment statuses.
