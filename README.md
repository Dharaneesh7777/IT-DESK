# IT DESK – Enterprise Helpdesk & IT Asset Management System

A full-stack enterprise IT Service Management (ITSM) and Asset Management platform built with **Rust (Axum + SQLx + SQLite)** and **React + Vite**, featuring JWT authentication, role-based access control (RBAC), an **Employee Self-Service Portal**, and an **IT Team Operations Console**.

---

## Project Overview

IT DESK separates end-user support from IT administration through two dedicated, role-protected portals backed by a single high-performance Rust API and SQLite database:

- **Employee Portal (`USER`)**: Employees can submit support requests, track ticket statuses, view IT team resolution notes, and manage their profile.
- **IT Team Operations Console (`IT_ADMIN`)**: IT administrators can triage all employee tickets, assign specialists, update priorities/statuses, post public resolution notes, and manage company IT assets.

---

## Features

### Authentication & Role-Based Access Control
- Split-screen enterprise login & employee registration page with password visibility toggle.
- Bcrypt password hashing (`bcrypt`) and stateless JWT authentication (`jsonwebtoken`, 24-hour expiry).
- Backend-enforced RBAC (`AuthUser` extractor + `require_admin()`):
  - `USER` accounts can only view and create their own tickets (`403 Forbidden` on other users' tickets or `/api/assets`).
  - `IT_ADMIN` accounts have full access to all tickets, IT staff assignment, and asset inventory.

### Employee Portal (`USER`)
- **User Dashboard**: Open, In Progress, Resolved, and Total ticket counts with recent requests.
- **Create Support Ticket**: Subject, Category, Priority, and Description form.
- **My Tickets**: Search and status-filterable list of the employee's own tickets.
- **Ticket Details**: Full ticket metadata, assigned IT specialist, and IT Team Updates.
- **My Profile**: Verified employee account details.

### IT Team Operations Console (`IT_ADMIN`)
- **Operations Dashboard**: Live KPI metrics, compact Recent Tickets table, and Priority Breakdown.
- **Ticket Management**: Search and filter all employee tickets, view submitter details, update status/priority, assign to IT staff, post IT updates, and delete tickets.
- **Asset Management**: Register, search, filter, edit, and delete hardware/software assets (`Available`, `Assigned`, `Maintenance`, `Retired`) with unique serial number validation.
- **System Settings**: Live backend health and SQLite connection diagnostics.

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Axios, Lucide React, CSS
- **Backend:** Rust, Axum 0.8, Tokio, Serde, SQLx 0.9, Tower-HTTP (CORS), `jsonwebtoken`, `bcrypt`, `uuid`, `dotenvy`
- **Database:** SQLite (`itdesk.db`, auto-created and migrated on startup)

---

## Project Folder Structure

```text
IT-DESK/
├── backend/                        # Rust Axum REST API + SQLite (SQLx)
│   ├── src/
│   │   ├── main.rs                 # Server entry point, env config, Tokio runtime
│   │   ├── auth.rs                 # JWT creation/verification, bcrypt hashing, AuthUser RBAC
│   │   ├── db.rs                   # SQLite pool, idempotent migrations, dev seed accounts
│   │   ├── error.rs                # Structured JSON error responses (400, 401, 403, 404, 500)
│   │   ├── models.rs               # User, Ticket, Asset structs & request validation
│   │   ├── handlers.rs             # Auth, User, Ticket, Asset, and Health handlers
│   │   └── routes.rs               # Axum router & CORS configuration (port 5173)
│   ├── .env.example                # Environment variable template (no real secrets)
│   ├── Cargo.lock
│   └── Cargo.toml
├── frontend/                       # React + Vite SPA
│   ├── src/
│   │   ├── services/api.js         # Axios instance, JWT interceptor, API helpers
│   │   ├── components/             # Sidebar, UserPortal, Tables, Modals, Badges, Toasts
│   │   ├── pages/                  # LoginPage, Admin pages, and pages/user/* Employee pages
│   │   ├── App.jsx                 # Auth session restoration & role-based portal routing
│   │   ├── App.css                 # Enterprise design system & responsive styles
│   │   └── index.css               # CSS variables & base typography
│   ├── index.html
│   └── package.json
├── .gitignore                      # Excludes .env, *.db, target/, node_modules/, dist/, keys
└── README.md
```

---

## Installation Instructions

### Prerequisites
- [Rust & Cargo](https://rustup.rs/)
- [Node.js (LTS) & npm](https://nodejs.org/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository
```powershell
git clone <YOUR_GITHUB_REPO_URL>
Set-Location IT-DESK
```

### 2. Backend Setup & Startup (Windows PowerShell)
```powershell
Set-Location D:\IT-DESK\backend
Copy-Item .env.example .env
# Edit .env to set a strong JWT_SECRET and dev passwords if desired
cargo run
```
The backend listens on `http://127.0.0.1:8080`, automatically creates `itdesk.db`, runs migrations, and seeds development accounts if the `users` table is empty.

### 3. Frontend Setup & Startup (Windows PowerShell)
Open a second PowerShell terminal:
```powershell
Set-Location D:\IT-DESK\frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Development Test Accounts

The following accounts are seeded automatically on first startup when the `users` table is empty (passwords are hashed with `bcrypt` in SQLite):

| Role | Email | Default Dev Password | Name | Department |
| :--- | :--- | :--- | :--- | :--- |
| `USER` | `employee@itdesk.local` | `User@1234` | Alex Rivera | Engineering |
| `USER` | `maya@itdesk.local` | `User@1234` | Maya Lin | Finance |
| `IT_ADMIN` | `admin@itdesk.local` | `Admin@1234` | Jordan Vance | IT Operations |
| `IT_ADMIN` | `priya@itdesk.local` | `Admin@1234` | Priya Nair | IT Operations |

---

## API Overview

Base URL: `http://localhost:8080/api`

### Public & Auth Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Backend & SQLite connectivity check |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account |
| `GET` | `/api/auth/me` | Authenticated | Get current user profile |
| `GET` | `/api/users/it-staff` | `IT_ADMIN` | List IT Admin staff for ticket assignment |

### Ticket Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tickets` | `USER` (own) / `IT_ADMIN` (all) | List tickets |
| `GET` | `/api/tickets/{id}` | Owner or `IT_ADMIN` | Get ticket details |
| `POST` | `/api/tickets` | Authenticated | Create a new support ticket |
| `PUT` | `/api/tickets/{id}` | `IT_ADMIN` | Update status, priority, assignee, or IT notes |
| `DELETE` | `/api/tickets/{id}` | `IT_ADMIN` | Delete a ticket |

### Asset Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/assets` | `IT_ADMIN` | List all IT assets |
| `GET` | `/api/assets/{id}` | `IT_ADMIN` | Get asset details |
| `POST` | `/api/assets` | `IT_ADMIN` | Register a new IT asset |
| `PUT` | `/api/assets/{id}` | `IT_ADMIN` | Update asset details or status |
| `DELETE` | `/api/assets/{id}` | `IT_ADMIN` | Delete an asset |

---

## Security Notes

- **Never commit `.env` or `*.db` files**: Both are excluded via `.gitignore`. Use `backend/.env.example` as a template.
- **Change `JWT_SECRET` in production**: Set a long, cryptographically random `JWT_SECRET` in `backend/.env` before deploying.
- **Change seeded dev passwords**: Override `DEV_USER_PASSWORD` and `DEV_ADMIN_PASSWORD` in `.env` or disable dev seeding before production use.
- **Server-side RBAC**: Frontend route guards are for UX only; all ticket ownership and admin permissions are strictly enforced in the Rust backend.

---

## Continuous Integration (GitHub Actions)

Automated CI checks are configured in `.github/workflows/ci.yml` and run on every push to `main`, pull request targeting `main`, and manual `workflow_dispatch`:

- **`backend-ci`**: Installs stable Rust (`rustfmt`, `clippy`), caches Cargo dependencies, and runs `cargo fmt --check`, `cargo check --locked`, `cargo test --locked`, and `cargo clippy --all-targets --locked -- -D warnings`.
- **`frontend-ci`**: Sets up Node.js 22 with npm caching and runs `npm ci`, `npm run lint`, and `npm run build`.
