import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
const PORT = process.env.PORT || 3000;
const distDir = path.join(__dirname, 'dist');
const assetsDir = path.join(distDir, 'assets');

// Security baseline headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Cache longo apenas para bundles com hash em /assets
app.use(
  '/assets',
  express.static(assetsDir, {
    maxAge: '1y',
    immutable: true,
  }),
);

// Assets não encontrados não devem cair no fallback HTML (evita erro de MIME type em deploys)
app.use('/assets', (_req, res) => {
  res.status(404).end();
});

// Demais arquivos estáticos da pasta dist (imagens, favicons, etc.) com cache moderado e index sem cache
app.use(
  express.static(distDir, {
    index: false,
    maxAge: '7d',
    setHeaders(res, filePath) {
      if (path.basename(filePath) === 'index.html') {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      }
    },
  }),
);

// SPA Fallback: qualquer rota retorna index.html sem cache
app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Front-end LiraRPG rodando na porta ${PORT}`);
});
