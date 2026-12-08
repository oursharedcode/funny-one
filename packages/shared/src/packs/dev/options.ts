// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — option ids and English fragments (B-33, a free
// professional pack; owner decisions 2026-12-07). **Frozen 2026-12-07**, on the
// owner's approval of the 1-cent test's pictures, before the 650 are drawn:
// an id is the wire format (DD-1) and a fragment part of a picture's cache key
// (DD-4), so neither may change now — as chr26's could not after Step 114.
//
// Every chr26 rule holds (../chr26/options.ts): `<prefix>.dev-<slug>` ids;
// fragments printable ASCII and ≤ 120 characters; slot 2 reading after "in";
// slot 4 as "are" + a gerund; leads and companions apart by head noun (the
// slug's last word); a costume on every character — one colour, one prop, one
// shape — so the two subjects never merge; no ending's object already standing
// in a place; every ending drawn as an aftermath with nobody in it.
//
// B-33's own: work-safe — roles and habits, never a real person, company or
// product (no assistant, tracker, cloud or language is named); English only.
//
// Display text and fragment may differ on purpose: "an AI fleet manager" is
// drawn as a captain, because the project manager's head noun is "manager".
//
// The 1-cent test (B-33 step 2, 2026-12-07; Flux Schnell, steps 4) re-worded
// three fragments: the DBA ("pale … glowing database" drew a faceless ghost,
// twice), the home office ("laundry everywhere" put a person in its ending,
// twice) and the hackathon ("a hackathon hall" filled its ending with a
// crowd, twice; a games room stays empty). Each new wording drew clean twice.
//
// **Re-opened once, 2026-12-08 (owner's "A"),** after the 650 were drawn and
// before any was served: Flux put an Apple logo on most laptops (the junior's,
// the kitchen table's, the holiday laptop) — a real product — so each laptop
// is now sticker-covered and the kitchen table has none (stickers alone still
// drew logos on its spare laptops); and the coffee machine's "big red cross"
// read as the Red Cross emblem, so it is a big red X. The same day, on a
// second "A": the senior's "giant mug" drew beer (flannel and beard read as a
// pub), so it is a giant coffee mug; and "a giant chatbot face on a screen"
// leaked robots into the companions, so it is a giant smiley face on a wall
// screen. Only these six fragments changed; frozen again from here.

import type { PackPools } from '../schema.js';

export const DEV_POOLS: PackPools = {
  // ── 0 · who — the leads ───────────────────────────────────────────────────
  0: [
    {
      id: 'who.dev-dba',
      promptEn: 'a nervous admin in a black hoodie hugging a glowing server',
    },
    {
      id: 'who.dev-junior-programmer',
      promptEn: 'a young programmer in a huge yellow hoodie with a tiny sticker-covered laptop',
    },
    {
      id: 'who.dev-senior-developer',
      promptEn: 'a gray-bearded developer in red flannel with a giant coffee mug',
    },
    {
      id: 'who.dev-team-leader',
      promptEn: 'a beaming team leader in a green polo with a whistle',
    },
    {
      id: 'who.dev-project-manager',
      promptEn: 'a project manager in a purple blazer waving a bar chart',
    },
  ],

  // ── 1 · withWhom — the companions ────────────────────────────────────────
  1: [
    {
      id: 'with.dev-software-tester',
      promptEn: 'a gleeful tester in orange overalls with a big hammer',
    },
    {
      id: 'with.dev-infrastructure-architect',
      promptEn: 'a tall architect in a gray turtleneck with a blueprint',
    },
    {
      id: 'with.dev-vibe-coder',
      promptEn: 'a barefoot coder in a tie-dye shirt and big headphones',
    },
    {
      id: 'with.dev-ai-fleet-captain',
      promptEn: 'a captain in a white navy cap with tiny flying robots',
    },
    {
      id: 'with.dev-neuroslop-fixer',
      promptEn: 'a weary mechanic in blue coveralls with a bucket of goo',
    },
  ],

  // ── 2 · where — reads after "in" ─────────────────────────────────────────
  2: [
    {
      id: 'where.dev-open-plan-office',
      promptEn: 'a noisy open-plan office full of standing desks',
    },
    {
      id: 'where.dev-server-room',
      promptEn: 'a freezing server room with rows of blinking racks',
    },
    {
      id: 'where.dev-meeting-room',
      promptEn: 'a meeting room with a whiteboard and chairs',
    },
    {
      id: 'where.dev-home-office',
      promptEn: 'a kitchen table with sticky notes, cables and mugs',
    },
    {
      id: 'where.dev-hackathon',
      promptEn: 'a late-night games room full of pizza boxes and beanbags',
    },
  ],

  // ── 3 · when — prose only ────────────────────────────────────────────────
  3: [
    { id: 'when.dev-friday-release' },
    { id: 'when.dev-outage' },
    { id: 'when.dev-before-the-demo' },
    { id: 'when.dev-ai-down' },
    { id: 'when.dev-sprint-end' },
  ],

  // ── 4 · did — "are" + gerund ─────────────────────────────────────────────
  4: [
    {
      id: 'did.dev-arguing-with-chatbot',
      promptEn: 'are arguing with a giant smiley face on a wall screen',
    },
    {
      id: 'did.dev-rewrite',
      promptEn: 'are tearing up a mountain of printed code',
    },
    {
      id: 'did.dev-green-tests',
      promptEn: 'are cheering at a wall of green checkmarks',
    },
    {
      id: 'did.dev-off-and-on',
      promptEn: 'are yanking a giant power plug out of a wall socket',
    },
    {
      id: 'did.dev-boxes-and-arrows',
      promptEn: 'are drawing boxes and arrows all over a whiteboard',
    },
  ],

  // ── 5 · why — prose only ─────────────────────────────────────────────────
  5: [
    { id: 'why.dev-ten-x' },
    { id: 'why.dev-ai-said-so' },
    { id: 'why.dev-tech-debt' },
    { id: 'why.dev-resume' },
    { id: 'why.dev-pizza' },
  ],

  // ── 6 · ending — prose, and drawn as an aftermath ────────────────────────
  6: [
    {
      id: 'end.dev-coffee-machine',
      aftermathEn: 'a smoking coffee machine beside a dark monitor showing a big red X',
    },
    {
      id: 'end.dev-ai-on-holiday',
      aftermathEn:
        'an empty office chair with a sticker-covered laptop wearing tiny sunglasses under a beach umbrella',
    },
    {
      id: 'end.dev-bug-trophy',
      aftermathEn: 'a golden trophy shaped like a beetle on a pedestal, confetti everywhere',
    },
    {
      id: 'end.dev-rollback',
      aftermathEn: 'a giant wall calendar torn back by weeks, crumpled pages all over the floor',
    },
    {
      id: 'end.dev-backlog-tower',
      aftermathEn: 'a wobbly tower of paper tickets stacked up to the ceiling',
    },
  ],
};
