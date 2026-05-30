# 🍱 Mess Management System
### B.Tech CSE Final Year Project

A full-stack hostel mess management system with QR-based attendance tracking, real-time scanning, and admin analytics.

---

## 📁 Project Structure

```
mess-system/
├── frontend/               # React + Tailwind CSS
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── pages/          # Route-level page components
│       ├── hooks/          # Custom React hooks
│       ├── utils/          # Helper functions
│       ├── context/        # Global state (React Context)
│       └── styles/         # Global CSS + Tailwind config
├── backend/                # Node.js + Express REST API
│   ├── routes/             # API route definitions
│   ├── controllers/        # Business logic
│   ├── models/             # Mongoose schemas
│   ├── middleware/         # Auth, validation, error handling
│   └── config/             # DB config, env setup
└── database/               # MongoDB schemas + Redis cache setup
```

---

## 🛠 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, Tailwind CSS, React Router v6 |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB + Mongoose (permanent DB) |
| Cache      | Redis (temporary 3-hour scan DB)  |
| Auth       | JWT (JSON Web Tokens)             |
| QR         | qrcode.react (generate), html5-qrcode (scan) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- Redis (local or Upstash)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env      # fill in your values
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Environment Variables (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/mess_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

---

## 🍽 Meal Slots

| Meal      | Time Window   |
|-----------|---------------|
| Morning   | 8:00–10:00 AM |
| Afternoon | 1:00–3:00 PM  |
| Night     | 8:00–10:00 PM |

**3-Hour Cooldown Rule:** After any scan, the same QR cannot be scanned again for 3 hours (enforced via Redis TTL).
