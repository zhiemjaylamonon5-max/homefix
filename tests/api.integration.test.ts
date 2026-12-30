import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import healthHandler from '../api/health';
import quoteHandler from '../api/quote';

let server: http.Server;
let baseUrl: string;

beforeAll(async () => {
  server = http.createServer((req, res) => {
    if (req.url?.startsWith('/api/health')) {
      healthHandler(req, res);
      return;
    }
    if (req.url?.startsWith('/api/quote')) {
      void quoteHandler(req, res);
      return;
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not Found' }));
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

describe('HomeFix API Endpoints - Integration Tests', () => {
  it('GET /api/health returns 200 OK with service status payload', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const data = (await response.json()) as {
      ok: boolean;
      service: string;
      timestamp: string;
    };

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.service).toBe('homefix-api');
    expect(typeof data.timestamp).toBe('string');
  });

  it('POST /api/quote returns calculated quote for valid service items', async () => {
    const response = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [
          { name: 'AC Deep Cleaning & Tune-Up', unitPrice: 70, quantity: 2 },
        ],
      }),
    });
    const data = (await response.json()) as {
      ok: boolean;
      quote: { itemsCount: number; subtotal: number; serviceFee: number; total: number };
    };

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.quote.itemsCount).toBe(2);
    expect(data.quote.subtotal).toBe(140);
    expect(data.quote.serviceFee).toBe(7);
    expect(data.quote.total).toBe(147);
  });

  it('POST /api/quote rejects invalid input with HTTP 400', async () => {
    const response = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [] }),
    });
    const data = (await response.json()) as { ok: boolean; error: string };

    expect(response.status).toBe(400);
    expect(data.ok).toBe(false);
    expect(data.error).toBeTruthy();
  });
});
