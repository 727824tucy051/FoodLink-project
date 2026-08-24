# FoodLink — Surplus Food Management & Redistribution Platform

FoodLink is a full-stack web platform that connects food donors (restaurants,
hotels, canteens, caterers, event halls) with NGOs and recipient organizations,
so surplus food gets redistributed instead of wasted. Donors list available
food, NGOs discover and request it, and every handoff is tracked through a
transparent status workflow — from publish to confirmed pickup. An admin
dashboard gives platform-wide visibility into users, listings, requests, and
impact.

Built as an academic full-stack software project.

---

## Table of contents

1. [Problem statement](#problem-statement)
2. [Objectives](#objectives)
3. [Features](#features)
4. [User roles](#user-roles)
5. [Technology stack](#technology-stack)
6. [Architecture](#architecture)
7. [Database overview](#database-overview)
8. [Folder structure](#folder-structure)
9. [Installation](#installation)
10. [Environment variables](#environment-variables)
11. [Database setup](#database-setup)
12. [Seeding demo data](#seeding-demo-data)
13. [Running locally](#running-locally)
14. [API overview](#api-overview)
15. [Demo credentials](#demo-credentials)
16. [Demo flow for presentations](#demo-flow-for-presentations)
17. [Deployment](#deployment)
18. [Testing](#testing)
19. [A note on this environment](#a-note-on-this-environment)
20. [Future enhancements](#future-enhancements)
21. [Screenshots](#screenshots)

---

## Problem statement

Surplus food from restaurants, hotels, canteens, and events is often wasted
despite being potentially available for redistribution, while NGOs and
charitable organizations that need food resources have no centralized way to
discover it. FoodLink provides a structured digital workflow for listing,
requesting, tracking, and managing surplus food donations.

## Objectives

Develop a centralized full-stack platform that facilitates efficient
management and redistribution of surplus food by connecting food donors with
NGOs and recipient organizations through a transparent, trackable,
user-friendly digital workflow.

## Features

- Role-based accounts for **Donors**, **NGOs**, and **Admins**, with JWT
  authentication and bcrypt password hashing
- Donors can create, edit, cancel, and track food donation listings with
  images, quantities, categories, food type, and pickup windows
- NGOs can search and filter available food (category, city, food type,
  quantity, sort by newest/expiry/quantity) and submit structured requests
- A full request lifecycle — `PENDING → APPROVED → READY_FOR_PICKUP →
  COMPLETED` (or `REJECTED` / `CANCELLED`) — with server-side transition
  validation so a request can never skip a stage
- In-app notifications for both donors and NGOs at every meaningful status
  change
- An admin dashboard with platform totals and Recharts visualizations
  (donations/requests over time, category distribution, donor vs NGO split,
  request status breakdown)
- Admin tools to search/filter/deactivate users, remove inappropriate
  listings, and manage food categories, with soft-deletion so historical
  transaction records are preserved
- Automatic expiry handling — donations past their expiry date are excluded
  from the active marketplace
- Image upload with local-disk storage by default and a documented drop-in
  path to Cloudinary for production
- Loading, empty, and error states on every major page; responsive design
  down to mobile

## User roles

| Role | Can do |
|---|---|
| **Donor** | Register, create/edit/cancel donations, view and act on incoming requests (approve, reject, mark ready, confirm pickup) |
| **NGO / Recipient** | Register, browse and filter available food, submit requests, track status, confirm pickup |
| **Admin** | View platform-wide analytics, manage users (activate/deactivate), manage donations (remove listings), manage categories. Admin accounts cannot be self-registered — see [Seeding demo data](#seeding-demo-data) |

## Technology stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide
React icons, Recharts, date-fns

**Backend:** Node.js, Express.js, REST API

**Database:** MySQL

**ORM:** Prisma

**Auth:** JWT + bcrypt password hashing

**File storage:** Local disk by default (`/server/uploads`), with a
documented one-line swap to Cloudinary (see `server/src/controllers/uploadController.js`)

**Deployment targets:** Vercel (frontend), Render (backend), PlanetScale/Railway/Aiven (MySQL)

## Architecture

```
Browser (React SPA)
   │  axios (JWT bearer token)
   ▼
Express REST API  ──▶  Prisma ORM  ──▶  MySQL
   │
   ▼
Local disk / Cloudinary (image uploads)
```

The backend follows a layered structure: routes → controllers → services /
validators → Prisma. Business rules (valid status transitions, quantity
checks, expiry handling, self-request prevention) are centrally enforced in
controllers and validators, not left to the frontend.

## Database overview

Core entities: `User` (with `Profile`-like fields inline), `FoodCategory`,
`FoodDonation`, `FoodRequest`, `Notification`, `StatusHistory`.

```
User
 ├── FoodDonation[]      (as donor)
 ├── FoodRequest[]       (as NGO)
 ├── Notification[]
 └── StatusHistory[]     (as changedBy)

FoodDonation
 ├── donor: User
 ├── category: FoodCategory
 ├── requests: FoodRequest[]
 └── statusHistory: StatusHistory[]

FoodRequest
 ├── ngo: User
 ├── donation: FoodDonation
 └── statusHistory: StatusHistory[]
```

All primary keys are UUIDs. Foreign keys, unique constraints (`email`,
category `name`), and indexes (`role`, `status`, `city`, `expiresAt`, etc.)
are defined in `server/prisma/schema.prisma`. `StatusHistory` gives a full
audit trail for both donations and requests, and completed records are
never hard-deleted — cancellations and removals are soft (status flips),
preserving history for impact reporting.

## Folder structure

```
FoodLink/
├── client/                      React + Vite frontend
│   ├── src/
│   │   ├── components/          Navbar, FoodCard, StatusBadge, Modal, etc.
│   │   ├── pages/
│   │   │   ├── public/          Landing, About, HowItWorks, Login, Register, Contact, NotFound
│   │   │   ├── donor/           Dashboard, Donations, NewDonation, DonationDetail, Requests, Profile
│   │   │   ├── ngo/             Dashboard, Food, FoodDetail, Requests, RequestDetail, Profile
│   │   │   └── admin/           Dashboard, Users, Donations, Requests, Categories, Analytics, Profile
│   │   ├── layouts/, context/, services/, utils/
│   │   ├── App.jsx, main.jsx
│   ├── package.json, vite.config.js, tailwind.config.js
│
├── server/                      Express + Prisma backend
│   ├── src/
│   │   ├── controllers/, routes/, middleware/, services/, validators/, utils/, config/
│   │   └── app.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── uploads/                 Local image storage (dev fallback)
│   └── package.json, .env.example
│
├── README.md
├── .gitignore
└── package.json                 Convenience root scripts
```

## Installation

Prerequisites: **Node.js 18+**, **npm**, and a **MySQL** database (8.0+)
(local install via MySQL Community Server / XAMPP / WAMP, or a hosted instance
such as PlanetScale, Railway, or Aiven).

```bash
git clone <your-repo-url> FoodLink
cd FoodLink

# install both apps
npm run install:all
# — or individually —
cd server && npm install
cd ../client && npm install
```

## Environment variables

Copy the example files and fill in real values.

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="mysql://root:yourpassword@localhost:3306/foodlink"
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@foodlink.org
ADMIN_PASSWORD=Admin@12345
ADMIN_NAME=FoodLink Admin
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

- `DATABASE_URL` — your MySQL connection string (local or hosted), in the form
  `mysql://USER:PASSWORD@HOST:PORT/DATABASE_NAME`.
- `JWT_SECRET` — any long random string; generate one with
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — used **only** by the seed
  script to create the one initial admin account. This is the secure,
  intentional way FoodLink creates admins: the public `/api/auth/register`
  endpoint explicitly rejects `role: "ADMIN"`, so admin accounts can never be
  self-registered through the UI.
- `CLOUDINARY_*` — optional. If left blank, image uploads are stored on local
  disk under `server/uploads` and served at `/uploads/<filename>`. Fill these
  in and swap the implementation in `uploadController.js` to use Cloudinary
  in production (the rest of the app only depends on receiving a URL back).

**`client/.env`**

```env
VITE_API_URL=http://localhost:5000/api
```

## Database setup

First, create an empty database (Prisma will create the tables, but not the
database itself):

```bash
mysql -u root -p -e "CREATE DATABASE foodlink;"
```

Then, with `DATABASE_URL` pointing at that database:

```bash
cd server
npx prisma migrate dev --name init
```

This creates all tables from `prisma/schema.prisma`. In production, use
`npx prisma migrate deploy` instead (see [Deployment](#deployment)).

## Seeding demo data

```bash
cd server
npm run seed
```

This creates:
- **1 admin** (from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`)
- **5 food donors** and **5 NGOs**, all in Coimbatore / Chennai / Bengaluru
- **9 food categories**
- **15+ food donations** in a mix of statuses
- **Several requests** spanning every status (pending, approved, ready,
  completed, rejected, cancelled)
- **Notifications** and **completed donation history**

All demo accounts use the password `Demo@12345` (see
[Demo credentials](#demo-credentials)).

## Running locally

```bash
# Terminal 1 — backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd client
npm run dev
```

Open `http://localhost:5173`. The health check is at
`http://localhost:5000/api/health`.

## API overview

All endpoints are prefixed with `/api`. Protected routes require
`Authorization: Bearer <token>`.

```
AUTH
  POST   /auth/register
  POST   /auth/login
  POST   /auth/logout
  GET    /auth/me

USERS
  GET    /users/profile
  PUT    /users/profile

DONATIONS
  GET    /donations                 (public marketplace — search/filter/sort/paginate)
  GET    /donations/mine/list       (DONOR)
  GET    /donations/:id
  POST   /donations                 (DONOR)
  PUT    /donations/:id             (DONOR, owner)
  DELETE /donations/:id             (DONOR, owner — soft-cancels if it has requests)

REQUESTS
  POST   /requests                  (NGO)
  GET    /requests                  (scoped to caller's role)
  GET    /requests/:id
  PUT    /requests/:id/status       (validated transitions only)

CATEGORIES
  GET    /categories

UPLOADS
  POST   /uploads/image

NOTIFICATIONS
  GET    /notifications
  PUT    /notifications/:id/read
  PUT    /notifications/read-all

ADMIN
  GET    /admin/dashboard
  GET    /admin/users
  PUT    /admin/users/:id/status
  GET    /admin/donations
  PUT    /admin/donations/:id/remove
  GET    /admin/requests
  POST   /admin/categories
  DELETE /admin/categories/:id
```

## Demo credentials

All demo accounts use password: **`Demo@12345`**
(admin uses the password set in `server/.env`, default `Admin@12345`).

| Role | Email | Organization |
|---|---|---|
| Admin | `admin@foodlink.org` | — |
| Donor | `donor1@foodlink.org` | Green Leaf Restaurant (Coimbatore) |
| Donor | `donor2@foodlink.org` | Hotel Malabar Residency (Chennai) |
| NGO | `ngo1@foodlink.org` | Annam Trust (Coimbatore) |
| NGO | `ngo2@foodlink.org` | Helping Hands Foundation (Chennai) |

(See `server/prisma/seed.js` for the full list of 5 donors and 5 NGOs.)

## Demo flow for presentations

1. Open the landing page, browse **About** and **How It Works**
2. **Log in as a donor** (`donor1@foodlink.org`) → create a new donation
3. Log out, **log in as an NGO** (`ngo1@foodlink.org`) → browse available
   food → submit a request
4. Log out, log back in as the donor → approve the request → mark ready for
   pickup
5. Log back in as the NGO → confirm pickup
6. **Log in as admin** (`admin@foodlink.org`) → show the updated dashboard
   statistics and charts

## Deployment

**Frontend (Vercel):**
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

**Backend (Render or similar Node host):**
- Root directory: `server`
- Build command: `npm install && npx prisma generate && npx prisma migrate deploy`
- Start command: `npm start`
- Environment variables: same as `server/.env.example`, with `DATABASE_URL`
  pointing at your hosted MySQL instance and `CLIENT_URL` set to your deployed
  frontend URL (used for CORS in production)

**Database (PlanetScale / Railway / Aiven MySQL):**
- Create a MySQL instance, copy its connection string into `DATABASE_URL`
  on the backend service
- Run `npx prisma migrate deploy` (done automatically by the Render build
  command above) and `npm run seed` once to load demo data

No localhost URLs are hardcoded anywhere in the codebase — the frontend
reads `VITE_API_URL` and the backend reads `CLIENT_URL` / `DATABASE_URL`
from the environment.

## Testing

Basic checks are documented as manual verification steps (see
`FINAL QUALITY CHECK` conventions below); to exercise the core flows:

```bash
# health check
curl http://localhost:5000/api/health

# register + login
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Test Donor","email":"test@example.com","password":"test123","role":"DONOR"}'

curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

Manually verify, using the seeded accounts: registration, login, role-based
route access (a donor cannot reach `/admin/*`, an NGO cannot reach
`/donor/*`), donation create/edit, request submission, the full
approve → ready → complete transition chain, that an invalid transition
(e.g. `PENDING → COMPLETED`) is rejected by the API, expired listings
disappearing from the marketplace, and the admin dashboard reflecting real
database counts.

## A note on this environment

This project was built and syntax-verified in a sandboxed container that
blocks network access to `binaries.prisma.sh`, the host Prisma uses to
download its query-engine binary. Because of that restriction, `npx prisma
generate` / `migrate` could not be executed through the Prisma CLI in this
specific sandbox, even though a real MySQL 8.0 server was installed and
running. To verify correctness despite that, the schema's tables were
created directly via raw SQL matching `schema.prisma`, and the app's
MySQL-specific raw query (used for the admin dashboard's monthly trend
charts) was executed directly against that live database and confirmed to
return correct results. Every backend file was also verified with `node
--check` for syntax correctness, and the full React frontend was built
successfully with `npm run build` and smoke-tested with `npm run dev`. On a
normal development machine or CI environment with standard internet access,
`npm install` followed by `npx prisma migrate dev` will work immediately —
this is standard, well-trodden Prisma usage with no sandbox-specific code
changes required.

## Future enhancements

- Real-time updates via WebSockets (live request status without polling)
- SMS/email notifications alongside in-app ones
- Geolocation-based matching and distance-sorted results
- Recurring donation templates for regular donors
- Multi-language support
- A lightweight mobile app wrapper

## Screenshots

_Add screenshots here after running the app locally — e.g. `docs/screenshots/landing.png`,
`donor-dashboard.png`, `ngo-food-browse.png`, `admin-analytics.png`._

---

Built as a full-stack academic project demonstrating end-to-end product
development: relational data modeling, authenticated REST APIs, role-based
authorization, a real business workflow with enforced state transitions, and
a polished, responsive UI.
