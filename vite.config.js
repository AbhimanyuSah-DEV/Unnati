import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Local dev middleware for /api/gemini so the API key stays strictly server-side in dev too!
function localGeminiProxyPlugin() {
  return {
    name: 'local-gemini-proxy',
    configureServer(server) {
      server.middlewares.use('/api/gemini', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: { message: 'Method not allowed' } }));
          return;
        }
        const env = loadEnv('development', process.cwd(), '');
        // Read server-only GEMINI_API_KEY first (fallback to legacy local VITE_ name inside Node only — never sent to browser!)
        const apiKey = (env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: { message: 'Server GEMINI_API_KEY not configured.' } }));
          return;
        }

        let raw = '';
        for await (const chunk of req) raw += chunk;
        try {
          const body = JSON.parse(raw || '{}');
          const model = String(body.model || env.AI_MODEL || 'gemini-3.5-flash-lite').trim();
          const upstream = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: body.systemInstruction,
                contents: (body.contents || []).slice(-8),
                generationConfig: body.generationConfig,
              }),
            }
          );
          const text = await upstream.text();
          res.statusCode = upstream.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(text);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: { message: err?.message || 'Proxy error' } }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localGeminiProxyPlugin()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'icons-vendor': ['lucide-react'],
          'pdfjs-vendor': ['pdfjs-dist/build/pdf.min.mjs'],
        },
      },
    },
  },
});
