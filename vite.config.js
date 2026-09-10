import { defineConfig } from 'vite';

/**
 * Dev-only /api/graphql proxy: browsers can't send an Authorization header to
 * api.github.com/graphql without hitting CORS, so `vite dev` forwards it
 * server-side. No token ever touches disk — it's forwarded in-memory per request.
 * Not available in the static `vite build` output (see README).
 */
function githubGraphqlProxy() {
  return {
    name: 'github-graphql-proxy',
    configureServer(server) {
      server.middlewares.use('/api/graphql', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method not allowed');
          return;
        }

        let body = '';
        req.on('data', (chunk) => (body += chunk));
        req.on('end', async () => {
          try {
            const { token, query, variables } = JSON.parse(body);
            const upstream = await fetch('https://api.github.com/graphql', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                'User-Agent': 'github-wrapped-local-dev',
              },
              body: JSON.stringify({ query, variables }),
            });
            const text = await upstream.text();
            res.statusCode = upstream.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(text);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: String(err) }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [githubGraphqlProxy()],
});
