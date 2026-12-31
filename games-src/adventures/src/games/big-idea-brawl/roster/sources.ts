/**
 * Every page a card or move fact was checked against. A card's `source` must be
 * one of these (the tests check it), so a new fact needs its page added here
 * first, after someone has read it.
 */
export const SOURCES = {
  teslaRebus: { url: 'https://press.rebus.community/historyoftech/chapter/nikola-tesla/', label: 'History of Technology (Rebus Press): Nikola Tesla' },
  teslaPbsBoat: { url: 'https://www.pbs.org/tesla/ins/lab_remotec.html', label: 'PBS, Tesla: Master of Lightning: remote control' },
  einsteinIas: { url: 'https://www.ias.edu/albert-einstein-great-works', label: 'Institute for Advanced Study: Albert Einstein’s great works' },
  einsteinNobel: { url: 'https://www.nobelprize.org/prizes/physics/1921/einstein/facts', label: 'NobelPrize.org: Albert Einstein, facts' },
  einsteinEsa: { url: 'https://www.esa.int/Science_Exploration/Space_Science/Relativity_and_the_1919_eclipse', label: 'European Space Agency: Relativity and the 1919 eclipse' },
  woodsAps: { url: 'https://www.aps.org/apsnews/2023/10/granville-woods-patents-induction-telegraph', label: 'American Physical Society: Granville Woods patents the induction telegraph' },
  woodsNihf: { url: 'https://www.invent.org/inductees/granville-woods', label: 'National Inventors Hall of Fame: Granville Woods' },
  woodsEia: { url: 'https://www.eia.gov/kids/history-of-energy/famous-people/woods.php', label: 'U.S. Energy Information Administration: Granville Woods' },
  johnsonBio: { url: 'https://www.nasa.gov/centers-and-facilities/langley/katherine-johnson-biography/', label: 'NASA: Katherine Johnson biography' },
  johnsonPeople: { url: 'https://www.nasa.gov/people-of-nasa/katherine-g-johnson/', label: 'NASA: Katherine G. Johnson' },
  curieNobel: { url: 'https://www.nobelprize.org/stories/women-who-changed-science/marie-curie', label: 'NobelPrize.org: Women who changed science, Marie Curie' },
  bannekerLoc: { url: 'https://www.loc.gov/item/today-in-history/november-09/', label: 'Library of Congress: Today in History, November 9' },
  bannekerMonticello: { url: 'https://www.monticello.org/encyclopedia/benjamin-banneker/', label: 'Monticello: Benjamin Banneker' },
} as const;

export type SourceId = keyof typeof SOURCES;
export const src = (id: SourceId): string => SOURCES[id].url;
