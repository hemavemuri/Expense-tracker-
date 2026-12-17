# Pennywise — Personal Expense Tracker

A full-stack expense tracker built with React, Vite, Node.js, Express and MongoDB.

## Features

- User registration and login with hashed passwords and JWT authentication
- Personal income and expense records
- Create, edit and delete transactions
- Dashboard balance and income/expense summaries
- Spending breakdown by category
- Transaction search and filtering
- Responsive layout for desktop and mobile

## Project structure

- `frontend/` — React + Vite application
- `backend/` — Express API, authentication, MongoDB models and routes

## Run locally

### Requirements

- Node.js 20.19+ or 22.12+
- MongoDB database (local MongoDB or MongoDB Atlas)

### 1. Configure the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your own values:

- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — long random secret used to sign login tokens
- `PORT` — API port (defaults to 4000)
- `CLIENT_URL` — frontend origin (defaults to http://localhost:5173)

Never commit `.env` or publish database credentials/JWT secrets.

Start the API:

```bash
npm run dev
```

The health endpoint is `http://localhost:4000/api/health`.

### 2. Configure the frontend

In another terminal:

```bash
cd frontend
npm install
```

Create `.env` using `.env.example` and set:

```env
VITE_API_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Open the local Vite URL shown in the terminal (usually http://localhost:5173).

## Deployment outline

1. Create a MongoDB Atlas database and allow network access only as required by your backend host.
2. Deploy the `backend` directory as a Node web service. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` and `NODE_ENV=production` as private environment variables.
3. Deploy the `frontend` directory as a static site. Set `VITE_API_URL` to the deployed backend base URL.
4. Update the backend `CLIENT_URL` to the exact deployed frontend origin.
5. Verify `/api/health`, register a test account, and test create/edit/delete transactions.

## API routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `GET /api/transactions` (Bearer token)
- `POST /api/transactions` (Bearer token)
- `PUT /api/transactions/:id` (Bearer token)
- `DELETE /api/transactions/:id` (Bearer token)
- `GET /api/dashboard/summary` (Bearer token)
