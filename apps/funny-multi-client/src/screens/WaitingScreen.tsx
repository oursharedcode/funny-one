// SPDX-License-Identifier: AGPL-3.0-only

// Copied from SRC/client/src/screens/WaitingScreen.tsx. The only change is the
// payload type: SRC declared a local `WaitingData` interface, and the same
// shape already exists on the socket contract as `RoundWaitingPayload`, which
// App routes in directly.
//
// No timer here, deliberately. The 60 s deadline belongs to RoundScreen, which
// is where a player can still act on it; once you have submitted, a countdown
// only tells you how long you may be stuck watching a mascot.
//
// B-37 (owner, 2026-12-09): the mascot wears a Santa hat in a whole Christmas
// game — the round's story is a paid Christmas one (`content`, round:start's),
// which a paid game's every story is. A free game's one Christmas story (its
// golden one) and its slices get no hat, nor does a game unlocked mid-way
// until the next one, whose stories the code then opens.

import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import WaitingMascot from '../components/art/WaitingMascot';
import { snappy } from '../styles/motion';
import type { RoundWaitingPayload, StoryContent } from '@funny/shared';

interface Props {
  waiting: RoundWaitingPayload;
  /** The content of the story this player just wrote in (round:start's). */
  content?: StoryContent;
}

export default function WaitingScreen({ waiting, content }: Props) {
  const { t } = useTranslation();
  const hat = content?.kind === 'paid' && content.pack === 'chr26';
  return (
    <div className="room-top mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6">
      <WaitingMascot className={hat ? 'h-36 w-32' : 'h-32 w-32'} hat={hat} />
      <h2 className="font-display text-3xl font-semibold text-pink-500">{t('waiting.title')}</h2>
      {/* Keyed on the count so each new submission re-runs the pop — the one
          moving part on a screen whose whole job is to show progress. */}
      <motion.p
        key={waiting.submitted}
        className="text-xl text-gray-700"
        initial={{ scale: 1.18 }}
        animate={{ scale: 1 }}
        transition={snappy}
      >
        {t('waiting.progress', { submitted: waiting.submitted, total: waiting.total })}
      </motion.p>
      <p className="text-sm text-gray-500">{t('waiting.ellipsis')}</p>
    </div>
  );
}
