import { locale } from '@/i18n';
import { daysBetween } from '@/lib/dates';
import type { MealSlot } from '@/services/schema';

type Menu = { id: string; en: string };

/**
 * Example menus per slot: everyday Indonesian food, protein-forward, no fried crackers or sugary drinks.
 * They show what fits a slot; portions follow the slot target shown next to them, not a fixed number.
 */
const MENUS: Record<MealSlot, Menu[]> = {
  breakfast: [
    { id: '2 telur rebus, 1 lembar roti gandum, 1 gelas susu rendah lemak, 1 pisang', en: '2 boiled eggs, 1 slice wholegrain bread, 1 glass low-fat milk, 1 banana' },
    { id: 'Oatmeal dengan susu rendah lemak, 1 sdm selai kacang, buah potong', en: 'Oatmeal with low-fat milk, 1 tbsp peanut butter, cut fruit' },
    { id: '½ porsi nasi merah, telur dadar 2 butir, tumis bayam', en: '½ portion brown rice, 2-egg omelette, sautéed spinach' },
    { id: 'Yogurt plain, 2 sdm granola, pepaya, 1 telur rebus', en: 'Plain yogurt, 2 tbsp granola, papaya, 1 boiled egg' },
    { id: 'Bubur ayam tanpa kerupuk dengan 1 telur rebus', en: 'Chicken rice porridge without crackers, with 1 boiled egg' },
  ],
  snack_am: [
    { id: '1 apel dan segenggam almond', en: '1 apple and a handful of almonds' },
    { id: '1 cup yogurt plain', en: '1 cup plain yogurt' },
    { id: 'Edamame rebus, 1 mangkuk kecil', en: 'A small bowl of boiled edamame' },
    { id: '1 gelas susu rendah lemak', en: '1 glass low-fat milk' },
  ],
  lunch: [
    { id: '1 porsi nasi merah, 120 g dada ayam panggang, sayur asem', en: '1 portion brown rice, 120 g grilled chicken breast, tamarind vegetable soup' },
    { id: '¾ porsi nasi, ikan bakar, 1 potong tempe bacem, lalapan', en: '¾ portion rice, grilled fish, 1 piece sweet tempeh, raw vegetables' },
    { id: 'Gado-gado dengan telur rebus, sedikit saus kacang, tanpa kerupuk', en: 'Gado-gado with boiled egg, a little peanut sauce, no crackers' },
    { id: '1 porsi nasi merah, pepes ikan, tumis kangkung', en: '1 portion brown rice, steamed spiced fish, sautéed water spinach' },
    { id: 'Kentang rebus, steak dada ayam, salad sayur', en: 'Boiled potatoes, chicken breast steak, green salad' },
  ],
  snack_pm: [
    { id: 'Buah potong (melon, semangka) dan 2 putih telur rebus', en: 'Cut fruit (melon, watermelon) and 2 boiled egg whites' },
    { id: '1 lembar roti gandum dengan selai kacang tipis', en: '1 slice wholegrain bread with a thin layer of peanut butter' },
    { id: 'Tahu kukus 2 potong', en: '2 pieces steamed tofu' },
    { id: '1 jagung rebus', en: '1 boiled corn cob' },
  ],
  dinner: [
    { id: 'Sup ayam bening dengan sayur, ½ porsi nasi merah', en: 'Clear chicken soup with vegetables, ½ portion brown rice' },
    { id: 'Ikan kukus, tumis buncis, 1 potong ubi rebus', en: 'Steamed fish, sautéed green beans, 1 piece boiled sweet potato' },
    { id: 'Tumis tahu tempe dengan sayur, ½ porsi nasi merah', en: 'Stir-fried tofu and tempeh with vegetables, ½ portion brown rice' },
    { id: 'Telur orak-arik 2 butir dengan sayur, kentang rebus', en: '2-egg scramble with vegetables, boiled potatoes' },
    { id: 'Pepes ayam, sayur bening bayam, ½ porsi nasi merah', en: 'Steamed spiced chicken, clear spinach soup, ½ portion brown rice' },
  ],
};

/** The example menu for a slot on a date; rotates daily from the program start so days differ. */
export const menuFor = (slot: MealSlot, startDate: string, date: string) => {
  const list = MENUS[slot];
  const day = daysBetween(startDate, date);
  return list[((day % list.length) + list.length) % list.length][locale];
};
