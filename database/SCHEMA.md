# Database Architecture — Mess Management System

## Overview

Two-database strategy:
- **MongoDB** → Permanent storage (students, attendance logs)
- **Redis** → Temporary 3-hour scan cache

---

## MongoDB Collections

### 1. `students` (Permanent DB)
Stores every student registered in the hostel system.

```json
{
  "_id":        "ObjectId",
  "name":       "Arjun Sharma",
  "rollNo":     "2021CSE01",
  "department": "CSE",
  "year":       3,
  "phone":      "9876543210",
  "email":      "arjun@college.edu",
  "isHosteler": true,
  "roomNo":     "101",
  "qrCode":     "MESS-2021CSE01-1701234567890",   // raw string embedded in QR
  "qrImage":    "data:image/png;base64,...",       // base64 QR PNG for printing
  "joinDate":   "2021-08-01T00:00:00.000Z",
  "isActive":   true,
  "createdAt":  "2021-08-01T00:00:00.000Z",
  "updatedAt":  "2024-01-15T12:00:00.000Z"
}
```

**Indexes:**
- `rollNo`: unique
- `qrCode`: unique
- `{ name: "text", rollNo: "text" }`: full-text search

---

### 2. `attendances` (Permanent DB)
One document per successful QR scan. Never deleted.

```json
{
  "_id":       "ObjectId",
  "student":   "ObjectId (ref: students)",
  "rollNo":    "2021CSE01",     // denormalized for fast queries
  "meal":      "Morning",       // "Morning" | "Afternoon" | "Night"
  "date":      "2024-01-15",    // YYYY-MM-DD (IST)
  "scannedAt": "2024-01-15T02:35:00.000Z",
  "scannedBy": "ObjectId (ref: users)"
}
```

**Indexes:**
- `{ student, date, meal }`: compound — prevents duplicate in code
- `{ date, meal }`: for daily reports

---

### 3. `users` (Permanent DB)
Mess handler, warden, and admin accounts.

```json
{
  "_id":      "ObjectId",
  "name":     "Warden Singh",
  "email":    "warden@mess.com",
  "password": "<bcrypt hash>",
  "role":     "warden",   // "admin" | "warden" | "handler"
  "isActive": true
}
```

---

## Redis Keys (Temporary DB)

### `scan:<studentId>` — 3-hour cooldown key

**Purpose:** Prevents the same student's QR from being scanned more than once every 3 hours.

**Key format:** `scan:66a1b2c3d4e5f6a7b8c9d0e1`

**Value (JSON string):**
```json
{
  "meal":      "Morning",
  "scannedAt": 1705292100000,
  "date":      "2024-01-15",
  "logId":     "66a1b2c3d4e5f6a7b8c9d0e2"
}
```

**TTL:** 10800 seconds (3 hours)

**Set with:**
```bash
SET scan:<studentId> '{"meal":"Morning","scannedAt":...}' EX 10800
```

**Checked with:**
```bash
GET scan:<studentId>
# Returns null if expired or never scanned → allow entry
# Returns JSON if still in cooldown → block entry
```

---

## Scan Decision Logic (Pseudocode)

```
function handleScan(qrCode):

  # Step 1 — Permanent DB (MongoDB)
  student = Student.findOne({ qrCode })
  if not student:
    return DENIED("NOT_FOUND")

  # Step 2 — Permanent DB (MongoDB)
  if not student.isHosteler:
    return DENIED("NOT_HOSTELER")

  # Step 3 — Server time
  meal = getCurrentMealSlot()   # IST: 8-10am / 1-3pm / 8-10pm
  if not meal:
    return DENIED("NO_SLOT")

  # Step 4 — Temporary DB (Redis)
  cached = Redis.GET("scan:" + student._id)
  if cached:
    elapsed  = now - cached.scannedAt
    waitMins = (10800000 - elapsed) / 60000
    return DENIED("ALREADY_SCANNED", waitMins)

  # Step 5 — Log it
  MongoDB.Attendance.create({ student, meal, date, scannedAt: now })
  Redis.SETEX("scan:" + student._id, 10800, { meal, scannedAt: now })
  return ALLOWED(student, meal)
```

---

## Meal Slots (IST)

| Meal      | Start | End   | IST Total Minutes |
|-----------|-------|-------|-------------------|
| Morning   | 08:00 | 10:00 | 480–600           |
| Afternoon | 13:00 | 15:00 | 780–900           |
| Night     | 20:00 | 22:00 | 1200–1320         |
