import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPSTREAM_API = 'https://api.mail.tm';
const UPSTREAM_MERCURE = 'https://mercure.mail.tm/.well-known/mercure';
const SAFE_ID_RE = /^[a-zA-Z0-9._-]+$/;
const SAFE_TOPIC_RE = /^\/accounts\/[a-zA-Z0-9._-]+$/;

function isValidId(value: string | string[] | undefined): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 128 && SAFE_ID_RE.test(value);
}

function buildQuery(pageParam: unknown): string {
  const num = Number(pageParam);
  if (Number.isInteger(num) && num >= 1 && num <= 1000) {
    return `?page=${num}`;
  }
  return '';
}

async function relayJsonOrStatus(
  req: Request,
  res: Response,
  upstreamPath: string,
  method: string,
  withBody = false
): Promise<void> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/ld+json, application/json',
    };

    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      headers.Authorization = authHeader;
    }

    if (withBody) {
      headers['Content-Type'] = 'application/json';
    }

    const upstreamRes = await fetch(`${UPSTREAM_API}${upstreamPath}`, {
      method,
      headers,
      body: withBody ? JSON.stringify(req.body ?? {}) : undefined,
    });

    const retryAfter = upstreamRes.headers.get('retry-after');
    if (retryAfter) {
      res.setHeader('Retry-After', retryAfter);
    }

    if (upstreamRes.status === 204) {
      res.status(204).end();
      return;
    }

    const contentType = upstreamRes.headers.get('content-type') || 'application/json';
    const text = await upstreamRes.text();
    res.status(upstreamRes.status).setHeader('Content-Type', contentType).send(text);
  } catch {
    res.status(502).json({ message: 'Upstream service unavailable' });
  }
}

async function relayBinary(req: Request, res: Response, upstreamPath: string): Promise<void> {
  try {
    const headers: Record<string, string> = {};
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      headers.Authorization = authHeader;
    }

    const upstreamRes = await fetch(`${UPSTREAM_API}${upstreamPath}`, {
      method: 'GET',
      headers,
    });

    if (!upstreamRes.ok) {
      const errText = await upstreamRes.text().catch(() => '');
      const contentType = upstreamRes.headers.get('content-type') || 'application/json';
      res.status(upstreamRes.status).setHeader('Content-Type', contentType).send(errText);
      return;
    }

    const contentType = upstreamRes.headers.get('content-type') || 'application/octet-stream';
    const disposition = upstreamRes.headers.get('content-disposition');
    res.setHeader('Content-Type', contentType);
    if (disposition) {
      res.setHeader('Content-Disposition', disposition);
    }

    const arrayBuf = await upstreamRes.arrayBuffer();
    res.status(upstreamRes.status).send(Buffer.from(arrayBuf));
  } catch {
    res.status(502).json({ message: 'Upstream binary download unavailable' });
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  const api = express.Router();

  api.get('/domains', (req, res) => {
    void relayJsonOrStatus(req, res, `/domains${buildQuery(req.query.page)}`, 'GET');
  });

  api.get('/domains/:id', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid domain id' });
      return;
    }
    void relayJsonOrStatus(req, res, `/domains/${encodeURIComponent(req.params.id)}`, 'GET');
  });

  api.post('/accounts', (req, res) => {
    void relayJsonOrStatus(req, res, '/accounts', 'POST', true);
  });

  api.post('/token', (req, res) => {
    void relayJsonOrStatus(req, res, '/token', 'POST', true);
  });

  api.get('/me', (req, res) => {
    void relayJsonOrStatus(req, res, '/me', 'GET');
  });

  api.get('/accounts/:id', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid account id' });
      return;
    }
    void relayJsonOrStatus(req, res, `/accounts/${encodeURIComponent(req.params.id)}`, 'GET');
  });

  api.delete('/accounts/:id', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid account id' });
      return;
    }
    void relayJsonOrStatus(req, res, `/accounts/${encodeURIComponent(req.params.id)}`, 'DELETE');
  });

  api.get('/messages', (req, res) => {
    void relayJsonOrStatus(req, res, `/messages${buildQuery(req.query.page)}`, 'GET');
  });

  api.get('/messages/:id', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid message id' });
      return;
    }
    void relayJsonOrStatus(req, res, `/messages/${encodeURIComponent(req.params.id)}`, 'GET');
  });

  api.patch('/messages/:id', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid message id' });
      return;
    }
    void relayJsonOrStatus(req, res, `/messages/${encodeURIComponent(req.params.id)}`, 'PATCH', false);
  });

  api.delete('/messages/:id', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid message id' });
      return;
    }
    void relayJsonOrStatus(req, res, `/messages/${encodeURIComponent(req.params.id)}`, 'DELETE');
  });

  api.get('/messages/:id/download', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid message id' });
      return;
    }
    void relayBinary(req, res, `/messages/${encodeURIComponent(req.params.id)}/download`);
  });

  api.get('/messages/:id/attachment/:attachmentId', (req, res) => {
    if (!isValidId(req.params.id) || !isValidId(req.params.attachmentId)) {
      res.status(400).json({ message: 'Invalid attachment parameters' });
      return;
    }
    void relayBinary(
      req,
      res,
      `/messages/${encodeURIComponent(req.params.id)}/attachment/${encodeURIComponent(req.params.attachmentId)}`
    );
  });

  api.get('/sources/:id', (req, res) => {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ message: 'Invalid source id' });
      return;
    }
    void relayJsonOrStatus(req, res, `/sources/${encodeURIComponent(req.params.id)}`, 'GET');
  });

  app.use('/api/mailtm', api);

  // Mercure SSE streaming endpoint for this app's active mailbox session
  app.get('/api/mercure', async (req, res) => {
    const topic = typeof req.query.topic === 'string' ? req.query.topic : '';
    if (!SAFE_TOPIC_RE.test(topic)) {
      res.status(400).json({ message: 'Invalid topic' });
      return;
    }

    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Missing bearer token' });
      return;
    }

    const abortController = new AbortController();
    req.on('close', () => abortController.abort());

    try {
      const upstreamRes = await fetch(
        `${UPSTREAM_MERCURE}?topic=${encodeURIComponent(topic)}`,
        {
          method: 'GET',
          headers: {
            Accept: 'text/event-stream',
            Authorization: authHeader,
          },
          signal: abortController.signal,
        }
      );

      if (!upstreamRes.ok || !upstreamRes.body) {
        res.status(upstreamRes.status).end();
        return;
      }

      res.status(200);
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const reader = upstreamRes.body.getReader();
      while (!abortController.signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          res.write(Buffer.from(value));
        }
      }
      res.end();
    } catch {
      if (!res.headersSent) {
        res.status(502).end();
      } else {
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).end();
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`KilatPos server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
