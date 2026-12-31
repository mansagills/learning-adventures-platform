import type { CardDef, DeviceDef, Effect } from './cards';

/**
 * Refined cards, made at a run's Workshop: the same idea, worked on a little
 * more. A refined card has the id of its card plus "+", "+" after its name,
 * bigger numbers (or a lower cost when it has no number to raise), and its
 * rules text rewritten to match.
 */

interface Change {
  from: number;
  to: number;
}

function refineEffect(e: Effect, changes: Change[], drawToo: boolean): Effect {
  const bump = (from: number, by: number) => {
    changes.push({ from, to: from + by });
    return from + by;
  };
  switch (e.kind) {
    case 'damage':
      return { ...e, amount: bump(e.amount, (e.times ?? 1) > 1 ? 1 : 2) };
    case 'shield':
      return { ...e, amount: bump(e.amount, 3) };
    case 'glow':
    case 'heal':
      return { ...e, amount: bump(e.amount, 2) };
    case 'charge':
    case 'weaken':
    case 'spark':
      return { ...e, amount: bump(e.amount, 1) };
    case 'device': {
      const d: DeviceDef = { ...e.device };
      if (d.damage) d.damage = bump(d.damage, 1);
      else if (d.shield) d.shield = bump(d.shield, 2);
      else if (d.glow) d.glow = bump(d.glow, 1);
      else if (d.charge) d.charge = bump(d.charge, 1);
      return { ...e, device: d };
    }
    case 'draw':
      return drawToo ? { ...e, amount: bump(e.amount, 1) } : e;
    default:
      return e;
  }
}

/** Replace each changed number in the text, in order, the first time it appears after the last one. */
function rewrite(text: string, changes: Change[]): string | null {
  let out = text;
  let at = 0;
  for (const c of changes) {
    const re = new RegExp(`(^|[^0-9])${c.from}(?![0-9])`, 'g');
    re.lastIndex = at;
    const m = re.exec(out);
    if (!m) return null;
    const start = m.index + m[1].length;
    out = out.slice(0, start) + String(c.to) + out.slice(start + String(c.from).length);
    at = start + String(c.to).length;
  }
  return out;
}

export function refine(c: CardDef): CardDef {
  if (c.base) return c;
  const changes: Change[] = [];
  // Draw goes up only on cards that do nothing else ("Draw 2 cards" becomes "Draw 3 cards").
  const drawToo = c.effects.every((e) => e.kind === 'draw');
  const effects = c.effects.map((e) => refineEffect(e, changes, drawToo));
  let cost = c.cost;
  let text = changes.length ? rewrite(c.text, changes) : null;
  if (!changes.length || text === null) {
    if (!changes.length && cost > 0) {
      cost -= 1;
      text = c.text;
    } else if (text === null && changes.length) {
      const gains = changes.map((ch) => `${ch.from} becomes ${ch.to}`).join(', ');
      text = `${c.text} (Refined: ${gains}.)`;
    } else text = c.text;
  }
  return { ...c, id: `${c.id}+`, base: c.id, name: `${c.name}+`, cost, effects, text: text ?? c.text };
}
