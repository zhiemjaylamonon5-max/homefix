import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ApiHealthPayload {
  ok: boolean;
  service: string;
  environment: string;
  supabaseConfigured: boolean;
  timestamp: string;
}

export function buildHealthPayload(): ApiHealthPayload {
  const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
  const supabaseAnon = process.env.VITE_SUPABASE_ANON_KEY?.trim();

  return {
    ok: true,
    service: 'homefix-api',
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development',
    supabaseConfigured: Boolean(supabaseUrl && supabaseAnon),
    timestamp: new Date().toISOString(),
  };
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(buildHealthPayload()));
}
