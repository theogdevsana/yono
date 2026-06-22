# YonoV2: Premium SaaS-Grade App Discovery Hub & Admin Panel

A completely original, premium, and futuristic App Discovery, App Comparison, and Admin Management Platform. This codebase completely replaces outdated WordPress templates and generic listing sites with a sleek, responsive, glassmorphic layout inspired by Stripe, Vercel, and Linear.

It features a high-performance **MERN Stack** target with a hybrid database capability: it automatically uses MongoDB if available, but falls back seamlessly to a local JSON database inside the workspace for immediate zero-config testing.

---

## Key Features

1. **Design System & Glassmorphism**: Tailored space dark-slate background with ambient radial glows, frosted panels, and interactive hover transitions.
2. **5 Reusable App Card Variants**: Includes `Compact` (quick lists), `Medium` (default grids), `Featured` (Editor's choices with glows), `Horizontal` (desktop rows with specs), and `Mobile` (tap-friendly details and download CTAs).
3. **Advanced Comparison Deck**: Compare up to 3 applications side-by-side in an interactive specs table covering signup bonus amounts, minimum withdrawals, installs, ratings, and features.
4. **Global Keyboard Instant Search**: Press `⌘K` or `Ctrl+K` anywhere on the site to trigger a global search dropdown containing instant query results and trending searches.
5. **Linear/Vercel-Grade Admin Panel**: Secure admin gate (default passcode `admin123`) revealing click-through CTR analytics and a comprehensive CRUD database editor to customize all listing fields (SEO titles/descriptions, priority sorting, redirect links, tags, faqs).
6. **Automatic Reference Seeder**: Custom node script that parses HTML folders scraped from WordPress reference domains and seeds the database with real apps, logos, withdrawal levels, and cash bonuses out-of-the-box.
7. **Asset Forwarding Router**: Express backend serves and maps crawled reference images locally, ensuring high-fidelity visual logos are loaded without broken external hotlinks.

---

## Directory Overview

```
yonov2/
├── package.json                   # Root workspaces & run controllers
├── README.md                      # Usage guide
├── backend/                       # Express Node API + Database models
│   ├── data/                      # Local JSON database fallback folder
│   ├── src/
│   │   ├── db.ts                  # Hybrid Mongo client / JSON fs CRUD
│   │   ├── seed.ts                # Seeder script parsing references
│   │   └── index.ts               # REST API endpoints & assets router
│   ├── package.json
│   └── tsconfig.json
└── frontend/                      # Vite + React + TS + Tailwind Client
    ├── src/
    │   ├── context/               # Auth & Pin Compare states
    │   ├── components/            # AppCards, SearchBars, Sidebar layouts
    │   ├── pages/                 # Discovery Hub, Advanced search, Admin dashboard
    │   ├── main.tsx               # DOM Mounter
    │   ├── App.tsx                # Master routing controller
    │   ├── index.css              # Custom blurs & neon styling configurations
    │   └── types.ts               # Shared type structures
    ├── index.html                 # Entry Outfit/Orbitron typography fonts
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── vite.config.ts
```

---

## Quick Start Setup & Execution

### 1. Installation
In the `yonov2` root directory, install all monorepo workspace dependencies:
```bash
npm run install-all
```

### 2. Database Seeding
To parse the reference directories (`scrapperv2/allrummybonus_com`) and populate your database with real apps, run:
```bash
npm run seed
```

### 3. Start Development Server
Launch both the Express API server (port `5001`) and the Vite React development app (port `3000`) concurrently:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore the high-fidelity platform.

---

## Admin Authentication Passcode
To access administrative metrics and the listings CRUD form:
- Navigate to the **Admin Console** tab.
- Enter passcode: `admin123` (plain code stored in settings DB).
- Click **Unlock Console** to unlock the session dashboard.
