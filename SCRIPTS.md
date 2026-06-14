# Haruki Start Scripts

Quick-start scripts for running Haruki in development and production modes.

## 📌 Quick Start

### Development Mode
Runs frontend dev server (hot reload) + backend with auto-reload:
```bash
./dev.sh
```
- Frontend: http://localhost:5173 (Vite dev server)
- Backend API: http://localhost:8000
- Logs: `/tmp/haruki-frontend.log` and `/tmp/haruki-backend.log`

### Production Mode
Builds frontend + runs backend serving built assets:
```bash
./prod.sh
```
- Full app: http://localhost:8000
- Single server, single port
- Ready to deploy

### Build Only
Pre-build frontend without starting backend:
```bash
./build.sh
```
- Output: `frontend/dist/`

---

## 🔧 Alternative: Using Honcho (Process Manager)

If you prefer using a Python process manager:

```bash
pip install honcho
honcho start
```

This uses the included `Procfile` to manage both services with proper logging.

---

## 📋 What Each Script Does

| Script | Mode | Frontend | Backend | Use Case |
|--------|------|----------|---------|----------|
| `dev.sh` | Dev | Vite dev server (port 5173) | Python reload (port 8000) | Active development |
| `prod.sh` | Prod | Built static (served from backend) | Python static serve | Testing production build |
| `build.sh` | Build | Build only | — | Prep frontend for prod |

---

## 🛑 Stopping Services

**Dev mode:** Press `Ctrl+C` in terminal  
**Prod mode:** Press `Ctrl+C` in terminal  

Scripts automatically clean up background processes.

---

## 📝 Notes

- Dev mode runs services in background with logs to `/tmp/`
- Prod mode requires frontend build before starting backend
- Both modes require dependencies installed (`npm install` in frontend, `pip install -r requirements.txt` in backend)
- Backend uses `database.db` in `backend/` directory (SQLite)
