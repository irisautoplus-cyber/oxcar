**Welcome to OXCAR self-hosted frontend**

This repository now supports a self-hosted backend for auth, entities, and AI integrations.

**Get started locally**

1. Clone the repository
2. Navigate to the project directory
3. Install dependencies: `npm install`
4. Create a `.env` file or use `.env.example`

Example `.env` values:

```env
PORT=4000
JWT_SECRET=replace-me-with-a-secure-secret
OPENROUTER_API_KEY=
GOOGLE_AI_API_KEY=
```

Run the frontend:

```bash
npm run dev
```

Run the backend:

```bash
npm run start:server
```

**What changed**

- Removed Base44 Vite plugin and SDK usage from the frontend
- Added a local Express backend under `server/`
- Added auth routes for login/register and JWT-backed session state
- Added local entity CRUD and AI integration endpoints

**Docs & Support**

Use the codebase and local server routes to extend functionality.

If you need to deploy to production, run the backend with `npm run start:server` and build the frontend with `npm run build`.
