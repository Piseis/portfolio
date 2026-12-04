import { GOD_RANGES } from '../core/timeline';
import { anubis } from './anubis';
import { asura } from './asura';
import { cronos } from './cronos';
import { quetzalcoatl } from './quetzalcoatl';
import { ra } from './ra';
import { thor } from './thor';
import type { God } from './types';

/** Dioses de las secciones 01–07, en orden, con su tramo en el tiempo `p`. */
export const GODS: ReadonlyArray<{ god: God; a: number; b: number }> = [
  { god: asura, a: GOD_RANGES.asura[0], b: GOD_RANGES.asura[1] },
  { god: thor, a: GOD_RANGES.thor[0], b: GOD_RANGES.thor[1] },
  { god: anubis, a: GOD_RANGES.anubis[0], b: GOD_RANGES.anubis[1] },
  { god: quetzalcoatl, a: GOD_RANGES.quetzalcoatl[0], b: GOD_RANGES.quetzalcoatl[1] },
  { god: ra, a: GOD_RANGES.ra[0], b: GOD_RANGES.ra[1] },
  { god: cronos, a: GOD_RANGES.cronos[0], b: GOD_RANGES.cronos[1] },
];
