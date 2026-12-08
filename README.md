# CampusHub

CampusHub is a student study-planning dashboard for tracking coursework, deadlines, and learning materials in one place. It helps students replace scattered notes and calendars with a single view of assignment progress, upcoming work, and saved study resources.

> **Project Status:** Deployed full-stack student management application.

## Live Deployment

- **Frontend:** [CampusHub on Vercel](https://campus-hub-tarak-d.vercel.app)
- **Backend:** [CampusHub API on Render](https://campushub-api-5030.onrender.com)

## Demo Video

- **Google Drive:** [Watch the CampusHub demo](https://drive.google.com/file/d/1ocsMER1qFhRfMRjwfahfh9gn4daCqvKp/view?usp=sharing)
- **Repository video:** [docs/demo/CampusHub-Demo.mp4](docs/demo/CampusHub-Demo.mp4)

## Features

### Dashboard

- Displays database-backed counts for pending, in-progress, and completed assignments, assignments due this week, and study resources.
- Shows assignment progress, upcoming deadlines, and recently added resources.

### Assignment Manager

- Create, view, update, and delete assignments.
- Store a title, subject, description, date-only due date, priority, and status.
- Search assignments and filter by status, subject, and priority.
- Marks overdue, incomplete assignments in the list.
- Update status directly from the assignment list.

### Study Resources Library

- Create, view, update, and delete study resources.
- Store a title, subject, description, URL, and resource type (PDF, Document, or Slides).
- Search resources and filter by subject and resource type.
- Open resource URLs in a new browser tab.

### Smart Study Planner

- Ranks open assignments using due-date proximity and priority.
- Displays upcoming workload, weekly due-date counts, and deadline-risk alerts.
- Recommendations are rule-based; they do not use an AI service.

### Focus Sessions

- Start a 25-minute session for a recommended assignment.
- Pause, resume, or end the active session.
- Only one focus session can be active at a time.
- Session state is stored in the browser so a refresh does not silently reset it.
- Displays a completion notice when the countdown reaches zero.
- Starting a session for a pending assignment changes its status to in progress.

### Demo Login

- Select **Continue as Demo Student** on `/login`.
- No username or password is required. The demo session is stored in browser local storage.
- Use **Logout** in the application navigation to clear the local demo session.
- This is a demonstration flow, not real authentication.

## Application Screenshots

### Demo Login

![CampusHub demo login screen](screenshots/login-demo.webp)

### Dashboard

![CampusHub dashboard overview](screenshots/dashboard-01-overview.webp)

![CampusHub upcoming deadlines](screenshots/dashboard-02-deadlines.webp)

### Assignment Manager

![CampusHub assignments overview](screenshots/assignments-01-overview.webp)

![CampusHub assignment list](screenshots/assignments-02-list.webp)

### Study Planner

![CampusHub study planner focus view](screenshots/study-planner-01-focus.webp)

![CampusHub study planner workload view](screenshots/study-planner-02-workload.webp)

### Study Resources Library

![CampusHub study resources library](screenshots/study-resources-01-library.webp)

![CampusHub study resources library alternate view](screenshots/study-resources-02-library.webp)

## Technology Stack

### Frontend

- React and TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- Radix UI primitives with reusable project UI components

### Backend

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- SQLite
- Pytest

## Architecture

The React application renders the dashboard and feature pages. It calls the FastAPI JSON API through Axios. FastAPI validates request and response data with Pydantic, uses SQLAlchemy to read and write SQLite records, and calculates dashboard statistics from those records. Demo-login and focus-session state are kept in the browser rather than in user accounts on the server.

```mermaid
flowchart LR
    Student --> Frontend
    subgraph Browser
        Frontend["React + TypeScript<br/>Router and feature pages"]
        LocalStorage["Browser local storage<br/>demo session and focus session"]
    end
    Frontend -->|"Axios requests to /api"| API["FastAPI routes"]
    API --> Schemas["Pydantic schemas"]
    API --> ORM["SQLAlchemy models and sessions"]
    ORM --> Database[("SQLite database")]
    Database --> ORM
    ORM --> API
    API -->|"JSON responses and dashboard aggregates"| Frontend
    Frontend <--> LocalStorage
```

## Project Structure

```text
CampusHub/
├── backend/
│   ├── app/
│   │   ├── database.py       # SQLAlchemy engine and session dependency
│   │   ├── main.py           # FastAPI app, routes, CORS, and startup seeding
│   │   ├── models.py         # Assignment and study-resource tables
│   │   └── schemas.py        # Pydantic request/response schemas
│   ├── tests/
│   │   └── test_api.py       # API tests using isolated in-memory SQLite
│   ├── campushub.db          # Local SQLite database (created/used at runtime)
│   ├── requirements.txt
│   └── README.md             # Backend-specific notes
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Application layout and reusable UI components
│   │   ├── lib/              # API client, types, and formatting helpers
│   │   ├── pages/            # Dashboard, assignments, resources, planner
│   │   ├── assets/           # Frontend image assets
│   │   ├── App.tsx           # Routes and demo-login flow
│   │   └── main.tsx          # React entry point
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── README.md             # Vite template documentation
├── docs/
│   └── demo/
│       └── CampusHub-Demo.mp4
├── screenshots/
│   └── login-demo.webp and dashboard, assignment, planner, and resource screenshots
└── README.md
```

## Prerequisites

- Windows with PowerShell
- Python 3.10 or later
- Node.js `^20.19.0` or `>=22.12.0` and npm (Vite requirement)

## Local Setup (Windows)

Run the backend and frontend in **separate PowerShell terminal windows**.

### 1. Start the backend

```powershell
cd D:\CampusHub\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API listens at `http://localhost:8000` by default.

### 2. Start the frontend

In a second PowerShell window:

```powershell
cd D:\CampusHub\frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## Environment Variables

These settings are optional for the default local setup. The backend reads its variables from the process environment. Vite reads `VITE_API_URL` from its environment when it starts.

| Variable | Used by | Default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | Backend | `sqlite:///./campushub.db` | SQLAlchemy database URL. With the setup above, the relative SQLite path is `backend/campushub.db`. |
| `CORS_ORIGINS` | Backend | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated frontend origins allowed by CORS. |
| `VITE_API_URL` | Frontend | `http://localhost:8000/api` | Base URL for Axios API requests. |

Example PowerShell settings (set them in the relevant terminal before starting that service):

```powershell
# Backend terminal
$env:DATABASE_URL = "sqlite:///./campushub.db"
$env:CORS_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"

# Frontend terminal
$env:VITE_API_URL = "http://localhost:8000/api"
```

No secrets or credentials are required for local demo use.

## Database and Sample Data

- The default database is SQLite at `backend/campushub.db` when the backend is started from the `backend` directory.
- On startup, SQLAlchemy creates missing tables. The backend inserts 9 starter assignments if the assignment table is empty and 8 starter resources if the resource table is empty.
- Seeding is per table and does not reset or replace records in a non-empty table.
- Set `DATABASE_URL` to another supported SQLAlchemy database URL to use a different database.
- Assignment due dates are stored as date-only values. Resource creation timestamps are stored as UTC timestamps.

## API Overview

All routes are prefixed with `/api`. Assignment query filters can be combined.

| Method | Route | Purpose / supported query parameters |
|---|---|---|
| `GET` | `/api/health` | Health check; returns `{"status":"ok"}`. |
| `GET` | `/api/dashboard` | Database-backed counts, upcoming deadlines, and recent resources. |
| `GET` | `/api/assignments` | List assignments. Optional `status`, `subject`, `priority`, and `search` filters. |
| `POST` | `/api/assignments` | Create an assignment. |
| `PUT` | `/api/assignments/{assignment_id}` | Replace an assignment's editable fields. |
| `DELETE` | `/api/assignments/{assignment_id}` | Delete an assignment. |
| `GET` | `/api/resources` | List resources. Optional `subject`, `type` (`PDF`, `Document`, or `Slides`), and `search` filters. |
| `POST` | `/api/resources` | Create a resource. Resource URLs must use HTTP or HTTPS. |
| `PUT` | `/api/resources/{resource_id}` | Replace a resource's editable fields. |
| `DELETE` | `/api/resources/{resource_id}` | Delete a resource. |

FastAPI documentation and the generated OpenAPI schema are available at:

- Swagger UI: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/openapi.json`
- Health check: `http://localhost:8000/api/health`

## Tests and Validation

Run backend tests from the backend directory:

```powershell
cd D:\CampusHub\backend
.\.venv\Scripts\Activate.ps1
pytest
```

The API tests use an isolated in-memory SQLite database and do not require changing the local demo database.

Run frontend checks from the frontend directory:

```powershell
cd D:\CampusHub\frontend
npm run lint
npm run build
```

`npm run build` runs the TypeScript project checks (`tsc -b`) before creating the Vite production build.

## Demo Deployment

- **Frontend:** [https://campus-hub-tarak-d.vercel.app](https://campus-hub-tarak-d.vercel.app)
- **Backend:** [https://campushub-api-5030.onrender.com](https://campushub-api-5030.onrender.com)

## Current Limitations

- Demo login is client-side only and is not real authentication: it requires no username or password.
- There is no server-side user authorization or per-user data ownership.
- Demo login state is browser-specific and is not synchronized between users or devices.
- Focus session state is browser-specific and is not synchronized between users or devices.
- The default database is SQLite, and the project does not currently include a database migration workflow or backup support.
- Dashboard recent-resource dates may not match the Resources Library date near a UTC/Asia-Kolkata calendar boundary; date formatting should be made consistent across those views.

## Future Improvements

- Add secure authentication, per-user data ownership, and authorization.
- Add database migrations, backup guidance, and a production database option.
- Add automated frontend and end-to-end coverage.
- Use one shared timezone-aware formatter for resource timestamps throughout the application.
