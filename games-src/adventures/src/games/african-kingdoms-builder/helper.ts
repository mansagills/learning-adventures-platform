import { count, def, flows, housing, milestoneProgress, needs, seasonAt, staffing, wonderOpen, type PlaceCheck } from './sim';
import type { BuildingId, ChapterDef, Needs, Res, ResId, SimState } from './types';

/**
 * "Ask Jeli Awa": the help panel. A child picks one of these questions (no
 * typing) and gets an answer worked out from their own town: its people,
 * fields, water and goals. Everything is computed here in the game, so it
 * works offline and nothing is sent anywhere.
 *
 * Questions that would help right now (food running out, no free workers,
 * a spot that didn't work) come first and are marked "Helpful now".
 */

export type HelpWho = 'awa' | 'koko';

/** Where "Show me" points the camera: a building, the great work, or a kind of ground. */
export type HelpShow = { k: 'building'; id: BuildingId } | { k: 'wonder' } | { k: 'river' } | { k: 'woods' } | { k: 'cell'; cx: number; cz: number };

export interface HelpAnswer {
  who: HelpWho;
  text: string;
  /** The building card to point at (the build bar lights it up). */
  card?: BuildingId;
  show?: HelpShow;
}

export interface HelpQuestion {
  id: string;
  text: string;
  /** Helpful right now (shown first, with a star). */
  now: boolean;
  answer: HelpAnswer;
}

export interface HelpContext {
  s: SimState;
  ch: ChapterDef;
  /** The last spot a building could not go, and why. */
  lastFail?: { id: BuildingId; why: NonNullable<PlaceCheck['why']>; cx: number; cz: number } | null;
}

const RES_WORD: Record<ResId, string> = { food: 'food', water: 'water', wood: 'wood', brick: 'mud bricks', stone: 'stone', papyrus: 'papyrus', iron: 'iron', coins: 'coins', gold: 'gold', salt: 'salt', books: 'books', beads: 'glass beads' };

function costWords(cost: Res): string {
  const parts = Object.entries(cost)
    .filter(([, v]) => v)
    .map(([k, v]) => `${v} ${RES_WORD[k as ResId]}`);
  return parts.length ? parts.join(' and ') : 'nothing';
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Is a building in this chapter's list and open yet? */
function open(ch: ChapterDef, s: SimState, id: BuildingId): boolean {
  return ch.buildings.some((b) => b.id === id && b.unlock <= s.milestone);
}

function has(ch: ChapterDef, id: BuildingId): boolean {
  return ch.buildings.some((b) => b.id === id);
}

/** What one building of this kind makes in a season, averaged over the year. */
function perYearAvg(ch: ChapterDef, id: BuildingId, r: ResId): number {
  const d = def(ch, id);
  const base = d.makes?.[r] ?? 0;
  if (!base) return 0;
  const m = ch.seasons.map((x) => d.seasons?.[x.id] ?? 1);
  return (base * m.reduce((a, b) => a + b, 0)) / m.length;
}

/** Food the town makes in an average season, from the buildings that have workers. */
export function foodMade(s: SimState, ch: ChapterDef): number {
  const st = staffing(s, ch);
  let total = 0;
  s.buildings.forEach((b, i) => {
    if (b.built < 1 || !st.staffed[i]) return;
    total += perYearAvg(ch, b.id, 'food') * (def(ch, b.id).farm ? s.farmMult : 1);
  });
  if (ch.ironTools && s.res.iron >= 1) total *= 1 + ch.ironTools * 0.8;
  return Math.round(total);
}

function waterMade(s: SimState, ch: ChapterDef): number {
  const st = staffing(s, ch);
  let total = ch.baseWater;
  s.buildings.forEach((b, i) => {
    if (b.built < 1 || (def(ch, b.id).workers && !st.staffed[i])) return;
    total += perYearAvg(ch, b.id, 'water');
  });
  return Math.round(total);
}

const FARM: BuildingId = 'field';
const waterId = (ch: ChapterDef): BuildingId => (has(ch, 'shaduf') ? 'shaduf' : has(ch, 'reservoir') ? 'reservoir' : 'well');

const FARM_WHERE: Record<ChapterDef['id'], string> = {
  egypt: 'on the dark black land by the river',
  kush: 'on the river bank',
  aksum: 'on the flat valley floor (or a terrace on a hillside)',
  zimbabwe: 'in the valley by the stream',
  mali: 'on the flat plain by the river',
  dogon: 'on the sandy plain below the cliff',
  zulu: 'on the rich soil of the river valley',
  maasai: 'on the open grassland (kraals for the cattle)',
};

const WATER_WHERE: Record<ChapterDef['id'], string> = {
  egypt: 'A shaduf right next to the river lifts water up.',
  kush: 'A well on the dry grassland brings up water.',
  aksum: 'A reservoir on the valley floor catches rain in Kiremt and saves it for the dry season.',
  zimbabwe: 'A well on the grassland brings up water.',
  mali: 'A well on a mound or on the sand brings up water.',
  dogon: 'A rock pool on the plateau saves rain for the dry months, and a well on the plain reaches water deep down.',
  zulu: 'A water point right by the river brings more water.',
  maasai: 'A water hole dug beside the riverbed reaches water under the sand, even when the river is dry.',
};

function farmWhere(ch: ChapterDef): string {
  return FARM_WHERE[ch.id];
}

function waterWhere(ch: ChapterDef): string {
  return WATER_WHERE[ch.id];
}

function lowestNeed(n: Needs): keyof Needs {
  return (Object.keys(n) as Array<keyof Needs>).reduce((a, b) => (n[b] < n[a] ? b : a));
}

const NEED_HELP: Record<keyof Needs, (ch: ChapterDef) => { text: string; card?: BuildingId }> = {
  food: (ch) => ({ text: `Food is lowest. Build another ${def(ch, 'field').name.toLowerCase()} ${farmWhere(ch)}, or a granary to store the harvest.`, card: 'field' }),
  water: (ch) => ({ text: `Water is lowest. ${waterWhere(ch)}`, card: waterId(ch) }),
  shelter: (ch) => ({ text: `Homes are lowest: more people live here than the houses can hold. Build a ${def(ch, 'house').name.toLowerCase()}.`, card: 'house' }),
  joy: (ch) => ({ text: `Joy is lowest. A ${def(ch, 'square').name.toLowerCase()} gives 10 people music, dancing and feasts.`, card: 'square' }),
  knowledge: (ch) =>
    has(ch, 'school')
      ? {
          text: `Knowledge is lowest. A ${def(ch, 'school').name.toLowerCase()} teaches 10 people to read and write. It opens when your town becomes a ${ch.milestones[def(ch, 'school').unlock].name}.`,
          card: 'school',
        }
      : { text: 'Knowledge is lowest.' },
};

const NEED_NAME: Record<keyof Needs, string> = { food: 'Food', water: 'Water', shelter: 'Homes', joy: 'Joy', knowledge: 'Knowledge' };

/** "What should I do next?": the first goal not yet met, and how to meet it. */
function nextStep(ctx: HelpContext): HelpAnswer {
  const { s, ch } = ctx;
  const next = ch.milestones[s.milestone + 1];
  if (!next) return { who: 'awa', text: `You reached the Golden Age! You can keep building here, or go back to the map of Africa for the next place.` };
  const goals = milestoneProgress(s, ch);
  const todo = goals.filter((g) => !g.done);
  if (!todo.length) return { who: 'awa', text: `Everything is ready! Press "Become a ${next.name}!" in the goals panel to answer my Story Questions.` };
  const g = todo[0];
  const lead = `To become a ${next.name} you still need: ${todo.map((t) => t.label.toLowerCase()).join(', ')}.`;
  if (g.label === 'People') {
    const room = housing(s, ch) - s.pop;
    const n = needs(s, ch);
    if (room <= 0)
      return {
        who: 'koko',
        text: `${lead} First, more people. Every house is full, so build a ${def(ch, 'house').name.toLowerCase()}. New families come when there are free homes, food and water.`,
        card: 'house',
      };
    if (n.food < 50)
      return {
        who: 'koko',
        text: `${lead} First, more people. There are free homes, but families only come when there is enough food. Build another ${def(ch, 'field').name.toLowerCase()} ${farmWhere(ch)}.`,
        card: 'field',
      };
    if (n.water < 50) return { who: 'koko', text: `${lead} First, more people. Families only come when there is enough water. ${waterWhere(ch)}`, card: waterId(ch) };
    return {
      who: 'koko',
      text: `${lead} First, more people. You have room for ${plural(room, 'more person', 'more people')}, with food and water. Just wait a little: a new family comes every few moments. Press the fast button to speed things up.`,
    };
  }
  if (g.label === 'Prosperity') {
    const n = needs(s, ch);
    const low = lowestNeed(n);
    const h = NEED_HELP[low](ch);
    return { who: 'koko', text: `${lead} Prosperity is ${g.have}, and it needs to be ${g.need}. Prosperity is the average of the five needs. ${h.text}`, card: h.card };
  }
  if (g.label === 'Trades') {
    const tradeId: BuildingId = has(ch, 'dock') ? 'dock' : 'market';
    if (!count(s, tradeId, false))
      return {
        who: 'koko',
        text: `${lead} To trade, build a ${def(ch, tradeId).name.toLowerCase()} (it costs ${costWords(def(ch, tradeId).cost)}). Traders come at the start of a season.`,
        card: tradeId,
      };
    return {
      who: 'koko',
      text: `${lead} Your ${def(ch, tradeId).name.toLowerCase()} is ready. Traders come at the start of a season: when their box appears, press Trade. If you can't afford it yet, save up the goods they want.`,
    };
  }
  if (g.label === ch.wonder.name) return wonderAnswer(ctx, lead);
  const b = ch.buildings.find((x) => x.name === g.label);
  if (b) {
    const enough = Object.entries(b.cost).every(([k, v]) => s.res[k as ResId] >= (v ?? 0));
    return {
      who: 'koko',
      text: `${lead} Build a ${b.name.toLowerCase()}. It costs ${costWords(b.cost)}${enough ? ', and you have enough.' : '. You don’t have enough yet, so build what makes those goods first.'} ${b.about}`,
      card: b.id,
    };
  }
  return { who: 'koko', text: lead };
}

function wonderAnswer(ctx: HelpContext, lead = ''): HelpAnswer {
  const { s, ch } = ctx;
  const w = ch.wonder;
  if (!wonderOpen(s, ch))
    return { who: 'awa', text: `${lead} ${w.name} opens when your town becomes a ${ch.milestones[ch.milestones.length - 2].name}. Grow your town first.`.trim(), show: { k: 'wonder' } };
  const st = staffing(s, ch);
  const lv = Math.floor(s.wonder);
  const building = s.wonder > lv;
  const missing = Object.entries(w.costPerLevel)
    .filter(([k, v]) => s.res[k as ResId] < (v ?? 0))
    .map(([k, v]) => `${Math.ceil((v ?? 0) - s.res[k as ResId])} more ${RES_WORD[k as ResId]}`);
  const parts = [lead, `${w.name} is at level ${lv} of ${w.levels}.`, `Each level needs ${costWords(w.costPerLevel)}, and people without other jobs build it.`];
  if (building) parts.push(`A level is being built now by ${plural(st.builders, 'builder')}.`);
  else if (missing.length) parts.push(`For the next level you need ${missing.join(' and ')}.`);
  if (st.builders === 0) parts.push(`Right now nobody is free to build: every person has a job. Build houses so more people come.`);
  if (ch.id === 'egypt') parts.push('In Akhet, the flood season, the farmers help, so it goes up twice as fast.');
  if (ch.id === 'mali') parts.push('In the hot season, the whole town helps put on fresh mud, so it goes up twice as fast.');
  const quarry = missing.some((m) => m.includes('stone')) && open(ch, s, 'quarry');
  return { who: 'awa', text: parts.filter(Boolean).join(' '), card: quarry ? 'quarry' : undefined, show: { k: 'wonder' } };
}

function failAnswer(ctx: HelpContext): HelpAnswer {
  const { ch, s, lastFail } = ctx;
  if (!lastFail) {
    const rules = ch.buildings
      .filter((b) => b.unlock <= s.milestone)
      .slice(0, 4)
      .map((b) => `${b.name}: ${ch.landHints[b.place].replace(/^This needs /, 'needs ').replace(/\.$/, '')}`);
    return { who: 'koko', text: `Each building needs the right ground. A green square means it fits; red means it doesn’t. ${rules.join('. ')}.` };
  }
  const d = def(ch, lastFail.id);
  switch (lastFail.why) {
    case 'land':
      return { who: 'koko', text: `You tried a ${d.name.toLowerCase()} on the wrong ground. ${ch.landHints[d.place]} Try a spot where the square turns green.`, card: lastFail.id };
    case 'cost': {
      const missing = Object.entries(d.cost)
        .filter(([k, v]) => s.res[k as ResId] < (v ?? 0))
        .map(([k, v]) => `${Math.ceil((v ?? 0) - s.res[k as ResId])} more ${RES_WORD[k as ResId]}`);
      return {
        who: 'koko',
        text: missing.length
          ? `A ${d.name.toLowerCase()} costs ${costWords(d.cost)}. You need ${missing.join(' and ')}. Build what makes them, or wait for the next season.`
          : `You have enough for a ${d.name.toLowerCase()} now. Try again!`,
        card: lastFail.id,
      };
    }
    case 'busy':
      return { who: 'koko', text: `Something was already on that spot. Pick an empty square.`, card: lastFail.id };
    case 'locked':
      return { who: 'koko', text: `The ${d.name.toLowerCase()} opens when your town becomes a ${ch.milestones[d.unlock].name}.` };
    case 'limit':
      return { who: 'koko', text: `You already have as many ${d.name.toLowerCase()}s as the town needs (${d.limit}).` };
    case 'edge':
      return { who: 'koko', text: `That spot is too close to the edge of the map. Try a little further in.` };
  }
}

/** All the questions for this town right now, the helpful ones first. */
export function helpQuestions(ctx: HelpContext): HelpQuestion[] {
  const { s, ch } = ctx;
  const n = needs(s, ch);
  const f = flows(s, ch);
  const st = staffing(s, ch);
  const se = ch.seasons[seasonAt(ch, s.time).index];
  const qs: HelpQuestion[] = [];
  const fieldName = def(ch, FARM).name.toLowerCase();

  qs.push({ id: 'next', text: 'What should I do next?', now: milestoneProgress(s, ch).every((g) => g.done), answer: nextStep(ctx) });

  // Food.
  const made = foodMade(s, ch);
  const eat = s.pop;
  const fields = count(s, 'field') + count(s, 'terrace');
  const idleFarms = s.buildings.filter((b, i) => b.built >= 1 && def(ch, b.id).farm && !st.staffed[i] && b.prio !== 'pause').length;
  const pausedFarms = s.buildings.filter((b) => b.built >= 1 && def(ch, b.id).farm && b.prio === 'pause').length;
  let food: HelpAnswer;
  if (pausedFarms)
    food = {
      who: 'koko',
      text: `You paused ${plural(pausedFarms, 'farm')}, so ${pausedFarms === 1 ? 'it grows' : 'they grow'} nothing. Tap ${pausedFarms === 1 ? 'it' : 'one'} and choose Normal to put its workers back.`,
    };
  else if (idleFarms)
    food = {
      who: 'koko',
      text: `${plural(idleFarms, 'farm has', 'farms have')} no workers, so ${idleFarms === 1 ? 'it grows' : 'they grow'} nothing. Build a house so more people come to work.`,
      card: 'house',
    };
  else if (made < eat)
    food = {
      who: 'koko',
      text: `Your ${plural(eat, 'person eats', 'people eat')} ${eat} food a season, but your ${plural(fields, 'field')} ${fields === 1 ? 'grows' : 'grow'} about ${made} in an average season. Build ${Math.max(1, Math.ceil((eat - made) / Math.max(1, perYearAvg(ch, 'field', 'food'))))} more ${fieldName} ${farmWhere(ch)}.${ch.id === 'egypt' ? ' A shaduf next to a field makes it grow more.' : ''}`,
      card: 'field',
    };
  else if (made < eat + 2)
    food = {
      who: 'koko',
      text: `Your fields grow about ${made} food in an average season, and your ${plural(eat, 'person eats', 'people eat')} ${eat}. That is just enough for now, but every new family eats too. Build one more ${fieldName} ${farmWhere(ch)} to have some extra.`,
      card: 'field',
    };
  else
    food = {
      who: 'koko',
      text: `Your fields grow about ${made} food in an average season, and your ${plural(eat, 'person eats', 'people eat')} ${eat}. That is enough! ${count(s, 'granary') ? 'Your granary saves the extra.' : 'A granary would store the extra for hard times.'}`,
      card: count(s, 'granary') ? undefined : 'granary',
    };
  if (ch.id === 'egypt' && se.id === 'akhet' && f.food < 0) food.text += ' Right now it’s Akhet, the flood, so the fields grow nothing until Peret. Stored grain keeps people fed.';
  if ((ch.id === 'mali' || ch.id === 'dogon') && se.id === 'hot' && f.food < 0)
    food.text += ` Right now it’s the hot season, so the fields grow nothing until the ${ch.id === 'mali' ? 'flood' : 'rains'} come. Stored grain keeps people fed.`;
  if (ch.id === 'mali' && count(s, 'fishers') && s.res.salt < 1) food.text += ' Your fishing camps have no salt, so they have stopped. Trade for salt at the market.';
  if (s.farmMult < 1) food.text += ' This is a bad year, so every field grows less until the new year.';
  qs.push({ id: 'food', text: 'Why is my food going down?', now: n.food < 50 || made < eat, answer: food });

  // Water.
  const wMade = waterMade(s, ch);
  const water: HelpAnswer =
    wMade < s.pop || n.water < 50
      ? { who: 'koko', text: `Your people use ${s.pop} water a season, and the town gets about ${wMade}. ${waterWhere(ch)}`, card: waterId(ch) }
      : { who: 'koko', text: `Your town gets about ${wMade} water a season and uses ${s.pop}. That is plenty.${ch.id === 'aksum' ? ' Keep enough reservoirs for Bega, the dry season.' : ''}` };
  qs.push({ id: 'water', text: 'How do I get more water?', now: n.water < 50, answer: water });

  // People.
  const room = housing(s, ch) - s.pop;
  const people: HelpAnswer =
    room <= 0
      ? {
          who: 'koko',
          text: `All your houses are full: ${plural(housing(s, ch), 'home')} for ${plural(s.pop, 'person', 'people')}. Build a ${def(ch, 'house').name.toLowerCase()} (it costs ${costWords(def(ch, 'house').cost)}). Each one is a home for 4 people.`,
          card: 'house',
        }
      : n.food < 50 || n.water < 50
        ? { who: 'koko', text: `There are free homes, but families only move in when there is enough ${n.food < 50 ? 'food' : 'water'}. Fix that first.`, card: n.food < 50 ? 'field' : waterId(ch) }
        : { who: 'koko', text: `You have room for ${plural(room, 'more person', 'more people')}. A new family comes every few moments while there is food and water. Speed up time to see them come.` };
  qs.push({ id: 'people', text: 'Why won’t more people move in?', now: room <= 0 && n.food >= 50, answer: people });

  // Workers.
  const paused = s.buildings.filter((b) => b.built >= 1 && def(ch, b.id).workers && b.prio === 'pause').length;
  const first = s.buildings.filter((b) => b.built >= 1 && b.prio === 'first').length;
  qs.push({
    id: 'jobs',
    text: 'Why isn’t my building working?',
    now: paused > 0,
    answer: {
      who: 'koko',
      text: `A building works when it has its workers. Food and water buildings get workers first, then the ones that make goods, then the rest. Tap a building to choose: "Work here first" puts it at the front of the line, and "Pause" stops it and frees its workers. ${paused ? `You have paused ${plural(paused, 'building')}.` : 'Nothing is paused.'}${first ? ` You put ${plural(first, 'building')} first.` : ''}${st.short ? ` Right now your buildings need ${st.short} more workers than you have: build houses so more people come.` : ''}`,
    },
  });
  const worksite = s.buildings.find((b) => def(ch, b.id).workers);
  qs.push({
    id: 'assign',
    text: 'How do I choose where people work?',
    now: false,
    answer: {
      who: 'koko',
      text: `Tap a building that has workers, like a farm, and its card opens with three job buttons. "Work here first" gives it workers before every other building. "Normal" is the usual line: food and water first. "Pause" stops it, and its workers help somewhere else. If you are building something, tap Done building first.`,
      show: worksite ? { k: 'building', id: worksite.id } : undefined,
    },
  });
  qs.push({
    id: 'workers',
    text: 'What does the orange sign on a building mean?',
    now: st.short > 0,
    answer: st.short
      ? {
          who: 'koko',
          text: `The orange sign means a building needs workers. You have ${plural(st.builders, 'free person', 'free people')}, and your buildings need ${st.short} more. Farms and water get workers first. Build houses so more people come, or take down a building you don’t need.`,
          card: 'house',
        }
      : {
          who: 'koko',
          text: `The orange sign means a building has no workers, so it doesn’t work. Right now every building has its workers, and ${plural(st.builders, 'person is', 'people are')} free.`,
        },
  });

  // A spot that didn't work.
  qs.push({ id: 'spot', text: 'Why can’t I build there?', now: !!ctx.lastFail, answer: failAnswer(ctx) });

  // The season.
  qs.push({ id: 'season', text: `What does ${se.name} mean?`, now: false, answer: { who: 'awa', text: `${se.name} means "${se.meaning.toLowerCase()}". ${se.line}` } });

  // The great work.
  qs.push({
    id: 'wonder',
    text: `How do I build ${ch.wonder.name.replace(/^The /, 'the ')}?`,
    now: wonderOpen(s, ch) && s.wonder < ch.wonder.levels && staffing(s, ch).builders === 0,
    answer: wonderAnswer(ctx),
  });

  // Trade.
  const tradeId: BuildingId = has(ch, 'dock') ? 'dock' : 'market';
  const td = def(ch, tradeId);
  qs.push({
    id: 'trade',
    text: 'How do I trade?',
    now: s.offer >= 0,
    answer:
      td.unlock > s.milestone
        ? { who: 'awa', text: `Trading starts when your town becomes a ${ch.milestones[td.unlock].name}. Then build a ${td.name.toLowerCase()}, and traders will come.` }
        : !count(s, tradeId, false)
          ? { who: 'awa', text: `Build a ${td.name.toLowerCase()} (it costs ${costWords(td.cost)}). Traders come at the start of a season with goods your land doesn’t have much of.`, card: tradeId }
          : {
              who: 'awa',
              text: `Traders come at the start of a season. You give them goods you have plenty of, and get goods you need.${ch.id === 'aksum' ? ' Paying with coins from your mint costs less than swapping goods.' : ''}`,
            },
  });

  // Chapter rules.
  if (ch.id === 'egypt')
    qs.push({
      id: 'flood',
      text: 'What happens in the flood?',
      now: se.id === 'akhet',
      answer: {
        who: 'awa',
        text: `Every summer, in Akhet, the Nile floods the black land. Fields and brick yards stop until the water goes down, but the flood leaves rich new mud. Farmers help build ${ch.wonder.name.toLowerCase()} instead, so it goes up twice as fast. Store grain in a granary before the flood.`,
        show: { k: 'river' },
      },
    });
  if (ch.forestMax && ch.forestIsGrass) {
    const pct = Math.round((s.forest / ch.forestMax) * 100);
    const kraals = count(s, 'field');
    const camps = count(s, 'nursery');
    qs.push({
      id: 'grass',
      text: 'Why is the grass getting shorter?',
      now: pct < 40,
      answer: {
        who: 'awa',
        text: `The grass is at ${pct}%. You have ${plural(kraals, 'cattle kraal')}, and every herd eats grass. Grass grows fast in the rains and not at all in the dry season. ${camps ? `Your ${plural(camps, 'dry-season camp')} let${camps === 1 ? 's' : ''} the grass near home rest.` : open(ch, s, 'nursery') ? 'Build a dry-season camp, so some of the cattle graze far away and the grass near home can rest.' : `Dry-season camps open when your town becomes a ${ch.milestones[def(ch, 'nursery').unlock].name}. Until then, don’t add too many kraals.`} If the grass runs out, the cows give no milk.`,
        card: open(ch, s, 'nursery') && !camps ? 'nursery' : undefined,
        show: { k: 'woods' },
      },
    });
  } else if (ch.forestMax) {
    const pct = Math.round((s.forest / ch.forestMax) * 100);
    const cutters = count(s, 'woodcutter');
    const nurseries = count(s, 'nursery');
    qs.push({
      id: 'woods',
      text: 'Why are the woods getting smaller?',
      now: pct < 40,
      answer: {
        who: 'awa',
        text: `The woods are at ${pct}%. You have ${plural(cutters, 'woodcutter')}${ch.id === 'kush' ? ` and ${plural(count(s, 'furnace'), 'iron furnace')}, which burn${count(s, 'furnace') === 1 ? 's' : ''} a lot of wood` : ''}. Trees grow back slowly. ${nurseries ? `Your ${plural(nurseries, 'tree nursery', 'tree nurseries')} ${nurseries === 1 ? 'plants' : 'plant'} new trees.` : open(ch, s, 'nursery') ? 'Build a tree nursery to plant new trees, and don’t cut faster than the woods grow.' : `A tree nursery opens when your town becomes a ${ch.milestones[def(ch, 'nursery').unlock].name}. Until then, don’t build too many woodcutters.`}`,
        card: open(ch, s, 'nursery') && !nurseries ? 'nursery' : undefined,
        show: { k: 'woods' },
      },
    });
  }
  if (ch.id === 'kush')
    qs.push({
      id: 'iron',
      text: 'What is iron for?',
      now: false,
      answer: {
        who: 'awa',
        text: `Iron furnaces burn wood to make iron. While you have iron, your farms grow half as much again, because iron hoes and axes are strong tools. The pyramids of Meroë need iron too. You have ${Math.floor(s.res.iron)} iron.`,
        card: open(ch, s, 'furnace') ? 'furnace' : undefined,
      },
    });
  if (ch.id === 'aksum')
    qs.push({
      id: 'coins',
      text: 'How do I get coins?',
      now: false,
      answer: open(ch, s, 'mint')
        ? {
            who: 'awa',
            text: `A mint makes coins (it needs 2 workers). Coins make trading easier: paying with coins costs less than swapping goods. You have ${Math.floor(s.res.coins)} coins.`,
            card: count(s, 'mint', false) ? undefined : 'mint',
          }
        : { who: 'awa', text: `The mint opens when your town becomes a ${ch.milestones[def(ch, 'mint').unlock].name}.` },
    });

  if (ch.id === 'zimbabwe')
    qs.push({
      id: 'gold',
      text: 'How do I get gold?',
      now: false,
      answer: open(ch, s, 'goldmine')
        ? {
            who: 'awa',
            text: `Gold diggings go on the granite hills. Miners dig mostly in the dry season, after the harvest, so in the rains they make no gold. Traders from the coast pay well for it. You have ${Math.floor(s.res.gold)} gold.`,
            card: count(s, 'goldmine', false) ? undefined : 'goldmine',
          }
        : { who: 'awa', text: `Gold diggings open when your town becomes a ${ch.milestones[def(ch, 'goldmine').unlock].name}.` },
    });
  if (ch.id === 'mali') {
    const camps = count(s, 'fishers');
    qs.push({
      id: 'salt',
      text: 'Why do I need salt?',
      now: camps > 0 && s.res.salt < 2,
      answer: {
        who: 'awa',
        text: `Fishing camps use salt to keep fish good. There is almost no salt here: it comes on camels from the Sahara. You have ${Math.floor(s.res.salt)} salt${camps ? ` and ${plural(camps, 'fishing camp')}` : ''}. ${open(ch, s, 'market') ? 'At the market, salt caravans sell salt for grain, and gold traders from the south buy salt with gold.' : `The market opens when your town becomes a ${ch.milestones[def(ch, 'market').unlock].name}.`}`,
        card: open(ch, s, 'market') && !count(s, 'market', false) ? 'market' : undefined,
      },
    });
    qs.push({
      id: 'books',
      text: 'What are books for?',
      now: count(s, 'school') > 0 && s.res.books < 1,
      answer: {
        who: 'awa',
        text: `The scholars’ school uses books to teach. Copyists copy books by hand, and merchants from North Africa sell books for gold. You have ${Math.floor(s.res.books)} books.`,
        card: open(ch, s, 'copyist') && !count(s, 'copyist', false) ? 'copyist' : undefined,
      },
    });
  }
  if (ch.id === 'dogon')
    qs.push({
      id: 'cliff',
      text: 'Where do homes and granaries go?',
      now: false,
      answer: {
        who: 'koko',
        text: 'Homes and granaries go on the rocky slope at the foot of the cliff, between the steep rock and the plain. It is dry and safe there, and the plain stays free for fields. Stone and rock pools are up on the plateau.',
        card: 'house',
        show: { k: 'building', id: 'house' },
      },
    });

  if (ch.id === 'zulu')
    qs.push({
      id: 'homestead',
      text: 'Why can’t I build a house here?',
      now: false,
      answer: {
        who: 'koko',
        text: `A Zulu homestead is a ring of houses around a cattle kraal. Beehive houses and grain pits must go on the grassy hills, close to a kraal. You have ${plural(count(s, 'cattle', false), 'cattle kraal')}. When there is no room left around a kraal, build a new kraal and start a new ring.`,
        card: 'cattle',
        show: { k: 'building', id: 'cattle' },
      },
    });
  if (ch.id === 'zulu' || ch.id === 'maasai') {
    const workshops = count(s, 'beadwork');
    qs.push({
      id: 'beads',
      text: 'Where do glass beads come from?',
      now: workshops > 0 && s.res.beads < 1,
      answer: {
        who: 'awa',
        text: `Glass beads were not made here: traders brought them from ports on the Indian Ocean coast, and people traded milk, grain and hides for them. Beadwork uses beads, and it only gives joy while there are beads to work with. You have ${Math.floor(s.res.beads)} beads. ${open(ch, s, 'market') ? 'Look for bead traders at your market.' : `The market opens when your town becomes a ${ch.milestones[def(ch, 'market').unlock].name}.`}`,
        card: open(ch, s, 'market') && !count(s, 'market', false) ? 'market' : undefined,
      },
    });
  }

  // Prosperity.
  const low = lowestNeed(n);
  const ph = NEED_HELP[low](ch);
  qs.push({
    id: 'prosperity',
    text: 'How do I make Prosperity go up?',
    now: false,
    answer: { who: 'koko', text: `Prosperity is the average of five needs: food, water, homes, joy and knowledge. The lowest now is ${NEED_NAME[low]} (${n[low]}). ${ph.text}`, card: ph.card },
  });

  return [...qs.filter((q) => q.now), ...qs.filter((q) => !q.now)];
}
