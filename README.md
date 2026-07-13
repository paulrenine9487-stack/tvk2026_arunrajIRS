# TVK Tiruchengodu Constituency Portal - Full-Stack Migration

A production-ready, secure, and scalable re-architecture of the TVK Tiruchengodu MLA constituency portal utilizing React.js (Vite), Express.js (Node.js), and MySQL.

## Project Structure

```
project/
├── backend/          # Express REST API Server
│   ├── config/       # MySQL Pool connection config
│   ├── controllers/  # Auth, settings, RSS crawler, and CMS CRUD controller logic
│   ├── middleware/   # JWT authentication & rate limiters
│   ├── uploads/      # Uploaded image files
│   ├── .env.example  # Setup environment template
│   └── server.js     # Server entrypoint
├── database/         # MySQL Schema & Seeds
│   ├── schema.sql    # Table definitions
│   └── migrate.js    # Data migration script from db.json
└── frontend/         # React.js SPA (Vite)
    ├── dist/         # Compiled production assets
    ├── src/          # React JSX source files
    └── vite.config.js# Vite setup with API proxies
```

---

## 1. Database Configuration (MySQL)

Ensure a MySQL server is running (default port `3306`).

1. Log in to your MySQL terminal and run the database initialization queries, or allow the automated migration script to create it for you.
2. The schema definitions are located in [database/schema.sql](database/schema.sql).

---

## 2. Backend Setup & Data Migration

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Setup environment settings by copying the example template:
   ```bash
   cp .env.example .env
   ```
   Modify `.env` to match your local MySQL credentials (`DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `JWT_SECRET`).

3. Install Node.js backend dependencies:
   ```bash
   npm install
   ```

4. Run the automated data migration script. This script automatically reads your old database file (`db.json`) from the project root and seeds all configurations, news articles, welfare projects, gallery photos, and videos directly into your MySQL server:
   ```bash
   npm run migrate
   ```
   *Note: This will also seed a default administrator user (`admin` / `tvk2026`).*

5. Start the backend developer API server:
   ```bash
   npm run dev
   ```
   The backend API will run on `http://localhost:8000`.

---

## 3. Frontend Setup

1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install React and Vite dependencies:
   ```bash
   npm install
   ```
3. Start the Vite hot-reloading development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. All API requests are proxied dynamically to the Express server on port 8000.

---

## 4. Production Deployment

To package and deploy the site in a live environment (VPS, Heroku, Render, Railway, AWS):

1. Compile the React frontend static bundle:
   ```bash
   cd frontend
   ```
   ```bash
   npm run build
   ```
   This generates the production bundle inside the `frontend/dist/` directory.

2. Run the Express backend server:
   ```bash
   cd backend
   ```
   ```bash
   npm start
   ```
   In production, the Node/Express server will automatically serve the static bundle in `frontend/dist/` on port `8000` while securing all API endpoints.

---

## Security Features Implemented

* **Protected Admin APIs**: All CMS mutations (POST, DELETE) are guarded by JWT authorization middleware.
* **Secured Config Details**: Database credentials and JWT secrets are fully isolated using `.env` variables and excluded from source control.
* **SQL Injection & XSS Prevention**: Handled via prepared parameter statements in `mysql2` and sanitization checks on public user submissions.
* **Security Headers**: Embedded `helmet` security configurations to safeguard response payloads.
* **Rate Limiting**: Blocked API flooding using `express-rate-limit`.
* **Password Encryption**: Hashed admin logins using strong salt iterations with `bcryptjs`.
