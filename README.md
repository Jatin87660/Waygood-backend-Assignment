# Waygood — Study Abroad Platform Backend

> MERN Stack Backend Developer Intern Assignment  
> Node.js · Express · MongoDB · JWT · Redis (optional)

---

## 🚀 Quick Start Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Student | student@waygood.com | Student@1234 |
| Counselor | counselor@waygood.com | Counselor@1234 |
| Admin | admin@waygood.com | Admin@1234 |

---

## 📋 Table of Contents

- [What This Project Does](#what-this-project-does)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [How to Test the APIs](#how-to-test-the-apis)
- [Running Automated Tests](#running-automated-tests)
- [Project Structure](#project-structure)
- [API Endpoints Summary](#api-endpoints-summary)
- [Architecture Decisions](#architecture-decisions)
- [Assumptions](#assumptions)

---

## What This Project Does

A backend system for a study-abroad platform where students can:

- ✅ Register and login securely with JWT authentication
- ✅ Browse and filter universities by country, field, budget, and intake
- ✅ Get personalized university recommendations based on their profile
- ✅ Apply to programs and track application status through a full lifecycle
- ✅ Counselors can review and update application statuses

---

## Tech Stack

| Purpose | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT (JSON Web Tokens) |
| Password Security | bcryptjs |
| Caching | node-cache (in-memory, no Redis needed) |
| Validation | express-validator |
| Security | helmet, cors, express-rate-limit |
| Logging | Winston |
| Testing | Jest + Supertest + mongodb-memory-server |

---

## Prerequisites

Before starting, make sure these are installed on your machine:

### 1. Node.js (v18 or higher)
Download from → https://nodejs.org (choose LTS version)

Verify:
```bash
node --version
npm --version
```

### 2. MongoDB
Download from → https://www.mongodb.com/try/download/community

After installing, start MongoDB and keep it running:
```bash
# Windows — open a terminal and run this, keep it open
mongod

# macOS (Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 3. Postman (for testing APIs)
Download from → https://www.postman.com

---

## Installation and Setup

Follow these steps in order:

### Step 1 — Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/waygood-backend.git
cd waygood-backend
```

### Step 2 — Install dependencies
```bash
npm install
```

### Step 3 — Create environment file
```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Open `.env` and make sure it has these values:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/waygood
JWT_SECRET=waygood_super_secret_key_2024
JWT_EXPIRES_IN=7d
```

### Step 4 — Seed the database
```bash
npm run seed
```

You should see:
```
Connected to MongoDB
Cleared existing data
✅ Seeded 6 universities
✅ Seeded 3 users
```

### Step 5 — Start the server
```bash
npm run dev
```

You should see:
```
MongoDB Connected: localhost
Server running on port 5000 [development]
```

### Step 6 — Verify it works

Open browser and visit:
```
http://localhost:5000/health
```

Response:
```json
{ "status": "ok", "environment": "development" }
```

**✅ Server is running successfully!**

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No (default 5000) | Port the server runs on |
| `NODE_ENV` | No (default development) | Environment mode |
| `MONGO_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Secret key for signing JWT tokens |
| `JWT_EXPIRES_IN` | No (default 7d) | How long tokens stay valid |
| `REDIS_URL` | No | Redis URL — leave empty, uses memory cache |

---

## Running the Project

| Command | What It Does |
|---|---|
| `npm run dev` | Start server with auto-reload (use this for development) |
| `npm start` | Start server without auto-reload |
| `npm run seed` | Clear database and insert fresh sample data |
| `npm test` | Run all automated tests |
| `npm run test:coverage` | Run tests and show coverage percentage |

---

## How to Test the APIs

Use **Postman** to test all endpoints manually.

> Base URL: `http://localhost:5000`

---

### 🔐 Step 1 — Login and get your token

```
Method: POST
URL:    http://localhost:5000/api/auth/login
```

In Postman:
1. Click **Body** tab
2. Select **raw**
3. Select **JSON** from the dropdown
4. Paste this:

```json
{
    "email": "student@waygood.com",
    "password": "Student@1234"
}
```

5. Click **Send**

You will get a response like:
```json
{
    "success": true,
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "user": { "name": "Rahul Student", "role": "student" }
    }
}
```

**Copy the token value** — you will need it for all protected requests.

---

### 🔑 How to Use the Token in Postman

For every protected endpoint:
1. Go to the **Authorization** tab
2. Select **Type → Bearer Token**
3. Paste your token in the **Token** field

---

### 👤 Auth API Testing

#### Register a new user
```
POST http://localhost:5000/api/auth/register
Body (JSON):
{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Password@123",
    "role": "student"
}
```

#### Get your profile
```
GET http://localhost:5000/api/auth/profile
Authorization: Bearer <your_token>
```

#### Update your profile
```
PUT http://localhost:5000/api/auth/profile
Authorization: Bearer <your_token>
Body (JSON):
{
    "profile": {
        "preferredCountries": ["Canada", "UK"],
        "budget": { "min": 0, "max": 40000 },
        "fieldOfStudy": "Computer Science",
        "preferredIntake": "September",
        "ieltsScore": 7.0
    }
}
```

---

### 🏫 University API Testing

#### Get all universities
```
GET http://localhost:5000/api/universities
```

#### Filter by country
```
GET http://localhost:5000/api/universities?country=Canada
```

#### Filter by field of study
```
GET http://localhost:5000/api/universities?field=Computer+Science
```

#### Filter by budget (max tuition fee)
```
GET http://localhost:5000/api/universities?maxFee=25000
```

#### Filter by intake
```
GET http://localhost:5000/api/universities?intake=September
```

#### Only universities with scholarships
```
GET http://localhost:5000/api/universities?scholarship=true
```

#### Multiple filters combined
```
GET http://localhost:5000/api/universities?country=Canada&field=Computer+Science&maxFee=30000
```

#### With pagination (2 results per page)
```
GET http://localhost:5000/api/universities?page=1&limit=2
GET http://localhost:5000/api/universities?page=2&limit=2
```

#### Sort by ranking
```
GET http://localhost:5000/api/universities?sort=ranking    (low to high)
GET http://localhost:5000/api/universities?sort=-ranking   (high to low)
```

#### Get all countries
```
GET http://localhost:5000/api/universities/countries
```

#### Get all fields of study
```
GET http://localhost:5000/api/universities/fields
```

#### Get a single university (copy an _id from the list above)
```
GET http://localhost:5000/api/universities/PASTE_ID_HERE
```

---

### 🎯 Recommendations API Testing

```
GET http://localhost:5000/api/recommendations
Authorization: Bearer <student_token>
```

With custom filters:
```
GET http://localhost:5000/api/recommendations?preferredCountries=Canada,UK&budget=40000&fieldOfStudy=Computer+Science&ieltsScore=7.0
Authorization: Bearer <student_token>
```

The system scores each university out of 100 based on:

| Factor | Points |
|---|---|
| Country preference match | 30 |
| Budget fit | up to 25 |
| Field of study match | 20 |
| Intake match | 15 |
| IELTS eligibility | 10 |
| University ranking | up to 10 |
| Scholarship available | 5 |

---

### 📄 Application API Testing

#### Step 1 — Get a university ID and program ID

Call this first and copy an `_id` from the response and a `programs[0]._id`:
```
GET http://localhost:5000/api/universities
```

#### Step 2 — Apply to a program (student token)
```
POST http://localhost:5000/api/applications
Authorization: Bearer <student_token>
Body (JSON):
{
    "universityId": "PASTE_UNIVERSITY_ID",
    "programId": "PASTE_PROGRAM_ID",
    "intake": "September",
    "personalStatement": "I am passionate about Computer Science and want to study abroad.",
    "priority": "High"
}
```

#### Step 3 — View your applications
```
GET http://localhost:5000/api/applications
Authorization: Bearer <student_token>
```

#### Step 4 — Login as counselor and view all applications
```
POST http://localhost:5000/api/auth/login
Body: { "email": "counselor@waygood.com", "password": "Counselor@1234" }
```

Then:
```
GET http://localhost:5000/api/applications
Authorization: Bearer <counselor_token>
```

#### Step 5 — Counselor advances application status
```
PATCH http://localhost:5000/api/applications/PASTE_APPLICATION_ID/status
Authorization: Bearer <counselor_token>
Body (JSON):
{
    "status": "Reviewing",
    "note": "Application is under review"
}
```

Then advance to Accepted:
```json
{ "status": "Accepted", "note": "Congratulations! Application accepted." }
```

#### Step 6 — Student withdraws application
```
PATCH http://localhost:5000/api/applications/PASTE_APPLICATION_ID/status
Authorization: Bearer <student_token>
Body (JSON):
{
    "status": "Withdrawn"
}
```

#### View application statistics (counselor only)
```
GET http://localhost:5000/api/applications/stats
Authorization: Bearer <counselor_token>
```

---

### ✅ Complete Testing Flow (Follow This Order)

```
1.  POST /api/auth/register              → register a new student
2.  POST /api/auth/login                 → login as student, save token
3.  GET  /api/auth/profile               → view your profile
4.  PUT  /api/auth/profile               → update preferences
5.  GET  /api/universities               → browse all universities
6.  GET  /api/universities/countries     → view all countries
7.  GET  /api/universities?country=Canada → filter by country
8.  GET  /api/universities?maxFee=25000  → filter by budget
9.  GET  /api/recommendations            → get recommendations (student token)
10. POST /api/applications               → apply to a program
11. GET  /api/applications               → view your applications
12. POST /api/auth/login                 → login as counselor
13. GET  /api/applications               → counselor sees all applications
14. PATCH /api/applications/:id/status   → move to Reviewing
15. PATCH /api/applications/:id/status   → move to Accepted
16. GET  /api/applications/stats         → view statistics
```

---

## Running Automated Tests

The automated tests verify every critical workflow. They use an **in-memory database** so you do NOT need MongoDB running to run tests.

```bash
npm test
```

Expected output:
```
PASS src/tests/auth.test.js
  Auth API
    POST /api/auth/register
      ✓ should register a new user successfully
      ✓ should reject duplicate email
      ✓ should reject weak password
      ✓ should reject invalid email
    POST /api/auth/login
      ✓ should login with valid credentials
      ✓ should reject wrong password
      ✓ should reject non-existent user
    GET /api/auth/profile
      ✓ should return profile for authenticated user
      ✓ should reject unauthenticated request
      ✓ should reject invalid token

PASS src/tests/universities.test.js
  University API
    GET /api/universities
      ✓ should return list of universities
      ✓ should filter by country
      ✓ should filter by field of study
      ✓ should support pagination
      ✓ should support sorting by ranking
    GET /api/universities/:id
      ✓ should return a university by id
      ✓ should return 404 for invalid id
    GET /api/universities/countries
      ✓ should return list of countries

PASS src/tests/applications.test.js
  Application API
    POST /api/applications
      ✓ should submit application successfully
      ✓ should prevent duplicate applications
      ✓ should reject invalid intake
      ✓ should require authentication
    PATCH /api/applications/:id/status
      ✓ should allow counselor to advance status
      ✓ should reject invalid status transition
      ✓ should allow student to withdraw
      ✓ should prevent student from setting non-Withdrawn status
    GET /api/applications
      ✓ should return only the student's own applications

Test Suites: 3 passed, 3 total
Tests:       20 passed, 20 total
```

Run with coverage:
```bash
npm run test:coverage
```

---

## Project Structure

```
waygood-backend/
│
├── scripts/
│   └── seed.js                          # Adds sample universities and users
│
├── src/
│   ├── config/
│   │   ├── database.js                  # MongoDB connection
│   │   └── cache.js                     # In-memory caching setup
│   │
│   ├── controllers/
│   │   ├── authController.js            # Register, login, profile
│   │   ├── universityController.js      # Search, filter, programs
│   │   ├── applicationController.js     # Apply, status updates, stats
│   │   └── recommendationController.js  # Scoring engine
│   │
│   ├── middleware/
│   │   ├── auth.js                      # JWT verify + role check
│   │   ├── cache.js                     # Route caching
│   │   ├── errorHandler.js              # Global error handler
│   │   └── validate.js                  # Input validation
│   │
│   ├── models/
│   │   ├── User.js                      # User + profile preferences
│   │   ├── University.js                # University + embedded programs
│   │   └── Application.js               # Application + status history
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── universities.js
│   │   ├── applications.js
│   │   └── recommendations.js
│   │
│   ├── tests/
│   │   ├── setup.js                     # In-memory DB setup for tests
│   │   ├── auth.test.js
│   │   ├── universities.test.js
│   │   └── applications.test.js
│   │
│   ├── utils/
│   │   ├── apiResponse.js               # Consistent response format
│   │   └── logger.js                    # Winston logger
│   │
│   └── server.js                        # App entry point
│
├── .env.example                         # Environment variable template
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

---

## API Endpoints Summary

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| POST | /api/auth/register | No | Any | Register new account |
| POST | /api/auth/login | No | Any | Login and get token |
| GET | /api/auth/profile | Yes | Any | Get your profile |
| PUT | /api/auth/profile | Yes | Any | Update preferences |
| GET | /api/universities | No | Any | List universities with filters |
| GET | /api/universities/countries | No | Any | All distinct countries |
| GET | /api/universities/fields | No | Any | All distinct fields |
| GET | /api/universities/:id | No | Any | Single university |
| GET | /api/universities/:id/programs | No | Any | Programs list |
| GET | /api/recommendations | Yes | Any | Personalized recommendations |
| POST | /api/applications | Yes | Student | Apply to a program |
| GET | /api/applications | Yes | Any | List applications |
| GET | /api/applications/stats | Yes | Counselor/Admin | Statistics |
| GET | /api/applications/:id | Yes | Any | Single application |
| PATCH | /api/applications/:id/status | Yes | Any | Update status |

---

## Architecture Decisions

**1. Programs embedded in University**
Programs are stored as sub-documents inside University rather than a separate collection. They are always accessed together so embedding avoids extra database queries (joins).

**2. Append-only status history**
Every status change is saved to a `statusHistory` array with a timestamp and the user who made the change. Full audit trail with zero extra queries.

**3. State machine for status transitions**
Valid transitions are defined as a map. Invalid jumps like `Applied → Enrolled` are rejected with HTTP 400 and show which transitions are actually allowed.

**4. Duplicate prevention at two levels**
Checked in code for clean error messages, AND enforced by a unique database index `{ student, university, programId }`. The index protects against race conditions.

**5. Caching without Redis**
Uses `node-cache` (in-memory) by default. Works out of the box, no extra setup. Redis can be added for production via `REDIS_URL` with zero code changes.

**6. Role-based access control**
Three roles: `student`, `counselor`, `admin`. Enforced per route by middleware. Students only see their own applications.

---

## Assumptions

1. **Budget = tuition + living cost** — Recommendations compare budget against total annual cost (tuition + average living cost), not tuition alone.

2. **Admin cannot self-register** — Admin role must be set directly in the database. Prevents privilege escalation.

3. **One application per program** — A student cannot apply to the same program twice. They can apply to multiple programs at the same university.

4. **Counselors handle all applications** — No counselor-student assignment. Any counselor can update any application.

5. **IELTS only** — Only IELTS score used for English proficiency. TOEFL/PTE not included in this version.

6. **USD currency** — All fees stored in USD for consistent comparison.

7. **Document uploads are URLs** — The application stores document URL links. File upload is out of scope.
