# CampusHub API

FastAPI, SQLAlchemy, and SQLite API for the CampusHub demo.

## Run locally

From this directory, create and activate a virtual environment, then install
the dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000`; OpenAPI docs are at
`http://localhost:8000/docs`. On startup, the service creates its SQLite tables
and seeds a small set of starter assignments and resources only when each table
is empty. Set `DATABASE_URL` to use another SQLAlchemy database URL, or set
`CORS_ORIGINS` to a comma-separated list of allowed frontend origins.

## Endpoints

- `GET /api/dashboard` — database-backed assignment and resource statistics.
- `/api/assignments` — create/list assignments, filter by status, subject,
  priority, and search; `PUT` and `DELETE` operate by assignment ID.
- `/api/resources` — create/list resources, filter by subject, type, and search;
  `PUT` and `DELETE` operate by resource ID.
- `GET /api/health` — health check.

## Tests

Run `pytest` from this directory. Tests use an isolated in-memory SQLite
database and do not touch the local demo database.
