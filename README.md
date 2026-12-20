# Pack Your Bags — Travel & Tour Agency Platform

A full-stack travel and holiday booking platform built with React, Tailwind CSS, Express, and Node's built-in SQLite (`node:sqlite`). Browse curated domestic and international destinations, compare tour packages, check itinerary status, chat with a travel assistant, and manage enquiries through customer and admin dashboards.

## Features

- **Destination & Package Discovery:** Filterable domestic (South, North, East & West India) and international destinations with detailed itineraries, galleries, pricing, and best-time-to-visit guides.
- **Package Comparison:** Compare multiple tour packages side-by-side via a persistent compare drawer.
- **Enquiry & Booking Flow:** Submit custom trip enquiries, track itinerary status by reference code (`/check-itinerary`), and manage bookings in the customer dashboard (`/dashboard`).
- **Travel Chatbot:** Interactive assistant (`TravelChatbot`) to help travellers explore packages and open enquiries.
- **Authentication & Admin Panel:** JWT + bcryptjs authentication with role-based access (`/auth`, `/admin`) for managing destinations, packages, and enquiry statuses.
- **Vercel-Ready Deployment:** Includes `api/index.js` serverless entry point and `vercel.json` routing configuration.

## Tech Stack

- **Frontend:** React 19, React Router 7, Tailwind CSS 4, Framer Motion, Lucide React, Vite 6
- **Backend:** Express 5, Node.js 24 (`node:sqlite`), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS

## Getting Started

### Prerequisites

- **Node.js 24.x** (uses built-in `node:sqlite`)

### Installation & Development

```bash
npm install
npm run dev
```

This starts both servers concurrently:
- **Frontend (Vite):** `http://localhost:5173`
- **Backend (Express API):** `http://localhost:5000` (proxied at `/api`)

### Other Scripts

- `npm run build` — Build the production frontend into `dist/`
- `npm run preview` — Preview the production build locally
- `npm start` — Run the Express server (`node server/index.js`)

## Screenshots

<!-- Screenshots will be added to screenshots/ -->
| Home | Destinations |
| --- | --- |
| ![Home Page](screenshots/home.png) | ![Destinations Page](screenshots/destinations.png) |

| Packages | Holidays |
| --- | --- |
| ![Packages Page](screenshots/packages.png) | ![Holidays Page](screenshots/holidays.png) |

## Project Structure

```text
├── api/                 # Vercel serverless API entry
├── server/              # Express API, SQLite schema, seed data, auth
├── src/
│   ├── components/      # Navbar, Footer, Cards, CompareDrawer, Chatbot, EnquiryModal
│   ├── context/         # AuthContext & CompareContext
│   ├── lib/             # API client & formatters
│   └── pages/           # Home, Destinations, Packages, Holidays, Dashboard, Admin, etc.
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```
