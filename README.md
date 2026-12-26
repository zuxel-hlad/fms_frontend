# FMS frontend

React, TypeScript and Vite single-page app. Requires Node.js 22.22.2+ or 24.15+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app needs the HotBox backend running. Its address is `VITE_API_URL` in `.env.local`. Only administrators have access to the app.

Other commands: `npm run build`, `npm run lint`, `npm run format`, `npm test`.

The stack, project structure and code rules are described in [AGENTS.md](AGENTS.md).
