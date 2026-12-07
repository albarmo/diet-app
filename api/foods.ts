/// <reference types="node" />

/**
 * GET /api/foods?q=tofu: food search through the FatSecret Platform API. It runs on the server (a Vercel function; Vite
 * middleware in dev) because the client secret must never reach the browser.
 * FatSecret only answers IP addresses allowed in its console, and its terms cap caching at 24 hours.
 */

export type FoundFood = { name: string; brand?: string; serving: string; kcal: number; proteinG: number };

type ApiFood = { food_name: string; brand_name?: string; food_description: string };
type ApiResult = { error?: { code: number | string; message: string }; foods?: { food?: ApiFood | ApiFood[] } };

const TIMEOUT_MS = 8_000;
let token: { value: string; until: number } | null = null;

async function accessToken() {
  if (token && token.until > Date.now()) return token.value;
  const { FATSECRET_CLIENT_ID: id, FATSECRET_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) throw new Error('FATSECRET_CLIENT_ID or FATSECRET_CLIENT_SECRET is not set');
  const res = await fetch('https://oauth.fatsecret.com/connect/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}` },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'basic' }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`token request failed (${res.status})`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: data.access_token, until: Date.now() + (data.expires_in - 60) * 1000 };
  return token.value;
}

/** Reads "Per 100g - Calories: 22kcal | Fat: 0.34g | Carbs: 3.28g | Protein: 3.09g"; foods in another format are left out. */
const toFood = (f: ApiFood): FoundFood[] => {
  const m = /^Per (.+?) - Calories: ([\d.]+)kcal.*Protein: ([\d.]+)g/.exec(f.food_description);
  if (!m) return [];
  // Some foods come per whole recipe ("Per 1023g"), so weights are shown per 100 g.
  const grams = Number(/^([\d.]+) ?g$/.exec(m[1])?.[1]);
  const factor = grams ? 100 / grams : 1;
  return [{ name: f.food_name, brand: f.brand_name, serving: grams ? '100 g' : m[1], kcal: Math.round(Number(m[2]) * factor), proteinG: Math.round(Number(m[3]) * factor * 10) / 10 }];
};

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (!q || q.length > 60) return Response.json({ error: 'invalid query' }, { status: 400 });
  try {
    const params = new URLSearchParams({ method: 'foods.search', format: 'json', max_results: '10', search_expression: q });
    const res = await fetch(`https://platform.fatsecret.com/rest/server.api?${params}`, {
      headers: { Authorization: `Bearer ${await accessToken()}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`search failed (${res.status})`);
    const data = (await res.json()) as ApiResult;
    if (data.error) throw new Error(`FatSecret error ${data.error.code}: ${data.error.message}`);
    // One result comes back as an object, several as an array.
    return Response.json([data.foods?.food ?? []].flat().flatMap(toFood), { headers: { 'Cache-Control': 'public, s-maxage=3600' } });
  } catch (e) {
    token = null; // it may be what FatSecret rejected
    console.error('[api/foods]', e instanceof Error ? e.message : e);
    return Response.json({ error: 'unavailable' }, { status: 502 });
  }
}
