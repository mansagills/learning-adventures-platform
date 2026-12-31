import type { CardDef, LegendId } from '../cards';

/** Turns a list of cards into a lookup by id, stamping each with its Legend. */
export function cardSet(legend: LegendId, cards: Array<Omit<CardDef, 'legend'>>): Record<string, CardDef> {
  const out: Record<string, CardDef> = {};
  for (const c of cards) {
    if (out[c.id]) throw new Error(`Two cards called ${c.id}`);
    out[c.id] = { ...c, legend };
  }
  return out;
}
