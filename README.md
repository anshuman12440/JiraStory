# Jira Story Capture

A small web app to track Jira stories you worked on, organized by sprint, story number, comments, status, and document links.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB with Mongoose

## Folder Structure

```text
Jira Story capture/
|-- backend/         # Express REST API
|   |-- server.js
|   |-- package.json
|   `-- .env.example
`-- frontend/        # React app (Vite)
    |-- index.html
    |-- package.json
    |-- .env.example
    `-- src/
```

## Prerequisites

- Node.js 18 or newer
- MongoDB Atlas database, or another MongoDB connection string

## Run Locally

Open two terminals.

Backend:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Fill `backend/.env` with your real `MONGODB_URI`.

Frontend:

```bash
cd frontend
npm install
npm run dev
```

The app opens at `http://localhost:5173`. In development, Vite proxies `/api/*` requests to `http://localhost:4000`.

## Deployment

Recommended setup:

- Frontend: Vercel or Netlify
- Backend: Render or Railway
- Database: MongoDB Atlas

Backend environment variables:

```text
MONGODB_URI=mongodb+srv://...
PORT=4000
FRONTEND_URL=https://your-frontend-domain.vercel.app
```

Frontend environment variables:

```text
VITE_API_URL=https://your-backend-domain.onrender.com/api
```

Use the backend start command:

```bash
npm start
```

Use the frontend build command:

```bash
npm run build
```

## API Health Check

After the backend is deployed, open:

```text
https://your-backend-domain.onrender.com/api/health
```

Expected response:

```json
{ "ok": true }
```
