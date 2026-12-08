import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import zlib from 'zlib';
import apiRoutes from './server/routes.js';
import { seedDatabase } from './server/seed.js';

dotenv.config();

function apiCompressionMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (!acceptEncoding.includes('gzip')) {
    next();
    return;
  }

  const origJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    const serialized = JSON.stringify(body);
    if (serialized.length < 1024) {
      return origJson(body);
    }
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.send(zlib.gzipSync(serialized));
  }) as typeof res.json;

  next();
}

async function startServer() {
  seedDatabase();

  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));
  app.use(cookieParser());

  // Security headers compatible with AI Studio preview iframe
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Fast cached static asset delivery before Vite middleware
  const productImagesPath = path.resolve(process.cwd(), 'public/product-images');
  app.use('/product-images', express.static(productImagesPath, { maxAge: '7d', etag: true, immutable: true }));

  const heroShowcasePath = path.resolve(process.cwd(), 'public/hero-showcase.webp');
  app.get('/hero-showcase.webp', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.sendFile(heroShowcasePath);
  });

  // Serve validated local uploads with sandboxed CSP & nosniff
  const uploadsPath = path.resolve(process.cwd(), 'uploads');
  app.use(
    '/uploads',
    express.static(uploadsPath, {
      maxAge: '7d',
      etag: true,
      setHeaders: (res) => {
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Mount API routes with gzip compression
  app.use('/api', apiCompressionMiddleware, apiRoutes);

  // Unknown API routes return consistent JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found' });
  });

  // Global error handler
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof multer.MulterError) {
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Image must be under 10 MB'
          : err.message || 'Image upload failed';
      res.status(400).json({ success: false, message: msg });
      return;
    }
    const isClientUploadError =
      err.message.includes('MB') ||
      err.message.includes('Only ') ||
      err.message.includes('Unsupported image');
    const status = isClientUploadError ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 400 ? err.message : 'Something went wrong on the server',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        etag: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req, res, next) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/uploads/') ||
        req.path.startsWith('/product-images/') ||
        req.path.startsWith('/assets/')
      ) {
        next();
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bloop server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Bloop server:', err);
  process.exit(1);
});
