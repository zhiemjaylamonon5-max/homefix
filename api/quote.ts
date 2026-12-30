import type { IncomingMessage, ServerResponse } from 'node:http';
import { calculateBookingQuote, type QuoteLineItem } from '../src/utils/bookingCalc';

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const maybeReq = req as IncomingMessage & { body?: unknown };
    if (maybeReq.body !== undefined) {
      resolve(maybeReq.body);
      return;
    }

    let raw = '';
    req.on('data', (chunk) => {
      raw += String(chunk);
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use POST.' }));
    return;
  }

  try {
    const body = (await readJsonBody(req)) as { items?: QuoteLineItem[] };
    const summary = calculateBookingQuote(body?.items ?? []);
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, quote: summary }));
  } catch (err) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Invalid quote request.',
      })
    );
  }
}
