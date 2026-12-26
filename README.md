# CampusFind — Campus Lost & Found Portal

A full-stack MERN (MongoDB, Express, React, Node.js) web application enabling college students to report lost belongings, list found items with photos, search and filter reports in real time, and mark items as resolved once returned.

---

## Project Structure

```text
.
├── client/                 # React + Vite + Tailwind CSS + Lucide icons
│   ├── src/
│   │   ├── api/            # Axios client & API helpers
│   │   ├── components/     # Navbar, StatsBar, FilterBar, Cards, Modals, Toasts
│   │   ├── constants/      # Categories & status tabs
│   │   └── utils/          # Date & relative time formatters
│   ├── .env.example
│   └── package.json
├── server/                 # Node.js + Express + Mongoose + Multer
│   ├── config/             # MongoDB connection
│   ├── middleware/         # Multer upload & centralized error handler
│   ├── models/             # Item Mongoose schema
│   ├── routes/             # REST API routes (/api/items)
│   ├── uploads/            # Local image upload storage
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/campusfind`) or a MongoDB Atlas connection string

To start MongoDB on macOS (Homebrew):

```bash
brew services start mongodb-community
```

---

## Setup & Run Instructions (macOS / Linux)

### 1. Configure & Start the Backend (`/server`)

Open a terminal in the project root and run:

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Default `server/.env` values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campusfind
CLIENT_ORIGIN=http://localhost:5173
```

The API server will start on `http://localhost:5000` (for production mode, run `npm start`).

> **macOS Note (Port 5000):** macOS AirPlay Receiver uses port `5000` by default. If you see `EADDRINUSE` on port `5000`, either disable **AirPlay Receiver** in *System Settings → General → AirDrop & Handoff*, or change `PORT=5001` in `server/.env` and `VITE_API_URL=http://localhost:5001` in `client/.env`.

### 2. Configure & Start the Frontend (`/client`)

Open a **second terminal** in the project root and run:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Default `client/.env` value:

```env
VITE_API_URL=http://localhost:5000
```

Open **`http://localhost:5173`** in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/items` | List items (`type`, `category`, `status`, `search` query params) |
| `GET` | `/api/items/stats` | Real-time counts (`total`, `lost`, `found`, `resolved`) |
| `GET` | `/api/items/:id` | Fetch single item details |
| `POST` | `/api/items` | Create a new lost/found item (supports `multipart/form-data` image upload or `imageUrl`) |
| `PATCH` | `/api/items/:id/resolve` | Toggle item status between `Open` and `Resolved` |
| `DELETE` | `/api/items/:id` | Delete an item (and remove any locally uploaded image) |
| `GET` | `/api/health` | Server health check |
