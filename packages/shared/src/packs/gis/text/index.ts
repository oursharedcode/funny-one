// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» display texts, keyed by language then option id.
//
// Every authored language (B-36, owner decisions F1 A and F2 A, 2026-12-09):
// en the owner's (B-33), ru the agent's and read by the owner (2026-12-09),
// and the other 21 machine-drafted in Step 145, each flagged
// `needs-<code>-review` in its file header and on B-3's pile. The key type
// is every AuthoredLanguage, so TypeScript refuses a missing language here.

import type { AuthoredLanguage, PoolTextMap } from '../../../pools/schema.js';
import { ar } from './ar.js';
import { bn } from './bn.js';
import { de } from './de.js';
import { en } from './en.js';
import { es419 } from './es-419.js';
import { esEs } from './es-es.js';
import { fa } from './fa.js';
import { fr } from './fr.js';
import { he } from './he.js';
import { hi } from './hi.js';
import { id } from './id.js';
import { it } from './it.js';
import { ja } from './ja.js';
import { ko } from './ko.js';
import { ptBr } from './pt-br.js';
import { ru } from './ru.js';
import { sw } from './sw.js';
import { ta } from './ta.js';
import { te } from './te.js';
import { uk } from './uk.js';
import { yo } from './yo.js';
import { yue } from './yue.js';
import { zh } from './zh.js';

export const GIS_TEXTS: Readonly<Record<AuthoredLanguage, PoolTextMap>> = {
  en,
  fr,
  de,
  ru,
  id,
  it,
  zh,
  yue,
  ja,
  ko,
  'pt-br': ptBr,
  'es-419': es419,
  'es-es': esEs,
  uk,
  he,
  fa,
  ta,
  hi,
  te,
  bn,
  ar,
  sw,
  yo,
};
