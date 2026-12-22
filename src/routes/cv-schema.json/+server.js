import { cvSchema } from '#lib/agent/docs.js';

export const prerender = true;

export function GET() {
  return new Response(JSON.stringify(cvSchema, null, 2), { headers: { 'content-type': 'application/json' } });
}
