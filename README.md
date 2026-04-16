# Jira Story Capture

A small web app to track Jira stories you worked on, organized by sprint (with start/end dates), story numbers, comments, and document links.

**Stack**
- Frontend: React + Vite (JavaScript)
- Backend: Node.js + Express
- Storage: local JSON file (`backend/data.json`) — easy to swap for MongoDB later

## Folder Structure
```
Jira Story capture/
├── backend/         # Express REST API
│   ├── server.js
│   └── package.json
└── frontend/        # React app (Vite)
    ├── index.html
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── api.js
        └── components/
```

## Prerequisites
- Node.js v18 or newer (`node -v` to check)

## Run Locally

Open **two terminals**.

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm run dev
```
API runs on `http://localhost:4000`.

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```
App opens at `http://localhost:5173`. Vite proxies `/api/*` calls to the backend.

## Features (v1)
- Create sprints with name + start/end dates
- Add stories under a sprint (story #, title, status, description, comments, document URL)
- Edit / delete stories
- Delete sprint (also deletes its stories)

## Planned (v2)
- Login / authentication
- File uploads (instead of just URLs)
- Filter / search across sprints
- Migrate JSON storage → MongoDB Atlas (for deployment)

## Deployment Notes
- Frontend → Vercel or Netlify
- Backend → Render or Railway
- Replace JSON file storage with MongoDB Atlas (free tier) before deploying — local files don't persist on free hosts.
