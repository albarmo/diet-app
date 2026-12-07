import { locale } from '@/i18n';
import { daysBetween } from '@/lib/dates';
import type { MealSlot, MenuPick } from '@/services/schema';

type Food = {
  id: string;
  en: string;
  kcal: number;
  protein: number;
  /** Grams per piece, for foods counted in whole pieces. */
  piece?: number;
  /** Portions round to this many grams (default 10). */
  step?: number;
  ml?: boolean;
};

// Energy and protein per 100 g, from USDA FoodData Central. Rice, meat and fish are cooked weight; vegetables raw weight.
const FOODS = {
  egg: { id: 'telur', en: 'egg', kcal: 155, protein: 12.6, piece: 50 },
  eggWhite: { id: 'putih telur', en: 'egg white', kcal: 52, protein: 10.9, piece: 33 },
  bread: { id: 'lembar roti gandum', en: 'slice wholegrain bread', kcal: 253, protein: 12.4, piece: 32 },
  milk: { id: 'susu rendah lemak', en: 'low-fat milk', kcal: 42, protein: 3.4, ml: true },
  yogurt: { id: 'yogurt plain rendah lemak', en: 'low-fat plain yogurt', kcal: 63, protein: 5.3 },
  oats: { id: 'oat kering', en: 'dry oats', kcal: 379, protein: 13.2, step: 5 },
  granola: { id: 'granola', en: 'granola', kcal: 489, protein: 13.7, step: 5 },
  brownRice: { id: 'nasi merah', en: 'brown rice', kcal: 123, protein: 2.7 },
  whiteRice: { id: 'nasi putih', en: 'white rice', kcal: 130, protein: 2.7 },
  potato: { id: 'kentang rebus', en: 'boiled potato', kcal: 87, protein: 1.9 },
  sweetPotato: { id: 'ubi panggang', en: 'baked sweet potato', kcal: 90, protein: 2 },
  corn: { id: 'jagung rebus pipil', en: 'boiled corn kernels', kcal: 96, protein: 3.4 },
  chicken: { id: 'dada ayam', en: 'chicken breast', kcal: 165, protein: 31 },
  fish: { id: 'ikan nila', en: 'tilapia', kcal: 128, protein: 26.2 },
  tempeh: { id: 'tempe', en: 'tempeh', kcal: 192, protein: 20.3 },
  tofu: { id: 'tahu', en: 'tofu', kcal: 76, protein: 8.1 },
  edamame: { id: 'edamame kupas', en: 'shelled edamame', kcal: 121, protein: 11.9 },
  spinach: { id: 'bayam', en: 'spinach', kcal: 23, protein: 2.9 },
  waterSpinach: { id: 'kangkung', en: 'water spinach', kcal: 19, protein: 2.6 },
  greenBeans: { id: 'buncis', en: 'green beans', kcal: 31, protein: 1.8 },
  lettuce: { id: 'selada', en: 'lettuce', kcal: 14, protein: 0.9 },
  banana: { id: 'pisang', en: 'banana', kcal: 89, protein: 1.1 },
  apple: { id: 'apel', en: 'apple', kcal: 52, protein: 0.3 },
  papaya: { id: 'pepaya', en: 'papaya', kcal: 43, protein: 0.5 },
  melon: { id: 'melon', en: 'melon', kcal: 34, protein: 0.8 },
  almonds: { id: 'almond', en: 'almonds', kcal: 579, protein: 21.2, step: 5 },
  peanutButter: { id: 'selai kacang', en: 'peanut butter', kcal: 597, protein: 22.5, step: 5 },
  oil: { id: 'minyak', en: 'oil', kcal: 884, protein: 0, step: 5 },
} satisfies Record<string, Food>;

type Menu = { id: string; en: string; /** Grams of each food; scaled together to the meal's target. */ items: Partial<Record<keyof typeof FOODS, number>> };

/**
 * Example menus per slot: everyday Indonesian food without fried crackers or sugary drinks.
 * Each has at least 7.2 g protein per 100 kcal, so a portion that meets the calories of the plan also meets its protein.
 * Saved picks point at a menu by its index: add new menus at the end of a list.
 */
const MENUS: Record<MealSlot, Menu[]> = {
  breakfast: [
    { id: 'Telur rebus, roti gandum, susu, pisang', en: 'Boiled eggs, wholegrain bread, milk, banana', items: { egg: 150, eggWhite: 99, bread: 64, milk: 250, banana: 80 } },
    { id: 'Oatmeal susu selai kacang dan telur rebus', en: 'Peanut butter oatmeal and boiled eggs', items: { oats: 50, milk: 300, peanutButter: 10, melon: 100, egg: 100, eggWhite: 132 } },
    { id: 'Nasi merah, telur dadar, tempe, tumis bayam', en: 'Brown rice, omelette, tempeh, sautéed spinach', items: { brownRice: 100, egg: 150, tempeh: 110, spinach: 100, oil: 5 } },
    { id: 'Yogurt granola pepaya dan telur rebus', en: 'Yogurt with granola and papaya, boiled eggs', items: { yogurt: 350, granola: 30, papaya: 150, egg: 100, eggWhite: 99 } },
    { id: 'Bubur ayam tanpa kerupuk dengan telur rebus', en: 'Chicken rice porridge without crackers, boiled egg', items: { whiteRice: 200, chicken: 110, egg: 50, oil: 10 } },
  ],
  snack_am: [
    { id: 'Apel, almond, yogurt, putih telur rebus', en: 'Apple, almonds, yogurt, boiled egg whites', items: { apple: 100, almonds: 10, yogurt: 150, eggWhite: 66 } },
    { id: 'Yogurt pepaya dan telur rebus', en: 'Yogurt with papaya and a boiled egg', items: { yogurt: 250, papaya: 50, egg: 50 } },
    { id: 'Edamame rebus dan melon', en: 'Boiled edamame and melon', items: { edamame: 150, melon: 150 } },
    { id: 'Susu, pisang, telur rebus', en: 'Milk, banana, boiled egg', items: { milk: 300, banana: 40, egg: 50, eggWhite: 33 } },
  ],
  lunch: [
    { id: 'Nasi merah, ayam panggang, tempe, sayur asem', en: 'Brown rice, grilled chicken, tempeh, tamarind vegetable soup', items: { brownRice: 200, chicken: 130, tempeh: 50, greenBeans: 100, corn: 50, oil: 10 } },
    { id: 'Nasi, ikan bakar, tempe, lalapan', en: 'Rice, grilled fish, tempeh, raw vegetables', items: { whiteRice: 220, fish: 130, tempeh: 80, lettuce: 100, oil: 10 } },
    { id: 'Gado-gado tanpa kerupuk', en: 'Gado-gado without crackers', items: { egg: 100, tofu: 150, tempeh: 100, potato: 100, waterSpinach: 100, greenBeans: 50, peanutButter: 20 } },
    { id: 'Nasi merah, pepes ikan, tahu, tumis kangkung', en: 'Brown rice, steamed spiced fish, tofu, sautéed water spinach', items: { brownRice: 250, fish: 150, tofu: 100, waterSpinach: 150, oil: 10 } },
    { id: 'Kentang rebus, steak dada ayam, salad', en: 'Boiled potatoes, chicken breast steak, salad', items: { potato: 350, chicken: 150, lettuce: 100, greenBeans: 100, oil: 15 } },
  ],
  snack_pm: [
    { id: 'Melon dan telur rebus', en: 'Melon and boiled eggs', items: { melon: 200, egg: 100, eggWhite: 33 } },
    { id: 'Roti gandum selai kacang, susu, putih telur rebus', en: 'Peanut butter on wholegrain bread, milk, boiled egg white', items: { bread: 32, peanutButter: 5, milk: 250, eggWhite: 33 } },
    { id: 'Tahu kukus dan ubi', en: 'Steamed tofu and sweet potato', items: { tofu: 200, sweetPotato: 80 } },
    { id: 'Jagung rebus, edamame, telur rebus', en: 'Boiled corn, edamame, boiled egg', items: { corn: 80, edamame: 80, egg: 50 } },
  ],
  dinner: [
    { id: 'Sup ayam bening dan nasi merah', en: 'Clear chicken soup and brown rice', items: { brownRice: 150, chicken: 100, greenBeans: 100, oil: 5 } },
    { id: 'Ikan kukus, tumis buncis, ubi', en: 'Steamed fish, sautéed green beans, sweet potato', items: { sweetPotato: 200, fish: 130, greenBeans: 100, oil: 5 } },
    { id: 'Tumis tahu tempe kangkung dan nasi merah', en: 'Stir-fried tofu, tempeh and water spinach, brown rice', items: { brownRice: 100, tofu: 150, tempeh: 90, waterSpinach: 100, oil: 5 } },
    { id: 'Telur orak-arik bayam dan kentang rebus', en: 'Scrambled eggs with spinach, boiled potatoes', items: { egg: 150, eggWhite: 99, potato: 100, spinach: 100, oil: 5 } },
    { id: 'Pepes ayam, sayur bening bayam, nasi merah', en: 'Steamed spiced chicken, clear spinach soup, brown rice', items: { brownRice: 150, chicken: 110, spinach: 100, oil: 5 } },
  ],
};

type Portion = { food: Food; grams: number };
const total = (portions: Portion[], key: 'kcal' | 'protein') => portions.reduce((n, p) => n + (p.grams * p.food[key]) / 100, 0);

/** Scales a menu to a calorie target: whole pieces are rounded first, then the weighed foods fill what is left. */
function scale(items: Menu['items'], target?: number): Portion[] {
  const base = Object.entries(items).map(([key, grams]): Portion => ({ food: FOODS[key as keyof typeof FOODS], grams }));
  const resize = (list: Portion[], factor: number) =>
    list.map(({ food, grams }) => {
      const step = food.piece ?? food.step ?? 10;
      return { food, grams: Math.max(1, Math.round((grams * factor) / step)) * step };
    });
  const kcal = target ?? total(base, 'kcal');
  const pieces = resize(base.filter((p) => p.food.piece), kcal / total(base, 'kcal'));
  const weighed = base.filter((p) => !p.food.piece);
  return [...pieces, ...resize(weighed, (kcal - total(pieces, 'kcal')) / total(weighed, 'kcal'))];
}

/** A slot's menus with portions for its calorie target (the base portions without one). */
export const menusFor = (slot: MealSlot, kcal?: number) =>
  MENUS[slot].map((m) => {
    const portions = scale(m.items, kcal);
    return {
      name: m[locale],
      portions: portions.map(({ food, grams }) => `${food.piece ? `${grams / food.piece}×` : `${grams} ${food.ml ? 'ml' : 'g'}`} ${food[locale]}`),
      kcal: Math.round(total(portions, 'kcal') / 10) * 10,
      proteinG: Math.round(total(portions, 'protein')),
    };
  });

/** Name of the menu for a slot on a date: the user's pick, else one that rotates daily from the program start so days differ. */
export const menuFor = (slot: MealSlot, startDate: string, date: string, picks: MenuPick[]) => {
  const list = MENUS[slot];
  const picked = picks.find((p) => p.date === date && p.slot === slot);
  const day = daysBetween(startDate, date);
  return (list[picked?.menu ?? -1] ?? list[((day % list.length) + list.length) % list.length])[locale];
};
