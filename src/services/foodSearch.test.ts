import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { GET } from '../../api/foods';

const tofu = { food_name: 'Tofu', food_type: 'Generic', food_description: 'Per 100g - Calories: 76kcal | Fat: 4.78g | Carbs: 1.88g | Protein: 8.08g' };
const bar = { food_name: 'Bar', brand_name: 'Acme', food_type: 'Brand', food_description: 'Per 1 serving - Calories: 300kcal | Fat: 13.00g | Carbs: 32.00g | Protein: 15.00g' };
const search = (q: string) => GET(new Request(`http://localhost/api/foods?q=${q}`));
const reply = (body: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async (url: string) => Response.json(url.includes('/connect/token') ? { access_token: 't', expires_in: 86400 } : body)));

beforeEach(() => {
  vi.stubEnv('FATSECRET_CLIENT_ID', 'id');
  vi.stubEnv('FATSECRET_CLIENT_SECRET', 'secret');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('reads several results, one result (an object) and none', async () => {
  reply({ foods: { food: [tofu, bar, { ...tofu, food_description: 'something else' }] } });
  expect(await (await search('a')).json()).toEqual([
    { name: 'Tofu', serving: '100 g', kcal: 76, proteinG: 8.1 },
    { name: 'Bar', brand: 'Acme', serving: '1 serving', kcal: 300, proteinG: 15 },
  ]);
  reply({ foods: { food: tofu } });
  expect(await (await search('a')).json()).toHaveLength(1);
  reply({ foods: { total_results: '0' } });
  expect(await (await search('a')).json()).toEqual([]);
});

it('shows weights per 100 g', async () => {
  reply({ foods: { food: { food_name: 'Fried Rice', food_description: 'Per 1023g - Calories: 1719kcal | Fat: 41.62g | Carbs: 265.00g | Protein: 64.50g' } } });
  expect(await (await search('a')).json()).toEqual([{ name: 'Fried Rice', serving: '100 g', kcal: 168, proteinG: 6.3 }]);
});

it('turns a FatSecret error (sent with status 200) into a 502 without its details', async () => {
  reply({ error: { code: 21, message: "Invalid IP address detected: '1.2.3.4'" } });
  const res = await search('a');
  expect(res.status).toBe(502);
  expect(await res.text()).not.toContain('1.2.3.4');
});

it('rejects an empty or very long query without calling FatSecret', async () => {
  reply({});
  expect((await search('')).status).toBe(400);
  expect((await search('a'.repeat(61))).status).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});
