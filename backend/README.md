# Backend

Install dependencies with `npm install`.

Copy `.env.example` to `.env`, configure MongoDB and a strong JWT secret, then run:

```bash
npm run dev
```

Production start command: `npm start`.

The server listens on `PORT` (default 4000) and exposes `GET /api/health`.
