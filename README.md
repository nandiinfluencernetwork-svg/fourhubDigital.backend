# FourhubDigital Backend

Express API backed by MongoDB, with JWT-protected admin routes.

## Run locally

```powershell
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI`, a random `JWT_SECRET` of at least 32 characters, and the admin values in `.env`. Then create the initial admin and start the API:

```powershell
npm run admin:create
npm run dev
```

The API listens on port 5000 by default. Set `CLIENT_ORIGIN` to the frontend origin or comma-separated origins.
