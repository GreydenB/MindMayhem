import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'forethought-local-api',
      apply: 'serve',
      async configureServer(server) {
        // Local development never uses credentials from .env.local.
        const { database } = await import('./tests/database.cjs');
        // Keep one in-memory cluster for the life of this Vite process, including config reloads.
        const state = globalThis as typeof globalThis & { localForethought?: ReturnType<typeof database> };
        const { sql } = await (state.localForethought ??= database());
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url ?? '/', 'http://' + (req.headers.host ?? 'localhost'));
          if (!['/api/auth', '/api/friends', '/api/profile', '/api/leaderboard', '/api/daily', '/api/expedition'].includes(url.pathname))
            return next();
          try {
            const db = await server.ssrLoadModule('/api/_db.ts');
            db.setDevelopmentSql(sql);
            const handlers = await server.ssrLoadModule(url.pathname + '.ts');
            const method = req.method ?? 'GET';
            if (!['POST', 'GET', 'DELETE'].includes(method) || !handlers[method]) {
              res.statusCode = 405;
              res.end();
              return;
            }
            const body = [];
            for await (const chunk of req) body.push(chunk);
            const result: Response = await handlers[method](
              new Request(url, {
                method,
                body: body.length ? Buffer.concat(body) : undefined,
                headers: {
                  'Content-Type': req.headers['content-type'] ?? '',
                  cookie: req.headers.cookie ?? '',
                  ...(req.headers.origin ? { origin: req.headers.origin } : {}),
                },
              }),
            );
            res.statusCode = result.status;
            result.headers.forEach((v, k) => res.setHeader(k, v));
            res.end(Buffer.from(await result.arrayBuffer()));
          } catch (error) {
            next(error);
          }
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      // Keep the stable UI runtime cacheable between game and artwork updates.
      output: { manualChunks: { react: ['react', 'react-dom/client'] } },
    },
  },
  server: {
    port: 5173,
    watch: { ignored: ['**/.forethought-dev/**', '**/canonical-findings*.csv'] },
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/canonical-findings*.csv',
        '**/.forethought-dev/**',
        '**/REDESIGN_PLAN.md',
        '**/PROGRESS.md',
      ],
    },
  },
});
