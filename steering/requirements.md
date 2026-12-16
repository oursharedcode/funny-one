# Funny Multi «Чепуха 37» — Requirements (steering)

| | |
|---|---|
| **Document** | `steering/requirements.md` |
| **Version** | 1.0 draft |
| **Date** | 2026-08-12 |
| **Status** | for review |

**Binding order** (highest wins):
1. Product-owner decisions of 2026-08-12 (recorded in §2)
2. This document
3. `docs/archive/Additional_requirements_strong.md` and `docs/archive/Initial_Requirements.md`
4. Source project spec: `docs/source_project/monkeybus/docs/FUNNY_STORIES_SPEC_v4.md` (v4.34.1)
5. `docs/source_project/monkeybus/docs/DESIGN_SYSTEM.md`
6. `docs/source_project/monkeybus/docs/MODERATION.md`

Requirement levels: **MUST** / **SHOULD** / **MAY**. Open items collected in §12.

The source project (`docs/source_project/monkeybus`, "Funny Stories") is a complete, working
implementation of the free-text version of this game. It is **read-only reference material**:
its files are never modified. Its code, spec, and assets are reused into this repository
wherever they fit (see `design.md` for the reuse map).

---

## 1. Product identity

- **FM-ID-1 (MUST)** The product is **MUL — Funny Multi**, RU name (exact, binding) **«Чепуха 37»**:
  a browser-based party game for **1–7 humans, one phone each**, in a live room
  (room code + QR), with a Socket.IO server; a game has **at least 3 seats**, bots taking the
  empty ones (FM-BOT-3; owner decision D1 A, 2026-11-26 — until then 3–7 humans). "37" encodes
  the seat range 3–7; store/marketing copy must explain this once.
- **FM-ID-2 (MUST)** Audience positioning **12+**, web-first. Never appears inside kids store
  listings (source: MUL-5). See OD-F4 for a possible post-v1 revisit now that all content is curated.
- **FM-ID-3 (MUST)** Core loop: each player answers 7 silly questions about a story they cannot
  see; stories rotate every round; at the end every player sees their assembled story as prose
  and an AI-generated goofy cartoon of it.

## 2. Scope decisions (product owner, 2026-08-12)

These decisions (D-1–D-4 of 2026-08-12, D-5 of 2026-09-14, D-6–D-7 of 2026-09-16) were taken explicitly and govern the rest of this document:

| # | Decision |
|---|---|
| D-1 | **Scope**: steering docs plan **Funny Multi only**, but inside the family monorepo layout (ARC-1) — `apps/funny-multi-client`, `apps/funny-multi-server`, `packages/shared` — so Funny One and the HUB site can be added later without rework. |
| D-2 | **Languages**: **all 15 source-project languages** ship in v1 (en, fr, de, ru, id, it, zh, ja, ko, pt-br, es-419, es-es, uk, he, ta). Answer pools are authored for every one of them (en + ru are the hand-authored references; the other 13 are machine-drafted and flagged for native review, mirroring the source project's `needs-<code>-review` convention). Note: the source registry contains 15 languages, not 16. |
| D-3 | **Store apps AND37/IOS37**: specified now (§10), **built post-v1**. Resolves the conflict between `Additional_requirements_strong.md` (must-have, packaging "??") and Initial_Requirements AND-1/OD-2 (web-first) in favor of web-first for v1. **Amended 2026-10-05 (owner decision): IOS37 is cancelled — too costly.** AND37 stands (built, `tasks.md` B-1). An iPhone plays the web app in Safari (FM-NFR-1); see FM-APP-2. |
| D-4 | **Premium tier**: **in scope for v1, as the final build phase** — started only after the core game is playable end-to-end on real phones. **Superseded 2026-09-16 by D-6:** no premium tier, no subscription, no Polar; Phase 9 keeps its slot (last) but now holds the commercial work of D-6/D-7. |
| D-5 | **Production hosting (2026-09-14)**: **self-hosted, $0** — the Docker image on an Oracle Cloud *Always Free* VM (Sydney) behind Caddy, at **`https://www.staging-oursharedcode.com/funny37-game`**; the sibling one-device game will share the domain at `/funny1-game` (sub-paths, not subdomains — owner's call, taken knowing it needs a base-path leg in the client and server). Replaces the Render Starter plan FM-NFR-3 assumed: Render's free plan hibernates and drops idle sockets (log Step 8), and no paid plan is wanted. Render stays as the one-click free alternative for self-deployers. **Amended 2026-09-16 (Gate 8 judgement):** the Render path is dropped altogether — `render.yaml` and the README button removed; self-hosting (Docker + Caddy, or an own TLS proxy) is the only documented deploy. Reason: a hibernating free platform drops the long-lived sockets a party game needs, and no paid hosting is on offer. **Amended 2026-10 (B-1a, owner decision 2026-10-03):** each game gets its own host — Funny Multi at the root of **`https://www.funny37.oursharedcode.com/`**, Funny One at `www.funny1.oursharedcode.com` once its own move (Phase S-3) lands; until then Funny One stays at `/funny1-game` on `www.staging-oursharedcode.com`. The sub-path decision is reversed because an Android Trusted Web Activity bakes its origin into the app; production runs `BASE_PATH=/`, and `/funny37-game` on the old host only forwards. **Amended 2026-10-05 (Step 60):** Funny One's move is done — it is served at the root of `https://www.funny1.oursharedcode.com/`, and `/funny1-game` on the old host only forwards (its `sw.js` retires an old install; `funny-one-design.md` §4). |
| D-6 | **Commercial posture and support rails (2026-09-16)**: this project is a **fully commercial product with an official deployment** (desktop and mobile browsers now; the AND37 Android store app post-v1 — IOS37 was cancelled 2026-10-05, D-3). The source project's monetisation stances **MON-1** ("no ads ever") and **MON-7** ("no payment/sponsor URLs in the client") were written for a free GitHub repo with no official deployment and **do not bind this project**. What replaces them: (a) **no card-based merchant of record** — Polar, Stripe, Ko-fi, Buy Me a Coffee, PayPal, Patreon are out, because a $1 gift disputed on a card costs $15–30 in fees (the owner's research notes, `local_docs/gift-payments-no-chargeback-research.md`, kept off the repository since B-24); support arrives only over **chargeback-free rails: PayID/Osko (AU bank push), GitHub Sponsors (GitHub is the merchant of record), Bitcoin Lightning** — *amended 2026-10-17 at the owner's request: links to **Ko-fi and Buy Me a Coffee** follow as the last two rails, as on the author's books page (its D9, 2026-10-01); the owner accepts their card-dispute risk; Polar, Stripe, PayPal and Patreon stay out, and the game itself has no card checkout (B-17, Step 75)*; *amended 2026-12-14 (owner, B-40): **Buy Me a Coffee is off** — its one-time support starts at US$1 with no setting to raise it, while a dispute costs A$25 (Stripe, Australia) and the owner wants every card gift above that fine (2026-12-12); the official deployment's `DEPLOYER_BMC_URL` is blank and the owner disconnected the page's payouts, so it takes no payment; Ko-fi stays, its own risk still to be judged*; *amended 2026-12-15 (owner, B-41): **Ko-fi stays, with a minimum gift above the A$25 dispute fee**, set in Ko-fi's own settings — the same rule the owner set for BMC on 2026-12-12, which Ko-fi, unlike BMC, can meet*; *amended 2026-12-15 (owner, B-42): **PayPal joins, as a payment link at a fixed US$20** — PayPal has no minimum for an amount the giver sets, so one set price is its only floor; US$20 is above PayPal Australia's A$15 (US$10) chargeback fee and is the owner's US$20 card rule; the link names MARK WEB TOOLS, says nothing is delivered and offers a refund before a case; Polar, Stripe and Patreon stay out, and the game itself still has no card checkout* *(PayPal only as the account itch.io pays out to, 2026-11-27, see (e))*; (b) the rails are **deployer-configured env vars**, so the official deployment shows the owner's and a self-hoster shows their own; (c) payments are framed as **voluntary gifts, nothing owed**; (d) **advertising is permitted in principle** on «Чепуха 37» (12+ audience) but **never on the children's product** and **not in the v1 build** — network choice is a separate decision; (e) further income options (seasonal packs, print-on-demand, branded instances, paid self-host support, grants) are backlog B-10 in `tasks.md` — *the first, the Christmas 2026 edition, is B-29 (owner decisions 2026-11-01): one price, never expires, a free slice for every room; sold over PayID in Australia and Lightning anywhere, and abroad a thank-you for a GitHub Sponsors one-time tier, so (a) and (c) still hold and no tax registration abroad is triggered; amended 2026-11-21 (owner): dated, not never-expiring — the free slice ends 1 July 2027 and a paid code works until 1 August 2027 (FM-PACK-6); amended 2026-11-27 (owner): abroad the pack is also sold on **itch.io** at **US$1.00**, in its "Collected by itch.io (Payouts)" mode only — itch.io is the merchant of record, liable for chargebacks and collecting VAT, so (a) holds and no tax registration abroad is triggered; the code is delivered on this site by an itch.io sub-product's redeem URL; itch.io pays out to the owner's **PayPal** account, which only receives — PayPal is still no checkout here; the **GitHub Sponsors tier stays abroad at US$2.00**, beside it; Australia keeps PayID (B-29)*. |
| D-7 | **Pre-generated image library (2026-09-16)**: all **10⁴ visual-slot combinations** are generated once into R2 (paid Workers AI, ≈ $21 one-off, ≈ 7 GB — measured 2026-10-02; estimated ≈ $10 and ≈ 3 GB when decided; R2 egress is free), so every in-game request is a cache hit and player count is no longer bound by the Workers AI daily budget. `MAX_IMAGES_PER_DAY` stays as a backstop for pool changes and for self-hosters who skip the batch. Reverses the v1 non-goal "no pre-generated flat image library" (docs OD-9). **Version 2 target:** an animated cartoon rendered client-side from the still (the source project's Lottie/`MediaRecorder` approach, its `VIDEO_GENERATION_ANALYSIS.md`), zero AI cost — backlog B-9. |

## 3. The defining change: no free text in answers

- **FM-ANS-1 (MUST)** Players answer every question by **selecting one option from a predefined
  combobox** (a single-select control listing predefined texts). **Free-text answer input does
  not exist anywhere in this product.** This deliberately overrides the source spec's
  textarea (spec §1, §17 "Answer textarea") and Initial_Requirements MUL-1's "free-text answers"
  / MUL-4's verbatim-free-text clause.
- **FM-ANS-2 (MUST)** Answer selection is **server-authoritative**: the client submits an option
  **identifier**, never text; the server validates the identifier against the slot's pool and
  rejects anything else. A hand-crafted socket message must not be able to inject text.
- **FM-ANS-3 (MUST)** Option order in the combobox is **shuffled per player per round**, so the
  room does not converge on the first list item.
- **FM-ANS-4 (MUST)** Submit is enabled only after a selection. Timer expiry auto-fills a random
  option (same mechanism as bots, FM-BOT-2). There is no empty answer.
- **FM-ANS-5 (MUST)** Humans may pick the same option as another player (picks are blind and
  simultaneous). Identical full stories therefore may occur and simply share the same cached
  cartoon; this is accepted behavior.

**Consequences — machinery of the source project that is removed** (rationale: with curated
pools there is no untrusted text anywhere in the content path):

| Removed from source | Replacement |
|---|---|
| Profanity filter stack (`server/src/filter/` — 15 language matchers, `standins.ts`) | None needed: pool texts are curated at authoring time |
| Answer→English translation layer (`server/src/translate.ts`) | Each pool option carries a pre-authored English prompt fragment (`design.md` §pools) |
| CSAM-pattern guard and hard-block list on prompts (`filter/csam.ts`, `filter/hardBlocks.ts`) | Prompts are assembled exclusively from curated fragments; server validates every pick (FM-ANS-2) |
| Bot stand-in phrase lists | Bots pick random pool options (FM-BOT-2) |
| Free-text answer UI (textarea, 70-char counter) | Combobox (FM-ANS-1) |
| Lottie share-video engine (`recordWobbleLottie.ts`, `wobbleEngine` protocol field) | CSS wobble engine only — ARC-3 locks the stack to SVG + CSS + Framer Motion, no Lottie. *(Amended 2026-10-05, B-12, owner request: the monkey that engine drew — walks in, "ha-ha", falls — is back in the share video, drawn by the one recorder in plain canvas with four PNG sprites. Still one engine, no protocol field, no Lottie library.)* |

**Free text that remains:** the player **nickname** (2–20 chars, trimmed; spec §17's 3–20,
amended 2026-11-21 — FM-CORE-4). It is
shown only to the room, never enters prose or image prompts, and keeps the source rule of
no profanity filter on nicknames.

## 4. Shared foundation

- **FM-ARC-1 (MUST)** Single monorepo, npm workspaces, family-ready layout per ARC-1:
  `apps/funny-multi-client`, `apps/funny-multi-server`, `packages/shared`, plus the root
  `cloudflare/` Worker (deployed separately, not a workspace — source convention). `apps/hub`
  and `apps/funny-one` are reserved for later products and are not created in v1.
- **FM-ARC-2 (MUST)** `packages/shared` contains: the rotation formula **with its unit tests
  written before any UI** (build order, ARC-2), the fixed answer pools, the language registry,
  and the socket event contract. Future family products consume the same rotation code and pools.
- **FM-ARC-3 (MUST)** Tech stack inherited from the source project and locked (spec §2):
  TypeScript, React 18 + Vite + Tailwind + Framer Motion + socket.io-client (client);
  Node 22 + Fastify + Socket.IO (server); Cloudflare Worker + Workers AI Flux Schnell (images).
  Graphics: SVG + CSS + Framer Motion only — no Lottie, no Rive, no video, no WebGL, no sound.
- **FM-ARC-4 (MUST)** Motion and look are governed by the source `DESIGN_SYSTEM.md`
  (goofy spring presets, mascot library, idle/reaction animations, timer behavior, reveal
  flourish, end-screen mascots). The source client's `components/art/*` and `styles/motion.ts`
  are reused.
- **FM-ARC-5 (MUST)** Toolchain per ARC-7: Vitest, ESLint strict (@typescript-eslint), Prettier
  (100 chars), npm, one GitHub Actions workflow (typecheck + lint + test). No deploy automation.
- **FM-ARC-6 (MUST)** License **AGPL-3.0-only**; the repo is the product; no secrets in clients
  (MON-5, CMP-1).

## 5. Functional requirements — game

Everything in this section is inherited from the source spec v4 unless marked **(changed)**.

### Rooms and lobby
- **FM-CORE-1 (MUST)** Create room → 6-char code from the unambiguous 32-char alphabet,
  shareable link `/?room=<CODE>` + QR. Join by code or link with nickname. Host starts the game
  with ≥ 3 players; room capacity 7.
- **FM-CORE-2 (MUST)** Room state is **in-memory only** (`Map<code, Room>`) on one Node process.
  No database, no Redis, no persistence of room state (spec architecture; see FM-IMG-3 for the
  only durable artifacts).
- **FM-CORE-3 (MUST)** Disconnect handling per spec §7: a short connection-state-recovery grace
  window tolerates brief drops; beyond it, **disconnect = bot, no reconnect**. Host is notified
  (`player:lost`). Lobby-phase leavers are simply removed; host migration per spec.
  *Amended 2026-11-27 (owner decisions, B-29; Step 132): the window depends on the phase. In a
  game it stays 65 s (ACCEPTANCE B14); in the lobby it is 10 min, because a phone drops the
  connection while its owner is in a messenger sending the invite, and a lone host's room used
  to close before anyone could open it (Step 127's finding). Connection-state recovery outlasts
  both windows, so a page back inside its window always gets its seat back. At Start, anyone
  still away is removed as a lobby leaver is, and bots take the seats up to three. A page back
  after its window gets a new connection, never its old seat: from the lobby or a round it goes
  Home, which says the player was away too long; a reveal or end screen stays.*
  *Amended 2026-12-16 (owner decisions, B-43 D4 A; Step 156): the host also sees a live list of
  who dropped out of the game under way (`room:dropped`): a lost connection at once, the bot
  that plays the seat once the window runs out or the player leaves, and no line for a player
  back inside the window; "one more game" drops the bots' lines. The lobby keeps no list. Every
  room screen shows the player's own name, fixed at the top-left (D3 A).*
- **FM-CORE-4 (MUST)** Rate limits and capacity per spec §17: `room:create` 5/IP/min,
  `room:join` 30/IP/min, max rooms per process 500 (`MAX_ROOMS` override), nickname 2–20 chars.
  *Amended 2026-11-21 (owner decision, B-29 D3 A; Step 120): the nickname minimum is 2, not
  spec §17's 3, for everyone — two-character Japanese, Chinese and Korean names (ゆい, 王芳,
  민수) and short Latin ones (Jo, Li) were refused. Server and client read one pair of bounds,
  `NICKNAME_MIN`/`NICKNAME_MAX` in `@funny/shared`; a character is a UTF-16 unit, as the
  field's `maxLength` counts.*
  *Note (T-2.2): the source project specifies these limits and ships the `RATE_LIMITED` error
  code and its 15 translations, but never implemented the limiter — this is net-new code here,
  not inherited. Per-IP bucketing depends on `x-forwarded-for`; see OD-F9.*

### Rounds and rotation
- **FM-CORE-5 (MUST)** 7 questions in the source order (Who? / And who else? / Where? / When? /
  What did they do? / What for? / What happened in the end?), localized per room language.
  *Note (B-15, 2026-10-09): in a multi-language room — a box the host ticks — each player gets
  the questions, options and stories in their own language instead (design DD-13).*
- **FM-CORE-6 (MUST)** Story rotation formula `storyIndex(P, R, N) = (P − R + N) mod N`,
  identical to the source implementation, covered by unit tests before UI work starts.
- **FM-CORE-7 (MUST)** 60-second round timer (env-tunable `ROUND_DURATION_MS`), timer bar UI,
  round advances when all submitted or the timer expires.
- **FM-CORE-8 (MUST, changed)** The round screen presents the question and the slot's
  **combobox** (FM-ANS-1..4) instead of a textarea.

### Bots
- **FM-BOT-1 (MUST)** Bot slots (disconnected players) are auto-filled at round start; a
  mid-game disconnect auto-fills the current round after the grace window.
- **FM-BOT-2 (MUST, changed)** Bot/timeout auto-fill = **uniform random pick from the slot's
  pool**, excluding options already used for the same slot by other stories in this room this
  round when pool size allows (mirrors ONE-4's exclusion rule).
- **FM-BOT-3 (MUST, added 2026-11-26, B-29 #1)** A room with fewer than 3 humans still starts:
  at the host's Start, **seat bots** ("Bot 1", "Bot 2", each phone naming them in its own
  language) fill it to 3 seats and play as FM-BOT-1/2's bots do, their stories getting pictures.
  They join at the start, never in the lobby, so a friend who joins first means one bot fewer;
  the host's button says how many ("Start with 2 bots"). "One more game" drops every bot and
  fills the seats again. The only human leaving still deletes the room (a room of bots alone is
  never kept).

### Reveal, pictures, gallery, end
- **FM-CORE-9 (MUST)** Reveal: each player receives their own assembled story as localized
  prose (per-language prose templates from the source, Russian offline punctuation polish kept),
  with their 7 answers highlighted inline.
- **FM-IMG-1 (MUST)** Each story gets a goofy AI cartoon: Flux Schnell via the Cloudflare
  Worker, 4 steps, locked style suffix (spec §22 — never modified without a major version bump).
  Generation is auto-triggered on reveal; bot-owned stories are generated server-side so the
  gallery has no gaps.
- **FM-IMG-2 (MUST, changed)** Image prompts are **deterministic**: assembled from the picked
  options' pre-authored **English prompt fragments** (visual slots) in a fixed English skeleton +
  style suffix. No translation step, no prompt-time moderation. Identical picks in any room, in
  any language, produce the identical prompt.
- **FM-IMG-3 (MUST, changed — MUL-2)** The Worker stores generated PNGs in **R2 keyed by prompt
  hash**; sockets carry the image **URL + dimensions, never base64**. A repeated prompt is served
  from R2 with **no AI call and no cap slot consumed** — repeated prompts cost zero neurons
  forever. (Cuts peak socket traffic from ~1.35 MB to ~250 B per reveal, ~30 KB per game.)
- **FM-IMG-4 (MUST)** Because prompts derive only from curated pool fragments, stored images
  contain **no user-generated content**. This is what makes durable R2 storage compatible with
  the privacy posture (FM-CPL-2).
- **FM-CORE-10 (MUST)** Room gallery per spec §24: host shares all stories + pictures to every
  player; self-heals as late pictures arrive; per-story download; share flow (Web Share API)
  with the **CSS** wobble recording engine only (FM-ANS consequences table). The 5-second clip
  includes the laughing monkey (B-12, 2026-10-05); in a golden story's clip and a paid game's
  story's a reindeer or a Santa takes its place and says "ho-ho-ho" (B-29, 2026-11-26).
- **FM-CORE-11 (MUST)** End screen per spec: host gets "One more game" (requires all non-bot
  players ready and ≥ 3 non-bots) and "Finish game" (pre-bundled finale image). Restart drops
  bots and reuses the room.
- **FM-CORE-12 (MUST)** Home-screen server stats (open rooms, images generated today / limit)
  per spec §13/§26, including the live `stats:update` broadcast. **Amended 2026-10-05 (B-13):**
  the daily-cap caption is shown only while the server can still generate a picture
  (`StatsPayload.liveGeneration`, the Worker's generation switch). A library-only deployment
  (D-7, the switch off — the official one) has nothing to cap and shows open rooms only.

## 6. Content — answer pools

- **FM-POOL-1 (MUST)** 7 pools, one per question slot. Slot types:
  - **Visual slots** — 0 (who), 1 (who else), 2 (where), 4 (what did they do): **9–12 options
    each**; each option carries an English image-prompt fragment.
  - **Prose-only slots** — 3 (when), 5 (what for), 6 (how it ended): **20–30 options each**;
    no prompt fragment. *(Deliberate deviation from the source prompt template, which included
    slot 3 in the picture — dropping it aligns with ONE-10's four visual slots and keeps the
    visual combination space small enough for the R2 cache to be highly effective:
    9⁴–12⁴ ≈ 6.5k–20k distinct pictures.)*
- **FM-POOL-2 (MUST)** Options are **concept-aligned across languages**: one canonical option id
  → one English prompt fragment → 15 localized display texts. Adding a language = translating
  display texts only; the image prompt (and thus the R2 cache) is shared by all languages.
- **FM-POOL-3 (MUST)** Russian display texts are authored **pre-declined for their slot's
  grammatical case** (с кем → instrumental, где → prepositional, etc.) so the assembled prose is
  grammatical without runtime morphology (ONE-12; non-negotiable). The RU prose template is built
  around this, not ported word-for-word from English. Other inflected languages follow the same
  authored-for-the-slot principle.
- **FM-POOL-4 (MUST)** Every option's display text ≤ 70 characters in every language (keeps the
  source prose/display invariants). Validation tests enforce: full 15-language coverage of every
  id, uniqueness of ids and of texts within a slot+language, length cap, prompt-fragment
  presence for visual slots.
- **FM-POOL-5 (MUST)** en and ru pools are hand-authored references. The other 13 languages ship
  machine-drafted with a `needs-<code>-review` marker awaiting native-speaker review — drafted,
  flagged, never skipped (ARC-5 discipline applied to pools).
- **FM-POOL-6 (SHOULD)** Pool content is family-friendly and absurd-funny in the spirit of the
  source game; no option may name real people or brands.

Packs — a second set of the seven pools a room can play with (B-29, DD-16, design §4.4):

- **FM-PACK-1 (MUST)** A pack has **5 options per slot**. Its ids are `<prefix>.<pack>-<slug>`
  (`who.chr26-reindeer`): valid under the base id rules, disjoint from every base id, and
  permanent once the pack's pictures are drawn.
- **FM-PACK-2 (MUST)** A pack's picture options carry `promptEn` under the base rules (printable
  ASCII, ≤ 120 characters, leads and companions disjoint), and every character wears a
  **costume** — a signature colour, prop or shape. A pack scene is built with the base skeleton,
  style suffix and 500-character cap, and its four picture slots come from **one source**: the
  base pools or one pack, never a mix.
- **FM-PACK-3 (MUST)** Every pack ending carries an English `aftermathEn` and is drawn as an
  **aftermath**: the place (slot 2) and the ending (slot 6), no characters — places × endings
  pictures per pack, 25. No place may already show what an ending changes (chr26: no Christmas
  tree in any place).
- **FM-PACK-4 (MUST)** A story's content is `base`, `slice` or `full`: a free room's ordinary
  story takes the pack's when, why and ending only, its picture slots staying on the base pools
  (the ending shown as a text card); a free game's **one golden story**, whatever the number of
  players (owner, 2026-11-25; two from 2026-11-21 to then), picked at random and revealed last, and every story of a paid room
  take the pack in every slot. The slice never touches a picture slot. *Amended 2026-12-16
  (owner, B-29 #13): on a pack's free days — chr26: 25 December 2026 and 1 January 2027, each
  anywhere on Earth — every story of a free game is golden, and no pay card follows it.*
- **FM-PACK-5 (MUST)** A pack is offered only in the languages it names (chr26: 20, every
  authored language but ar, he and fa). Its display texts are **local glosses, not
  translations** — the local gift-bringer and dishes — written for each slot under FM-POOL-3/4;
  secular, with no brands and no real people (FM-POOL-6).
- **FM-PACK-6 (MUST)** A pack is **dated** (owner decision 2026-11-21): the last day of its free
  part and the last day a paid code works — chr26: 1 July and 1 August 2027 — each honoured
  through the whole of that day anywhere on Earth, checked by the server and never written into
  a code. After the first, a free room plays the base pools only and the pack is no longer sold;
  after the second, a code says the edition has ended. The paid date is shown before paying, and
  the pack's payment address keeps answering after both dates, saying the edition has ended.

## 7. Tiers and monetization

- **FM-TIER-1 (MUST)** **Free tier**: playable by anyone; AI generation limited by the existing
  operator-tunable daily cap (`MAX_IMAGES_PER_DAY`, default 25, UTC reset, reserve-before-await,
  KV-backed recovery after server restarts). Cap-reached UX (`CAP_REACHED` "cartoon oven is
  full" flow) is kept as-is. R2 **cache hits bypass the cap** — a capped room can still receive
  already-cached cartoons. Under D-7 the cap is a backstop only: the library makes every
  in-game request a cache hit.
- **FM-TIER-2 (MUST)** **Pre-generated library** (D-7): a resumable batch script generates every
  prompt `buildPrompt` can produce (all visual-slot combinations) into R2 before launch and
  again after any pool change; a full game on the official deployment leaves `/stats` unchanged.
  *(Rewritten 2026-09-16; the premium tier this id used to carry is superseded by D-6.)*
- **FM-TIER-3 (MUST)** **Support rails** (D-6): the server exposes, from env, `DEPLOYER_PAYID` +
  `DEPLOYER_PAYID_NAME` (the exact registered account name the payer's bank will display),
  `DEPLOYER_SPONSORS_URL`, `DEPLOYER_LIGHTNING_ADDRESS`, `DEPLOYER_KOFI_URL`,
  `DEPLOYER_BMC_URL`, `DEPLOYER_PAYPAL_URL`, alongside the existing `DEPLOYER_DONATE_URL`; the
  client shows only what
  is set. No card checkout in the game, no merchant-of-record account in the code, no secrets
  in the client. *(Rewritten 2026-09-16; replaces the Polar `/entitlement` design. Ko-fi and
  Buy Me a Coffee added 2026-10-17, PayPal 2026-12-15 (B-42), D-6(a) as amended.)*
- **FM-TIER-4 (MUST)** **Support screen**: reachable from Home (small ♥ affordance) and from the
  end screen; every address has tap-to-copy with visible "Copied!" feedback; PayID shows the
  registered name; the Sponsors line says "choose one-time"; Lightning is a `lightning:` link
  plus a client-rendered QR; PayID's title carries the note "In Australia" and Lightning's
  "Crypto Bitcoin"; Ko-fi and Buy Me a Coffee are buttons in their brands' colours under
  Lightning, and PayPal's (B-42) is its wordmark on its yellow, after Ko-fi; the copy states plainly that gifts are voluntary and nothing is owed — in every
  language the game ships. Inside the store shells (FM-APP-3) the screen is hidden until
  platform rules are reviewed. *(Rewritten 2026-09-16; MON-7 retired by D-6. Notes and brand
  buttons added 2026-10-17, B-17.)*
- **FM-TIER-5 (MUST)** Advertising per D-6(d): none in the v1 build; permitted later on
  «Чепуха 37» only, never on the children's product. Russia: web product free in v1
  (OD-8, CMP-4). *(Rewritten 2026-09-16; MON-1 retired by D-6.)*
- **FM-TIER-6 (MUST)** Gifts are support, **not DRM** (MON-5): the repo is AGPL and
  self-hosters get everything; documented plainly in README.

## 8. Non-functional requirements

- **FM-NFR-1 (MUST)** Mobile-first UI per spec §8; phones are the target device; works in
  Android Chrome and iOS Safari; PWA installable (manifest + service worker + stale-cache
  reload strategy per spec §13). *(2026-10-05: with IOS37 cancelled — FM-APP-2 — Safari, and the
  Home Screen icon it can add, is the only way an iPhone plays. What that relies on, and what
  is still unproven without a device, is recorded under `tasks.md` B-14.)*
- **FM-NFR-2 (MUST)** Socket payloads for reveals carry URLs, not image bytes (FM-IMG-3 target:
  ~250 B per reveal, ~30 KB per game on the socket).
- **FM-NFR-3 (MUST)** Server: single Render web service (starter plan) serving both the Socket.IO
  API and the built client statics *(amended by D-5, 2026-09-14: production is the Docker image
  on an Oracle Always-Free VM behind Caddy, served under a URL sub-path; Render remains the
  self-deploy alternative — and 2026-09-16: Render dropped entirely, see D-5)*; single
  Cloudflare Worker + R2 bucket + KV namespace. Docker (two-stage node:22-alpine) is the only
  deploy; free-tier self-hosting stays possible (Oracle Always-Free or any small VPS).
- **FM-NFR-4 (MUST)** Animations use transform/opacity only, 60 fps on mid-range Android Chrome
  (design-system constraint); reduced-motion preference honored.
- **FM-NFR-5 (SHOULD)** Image generation p50 within ~10 s on a warm Worker; R2 cache hit
  delivers in < 1 s. Worker call timeout 15 s with 2 retries (source values).

## 9. Privacy, compliance, moderation

- **FM-CPL-1 (MUST)** License AGPL-3.0 for all code and pool content in this repo (CMP-1).
- **FM-CPL-2 (MUST)** Privacy statement (CMP-6, strengthened by the combobox change): room
  state is transient in-memory processing only and dies with the room; **no user-generated text
  ever reaches storage, AI models, or other rooms**. The only durable artifacts are AI images
  derived entirely from pre-authored pool content (FM-IMG-4) and anonymous usage counters —
  among them the daily visit and funnel counts of the website and the landing page (Step 72,
  DD-15): totals per day and label, no IP address, cookie or identifier stored, none in the
  Android app or under Do Not Track / Global Privacy Control. No accounts, no third-party
  analytics or per-visitor tracking, no third-party requests from the client, self-hosted fonts.
- **FM-CPL-3 (MUST)** Moderation posture (replaces most of source `MODERATION.md`): safety is
  achieved **by construction** — curated pools, server-validated picks (FM-ANS-2), locked style
  suffix steering output away from photorealism. The operator-responsibility model and the
  in-game source footer (spec §27) are kept; the known "hallucinated signature squiggle"
  artefact remains a documented, accepted artefact.
- **FM-CPL-4 (MUST)** The removal of input moderation must be re-evaluated if free text is ever
  reintroduced anywhere (this is a standing guard for future changes).

## 10. Store apps AND37 / IOS37 (specified now, built post-v1 — D-3; IOS37 cancelled 2026-10-05)

- **FM-APP-1 (MUST, post-v1)** AND37: Google Play listing for Funny Multi. Proposed packaging:
  **TWA (Bubblewrap)** over the deployed web app — same codebase, updates without store review.
  Target API level per current Play deadline at build time. Content rating 12+; never in the
  Families/kids program (FM-ID-2).
- **FM-APP-2 — CANCELLED 2026-10-05 (owner decision: too costly).** No iPhone app is built or
  listed, for this game or for Funny One. An iPhone uses the web app in Safari (FM-NFR-1).
  *Was (MUST, post-v1):* IOS37: App Store listing. Proposed packaging: **Capacitor shell**
  with the client bundle inside the app. The game is **online-only** (server-held rooms) — the
  shell must present as a genuine game to pass App Review Guideline 4.2 ("minimum functionality");
  this risk is accepted and revisited at build time.
- **FM-APP-3 (MUST, post-v1)** No in-app purchases (D-6). The Support screen (FM-TIER-4) is
  hidden inside the store shells until Play and App Store rules on developer gifts outside
  platform billing are reviewed at B-1/B-2 time. Not designed further in v1. *(2026-10-05: the
  Android app is the only store shell, built or planned. Safari on an iPhone is an ordinary
  web visit, so the Support screen shows there as in any browser.)*
- **FM-APP-4 (MUST)** v1 web client must not depend on anything that would block wrapping later
  (no popup-only flows; share/download features degrade gracefully inside webviews).

## 11. Non-goals for v1

No free-text answers (defining change). No accounts, auth, database, ORM, Redis, or job queue.
No reconnect (disconnect = bot). No sound. No Lottie/Rive/video/WebGL. No ad network in the v1
build (D-6). No third-party analytics and no per-visitor tracking (anonymous daily counts
only, FM-CPL-2).
No translation at runtime (neither answers nor prompts). No deploy automation. No Turnstile /
fingerprinting / quota layers beyond the caps in §7. No RuStore (post-launch investigation).
No Funny One, no HUB site, no store apps in the v1 build (D-1, D-3). *(The former non-goal
"no pre-generated flat image library" was reversed by D-7 on 2026-09-16.)*

## 12. Open decisions

| ID | Question | Default until decided |
|---|---|---|
| OD-F1 | Product domain name (docs OD-5) | Placeholder `<domain>`; deploy on Render subdomain |
| OD-F2 | Final AND37/IOS37 packaging (docs "??") | TWA + Capacitor as proposed in §10. **Decided:** AND37 is a TWA (built 2026-10-05, `tasks.md` B-1d); IOS37 cancelled 2026-10-05 (FM-APP-2) |
| OD-F3 | Daily-cap granularity: docs MUL-3 says "per-room daily cap", source implements process-global | Keep process-global (matches the account-wide Neuron budget); revisit with premium telemetry |
| OD-F4 | Revisit 12+ positioning now that all content is curated (affects AND37/IOS37 rating) | Stay 12+ (MUL-5) |
| OD-F5 | Native-speaker review completion for 13 machine-drafted pool languages | Ship flagged `needs-<code>-review`; review post-launch |
| OD-F6 | ~~Premium one-time purchase alternative (docs OD-3)~~ | Closed 2026-09-16 by D-6: no premium tier; voluntary gifts only |
| OD-F7 | Umbrella RU brand «Семейная Чепуха» approval (docs OD-10) | Not needed for MUL v1; HUB concern |
| OD-F8 | ESLint 8.57.1 is end-of-life; ESLint 9 requires a flat-config migration that discards the `.eslintrc.json` copied from SRC (T-0.2) | Stay on ESLint 8 (no advisories against it); revisit before v1 ships |
| OD-F9 | FM-CORE-4's per-IP buckets key on `x-forwarded-for`'s **first** hop (spec §17). That header is client-settable, so a caller can choose — and rotate — its own bucket key and evade the limit. Correct trust depends on the deployed proxy chain, which is not fixed until T-8.1 (T-2.2) | Ship spec §17 behavior rather than diverge silently; make the trusted-hop count configurable and count from the proxy-appended end at T-8.1, and correct DEPLOYMENT.md, which inherits SRC's claim that this already works |

## 13. Traceability

| This doc | Source |
|---|---|
| FM-ID-* | Initial_Requirements §1, MUL-5; Additional_requirements_strong §1 |
| FM-ANS-* | Product-owner brief 2026-08-12 (combobox override of MUL-1/MUL-4); ONE-1 analogue |
| FM-ARC-* | ARC-1..7; spec §2, §3 |
| FM-CORE-* | spec §1, §4, §5, §7, §13, §17, §24, §26 |
| FM-BOT-* | spec §7, §17; ONE-4 |
| FM-IMG-* | MUL-2; spec §10, §11, §15, §22 |
| FM-POOL-* | ONE-10..12 adapted to MUL; ARC-2, ARC-5 |
| FM-PACK-* | B-29; owner decisions 2026-11-01, 2026-11-05 and 2026-11-21 |
| FM-TIER-* | MUL-3; MON-5; OD-8; D-6, D-7 (MON-1, MON-7, OD-3, OD-4 retired 2026-09-16); spec §11, §17 |
| FM-NFR-* | spec §8, §13, §14; MUL-2; DESIGN_SYSTEM |
| FM-CPL-* | CMP-1, CMP-5, CMP-6; MODERATION.md; spec §27 |
| FM-APP-* | Additional_requirements_strong (AND37/IOS37); AND-2/AND-3, IOS-1/IOS-2 as packaging precedent |
