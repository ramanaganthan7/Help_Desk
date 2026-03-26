# 🎫 Helpdesk Ticketing System

A simple, fully functional helpdesk ticketing system built with **React** (frontend) and **Node.js / Express** (backend). No database setup required — data is stored in a local JSON file.

---

## ✨ Features

### 👑 Admin
- View **all tickets** from every employee
- Change ticket **status**, **priority**, and **category** inline from the ticket list
- **Delete** any ticket
- **Admin Dashboard** with stats: total, open, in-progress, resolved, priority breakdown, category breakdown, recent 7-day activity
- Filter tickets by **status, priority, category, user email**
- Add comments to any ticket

### 👤 Employee
- Create new support tickets
- View **only their own tickets**
- Add comments to their own tickets
- Track ticket progress

### 🔐 Authentication
- JWT-based login / logout (token stored in browser localStorage)
- Register new accounts (choose Employee or Admin role)
- One-click demo login buttons on the login page

---

## 🗂️ Project Structure

```
Helpdesk-Ticketing-System/
├── backend/
│   ├── src/
│   │   ├── index.js              # Server entry point (port 3001)
│   │   ├── db.js                 # JSON file database + auto-seed
│   │   ├── middleware/
│   │   │   └── auth.js           # JWT middleware
│   │   └── routes/
│   │       ├── auth.js           # POST /login, POST /register
│   │       └── tickets.js        # Ticket CRUD + comments
│   ├── helpdesk-data.json        # Auto-created on first run
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.js                # Routes + axios setup
    │   ├── contexts/
    │   │   └── AuthContext.js    # Auth state (localStorage)
    │   └── components/
    │       ├── Login.js          # Login page with quick-login buttons
    │       ├── Register.js       # Register page
    │       ├── TicketList.js     # List + filter + inline status change
    │       ├── TicketForm.js     # Create ticket form
    │       ├── TicketDetail.js   # Ticket detail + comments
    │       └── AdminDashboard.js # Admin stats dashboard
    └── package.json
```

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org/) **v18+**
- **npm** v9+

---

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/ramanaganthan7/Help_Desk.git
cd Help_Desk
```

### 2. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend (open a new terminal)
cd frontend
npm install
```

---

## ▶️ Running the Application

Open **two terminals** and run each command separately.

### Terminal 1 — Backend

```bash
cd backend
npm run dev
```

> Runs on **http://localhost:3001**
> Auto-seeds demo accounts on first start.

### Terminal 2 — Frontend

```bash
cd frontend
npm start
```

> Opens **http://localhost:3000** in your browser automatically.

---

## 🔐 Demo Accounts

These are automatically created on first run:

| Role     | Email                    | Password      |
|----------|--------------------------|---------------|
| Admin    | admin@helpdesk.com       | admin123      |
| Employee | employee@helpdesk.com    | employee123   |

> The login page has **one-click quick login buttons** — no need to type credentials.

---

## 📡 API Reference

### Auth — `/api/auth`

| Method | Endpoint    | Description       | Auth Required |
|--------|-------------|-------------------|---------------|
| POST   | `/login`    | Login             | No            |
| POST   | `/register` | Create account    | No            |
| POST   | `/logout`   | Logout            | No            |
| GET    | `/me`       | Get current user  | Yes           |

### Tickets — `/api/tickets`

| Method | Endpoint                   | Description                        | Auth     |
|--------|----------------------------|------------------------------------|----------|
| GET    | `/`                        | Get tickets (all / own by role)    | Yes      |
| POST   | `/`                        | Create ticket                      | Yes      |
| GET    | `/:id`                     | Get single ticket                  | Yes      |
| PUT    | `/:id`                     | Update ticket fields               | Yes      |
| DELETE | `/:id`                     | Delete ticket                      | Admin    |
| GET    | `/:id/comments`            | Get comments for a ticket          | Yes      |
| POST   | `/:id/comments`            | Add a comment                      | Yes      |
| GET    | `/meta/categories`         | List all categories                | Yes      |
| GET    | `/admin/dashboard`         | Dashboard statistics               | Admin    |

---

## 🗄️ Data Storage

All data is saved to `backend/helpdesk-data.json` automatically.

- **To reset all data:** delete `backend/helpdesk-data.json` and restart the backend.
- **No database setup** (PostgreSQL, MySQL, etc.) is required.

---

## 🧰 Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, React Router v6, Axios        |
| Styling   | Tailwind CSS                            |
| Backend   | Node.js 18, Express 4                   |
| Auth      | JWT (`jsonwebtoken`), `bcryptjs`        |
| Storage   | Local JSON file (no DB required)        |

---

## 📄 License

MIT
