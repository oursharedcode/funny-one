# Funny Multi «Чепуха 37» — Design (steering)

| | |
|---|---|
| **Document** | `steering/design.md` |
| **Version** | 1.0 draft |
| **Date** | 2026-08-12 |
| **Status** | for review |

Implements `steering/requirements.md` (FM-* ids referenced throughout). The source project
`docs/source_project/monkeybus` is referred to as **SRC** and is read-only; files are *copied*
into this repo and adapted here. SRC spec section references (`spec §N`) point to
`SRC/docs/FUNNY_STORIES_SPEC_v4.md`.

---

## 1. Architecture overview

```
┌──────────────────────────┐        WebSocket         ┌───────────────────────────┐
│  Player phones (PWA)     │ ◄──────────────────────► │  Render web service       │
│  React 18 + Vite         │   room/round/reveal      │  Node 22 + Fastify        │
│  Tailwind + Framer       │   events (URLs only,     │  Socket.IO                │
│  socket.io-client        │   never image bytes)     │  In-memory rooms Map      │
└────────────┬─────────────┘                          └────────────┬──────────────┘
             │ GET image URL                                       │ GET /generate?prompt=…
             │ https://<worker>/i/<hash>                           │ + X-Secret header
             ▼                                                     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  Cloudflare Worker                                                              │
│  /generate → sha256(prompt) → R2 hit? ──yes──► return {url,w,h}  (no AI call)   │
│                    │ no                                                         │
│                    ▼                                                            │
│          Workers AI Flux Schnell (4 steps) → PNG → R2 put → KV count++          │
│  /i/<hash>     → serve PNG from R2 (immutable cache headers, CORS)              │
│  /stats        → { date, count } from KV                                        │
│  library: all 10⁴ prompts pre-generated into R2 before launch (D-7, §10)        │
│  KV: daily counter (a backstop only under D-7)                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

Unchanged from SRC: no database, in-memory `Map<roomCode, Room>`, bounded-reconnect
grace window then disconnect = bot (spec §7; since Step 132 the lobby's window is 10 min and a
game's 65 s, §6), no client-side AI calls, one Render service.
*(D-5, 2026-09-14: the one service is now the Docker image on an Oracle Always-Free VM behind
Caddy, at `https://www.staging-oursharedcode.com/funny37-game` — served under a sub-path, so the
client's Vite `base`, manifest `start_url`/`scope`, Socket.IO path and the server's static
prefix all take one configurable `BASE_PATH`, default `/`, which keeps Render working unchanged.
Amended 2026-10 (B-1a): the game moved to the root of its own host,
`https://www.funny37.oursharedcode.com/` — an Android Trusted Web Activity bakes its origin in, so
a game cannot share a name with another — and production runs `BASE_PATH=/`; the old sub-path
address only forwards.)*

Changed vs SRC (each detailed below): combobox answers with server-side validation (§4–§6),
deterministic prompts from pool fragments (§7.1), R2-cached images delivered by URL (§7.2),
no filter/translation stack, pre-generated library and support rails (§10).

## 2. Repository layout (FM-ARC-1)

```
funnyone/
├── package.json                  # npm workspaces: apps/*, packages/*
├── tsconfig.base.json            # adapted from SRC root
├── .eslintrc.json, .prettierrc.json, .github/workflows/ci.yml   # from SRC (ARC-7)
├── packages/
│   └── shared/                   # FM-ARC-2 — consumed by both apps; future family products
│       └── src/
│           ├── index.ts          # package barrel (the only entry in `exports`)
│           ├── languages.ts      # copied verbatim from SRC/shared/languages.ts (15 langs)
│           ├── events.ts         # adapted from SRC/shared/events.ts (deltas in §5)
│           ├── rotation.ts       # storyIndex() extracted from SRC/server/src/game.ts
│           ├── rotation.test.ts  # first test in the repo (build order, FM-ARC-2)
│           └── pools/            # NEW — §4
│               ├── schema.ts     # types + slot config
│               ├── options.ts    # canonical ids + English prompt fragments
│               ├── text/<lang>.ts# 15 files of localized display texts
│               ├── text/index.ts # POOL_TEXTS registry, typed by AuthoredLanguage (§4.1)
│               └── pools.test.ts # validation suite (FM-POOL-4)
├── apps/
│   ├── funny-multi-server/       # from SRC/server, minus filter/translate (§6)
│   └── funny-multi-client/       # from SRC/client (§8)
├── cloudflare/                   # a workspace, unlike SRC's — see below
│   ├── worker.js                 # rewritten — §7.2 (SRC worker.js as starting point)
│   ├── worker.test.js            # T-4.1 — fakes for AI/R2/KV; the cache key is pinned
│   ├── package.json              # name + `test` script only; no dependencies
│   └── wrangler.toml             # + R2 bucket binding, KV binding
├── docs/                         # existing requirement docs + read-only source_project
└── steering/                     # this document set
```

`apps/hub` and `apps/funny-one` are added by later products; workspace globs (`apps/*`,
`packages/*`) already cover them.

`cloudflare` is listed as a third workspace entry (T-4.1), which SRC's copy explicitly was not.
SRC's Worker was a pass-through with nothing to test; this one owns the cache, and root
`npm test` — `npm run test -ws --if-present` — is how every other directory's suite reaches CI.
It declares no dependencies: `wrangler deploy` still bundles `worker.js` alone.

## 3. Reuse map (SRC → this repo)

Legend: **copy** = as-is (path/import fixes only) · **adapt** = meaningful edits · **drop** = not carried.

| SRC path | Action | Notes |
|---|---|---|
| `shared/languages.ts` | copy | 15-language registry, exhaustiveness sentinel |
| `shared/events.ts` | adapt | payload deltas in §5 |
| `server/src/index.ts` | adapt | socket wiring kept; remove filter imports; option validation |
| `server/src/rooms.ts` | copy | room lifecycle, codes, capacity ceiling, nickname rules |
| `server/src/rateLimit.ts` | **new** | spec §17's 5/30-per-IP-per-minute limits. Not a copy: SRC specifies them and ships `RATE_LIMITED` + 15 translated catalog strings, but never implemented the limiter (see T-2.2) |
| `server/src/disconnect.ts` | **new** | extracted from SRC's inline `disconnectTimers` map (T-2.4). Same rules; a module so the window is testable on fake timers and can be cleared on server shutdown, which SRC — a process that never shut down — had no need for |
| `server/src/game.ts` | adapt | rotation kept (extracted to shared); submit/auto-fill/prompt paths change (§6) |
| `server/src/game*.test.ts` | adapt | rewrite answer fixtures to option ids |
| `server/src/i18n/index.test.ts` | **new** | not adapted (T-2.5): every SRC case tests one of the three render-time repair transforms this design drops (§9). Rewritten to cover what the loader and `renderProse` guarantee instead — language coverage, slot completeness, verbatim substitution |
| `server/vitest.config.ts` | **new** | 20 s test/hook timeout (T-2.5). Four suites run a real Fastify + Socket.IO server and vitest fans files across all cores; the 5 s default tripped on merely-slow runs, not stuck ones |
| `server/src/image.ts` | adapt | Worker returns JSON `{url,width,height,cached}`; cap skips cache hits (§7.3) |
| `server/src/prompt.ts` | adapt | T-4.2. Deterministic builder (§7.1); `STYLE_SUFFIX` kept verbatim (spec §22 lock) and is the only line of SRC's that survives — translation, the profanity re-check, per-language connectives and the chimera anchor all existed to make typed text safe and grammatical, and the pools do that at authoring time |
| `server/scripts/samplePrompts.mjs` | **new** | T-4.2. Prints a deterministic spread of assembled prompts (`--curl`: as `/generate` calls) for the one-time tuning pass §7.1 requires before the skeleton locks |
| `server/src/stats.ts` | copy | live stats broadcast |
| `server/src/grammar.ts` (+test) | copy | RU prose punctuation polish still applies |
| `server/src/i18n/*` | adapt | QUESTIONS + prose templates kept; stand-in lists removed |
| `server/src/translate.ts` | **drop** | replaced by pre-authored prompt fragments |
| `server/src/filter/**` | **drop** | FM-ANS consequences table; no untrusted text remains |
| `server/src/env.ts` | adapt | new env vars (§11) |
| `client/src/App.tsx` | adapt | phase routing carried; `wobbleEngine` dropped from `LobbyState` and the `lobby:update` handler (DD-9). `LobbyState.language` narrowed to `AuthoredLanguage` (T-3.3) — the server will not create a room in any other (T-2.3), and `POOL_TEXTS` is keyed by it, so the guarantee is stated once rather than cast at each use |
| `client/src/socket.ts`, `swReload.ts`, `version.ts` | copy | package name is the only edit |
| `client/src/sourceUrl.ts` | adapt | this repo's URL — the constant exists to identify the running binary's upstream |
| `client/src/i18n/index.ts` | adapt | boot completeness check keyed to `AUTHORED_LANGUAGES`, not all 15 (§9) |
| `client/src/i18n/{en,ru}.json` | adapt | Funny Multi identity; "pick" not "write"; `round.placeholder` removed, combobox keys added; `INVALID_OPTION` |
| `client/src/main.tsx` | adapt | SRC's `?test=` harness branch dropped with the Test* screens |
| `client/index.html`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js` | adapt | product identity + this project's precached assets; PWA/workbox strategy carried verbatim |
| `client/public/flags/*.png` | copy | language picker |
| `client/public/{icon-192,icon-512}.png`, `monkeys-on-bus.png`, `monkey/`, demo images | **drop** | SRC's branding. Replaced by a placeholder `public/icon.svg` until real artwork exists. *(2026-10-05, B-12: `monkey/` — the four sprites of the share video's monkey — is carried after all, to `public/monkey/`. 2026-11-26, B-29: beside it `public/reindeer/` and `public/santa/`, four sprites each, this project's own drawings.)* |
| `client/src/screens/HomeScreen.tsx` | adapt | create-mode language picker gated to `AUTHORED_LANGUAGES` — it sets the room's *content* language, which the server narrowed at T-2.3; join-mode picker stays at all 15 (interface only). `wobbleEngine` dropped from `LobbyState`. Busy flag released on `error`, since a rejected `room:create` reports by event and never acks (T-3.2) |
| `client/src/screens/LobbyScreen.tsx` | adapt | `game:start` emitted with no arguments — T-1.6 dropped the payload type with its only field |
| `client/src/screens/WaitingScreen.tsx` | copy | T-3.4. Only change: SRC's local `WaitingData` interface dropped for the `RoundWaitingPayload` already on the contract |
| `client/src/screens/EndScreen.tsx` | copy | unchanged flow (T-5.1) |
| `client/vitest.config.ts` + `src/testSetup.ts` | **new** | T-3.2. jsdom environment for the first component tests; separate from `vite.config.ts` so test runs skip the PWA build, and repeats its `__APP_VERSION__`/`__BUILD_DATE__` defines. Setup stubs `ResizeObserver` and `matchMedia`, which jsdom lacks and shipped code reaches |
| `client/src/testutils/socketMock.ts` | **new** | T-3.2. `socket.ts` connects at module scope, so every screen suite mocks it; the double `act`-wraps ack and broadcast callbacks, without which React had not re-rendered by the next assertion and absence-assertions passed vacuously |
| `client/src/screens/RoundScreen.tsx` | **rewrite** | not an adaptation in practice (T-3.3): SRC's body is a textarea, a character counter and a non-empty check, and none of it survives §8.1's combobox. Only the header — TimerBar, progress line, question, joiner gloss, story-language reminder — and the SubmitConfirm overlay carry over |
| `client/src/screens/RevealScreen.tsx` | adapt | image by URL + dimensions (§8.2) |
| `client/src/components/**` (TimerBar, PlayerList, QRCode, ProseText, RoomGallery, ShareButton, ScrollBox, SourceFooter, LogoStamp, art/*) | copy | design-system implementation (FM-ARC-4) |
| `client/src/styles/*` | adapt | tokens + the three motion presets copied. `motion.ts` gains `screenSlide` (T-3.4): the §17 phase transition, lifted out of App.tsx so the forward-only lock — direction never varies — is a named value a test can hold rather than four inline literals |
| `client/src/App.test.tsx` | **new** | T-3.4. The phase machine had no coverage: screen suites render their screen directly, so nothing checked that an event reaches the right screen with the right state. Also holds the §17 transition assertions, which are behavioural — framer-motion writes real transforms under jsdom |
| `client/src/prose.ts`, `downloadStory.ts`, `share.ts` | adapt | fetch image URL → blob (CORS) instead of base64 (§8.3) |
| `client/src/recordWobble.ts` | copy → adapt | CSS engine only. Since B-12 (2026-10-05) it also draws the monkey (`videoCharacter.ts`, until 2026-11-26 `videoMonkey.ts`) and carries the two Android fixes SRC made only in the Lottie sibling: the app's own images load without CORS mode, and the canvas is attached off-screen while recording |
| `client/src/recordWobbleLottie.ts` | **drop**, monkey carried | ARC-3: no Lottie — the second recorder and the engine choice stay dropped (DD-9). Carried 2026-10-05 (B-12) as `videoMonkey.ts` — `videoCharacter.ts` since 2026-11-26, when the reindeer and Santa joined the monkey (§8.3): the monkey's rig and timeline only. Despite its name the SRC file uses no Lottie library — plain canvas calls and four PNG sprites — so ARC-3 holds |
| `client/src/capReset.ts`, `videoFooter.ts` | copy | cap UX helpers, share footer |
| `client/src/screens/Test*` | drop v1 | dev-only harnesses; re-add on demand |
| `client/src/screens/PlaceholderScreen.tsx` | **new** | T-3.1 scaffold. A phase router needs six destinations; the screens land across five later tasks, so each file renders this until its task replaces it wholesale |
| `client/src/i18n/catalogs.test.ts` | **new** | T-3.1. Catalogue drift is the one silent failure in the bootstrap — i18next falls back to English without complaint. Key parity, interpolation parity, and a compile-time `Record<ErrorCode, true>` |
| `cloudflare/worker.js` | **rewrite** | T-4.1. Only the secret gate, the `/stats` route and the best-effort KV bump survive as SRC wrote them. The generate path inverts: SRC returned image bytes to the server, this one returns a URL into an R2 cache it owns (§7.2, DD-5), which is a different set of failure modes — a shifted key orphans every image, a hit reported as a miss spends a cap slot (§7.3) |
| `cloudflare/worker.test.js`, `package.json` | **new** | T-4.1. SRC shipped the Worker untested; a `fetch(request, env)` export needs no miniflare, only fakes for the three bindings |
| Root `Dockerfile`, `docker-compose.yml`, `.dockerignore`, `render.yaml`, `.env.example` | adapt | workspace paths, new env vars |
| `docs/DEPLOYMENT.md`, `DEVELOPMENT.md`, `CUSTOMIZATION.md` | adapt | rewrite for this repo at Phase 8 |
| `docs/MODERATION.md` | adapt | shrinks to the FM-CPL-3 posture |
| `docs/LANGUAGES.md` | adapt | "adding a language" now = UI catalog + pool texts |

## 4. Answer pools (FM-POOL-*)

### 4.1 Data model — `packages/shared/src/pools/schema.ts`

```ts
export type SlotIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface SlotConfig {
  slot: SlotIndex;
  label: string;               // dev-facing name: who/withWhom/where/when/did/why/ending
  prefix: string;              // id namespace; every id in the slot starts `<prefix>.`
  kind: 'visual' | 'prose';    // visual → options carry promptEn (FM-POOL-1)
  minOptions: number;          // visual 9, prose 20
  maxOptions: number;          // visual 12, prose 30
}

export interface AnswerOption {
  id: string;                  // stable slug, e.g. 'who.grumpy-pirate' — wire format (FM-ANS-2)
  promptEn?: string;           // English image-prompt fragment; REQUIRED on visual slots
}

// per-language display text, one file per language:
//   text/ru.ts: export const ru: Record<OptionId, string> = { 'who.grumpy-pirate': 'сердитый пират', … }
```

Two additions made when this was implemented (T-1.3):

- **`prefix` per slot.** Ids were already namespaced by convention; making the namespace part
  of the config lets `pools.test.ts` reject an option filed under the wrong slot during T-1.4 —
  a mistake that would otherwise surface only as a silently wrong story.
- **`AuthoredLanguage` / `AUTHORED_LANGUAGES`.** `POOL_TEXTS` is typed
  `Record<AuthoredLanguage, PoolTextMap>`, where `AuthoredLanguage = Extract<Language,'en'|'ru'>`
  until T-6.3 widens it to the full `Language` union. That turns "re-enable the 15-language
  coverage matrix" from a step someone must remember into a compile error until all 15 text
  files are registered (D-2, FM-POOL-5).

- Ids are permanent once shipped (they key the R2 cache indirectly via prompts and appear in
  tests); texts are freely editable.
- RU texts pre-declined per slot case (FM-POOL-3): slot 1 instrumental («с сердитым пиратом»
  — written to fit the RU prose template), slot 2 prepositional, etc. Each language file is
  authored against its own prose template, not translated word-for-word.
- Machine-drafted languages carry the SRC convention header: `// needs-<code>-review`.

### 4.2 Validation — `pools.test.ts` (FM-POOL-4)

Asserts for every slot: option count within `[min,max]`; every visual option has non-empty
`promptEn` ≤ 120 chars, ASCII-safe; every language file covers exactly the id set (no missing,
no extra); every text non-empty, ≤ 70 chars, unique within its slot+language; ids unique
globally; no option text collides with a nickname-length rule edge case. This suite is the
gate for pool-authoring tasks.

### 4.3 Slot 3 ("When?") is prose-only

SRC's final prompt template used slots 0–4. Here slot 3 drops out of the picture prompt
(FM-POOL-1 rationale): the four visual slots give 9⁴–12⁴ ≈ 6.5k–20k distinct prompts, so the
R2 cache converges quickly; including a 20–30-option "when" would multiply the space ×25 and
mostly defeat caching. "When" remains in the prose where it does its comedic work.

### 4.4 Packs (DD-16, FM-PACK-*) — `packages/shared/src/packs/`

A **pack** is a second set of the seven pools that a room can play with, **5 options per slot**;
the first is the Christmas 2026 edition, `chr26` (B-29, Step 103). It reuses everything above —
the slots, the wire format (an id, DD-1), the display-text rules (FM-POOL-3/4/6) — and §7.1's
scene `SKELETON`, `STYLE_SUFFIX` and 500-character cap.

```ts
export type PackId = 'chr26';
export interface PackOption extends AnswerOption { aftermathEn?: string }  // slot 6 only
export interface PackConfig { id; languages; sliceSlots; pools }           // chr26: slices 3, 5, 6
export type StoryContent = { kind: 'base' } | { kind: 'slice' | 'full' | 'paid'; pack: PackId };
export function optionsFor(slot: SlotIndex, content: StoryContent): readonly AnswerOption[];
```

- **Ids carry the pack inside the slug:** `<prefix>.<pack>-<slug>`, e.g. `who.chr26-reindeer`, so
  `OPTION_ID_PATTERN` and the wire are unchanged and no pack id can equal a base id. The ids and
  their English fragments were frozen before any display text (owner decision 2026-11-05): an id
  is the wire format and a fragment part of a cache key; the texts stay free to edit.
- **Content is decided per story, not per room** (`StoryContent`, `optionsFor`): `base` in a room
  without a pack; `slice` for a free room's ordinary stories — the pack's when, why and ending,
  the base pools' four picture slots, so the scene is one the library already holds and the
  ending is a text card; `full` for a free game's one golden story, at any room size (owner,
  2026-11-25; two from 2026-11-21 to then); `paid` for every story of a paid room (Step 122) — `full`'s options
  and ending picture, but not golden, since every story is one: no "🔔 A Christmas story" over
  it and no golden-last order in the gallery. A test holds every pack's `sliceSlots` apart from
  `VISUAL_SLOTS`.
- **Dated** (FM-PACK-6, owner decision 2026-11-21): a pack carries the last day of its free part
  and the last day a paid code works — chr26: 2027-07-01 and 2027-08-01. Each is honoured through
  the whole of that day anywhere on Earth, so the server's cut-off is noon UTC the next day. The
  server alone checks them, and a code carries no date, so `XMAS26-XXXX-XXXX` is unchanged.
- **One source per scene.** `buildPrompt` throws when a story's four picture slots mix the base
  pools and a pack: that picture is in no library.
- **The aftermath** is a pack ending's own picture, built by `buildAftermathPrompt` from the place
  (slot 2) and the ending's `aftermathEn` (slot 6) with `AFTERMATH_SKELETON` (`'{6}, in {2}, an
  empty scene with nobody around'`) and `AFTERMATH_STYLE_SUFFIX` (`STYLE_SUFFIX` less its four
  character anchors). No characters, on purpose: Flux draws each picture from its prompt alone,
  so a second picture of the same two characters would never match the scene, while an empty
  place cannot fail to. It also keeps the batch at 5 × 5 = 25 per pack, whoever the story was
  about, instead of 5⁵ = 3,125. Both strings are **locked** like `STYLE_SUFFIX` since chr26's
  batch (Step 116, 2026-11-21): every stored aftermath is filed under a hash of them.
- **Authoring rules of the pack's own**, on top of the base pools': a **costume** on every
  character — one colour, one prop, one shape — so the two subjects never merge and a pick looks
  like itself in every picture it is in; **no Christmas tree in any place**, because the tree
  belongs to an ending (an aftermath would draw it standing and fallen at once); an
  `aftermathEn` on every ending.
- **Sizes, first measured at Step 103:** 625 scenes + 25 aftermaths = 650 pictures; the
  worst-case scene prompt is 495 of 500 (5 of headroom, pinned in the server's `prompt.test.ts` beside the
  base pools' 19; 481 until Step 109's cultural fix), the worst-case aftermath 281 (263 until
  Step 114's re-wordings). "When" and "why" could grow at no picture cost;
  the other five slots cannot grow without another batch.
- **The batch** (`cloudflare/packbatch.mjs`, Step 116) draws a pack straight into the real
  picture bucket without deploying anything: a local `wrangler dev` of its own Worker
  (`packbatch-worker.js`) with Workers AI and R2 both remote, from a config written outside the
  repo, so production's generation switch stays off (B-1e). Keys come from production's own
  `worker.js`, run in process — the same `i/<sha256>.png` the game asks for. Pictures are stored
  as **WebP** (quality 82, Pillow on the PC; ≈ 6× smaller than the model's JPEG), so a pack key
  can serve `image/webp` under its `.png` name; `/i/` already serves the stored type. A redraw
  overwrites its own key — the way past the prompt-hash cache for a picture with a fake
  signature — and is final only before any public GET, since `/i/` is cached as immutable.
  A picture still signed after its redraws is **cut** (`crop`): the bottom tenth and half as much
  from each side, scaled back to size, once only; one no draw of which came out clean keeps its
  least flawed earlier draw as it was (`keep`). Every combination must have its picture, so none
  can be dropped.
- **Languages and texts.** A pack names the languages it is offered in — chr26's 20 are every
  authored language but ar, he and fa (B-29). Its texts are **local glosses, not translations**:
  the local gift-bringer and dishes, under FM-POOL-3/4. en and ru are drafted by the agent for
  the owner's edit (owner decision 2026-11-05); the other 18 are machine drafts (Step 118), each
  `needs-<code>-review`, on B-3's pile. `CHR26_TEXTS` is keyed by every authored language but
  ar, he and fa, so TypeScript refuses a missing one, and a test holds it to `languages`. Each
  is written to its language's base template, which fills with no repair step (`packs.test.ts`
  checks each language's slot shapes). **The room's language decides whether the pack is on**
  (owner decision 4A, 2026-11-21); in a multi-language room (DD-13) a player whose own language
  the pack lacks (ar, he, fa) reads its words in English. **The German ending card** is the
  template's whole last sentence, "Am Ende endete es mit {6}", since a German ending is a dative
  phrase, not a sentence (`endingText`, owner decision D1 A, 2026-11-21); every other language
  shows the ending as written, first letter capitalised.
  *Amended 2026-12-09 (B-36, owner decisions F1–F6 A):* the professional packs, **dev** and
  **gis**, are in **every authored language**, as the standard game is (F1 A), ar, he and fa
  included — nothing in them is a festival. `DEV_TEXTS` and `GIS_TEXTS` are keyed by every
  `AuthoredLanguage`, so TypeScript refuses a missing one: en the owner's (B-33), ru the agent's
  and read by the owner (2026-12-09), the other 21 machine drafts (Step 145, F2 A), each
  `needs-<code>-review`, on B-3's pile. They speak **the trade's own words** in each language —
  often the English loanwords it really uses (джун, тимлид, техдолг, тригопункт) — and keep each
  scene, so the one set of pictures fits every language (F3 A); gis keeps its Australian places.
  The packs' names and the title's word stay English everywhere (F5 A). A pack link opens in the
  visitor's own language, as a plain Home does, and plays in any language the host picks (F4 A):
  `proPackRoom` takes every language, so no flag turns a pack off. `packs.test.ts` now holds
  every pack's texts to the rules above, with three new slot shapes: he slot 1 carries its own
  «ו», fa slot 1 opens with «با» and slot 4 ends in «ند», ar slot 1 leaves «و» to the template.
- **In rooms** (Step 117, owner decisions 1C, 3A, 4A, 5A). `packOffer` (rooms.ts) offers a new
  room its language's pack while the free part lasts, switched on; the host's lobby switch
  (`room:setPack`, §5) turns it off and on until the game starts, and it carries over to "one
  more game". At each start `freeGameContents` picks one golden story at random and gives
  every other story the slice; the free cut-off is checked again there, for a lobby left open
  across it. The gallery lists the golden story last. A golden story's aftermath is asked for
  after its scene (`endingFor`, an `/exists` hit) and sent with it; any failure leaves
  `ending: null`, and the client shows the ending as the text card a slice story gets.
  `PACK_ROOMS=off` (§11) makes every new room an ordinary one.
- **Free days** (Step 155, B-29 #13, owner decisions 2026-12-16). A seasonal pack carries
  `freeDays` — chr26: 2026-12-25 and 2027-01-01 — each held, like FM-PACK-6's dates, through
  the whole of that day anywhere on Earth: from its midnight in UTC+14 (10:00 UTC the day
  before) to its end in UTC−12 (noon UTC the day after), 50 hours (`isFreeDay`). A free room's
  game that starts inside one plays `freeDayContents`: every story `full`, so golden — the whole
  pack, every ending drawn, "🔔 A Christmas story" over each, the reveal bell on each phone, the
  downloads naming the edition and leading to its page. Not `paid`, whose footer thanks a buyer
  there is none of, and no receipt, there being no code. The server's clock decides, at each
  start (`packFreeDays`, rooms.ts; `PACK_FREE_DAYS` replaces the list, §11). `/config` sends the
  list as `freeDays` (empty under `PACK_ROOMS=off` and after the free part), and the client
  reads it against the phone's clock: Home's Christmas line and the lobby's line say "🎁 A
  holiday gift: the whole Christmas pack is free today" (`home.freeDay`), and the end screen
  shows no pay card. A paid room keeps its own line; the Android app gets the line and the
  pack, still without a price.
- **On the client** (Step 117): the lobby's line and the host's switch; each round's options
  from `optionsFor(slot, content)`; the ending under the scene in the reveal and the gallery —
  a picture for a golden story, a card otherwise (`StoryEnding`); "🔔 A Christmas story" over a
  golden one. A golden story's still stacks the ending under the scene, best-effort (since
  Step 143, B-33c, any story's ending picture: a paid one's and a professional pack's too); its 5 s
  video switches to the ending at 2.5 s, a card when there is no picture, with sleigh bells
  since Step 126 (below). Their footer names the edition and leads to `/x26` on the
  website, to the landing page inside the Android app (`footerTarget`). **No price in a free
  game — its lobby, rounds, stories and downloads (5A) — and no download ever carries a room
  or unlock code** — both tested. The first price a player sees is the pay card's, after the
  game (Step 123, below). A golden story's download carries no price in the paid half either
  (owner, 2026-11-25): its QR leads to the pay page, which shows the price for the viewer's
  country.
- **On the landing page** (Step 119, owner decisions D1 C and D2, 2026-11-21): every page in
  the edition's 20 languages carries two red buttons to Funny Multi, "🔔 Christmas stories —
  play free" (`xmasStrings.ts`), one under the header and one above the footer; the bell rings
  and the letters hop one after another (graphemes; the Indic scripts word by word). No
  `?pack=` variant: every visitor sees them. Their link is Funny Multi's own, so the visit
  counts as one from the landing page, and the clicks (`xm-top`, `xm-foot`) count among its
  clicks to Funny Multi. The page is built once, so its head script hides the buttons from the
  free part's cut-off by the visitor's clock (`<html data-xmas>`). **`/x26/`** — the address a
  golden story's QR leads to; Caddy adds the slash — sent the visitor on to their language's
  page, as `/` would choose it, with `?from=xmas` until Step 123; since then it sends them, in
  that language, to the pay page (below), live with the paid half's deploy. The landing page
  still reads the mark — it counts that visit's referrer as `xmas`, takes the mark off the
  address, and from the cut-off says the edition has ended in place of the button — for the
  counts already made; no new visit arrives with it.
  The paid half swaps the line for its own ("Christmas pack — try it free").
  *Amended 2026-12-10 (B-38, owner decisions 2 + "FREE", G1–G3 A):* the two places are now
  bands (`.band-top`, `.band-foot`) that every page has, in every language: the Christmas button
  where the page has the edition, then the professional packs' two, "🗺️ Play GIS stories" and
  "🤖 Play AI Slop stories" (`proStrings.ts`, the two words English everywhere), white pills in
  the pack's colour with a small yellow "FREE" tag, in one centred row that wraps — Christmas
  alone on a phone's line, the pair under it. Each opens Funny Multi with the pack's link (§4.4,
  B-33) in the page's language, marked as from the landing page (`fmPackUrl`); its clicks are
  `gis-top`, `gis-foot`, `dev-top`, `dev-foot`, among the page's clicks to Funny Multi. From the
  cut-off the head script hides only the Christmas button; the packs' stay all year.
- **The paid code** (Step 122, owner decisions of 2026-11-22). `XMAS26-XXXX-XXXX`: the pack's
  prefix and eight Crockford base32 characters — a 16-bit id, then a 24-bit tag, the first three
  bytes of HMAC-SHA256 over `<pack>:<id>` with `PACK_CODE_SECRET` (§11). `parseCode` (shared)
  reads what a person types or a link carries: any case, any separators, O for 0, I and L for 1,
  a bare body as chr26's. The server's `codes.ts` checks the tag with its secret alone, then the
  receipt log for what the secret cannot know; the verdict, in this order: `CODE_INVALID`,
  `CODE_ENDED` (past `paidUntil`), `CODE_BLOCKED`, `CODE_PENDING` (a PayID code neither received
  nor claimed within 48 hours), good. A code the log has never seen is good:
  `npm run mint-code -w apps/funny-multi-server` mints one for a test and logs nothing; a
  buyer's is issued and logged by the server (Steps 124 and 125). Only a wrong code takes a token
  from the per-address limiter, 10 an hour (`RATE_LIMITED`), so a family's good code never waits.
- **Paid rooms** (Step 122). A code comes with `room:create` (the website remembers it) or with
  any player's `room:unlock` (§5). A good one opens the room's pack — `{ id, on: true, paid:
  true }` — from its next game: the first, in the lobby; the next, on the end screen; "one more
  game" keeps it. A refused code still creates the room, unpaid, and the ack's `codeError` says
  why. The host's switch stays (3A of 2026-11-21): off, the room keeps its code and plays an
  ordinary game, no `game` record; on again, the pack. Every game's start checks the code again:
  one blocked, lapsed or ended since plays the free part, or no pack once the free part has
  ended too. A room whose language the pack lacks, or any room under `PACK_ROOMS=off`, answers
  `PACK_UNAVAILABLE`.
- **The receipt log** (Step 122, `receipts.ts`, `RECEIPTS_FILE`): one JSON record per line —
  `issue` (the rail, its reference, the amount, where the code was delivered, the refund
  policy's version, pending or received), `claim`, `received`, `block` (refund, reversed,
  leaked, asked), `room` (each room a code opened: its code, language and players, the
  address's country or `ZZ`, the browser's family — never the address) and `game` (each paid
  game when it is left: players, rounds, picks, cartoons, downloads, shares; a client reports a
  paid story's download or share with `story:exported`). It serves a buyer's question or
  refund and spots a leaked code (its rooms in many countries at once); records older than 18
  months go at each start. The privacy policy describes it.
- **The code on the client** (Step 122): `packCode.ts` takes `?code=` off the address before
  the first render and keeps it in localStorage. Home shows it with the last paid day and a
  Remove, sends it with `room:create`, and says so when a link's code is not one. The lobby and
  the end screen offer "🔔 Use my Christmas pack here" to any player whose phone keeps a code
  that could open the room (`PackUnlock`). The last paid day is written as the interface's
  language writes a date, Gregorian in all of them and British English in en; where a browser
  has no dates in that language (Chrome has none in yo or yue) it falls back to the nearest it
  has, Hong Kong Chinese for yue, then British English. A paid story's still and video carry
  `footer.paid` and lead to `/x26`. **The Android app ignores codes entirely** (Play's payments
  policy): it neither keeps one from a link nor sends one Chrome remembers from the website,
  and a room someone else paid for plays paid there under the landing page's footer.
- **What is on sale** (Step 123, owner decisions of 2026-11-24). `GET /config` answers
  `{ support, pay }` (§10.2 has `support`); `pay` is `{ pack, rail }` or null. The pack is the
  first whose free part is on (`packOnSale`): sales stop with the free part (FM-PACK-6), so
  every buyer gets the paid part's extra month at least. The rail is the one this visitor is
  offered first (D2 A): `payid` where `geo.ts` places the request's address in Australia,
  `sponsors` anywhere else and wherever it cannot tell — Sponsors takes a payment from
  Australia too, PayID from nowhere else. Null without a usable `PACK_CODE_SECRET` (no code
  could be signed), under `PACK_ROOMS=off`, and after the free part. The answer differs per
  visitor, so it is sent `no-store`; the address is looked up and dropped. The prices are the
  pack's own (`PACKS.chr26.prices`): **A$2.60 by PayID, US$2 through Sponsors**, written the
  same in every language and never converted (D3 A) — outside Australia the page says the
  buyer's bank converts it.
- **The pay card** (Step 123, `EndScreen`). After a free Christmas game — the room's pack on
  and not paid — every player whose phone keeps no code reads "You just saw one Christmas
  story. Unlock all of them: {price}, every game, until {date}." over one button, "Unlock",
  which opens the pay page. The price is their rail's; the date is the pack's last paid day as
  their language writes it (`packDay.ts`). On the website only, and only while `pay` names the
  room's pack: never in the Android app (FM-APP-3), in a paid room, with the host's switch
  off, or in an ar, he or fa room, which was offered no pack. A phone that keeps a code is
  offered "Use my Christmas pack here" instead. An ar, he or fa player in a room of one of
  the pack's languages gets the card in their own language (D4 A).
- **The pay page** (Step 123, D1 A; `PayScreen`, `pay.ts`). A screen of Funny Multi's website,
  laid over whatever is open — not a page of the landing site. The card opens it, and so does
  the link `?pay=x26`, which is where the landing site's `/x26/` forwards
  (`<Funny Multi>/?pay=x26&lang=<code>`), so the QR on every shared golden story leads to it.
  The link stays on the address while the page is open — a reload shows it again — and is
  taken off when it closes; the app does not reload itself for an update under an open page.
  Top to bottom: the edition's name; "All the Christmas stories, in every game, until {date}.
  One payment, no subscription."; the price and how it is paid; outside Australia the Sponsors
  guide — "3 steps, about 3 minutes", three text-only steps in the buyer's language (D5 A),
  the tier named as GitHub shows it, in English (`SPONSORS_TIERS`: "Christmas 2026 edition",
  between U+2068 and U+2069 so a right-to-left line keeps it whole); for an ar, he or fa
  reader a note that the stories are not written in their language, with the pack's languages
  under their own names (D4 A); the refund policy in one line, its version
  (`REFUND_POLICY_VERSION`) the one the receipt log records with the sale; the pay button; a
  small "In Australia?" / "Not in Australia?" switch to the other rail (D2 A); and Close —
  "Play free" for a visitor the link brought. A phone that keeps a code reads "You already
  have this pack." with the code and its last day; from the day after the free part's last
  the page says the edition is no longer on sale; where `pay` is null, that the pack cannot be
  bought right now. The pay button calls `startPayment` (`pay.ts`), the seam each rail fills:
  PayID since Step 124 and Sponsors since Step 125, both below. Never in the Android app:
  `?pay=` is ignored there and no price is shown (FM-APP-3).
- **Paying by PayID** (Step 124, owner decisions of 2026-11-25; `payid.ts`, `PayScreen`).
  `POST /pay/payid` `{ pack, policy }` issues a pending code — receipt `rail: payid`, `ref`
  empty (the reference is the code itself), `delivered: pay page`, the policy the page showed —
  and answers `{ code, payId, payIdName, amount }`: 409 `NOT_ON_SALE` wherever `/config` would
  say `pay: null` or `DEPLOYER_PAYID`/`_NAME` is unset, 429 past **3 codes per address per
  hour** (D4 A). The page turns its button into the transfer to make: the PayID, the account
  name, the amount and the code as the reference, each with Copy, a line that the reference
  is how the payment is matched, and "I've paid". The phone keeps the waiting code
  (`funny37.pendingPayId`), so a reload or a later visit shows the same code and asks for no
  other — **one waiting code per phone** (D4 A). `POST /pay/claim` `{ code }` claims it
  (`codes.claim`: it works for 48 h unless the owner marks it received) and answers with the
  code's verdict — ok also for one already received; `CODE_INVALID` costs a wrong-code token.
  On ok the phone keeps the code as its pack code, forgets the waiting one, shows "Thank you!
  Your code works now." and that the payment is checked by hand within 2 days, and App sends
  `room:unlock` for a lobby the code could open. Both routes are `no-store`. **A buyer who
  pays and closes first** (D3 A plus the owner's warning): the panel says, above "I've paid",
  to press it before closing; × or Close with a waiting code asks "Already paid?" with "I've
  paid" and "Not yet — close"; the code stays on the phone, and the admin page lists it among
  the unclaimed.
- **Paying through Sponsors** (Step 125, owner decisions of 2026-11-25, second set;
  `sponsors.ts`, `PayScreen`). Abroad the pack is a thank-you for a one-time sponsorship of
  its own tier ("Christmas 2026 edition", US$2), GitHub the merchant of record. The page asks
  for **the GitHub user name the buyer will pay with** (D1 A; `parseGitHubLogin`: Latin
  letters, digits and single hyphens, 39 at most, a leading `@` dropped, kept in lower case),
  and the button is pressed only with one typed. `POST /pay/sponsors` `{ pack, policy, login }`
  issues a pending code — receipt `rail: sponsors`, `ref` empty, `login`, `delivered: pay page`
  — and answers `{ code, url, amount, login }`, the url GitHub's checkout of the tier
  (`/sponsors/<account>/sponsorships?tier_id=<SPONSORS_TIER_ID>&metadata_code=<code>`):
  409 `NOT_ON_SALE` wherever PayID would say so or `DEPLOYER_SPONSORS_URL`,
  `SPONSORS_TIER_ID` or `SPONSORS_WEBHOOK_SECRET` is unset, 400 `LOGIN_INVALID`, 429 past **3
  codes per address per hour**. The phone keeps the waiting checkout
  (`funny37.pendingSponsors`; the same name again reuses it, Change lets it go), and the button
  turns into "Paying as @name", a link that opens the checkout in a new tab, "Waiting for
  GitHub to tell us you've paid…" and a note for a slow webhook. **A Sponsors code is never
  claimed** (D2 A: no 48 h on the buyer's word, no "I've paid", nothing asks before closing):
  it works once **GitHub's webhook** reports the sponsorship or **the owner presses
  Received**. `POST /pay/sponsors/hook` checks `X-Hub-Signature-256` (HMAC-SHA256 of the body
  as sent — the server keeps the raw body for this one address) and answers 401 on a bad
  signature, 400 on a body that does not read, 204 otherwise. A `sponsorship` event with
  `action: created`, for the configured account, one-time and at least the pack's price,
  switches on the code its `metadata.code` names, if GitHub ever sends one, else **the newest
  code waiting for the sponsor's login**, and writes a receipt `type: sponsorship` (`code`,
  GitHub's `node_id` as `ref`, `login`, `amount`, `outcome`: `matched`, `no code`, or `not on
  sale` after the free part's last day — the tier is retired then, D6 A of 2026-11-22). A
  second delivery of the same `node_id` changes nothing; a monthly or smaller sponsorship is a
  gift and leaves no record. `POST /pay/status` `{ code }` answers the code's verdict
  (`CODE_PENDING` while it waits; only `CODE_INVALID` costs a wrong-code token): the page asks
  at once, every 5 s for 15 minutes, and whenever the buyer comes back to the tab, and on ok
  keeps the code, says "Thank you! Your code works now." and opens the room as PayID does; a
  code the server refuses is dropped, with the reason. **The GitHub name is personal data**
  (D3 A): kept in the receipt log for 18 months with the rest and named in the privacy policy.
- **The owner's admin page** (Step 124, D1 A, D2 A, D5 A; `admin.ts`). `GET /admin/<key>`,
  where the key is `PACK_ADMIN_SECRET` (§11; 16 characters at least, else no page): English,
  phone-sized, built from the receipt log on each load, `no-store`, `noindex`, no referrer,
  no frames. A wrong key is answered as any unknown address — the game's own page in
  production (the SPA fallback), a 404 where there is none — so it tells nothing, and takes a
  token of a wrong-key limiter (10 an hour per address, the right key refused too once spent). No alert is sent (D2 A): the bank's own
  PayID notice is the cue. Lists: **claimed — match within 48 h**, least time left first,
  lapsed ones still shown; **paid without "I've paid"?** — unclaimed PayID codes of the last
  7 days (D3 A), newest first; a lookup by any part of a code, a room code or an issue day.
  Each card has Received, Block (refund, payment taken back, leaked in public, the buyer
  asked; confirmed first) and "New code for this buyer"; a New code form makes an owner's
  code (`rail: owner`, `ref` the code it replaces, `delivered: by hand`) and shows it with
  its `?code=` link to copy. Step 125 adds **Sponsors — waiting for GitHub**, codes issued for
  a GitHub name in the last 7 days that no webhook has switched on, each with Received; and
  **Sponsorships without a code**, the webhook's `no code` and `not on sale` records of the
  last 30 days, each with "Make a code for this sponsorship" (an owner's code whose `ref` is
  the sponsorship's and whose `login` is its sponsor's) — or a refund on GitHub. Cards show
  "GitHub @name"; the lookup also finds a GitHub name. Actions are form posts (the only urlencoded bodies the server
  parses) answered with a 303 back to the page.
- **The paying half's counts** (Step 123, DD-15): `xm_card` (the pay card shown), `xm_page`
  (the pay page opened; `t` is `card` or `link`) and `xm_pay` (the pay button pressed; `t` is
  `payid` or `sponsors`), each once per page load, website only, with nothing about the buyer
  or the payment. `/stats/` shows them per language in a second table of its Christmas
  section, "Paying for it". A press is not a payment: payments are in the receipt log.
- **Giving the pack as a gift** (Step 134, #10, owner decisions 2026-11-28; `PayScreen`,
  `pay.ts`, `packCode.ts`). The pay page has "🎁 Give as a gift" while it is on **PayID** (D3 A:
  never on Sponsors), under the sale and also under "You already have this pack.", where a phone
  placed abroad has "In Australia?" to switch. Home's pack card links "🎁 Give as a gift" to the
  page while that pack is on sale (owner decision 2026-11-28, A): on PayID it opens on the gift;
  the opening is not counted as a pay-page door. It buys a
  **second code**, price and transfer as the buyer's own: `POST /pay/payid` takes `gift: true`,
  which only marks the issue record (`gift: true`; the admin card says "a gift for a friend",
  and an owner's code replacing it keeps the mark). The phone keeps the gift's waiting code
  apart (`funny37.pendingGift`), never as its own pack; the close guard asks about it in the
  gift's words. "I've paid" turns the panel into the **gift link** `?code=<code>&gift=1` with
  Share and Copy (D1 A: a link, no picture card or QR, so a code is never on a download), and
  the phone lists its gifts there (`funny37.gifts`) to send again. No name or address of the
  friend is asked. The friend's website keeps the code as any pay link's and Home says once "A
  Christmas gift: … until {date}."; a phone that has another working pack keeps its own and is
  told the gift's link still works on another phone. The Android app shows none of it and keeps
  no code. **The end date is on every gift text** (D2 A): a gift card must last three years
  unless it is only for a good available for a specified period and ends with that period
  (Competition and Consumer Regulations 2010 reg 89C(1)(a), compilation 100 of 1 September
  2026), which the pack's 1 August 2027 is; the date must be shown and no fee charged after
  the sale. `xm_giftpay` counts the gift's pay button apart from `xm_pay` ("Gift pay pressed"
  on `/stats/`).
- **Sleigh bells, the landing line, the invitation and the alarm** (Step 126, owner decisions
  of 2026-11-25, third set). **The 5 s video of a golden story or of a paid game's story**
  (D2 A; an ordinary story's stays silent) rings with sleigh bells (`clipSound.ts`, until
  2026-11-26 `sleighBells.ts`; the same clips' Christmas characters and their "ho-ho-ho" are
  §8.3's amendment of that day):
  `public/sounds/sleigh-bells.mp3`, 5 s of a CC0 recording from Wikimedia Commons (D1 A;
  README credits it), played through Web Audio to the speaker and into a MediaStream track
  that `recordWobble.ts` adds to the canvas's stream (`pickMime(true)`: webm with opus
  first, then the plain types, whose default audio Safari's mp4 takes). The audio context is opened in the tap, before any await (Safari);
  any failure — no Web Audio, the file, the decode, a recorder that refuses the sound —
  records the clip silent, as before. The mp3 is precached. **The landing page's Christmas
  buttons** say the paid half's "Christmas pack — try it free" (`xmasStrings.ts`, 20
  languages). **The Christmas invitation** (#2): in a room whose Christmas switch is on, free
  or paid, every player's lobby has "🔔 Invite friends to this Christmas game"
  (`lobby.invite`), which hands the share sheet `{ title: home.title, text, url }` — `text`
  the player's language's `inviteText` from `PACK_INVITES` (shared, all 23 languages; a title
  naming the game as `home.title` does, then a line) and `url` the room's ordinary join link —
  and, with no sheet, copies the text and the link and says "Copied!". **The join link's
  preview** (D3 A; `invitePreview.ts`): production registers `GET {base}` ahead of the static
  wildcard; for `?room=CODE` naming a live room whose switch is on, the SPA's own index.html
  gets Open Graph and Twitter tags in the room's language — the same `PACK_INVITES` title and
  line, and `og-christmas.jpg`, one fixed 1200 × 630 JPEG cropped from a chr26 scene, shipped
  in the client's `public/` (not precached) — with `cache-control: no-cache`; every other
  request (no code, an unknown or over-long one, an ordinary room, a Host that is not a plain
  host name) gets the file untouched. Neither the message nor the card carries a room code,
  a price or an unlock code (5A). **The uptime alarm** (#15; `.github/workflows/uptime.yml`):
  every 30 minutes and by hand, `curl` with 3 tries a minute apart of the game's `/health`,
  the landing page's `/x26`, `og-christmas.jpg` (must be `image/jpeg`) and one Worker
  picture, its address the repository variable `CHRISTMAS_PICTURE_URL` (must be `image/*`;
  unset fails the run). A failed run is the alarm: GitHub's own email about failed Actions
  runs to the owner. **The disk's backups** (#17, Step 136; `deploy/oci/backup.py`,
  DEPLOYMENT.md 2e): Oracle's schedule `funny-daily` backs up the VM's boot volume every day at
  03:00 Sydney time, incremental, each kept three days — at most four of Always Free's five —
  with a restore drill that reads the receipt log, counts and `.env` back from a copy. Oracle
  only, no copy outside it (owner, 2026-11-29).

## 5. Protocol deltas — `packages/shared/src/events.ts`

Everything not listed is carried from SRC unchanged (`Room`, `Player`, phases, lobby/stats/
gallery/restart events, error union).

```ts
// CHANGED — was { answer: string }
export interface RoundSubmitPayload { optionId: string; }

// CHANGED — Story.answers stores picked option ids (or null); prose text is
// resolved server-side at reveal via pools + room language.
export interface Story { answers: (string | null)[]; picture: PictureRef | null; }

// NEW — replaces base64 pictureUrl everywhere (FM-IMG-3)
export interface PictureRef { url: string; width: number; height: number; }

// CHANGED payloads:
//   reveal:pictureReady → { picture: PictureRef; imagePrompt: string }
//   GalleryEntry.picture: PictureRef | null
//   reveal:start / gallery entries keep `answers: string[]` — but they now carry
//   the *resolved display texts* in the room language, so all SRC screens
//   (ProseText highlighting, gallery, download) work unchanged.

// NEW error code: 'INVALID_OPTION' (server rejects out-of-pool ids — FM-ANS-2)

// REMOVED: WobbleEngine type + wobbleEngine fields on GameStartPayload /
// LobbyUpdatePayload / Room (ARC-3: CSS engine only).
```

`round:start` is unchanged: the client owns the pools (shared package is bundled) and renders
the combobox for `(roundNumber, room.language)` locally. Client and server always agree on
pool content because both import the same `packages/shared` build, deployed as one unit
(server serves the client bundle, spec §14).

**Amended 2026-10-09 (B-15, owner request — multi-language room, DD-13):** three fields, no new
event. `RoomCreatePayload.multiLanguage?` (absent or anything but `true` = an ordinary room);
`Room.multiLanguage`, returned in the `room:join` ack; and `optionIds: (OptionId | null)[]` —
the story's seven picks as ids — on `reveal:start` and on every `GalleryEntry`, beside the
room-language `answers`/`prose`, which are unchanged. `round:start` is still unchanged: in a
multi-language room the client takes the question from the shared `QUESTIONS` table in its own
player's language and ignores `question` (§8.1).

**Amended 2026-11-21 (Step 117, B-29 — packs in rooms, §4.4):** one new event and four fields.
`room:setPack { on }` — host only, lobby only, answered with `lobby:update`, ignored in a room
offered no pack. `Room.pack: { id, on } | null`, also on `LobbyUpdatePayload` and so in the
`room:join` ack. `round:start` gains `content: StoryContent` — the content of the story *this*
player writes — so it now goes to each player on its own rather than to the room.
`reveal:start` and every `GalleryEntry` gain `content`; `reveal:pictureReady` and every
`GalleryEntry` gain `ending: PictureRef | null`, a golden story's aftermath. The room keeps
`RoomStory` (`Story` + `content` + `ending`); Funny One's stories stay plain `Story`.

**Amended 2026-11-22 (Step 122, B-29 — the paid code, §4.4):** two events and four fields.
`RoomCreatePayload.code?` — the website's remembered code, never sent by the Android app — and
`RoomCreateAck.codeError?`, absent when no code came or it worked. `room:unlock { code }`, any
player, answered `{ ok: true } | { error }` (`ROOM_NOT_FOUND` without a room or once it has
ended), followed by `lobby:update` when it opened the pack. `story:exported { kind: 'download' |
'share' }`, sent for a paid story only and counted only in a paid game's reveal. `RoomPack.paid`;
`StoryContent` gains `paid`; the server-only `Room.packCode` and `Room.paidGame` are never sent.
Five error codes: `CODE_INVALID`, `CODE_BLOCKED`, `CODE_ENDED`, `CODE_PENDING`,
`PACK_UNAVAILABLE`; too many wrong codes answer `RATE_LIMITED`.

**Amended 2026-11-27 (Step 132, B-29 — the lobby's long window, §6, DD-17):** one event, no
fields. `recovery:mark`, no payload, goes to every connected page once a minute
(`RECOVERY_MARK_MS`) and no client handles it: Socket.IO recovers a page only while the last
message it got is still in the server's buffer, and a quiet lobby could otherwise outlast that.

**Amended 2026-11-28 (Step 133, B-29 — the festive room look, §8.5):** one field, no events.
`RoomCreateAck.pack`, the room's pack as the `lobby:update` after it says it, so the host's
first lobby knows it and Home's snow carries on into the room. A client takes an ack without
it, from an older server, as `null` until that `lobby:update`.

**Amended 2026-12-09 (B-35 — every player's look, §8.6):** one field, no events. The
`room:join` ack's success branch gains `pack`, as `RoomCreateAck.pack`, so a joiner's first
lobby keeps the look its invitation gave the join screen; an ack without it is taken as `null`
in the same way.

**Amended 2026-12-16 (Step 156, B-43 — the host's list, §6, §8.7):** one event to the host.
`room:dropped { players: DroppedPlayer[] }`, `DroppedPlayer { id, nickname, state: 'away' |
'bot' }`, the whole list each time it changes; the server-only `Room.dropped` holds it and is
never sent otherwise. A client that does not know the event ignores it.

## 6. Server design — `apps/funny-multi-server`

`game.ts` deltas (everything else per SRC):

- `submitAnswer(room, socketId, optionId, io)`: validate `optionId ∈ pool[currentRound]`;
  invalid → emit `error {code:'INVALID_OPTION'}` and **do not** mark submitted (an honest
  client cannot produce this; a dishonest one gets timer-autofilled). Valid → store the id in
  the rotated story slot (rotation via `shared/rotation.ts`), mark submitted, broadcast
  waiting, maybe advance. No truncation, no filter.
- `autoFillFor(room, socketId)` (bots + timer expiry, FM-BOT-2): uniform random option id from
  `pool[currentRound]`, excluding ids already used at this slot by other stories in this room
  this round when the pool is large enough; otherwise fall back to plain uniform.
- `fillEmptySeats(room)` (Step 130, FM-BOT-3): called by `game:start` and `game:restart`
  before `startGame`; pushes `seatBotsNeeded(humans)` bots with ids `bot:<n>` (no Socket.IO id
  has a colon) and English nicknames, then `lobby:update` goes out so every phone has the
  roster before round 0. Gallery entries carry `seat: n`, from which each client names the bot
  in its own language (`gallery.botName`). `prepareRestart` no longer asks for 3 humans.
- `enterRevealPhase`: unchanged flow (bot pictures kicked off first, then per-player
  `reveal:start`), but answers resolve ids → room-language display texts before prose
  rendering; RU prose still passes through `polishRussianProse` (grammar.ts).
- `generateStoryPicture`: prompt built per §7.1 (synchronous, no await, no `translationFailed`
  branch, no CSAM/hard-block calls). Cap reservation only when the Worker reports an actual
  generation is needed — see §7.3 for the two-step flow.

`index.ts`: same socket wiring minus filter imports; nickname rules, room caps and grace-window
botification all per SRC (FM-CORE-3/4). **Rate limits are the exception** — SRC never implemented
them, so `rateLimit.ts` is written from spec §17 rather than copied (T-2.2). Two notes on how it
wires in:

- Buckets are per server instance, not module scope, and are stopped on Fastify's `onClose`.
- A rate-limit hit follows each event's own error convention rather than spec §17's literal
  "emit `error`": `room:create` emits (its ack has no error branch), `room:join` returns
  `ack.error` — the copied `HomeScreen` join path only inspects the ack, so an emit would leave
  its spinner stuck. Both carry the spec's `RATE_LIMITED` code.

Disconnect handling (T-2.4) follows SRC, with two deltas:

- **`room:leave` shares the removal path** instead of calling `removePlayer` directly. SRC's
  explicit-leave handler botified a mid-game quitter but never auto-filled their current round,
  so everyone else waited out the full 60 s round timer for an answer that could not arrive. A
  deliberate leave and an elapsed grace window reach the same end state, so they get the same
  handling; only the delay differs.
- **`buildServer` accepts `disconnectGraceMs`.** Production never passes it — the default is
  65 s (`DISCONNECT_GRACE_MS`). Tests pass a few milliseconds, because a 65 s window cannot
  otherwise close inside a test. *(Until Step 132 the default was `RECOVERY_WINDOW_MS + 5 s`, so
  that recovery ended before removal; recovery now outlasts the window and removal ends it —
  next bullet.)*
- **Step 132 (B-29, DD-17): the window depends on the phase.** A drop in the lobby waits
  `LOBBY_GRACE_MS` (10 min; `lobbyGraceMs` in tests), any other `DISCONNECT_GRACE_MS`; the
  registry's `schedule(socketId, windowMs?)` takes the one the phase needs. Socket.IO keeps a
  saved connection `RECOVERY_WINDOW_MS` = 10 min + 2 × `RECOVERY_MARK_MS` (12 min), longer than
  either window plus the minute a page's last message can be older than its drop (§5's
  `recovery:mark`). Because recovery outlasts the window, `finalizePlayerRemoval` first calls
  `forgetSession`, which deletes that socket's saved state from the adapter's `sessions` map
  (adapter 2.5 keeps a used state and has no API to drop one; `disconnect.socket.test.ts` pins
  the behaviour): a page back after its window gets a new connection, and the client sends it
  Home (§8). `game:start` ends every lobby window still running — whoever is away is removed as
  a lobby leaver is, then `fillEmptySeats` tops the seats up to three. The lobby's page also
  sends `room:leave` on a `pagehide` that is not `persisted`, so a closed or reloaded tab does
  not leave a seat waiting 10 min.
- **Step 156 (B-43): the host's list of who dropped out** (`rooms.ts` `markAway`, `markBack`,
  `markBot`, `keepAway`; `sendDropped` in `index.ts`). A person's `disconnect` in a game adds
  an `away` line; a recovered connection takes it off; `finalizePlayerRemoval`'s botification
  turns it into `bot` (or adds one, for a player who left) and sends the list to the host even
  unchanged, as the host may just have been promoted; "one more game" keeps only the `away`
  lines, as `prepareRestart` drops the last game's bots. Each change makes a new array, and the
  emit sends a copy, so a packet kept for a page's recovery still says what it said. The lobby
  keeps no list: its roster shows who is there, and Start removes whoever is away.

**Deploys that do not cut games off (B-27, DD-18), `drain.ts`.** A drain switch, off by
default, at `${base}internal/drain` (GET status, POST on, DELETE off; each answers
`{draining, live, rooms}`); the route answers only a loopback request without
`x-forwarded-for` and treats anything else as an unknown address, so it is reached from inside
the container (`docker compose exec`) and never through Caddy. While it is on, `room:create`,
`game:start` and `game:restart` emit `error {code:'SERVER_UPDATING'}` (D5, D9 B; ahead of the
create rate limit and of `prepareRestart`); `room:join` still works. A live room — what a drain
waits for — is a game `playing`, a `reveal` less than 10 min after `revealedAt` (D8 C; set by
`enterRevealPhase`, cleared by `startGame`), or a paid room past its lobby; a lobby never is,
since the drain keeps it from starting. A drain nobody switches off lapses after 40 min. At
SIGTERM `main()` calls `announceRestart` — logs each live room it cuts off (D7) and emits
`server:restarting` to every socket — then closes after 1 s, so a long-polling page fetches
the notice first. `deploy/drain.sh wait` switches the drain on and polls every 30 s until no
room is live, giving up after 30 min (D3) with the drain switched off; `ship.sh` runs it just
before `compose up` unless `--force`, and switches the drain off if anything fails before the
new container is up.

Deferred into the tasks that own them: `finalizePlayerRemoval` also re-broadcasts stats (T-5.3)
and, when the drop lands in the reveal phase, kicks off bot-story pictures (T-4.4).

## 7. Image pipeline

### 7.1 Deterministic prompt builder — `prompt.ts` (FM-IMG-2)

```ts
export const STYLE_SUFFIX = /* verbatim from SRC — spec §22 lock, never edit */;

// Skeleton derived from SRC's English skeleton, slot 3 removed (§4.3):
const IMAGE_PROMPT_EN =
  'two distinct subjects: {0} on the left and {1} on the right, in {2}. They {4}';

export function buildPrompt(story: Story): string {
  // ids → promptEn fragments from packages/shared pools; slots 0,1,2,4.
  // Pure function of the four option ids → unit-testable, culture-independent,
  // identical across all 15 languages → shared R2 cache (FM-POOL-2).
}
```

The exact skeleton wording is tuned once against Flux during Phase 4 (two-subject anchoring
lessons from SRC — "on the left / on the right" — are preserved); after v0.1.0 it is locked
like the style suffix, because edits orphan the entire R2 cache.
`scripts/samplePrompts.mjs` (T-4.2) prints a deterministic spread of assembled prompts for that
pass, and `--curl` turns them into `/generate` calls against a deployed Worker.

Built at T-4.2, with three decisions the sketch above did not settle:

- **Fragments are looked up per slot, not from one flat id→fragment map.** Both are one line;
  the flat one would render a companion as the lead if anything upstream wrote to the wrong
  index — a plausible-looking picture, permanently cached, for a story nobody played.
- **An unfilled or out-of-pool visual slot throws** rather than substituting a placeholder.
  Unreachable in a played game (`advanceRound` fills every slot before reveal, `submitAnswer`
  rejects out-of-pool ids), so the choice is only about which failure is better: a reveal that
  takes the error-with-retry path T-4.4 already draws, or a real image generated and cached
  under a prompt describing a story that never happened.
- **`MAX_PROMPT_LENGTH` is a bound the pools are held to in `prompt.test.ts`, not a runtime
  truncation.** SRC truncated because its answers were typed and unbounded; ours are static data
  in this repo, so the worst case is computable — the longest fragment per visual slot, plus
  skeleton, plus suffix — and it is 481 of 500. Truncating instead would silently turn a
  too-long prompt into a *different* prompt, and cache the picture under a key nobody intended.

Not ported from SRC's `prompt.ts`, each absence load-bearing: `translateToEnglish` (DD-8 removes
the translate stack — fragments are authored English), the English profanity re-check (no
untrusted text remains, FM-ANS), the RU/EN slot-1 connective synthesis and `ruActionHint`
(fragments are authored to compose with this one skeleton), and `looksLikeSameSubject` with its
"two of them" chimera anchor — slots 0 and 1 draw from disjoint kinds, leads versus companions
(T-1.4), so a duplicate pair is unreachable by construction.

**Packs (Step 103, DD-16):** a pack's scenes are built by the same `buildPrompt` with the same
skeleton, suffix and cap from the pack's own fragments, one source per scene (chr26 leaves 5 of
headroom), and its endings get a second, character-free picture from `buildAftermathPrompt` —
see §4.4.

### 7.2 Cloudflare Worker — `cloudflare/worker.js` (FM-IMG-3)

Bindings: `AI`, `STATS_KV` (existing), **new** `IMAGES` (R2 bucket). All routes except
`/i/*` require `X-Secret`. `AI` is optional and doubles as the **generation switch** (added
2026-10-03): without it a miss is a `503` and every hit is served as before, so a deployment
whose library is complete (§10.1) runs with no way to spend Neurons — the paid plan has no
spending cap, and the secret would otherwise be the only guard.

- `GET /generate?prompt=…` → `hash = hex(sha256(prompt))`; `IMAGES.head('i/'+hash+'.png')`:
  - **hit** → `200 {url, width, height, cached:true}` — no AI call, no KV bump.
  - **miss** → Flux Schnell (4 steps, never raise), decode, `IMAGES.put`, bump daily KV counter
    (best-effort, as SRC), return `{url, width, height, cached:false}`. A `put` that fails is a
    `502`: a success here would hand every phone in the room a URL that 404s.
  - **dimensions are read from the stored bytes** (PNG `IHDR` / JPEG `SOF`), not from request
    parameters — Flux Schnell accepts `prompt` and `steps` and nothing else, so there is no size
    to ask for, and a hard-coded 1024×768 would be an unverifiable constant that RevealScreen
    reserves layout from (T-4.4). They are written to R2 `customMetadata`, so a cache hit reports
    the same numbers the fresh generation did; the documented 1024×768 remains only as the
    fallback for bytes whose header cannot be read.
  - **stored `contentType` is sniffed from the magic bytes.** Flux Schnell returns base64 **JPEG**
    (SRC labelled it `image/jpeg` too), so declaring `image/png` would be a lie browsers happen to
    tolerate. The `.png` in the key and the route is cosmetic — the content-addressed URL is never
    read for its extension, and §8.3's download re-encodes through a canvas regardless.
  - `url` = `https://<worker-host>/i/<hash>.png` (Worker-served; R2 egress is free, and the
    Worker route lets us set headers without a public bucket), built from the **incoming request's
    own origin**: whatever host the server reached the Worker on is by construction one that
    resolves, and that same URL then goes to every phone.
- `GET /exists?prompt=…` → the R2 head and nothing else (the §7.3 probe): `{cached:false}` on a
  miss, `{url, width, height, cached:true}` on a hit. Deliberately incapable of generating.
- `GET /i/<hash>.png` → stream from R2 with `Cache-Control: public, max-age=31536000, immutable`,
  `ETag`, and `Access-Control-Allow-Origin: *` (needed by canvas download/share, §8.3). No secret —
  URLs are unguessable (content-hash keyed) and images contain no user data (FM-IMG-4). Keys that
  do not match `^i/[0-9a-f]{64}\.png$` are 404'd without asking R2. No `OPTIONS` handler: every
  request we make for these URLs is a plain `GET` with no custom headers, which is never
  preflighted.
- `GET /stats` → SRC's `{date, count}`, plus `generation` (is the `AI` binding deployed), so the
  switch can be read without risking a generation. The server ignores the extra field.
- No `/entitlement` route: the Polar premium design was retired by D-6 (§10). Routing still
  dispatches on pathname first, leaving method checks to the routes.

Not carried from SRC: the raw-byte-stream fallback for pre-Flux image models. SRC streamed bytes
straight through; this Worker has to **store** them, and a stream cannot be sniffed for type or
size before it is stored. The model is pinned in the same file, so an unexpected response shape is
a `502` rather than a silently mis-typed cache entry.

### 7.3 Daily cap semantics (FM-TIER-1)

SRC reserved a cap slot before every Worker call. Cache hits must not consume slots, so the
server flow becomes: call `/generate` **without** having reserved; the Worker itself checks
nothing — cap stays server-side authority. To keep reserve-before-await semantics without
letting a burst overshoot: server first does a cheap `HEAD`-equivalent (`GET /exists?prompt=`
— a Worker route doing only the R2 head) — on hit, return the cached URL capless; on miss,
`reserveImageSlot()` then `/generate`. Race between exists-check and generate resolving to a
hit inside the Worker (`cached:true` response) refunds the reservation (`releaseImageSlot()`,
new, test-covered). KV/day counter and `max(local, worker)` recovery logic carry over from SRC
unchanged.

## 8. Client design — `apps/funny-multi-client`

### 8.1 RoundScreen: the combobox (FM-ANS-1..4)

Replaces the textarea. Control: a **single-select scrollable option list** (radio-group
semantics — `role="radiogroup"`, arrow-key navigation), rendered as large tap-target cards in
the design system's card style; this is the "combobox with predefined text" — tap to select,
tap Submit to confirm. No text input exists on the screen; no filtering/search (typing would
reintroduce a free-text affordance).

- Options: `pools[slot]` ids + display text in the **room language**; shuffled once per
  (player, round) with `Math.random` at render (FM-ANS-3).
- The joiner-only dual-display gloss (SRC spec §8/§9) is kept for the *question*; option texts
  render in room language only (v1) — a per-option gloss would double list height; revisit
  post-v1.
- Selection highlights the card (spring preset); Submit disabled until a selection exists
  (FM-ANS-4); submitted state keeps SRC's SubmitConfirm mascot overlay.
- 20–30-option prose slots scroll inside the list (ScrollBox component reused); visual slots
  (9–12) mostly fit one screen.

**Amended 2026-10-09 (B-15, owner request):** in a multi-language room the question and the
options come in the player's own language — App.tsx `myLanguage`: the host's create-mode flag,
a joiner's interface language when they tap Join — and the joiner's story-language reminder is
not shown (everyone picked their own). Picks made in different languages still build one story:
the wire carries ids (DD-1). In an ordinary room `myLanguage` is the room's language.

### 8.2 RevealScreen / RoomGallery: URL images

`reveal:pictureReady` now carries `PictureRef`. `<img src={url} width height>` with the SRC
fade-in flourish; explicit dimensions prevent layout shift. Retry flow, CAP_REACHED caption,
and error mascot unchanged. Gallery entries likewise.

**Amended 2026-10-09 (B-15, owner request):** the reveal screen (beside the title) and every
gallery story (beside its "story by" line) carry a small story-language switch in every Funny
Multi room: a button showing the current flag that opens the start window's 15-flag list
(`LanguageList`, shared with Home) in a popover; outside tap or Escape closes it. It retells
the story on that device only and opens on `myLanguage`; the gallery remembers each story's
choice while it is open. The story text carries its own `lang` and `dir`, so a Hebrew story
reads right-to-left on an English screen and the other way round. Download, share and the video
(§8.3) take the language on screen; the picture never carried text, so it does not change.

### 8.3 Download / share

`downloadStory.ts` / `share.ts` composed the story card on a canvas from a base64 data URL.
Adapted: `fetch(picture.url)` → blob → `createImageBitmap` (Worker route sends CORS headers,
§7.2). Wobble video recording keeps only the CSS engine (`recordWobble.ts`); the
engine-selection UI and Lottie path are removed.

**Amended 2026-10-05 (B-12, owner request):** the one recorder also draws SRC's laughing
monkey (`videoMonkey.ts`). Timeline, as in SRC: off-screen until 1.5 s, walks in from the right
until 3 s, points with a "ha-ha" balloon until 4 s, then falls on its back. Placement is new:
SRC stood it on bare background below the cartoon, where this layout has the story text and
the QR footer, so it walks on the cartoon's top edge (in the empty band above) and rides the
wobble. Plain canvas 2D and four PNG sprites (`public/monkey/`) — no animation library, still
one engine, no selection UI. The sprites are best-effort: if they fail to load the clip records
without the monkey.

**Amended 2026-11-26 (B-29, owner request):** in the two clips that ring with sleigh bells — a
golden story's and a paid game's story's — a reindeer or a Santa takes the monkey's place and
says "ho-ho-ho". An ordinary story's clip, and a slice story's, keep the monkey, "ha-ha" and
silence.

- **One act, three rigs** (`videoCharacter.ts`, renamed from `videoMonkey.ts`). The timeline and
  the movements are the monkey's; a `CharacterRig` holds what differs — the sprite folder, the
  four parts' sizes, where the joints are, how far the body drops in the fall, where the balloon
  hangs and what it says. `MONKEY` holds SRC's numbers unchanged. `REINDEER` and `SANTA` are
  shorter in the leg and larger in the head, and stand on the same line; their balloons and the
  reindeer's antlers stay on the canvas at the highest ground the cartoon gives (y ≈ 232).
- **Half and half.** `nextCharacter(festive)` gives the two in turn, clip by clip on one device,
  the first by chance; an ordinary clip takes no turn.
- **The sprites** are this project's own drawings, made as vector parts and shipped as PNG at
  twice the drawn size like the monkey's (`public/reindeer/`, `public/santa/`; precached with
  the other PNGs). The reindeer is redrawn from the owner's picture — green knitted jumper, red
  nose. The Santa is the owner's pick of five drawn for him: "D · the moustache" (2026-11-26).
- **The voice** (`clipSound.ts`, renamed from `sleighBells.ts`). "ho-ho-ho" is in the balloon —
  Latin letters in every language, as "ha-ha" is — and aloud, each character in a voice of its
  own (`CharacterRig.voice`; the monkey has none): `public/sounds/ho-ho-ho-santa.mp3` is low,
  `public/sounds/ho-ho-ho-reindeer.mp3` a high cartoon voice with a kid goat's wobble (owner
  request 2026-11-26; each is his pick, of three and of five). The voice starts with the
  balloon, 3 s in, to the speaker and into the recording, and the bells drop to 0.3 of their
  strength under it (0.15 s down, 0.3 s back up). Both files are the owner's one recording of
  his own voice, altered before they enter the repo so that neither is his voice as he speaks;
  the altered files live in the repo under a README credit line (owner decision 2026-11-26, D2
  A), the untouched recording and the settings of the alteration stay out of it. A voice is an
  extra: missing, or not a sound — a host that answers a missing file with its start page — the
  clip rings with the bells alone, and without the bells there is no sound at all, as before.

**Amended 2026-11-28 (Step 135, B-29 #7): the whole-game video, and Save / Share.**

- **The button.** "Video of the whole game", under the gallery's arrows, in every game (D1 A),
  once two stories have pictures and the browser can record. Each part is that story's own 5 s
  clip (D2 A), in the gallery's order (a golden story last, as the finale), in the language the
  gallery shows it, bot seats named as on their stills; a story without a picture is left out.
- **One recording.** `recordWobble.ts` `recordClips` draws the parts one after another on one
  canvas into one `MediaRecorder` (1.5 Mbit/s video, 96 kbit/s audio; 35 s for 7 stories came to
  3.7 MB in Chromium). All pictures load before it starts; one that fails drops its story. One
  footer for the whole video: the buyer's thank-you in a paid game, the edition's line in a free
  Christmas game, the usual one otherwise.
- **Sound** (`clipSound.ts`): each ringing part gets its bells and its character's voice; the
  other parts are quiet. A game with no ringing story has no audio track. A free Christmas game
  is therefore quiet until its golden finale; a paid game rings throughout.
- **States and stopping.** "Preparing the video…", "Recording story 3 of 7…"; the screen is kept
  awake (Wake Lock where there is one). Hiding the page or leaving the screen stops it, with no
  file, and says "The recording stopped: keep this screen open until it finishes."
- **Save and Share** (D3 B, every video, the 5 s clip's too): recording no longer downloads. The
  made file is offered as "Save video" and "Share video" — a second tap, since a browser drops
  the first one's permission while it records — and is kept until its story, language or picture
  changes. Apple devices record MP4 first; others WebM first. A download's object URL is released
  after 60 s, not at the click. The two buttons take a row each where a language's words need it.
  The 5 s button reads "Make a 5s video".
- **WebM length** (`webmDuration.ts`): Chromium 158 writes it itself; where a browser leaves it
  out, one Duration element is added. The fallback has not met a file from a real older browser.
- **Counts.** A paid game's video is one export once saved or shared. `fm_video` counts each
  tab's first whole-game video once it is ready, Christmas (`xm`) and ordinary (`base`) apart,
  website only (D4 A; "Videos of the whole game" on `/stats/`; named in the privacy policy).
  *Amended 2026-12-10 (B-33d, Step 150):* a professional pack's game's video counts under its
  pack (`dev`, `gis`), read off the gallery's stories (`kind: 'pro'`); `/stats/` gives each pack
  a column; until then such a video counted as `base`. The privacy policy's visit counts gained
  one line, in all 23 languages, naming the packs' counts — the visit by a pack's link, the game
  in a pack's room and its video (D1 A; B-33's `pro_view` and `pro_game` had not been named).

**Amended 2026-12-09 (B-34, owner request; decisions E1 B, E2 both):** a professional pack's
story's clip (§4.4, B-33) laughs. `public/sounds/sitcom-laugh.mp3` is 5.0 s — a clip's length,
`DURATION_MS` — cut from 34.4 s into Kinoton's "Sitcom Laughter 9x, Small Audience" (Freesound
383207, CC0; README credit): a small studio audience, loudest at 2.0–2.8 s, while the ending
fades in (2.5 s) and the monkey walks to point, and dying away through the fall (4 s). The
owner's cut began at 35.0 s; E1 B moved it 0.6 s earlier so that the peak meets the ending. Mono,
44.1 kHz, 96 kbit/s, −19 LUFS like the bells, the last 0.3 s faded. `recordWobble.ts`
`clipAudio` gives each part its sound — the bells for a ringing story, the laugh for a
professional pack's (`WobbleVideoOptions.pro`, from RoomGallery's `kind === 'pro'`), none
otherwise — and `clipSound.ts` loads each file once and starts the part's own under it, in the
5 s clip and in every part of the whole-game video (E2: both packs). The monkey keeps "ha-ha" and
has no voice, so the laugh plays at full strength. A laugh that fails to load leaves the video
silent, as the bells do.

**Amended 2026-12-10 (B-39, owner request):** the gallery's saving buttons name their file under
the label (`FileInfo.tsx`): "Download story and still picture" (or "Download story") reads
"\*.png • 0.8 MB", "Make a 5s video" and "Video of the whole game" "\*.webm" (MP4 where the
browser records it: `videoFileExtension`), and each made video's "Save video" "\*.webm • 1.9 MB".
To know a still's size before the tap, RoomGallery makes the still as soon as its story shows,
keyed by what it is made of (story, language, picture, ending) and kept while the gallery is
open; the download and the share hand over that very file, and a still that could not be made
beforehand is made at the tap as before. A video's size exists only once it is recorded. The
size is megabytes of 10^6 bytes, one decimal, at least 0.1, in the interface language's own
writing (`Intl.NumberFormat` unit `megabyte`: «0,7 МБ», "0.7 م.ب"), each half kept whole and
the size set in the interface's direction. The line is the button's description, not part of
its name. Every kind of game shares the one gallery, so standard, Christmas (free and paid) and
the professional packs alike.

Not tried on an iPhone (B-14).

### 8.4 A seat lost while away (Step 132, B-29, DD-17)

App.tsx listens for `connect`. A connection that is not `recovered`, while the page is in the
lobby, a round or the waiting screen, means the server gave the seat up or restarted: a page
back inside its window always recovers, and gets what it missed before `connect` fires (§6).
The page then drops the room's state, takes `room`, `lang` and `multi` off the address so Home
opens on the create screen, and goes Home, where a line says "You were away too long — the
room went on without you." (`home.awayTooLong`) until the next room is created or joined. A
reveal or end screen stays, since the story and the gallery on it are this page's own. The
lobby sends `room:leave` on a `pagehide` that is not `persisted` (§6).

B-27 (b): `server:restarting` (§6) changes what the page says. In a lobby or a round a notice
covers the screen — "The game is updating" / "This game can't go on, sorry. In a minute you'll
be back on the home screen to start a new one." (`restart.title`, `restart.seated`) with a
spinner — and the next connection goes Home as above but without the "away too long" line. On a
story or the end screen a notice the player closes says the room has closed and the stories
stay (`restart.kept`, `restart.ok`); on Home the updating toast (`errors.SERVER_UPDATING`) is
all.

### 8.5 The festive room look (Step 133, B-29)

**Snow** (D1 A). App.tsx draws Home's `Snowfall` (ChristmasDressing.tsx) itself, after the
background doodle and before the screens' wrapper, which paints over it: on Home while
HomeScreen says its Christmas dressing shows (`onChristmas`), and in the room, from the lobby to
the end screen, while the room's pack is on (`pack.on`). It is one node from Home into the room,
so the snow does not start over; the create ack brings the room's pack (§5) so that the host's
lobby has it at once. The host's switch takes it off every phone and brings it back. Under
reduced motion the crystals lie still (`index.css`), as on Home.

**The waiting face's Santa hat** (Step 146, B-37; the owner's pick 1 of five). In a whole
Christmas game — the story this player just wrote in is a paid one (round:start's `content`,
`kind: 'paid'`, pack `chr26`), as every story of a paid game is — WaitingScreen's mascot wears a
red Santa hat with a white fur brim, its tip flopping right to a white pompom, tilted 8° with the
face (`WaitingMascot`'s `hat`). The free game's golden story and its slices, a professional
pack's room and the base game get none; a pack unlocked mid-game puts the hat on from the next
game, whose stories the code opens. The hat reaches 12 units above the face's 100-unit box, so
the box grows upward (`viewBox 0 -12 100 112`) and the element with it (h-36 for h-32): the face
keeps its size. It is a still picture, hidden from screen readers like the rest of the mascot.
RevealScreen's use of the same face, while a picture loads, has no hat.

**The golden story's bell** (D3 A; `revealBell.ts`). RevealScreen rings it when the story it
shows is golden: the first 2.5 s of `sounds/sleigh-bells.mp3` at 0.5, fading out from 1.8 s,
once per reveal — under 3 s, so no control to stop it (WCAG 1.4.2). A paid story's reveal stays
quiet, its clip ringing already (§4.4). A reveal comes from the server, and a phone sounds only
after a tap, so while the room's pack is on every tap and key press calls `wakeRevealBell`: the
first opens one AudioContext inside the gesture, starts a silent sample, fetches the bells, and
then lets the context idle, suspended. A context that has run once may start again outside a
gesture, but not at once — 0.2–1.3 s in Chromium, too late at the reveal — so on the phone whose
own story is golden (round 0's `content`: each phone starts on its own story and is shown it)
App keeps the context running, silent, from the last round until it rings (`warmRevealBell`),
and lets it idle when the reveal closes or a new game starts (`coolRevealBell`). A bell not ready
within `LATE_MS` (2 s) of the call is dropped, not heard late. No Web Audio, bells that fail to
load, or sound the phone refuses leave the reveal silent, with no error; like all Web Audio, the
bell keeps to an iPhone's silent switch.

**The ending card** (D2: card 1, "Holly", the owner's pick of 2026-11-28; `StoryEnding.tsx`,
`videoFooter.ts` `drawEndingCard`). The card a story without an ending picture ends on (§4.4)
has a green frame (`#15803d`), a holly sprig — two leaves, three red berries — on its top-left
and bottom-right corners, and a gold bell with a red bow over the ending, in place of Step 117's
pink frame and 🔔. Both pictures are paths in `components/art/hollyArt.ts`, drawn as SVG on the
screen (`ArtSvg`, hidden from screen readers, so only the words are read out) and through
`Path2D` on the clip's canvas, so the screen and the video look alike; a canvas without
`Path2D` draws the frame and the words alone. The sprigs reach about 9 px past the card, into
the padding round it (the reveal's 24 px, a gallery entry's 16 px). The bell is 56 px on the
screen and 104 px on the clip's 640 px card. The clip's deployer logo stamp marks pictures, so
when the clip ends on a card it fades out with the scene, as the screen's card has none.

### 8.6 The professional packs' backgrounds (B-33b)

A professional pack (§4.4, B-33) replaces the background doodle — the squiggles, the star and
the dots of `BackgroundDoodle.tsx` — with pictures of its trade, drawn the same way: dark lines
(`#1f2937`) at 9–12% opacity on the brand cream, static (§8: the background does not move).
`BackgroundDoodle` takes the pack and draws `public/backgrounds/<pack>.svg` as a CSS background
of its fixed, full-screen layer: a seamless tile (a picture crossing an edge is drawn again on
the opposite one), repeated at its own size (`PACK_BACKGROUNDS`) from the top centre — **dev** a
400 × 800 phone screen of scattered pictures, **gis** a 400 × 720 wallpaper of small ones. A
phone shows about one tile, as the owner picked it; a wide screen shows more tiles, where the
doodle's `slice` would blow one up and leave dev's two AI bugs off a laptop's screen (the
owner's decision of 2026-12-09: keep the repeat). App.tsx shows it on Home while HomeScreen says
a room made there would play the pack (`onProPack`, a layout effect, so a pack's link does not
paint the doodle first), and in the room, lobby to end screen, while the room's pack is on
(`pack.on`), the host's switch taking it off every phone and back; anywhere else, the doodle.
The files are pictures, not markup in the bundle: each defines its pictures once (`<defs>`) and
places them with `<use xlink:href>`, which every browser reads, loads nothing else, and stays
under 24 KB; the service worker precaches them with the app's other SVGs. Most pictures are
Tabler Icons (MIT): each file carries that licence in a comment, and `BackgroundDoodle.test.tsx`
checks it is there, with the file's well-formedness, its size and that every pack has a file. The
rest are the project's own — dev's AI bug traced from a picture the owner made. The files were
drawn once by a script outside the repository, as the icons were (T-7.1); a change is a redrawn
file.

**Amended 2026-12-09 (B-35, owner request): every player's look, and the title's word.** An
invited player's join screen wore the doodle, as the invitation named no pack. LobbyScreen's
invitation (Copy link, its QR code, the join screen's own QR code) now carries `&pack=<id>` while
the room's pack is on, and the join screen wears the pack's background (`proPack.ts`
`invitePack`). The join ack names the room's pack (§5), as the create ack does, so the look
carries on into the lobby without a frame of squiggles, and the room — not the link — then says
whether it is on. An invitation's `pack` is no pack link: `proPackLink` ignores a `pack` beside
`room`, so it counts no `pro_view` and makes none of the invitee's own rooms the pack's, and
App's `leaveJoinLink` takes it off the address with the invitation (§8.4); a pack link's page
keeps its own. Home no longer names the pack under the subtitle ("Dev Neuroslop Stories", "Funny
Spatial Stories"): the pack's word — `ProPackConfig.tag`, **dev** "AI SLOP", **gis** "SPATIAL" —
sits under the title's end on a pink tab (`Wordmark`'s `tag`), on the create screen while a room
made there would play the pack and on the join screen of a pack room's invitation; the heading
reads "Funny Multi AI SLOP". The lobby still names the pack beside the host's switch.
Since B-36 put the packs in every language (§4.4), the tab sits under the title's *reading* end
(`text-end`): the right of a left-to-right title, the left of an Arabic, Hebrew or Persian one.

### 8.7 The player's name and the host's list (Step 156, B-43)

Owner request 2026-12-16, decisions D3 A and D4 A; every version and pack. `RoomHeader.tsx`,
drawn by App on every room screen (lobby, round, waiting, reveal, end), is fixed at the top-left,
physical left in a right-to-left language too, as Home's ♥ is physical right (each line keeps
left by its right margin; a flex `items-start` would turn right there). It holds:

- **The name chip**, "👤 Ada": this phone's own player, `lobby.players` by `lobby.socketId`,
  cut with an ellipsis past 45% of the screen's width.
- **The host's list** of the players who dropped out of the game under way, from the server's
  `room:dropped` (§6): "⚠️ Bob — connection lost" (`playerLost.away`) while the seat waits, "🤖 A
  bot plays for Bob" (`playerLost.bot`) once a bot plays it; at most 20rem or 70% of the width
  wide, wrapping. It sits in a polite live region that is always there, so each line is read out
  as it comes. Every other phone gets no list; App forgets it at `game:over`, at Home and at the
  next room. The "Bob exited" notice (`player:lost`) stays as it was.

The screens scroll under it. While it reaches over the screens' column (448 px, `p-6` inside)
it sets `--room-top` on the root to its bottom edge, else `0px`; every room screen's top padding
is `max(1.5rem, var(--room-top) + 0.75rem)` (`.room-top` in `index.css`, after the utilities so
it wins over `p-6`), the round's `max(3rem, …)` so it still clears the timer's mascot
(`.room-top-round`). It sets `--name-chip-end` to the chip's right edge plus 20 px, and
TimerBar's bar starts there instead of at the left edge: the mascot, which walks left as time
runs out, stops beside the name, never over it. A ResizeObserver and the window's resize keep
both up to date; on a desktop the chip sits in the margin beside the column, which keeps its
24 px top.

### 8.8 The paid Christmas bells and the join screen's sitter (Step 157, B-43)

Owner request 2026-12-16, decisions D1 A, D2 A and D6 A; Funny Multi only. `ChristmasDressing.tsx`.

- **Home on a paid phone** (`ChristmasPeek`'s `paid`: the phone holds a code that still works,
  HomeScreen's `liveCode`). The reindeer's bubble says "Press me" where the pointer is a finger
  and "Click me" where it is a mouse (`matchMedia('(pointer: coarse)')`), in place of "Christmas
  pack — free!"; a tap rings the sleigh bells as before and the bubble says "Jingle!!!"
  (`home.jingle`, each language's bell sound) until they stop. The green line says "🔔 Every
  story in your rooms is a Christmas story" (`home.christmasPaidLine`), on a free day too. A
  phone without a code keeps the free bubble and line.
- **The invitation** — LobbyScreen's Copy link, Invite and QR code, and the join screen's own QR
  code — carries `&xmas=1` while the room plays the paid pack (`pack.paid && pack.on`), beside
  B-35's `&pack=` (§8.6); App's `leaveJoinLink` takes it off with the invitation (§8.4). It only
  dresses the join screen: the room, not the link, says what it plays.
- **That join screen**, while a paid code still works (`isPackPaid('chr26')`), seats the
  reindeer or Santa (`ChristmasSitter`), half and half, picked once per page load, on the line
  "🔔 Every story in this game is a Christmas story" (`lobby.christmasPaid`). The figure is the
  clip's own sprites (`videoCharacter.ts` `REINDEER`, `SANTA`) at 0.6 of the clip's size, put
  together as the clip's rig puts them: the torso rests 4 px into the line, the legs hang over
  its face swinging (`.xmas-swing`, still under reduced motion), both arms are up with a bell
  each, as Home's reindeer holds them. The line's words keep 80 px clear on the right for the
  legs. Same bubble and bells as Home; a tap shakes the figure. The screen that says the room
  is gone shows none, and the free days bring none: paid rooms only.
- **The bells** (`useBells`): one `Audio` per figure, made at the first tap, at 0.5, played from
  the start at each tap. "Jingle!!!" stays from the tap until the sound's `ended` — once it
  sounds (`playing`), until 1 s past its due end at the latest, so bells that load slowly keep
  the word; if it never sounds, 1.2 s when the browser refuses and 8 s at most otherwise.
  Leaving the screen lets them ring to their end. The bubble's button is laid out left to right
  in every language (`dir="ltr"`), so the bubble's tail meets the figure on its right; the words
  keep their own direction (`<bdi>`).

## 9. i18n (D-2, FM-POOL-2/3/5)

- UI catalogs: all 15 SRC `client/src/i18n/*.json` copied; keys added for the combobox
  (e.g. `round.pickOne`, `round.submitPick`) across all 15 files (machine-drafted + flagged
  where not en/ru).
- Server i18n: `QUESTIONS` and prose templates copied for all 15; stand-in arrays deleted. The
  per-language `imagePrompt` field SRC kept in each JSON is **dropped** (T-2.3): DD-4 replaces
  all 15 with one English skeleton built from pool fragments in `prompt.ts`, so a per-language
  template here would be dead weight that later drifts from the real builder.
- Room (content) language: any of the 15 — pools guarantee coverage by test (§4.2). **Until
  Phase 6 this is gated to `AUTHORED_LANGUAGES` (en, ru)** at room creation (T-2.3). Accepting
  a language whose texts land in T-6.2/T-6.3 would open a room that plays seven full rounds and
  then throws at reveal, with the whole story already written. `rooms.isValidLanguage`, the i18n
  boot check, and `POOL_TEXTS` all key off the same union, so Phase 6 widens them together.
- Prose rendering stays server-side (`renderProse` + polish pass), but **SRC's three render-time
  repair transforms are not carried** (T-2.3): the English slot-5 "for " prefix, the RU slot-1
  «и » prefix, and the RU slot-6 «это закончилось» prefix. All three repaired *free-typed input*;
  pool texts are authored to compose with each template directly, and `pools.test.ts` enforces
  exactly those authoring rules (`EN_WHY_CONNECTIVE`, `RU_WITH_PREPOSITION`,
  `RU_ENDING_MIN_WORDS`). `game.test.ts` re-derives SRC's own predicates and asserts no shipped
  text would trigger one, so the removal is a checked claim rather than an assumption.
  **Amended 2026-10-09 (B-15):** the client renders prose too, for any language other than the
  room's — `storyLanguage.ts` `renderStory` takes the server's steps (`POOL_TEXTS` →
  `renderProse` → `polishProse`, as `resolveAnswers`/`revealProse` in `game.ts`) from the same
  shared build, so both sides tell a story identically; in the room's language the server's
  texts are shown as sent.
- **Capitalisation is language-neutral** (T-2.3, carried over from T-1.5). SRC only polished
  Russian, so its English reveal opened lowercase. `polishProse(language, prose)` gives every
  language the opening capital, terminal period and space collapse; Russian additionally gets
  its clause commas via the copied `polishRussianProse`.
- es-419 / es-es are distinct pool text files (may start identical; regional review flagged).

## 10. Commercial: pre-generated library and support rails (final phase — D-6, D-7, FM-TIER-2..4)

*Rewritten 2026-09-16. The Polar license → JWT → cap-bypass design this section held was
retired by D-6; nothing of it was built.*

### 10.1 Pre-generated library (D-7, FM-TIER-2)

- `cloudflare/pregenerate.mjs` (Node, run from the deploying PC): enumerates every combination
  of the four `VISUAL_SLOTS` from `POOLS`, builds the prompt with the server's `buildPrompt`
  (the same bytes the game sends, so the R2 keys match), and for each calls `GET /exists` then
  `GET /generate` on the Worker with `X-Secret`. Resumable (skips what exists), concurrency ≤ 4,
  retries 429/5xx with backoff, prints a running count and stops on the first non-retryable
  error. 10⁴ prompts ≈ $21 on the paid Workers AI plan (≈ 190 neurons per 1024×1024 image at
  4 steps), ≈ 7 GB of R2 (mean ≈ 730 KB an image, inside R2's free 10 GB); both within one
  evening. *(Measured on the production run, 2026-10-02 — the estimate that stood here was
  ≈ $10 and ≈ 3 GB.)*
- Nothing in the game path changes: `/generate` on a full library is always a cache hit,
  `/stats` does not move, and the reservation/refund logic of §7.3 keeps working as the
  backstop for a pool change or a self-hoster who skipped the batch.
- Re-run after any pool edit; a new option in one slot costs 10³ images.
- The batch needs the Worker's `AI` binding; once `--dry-run` reports 0 missing the binding
  comes out again (§7.2's generation switch). Production: off since 2026-10-03, so the §7.3
  backstop there is a `503` → `reveal:pictureError` until the binding returns for a re-run.
- The server reads the switch from the same `/stats` call that syncs the day counter and passes
  it on as `StatsPayload.liveGeneration`. With it off, the Home screen leaves out the "Up to N
  cartoons per day" caption — nothing is generated, so nothing is capped (B-13, 2026-10-05). A
  Worker that predates the switch sends no such field and is taken as generating; no answer
  from the Worker yet is taken as not generating.
- Version 2 (backlog B-9): animate the still client-side (SRC's Lottie/`MediaRecorder` idea);
  no server or Worker change.

### 10.2 Support rails (D-6, FM-TIER-3/4)

- **Server**: four optional env vars next to `DEPLOYER_DONATE_URL` — `DEPLOYER_PAYID`,
  `DEPLOYER_PAYID_NAME`, `DEPLOYER_SPONSORS_URL`, `DEPLOYER_LIGHTNING_ADDRESS` — read once at
  boot and returned by a new `GET /config` REST route, not the `lobby:update` socket broadcast
  that carries `donateUrl` today (five static strings do not belong on a per-join payload, and
  Home needs them before any room exists). Shape: `{ support: { payId, payIdName, sponsorsUrl,
  lightningAddress, donateUrl } }`, each `string|null` (Step 123 adds `pay` beside it, §4.4).
  T-9.4a moves `donateUrl` off
  `lobby:update` onto this same route so there is one source of truth. Nothing else
  server-side: no accounts, no webhooks, no payment state. *(Corrected 2026-09-29 — no such
  endpoint existed until T-9.3.)*
- **Client**: `SupportScreen` opened from Home (♥ affordance) and from the end screen (replacing
  the single donate button when any rail is set). Order: PayID → Sponsors → Lightning → donate
  URL. Each row: label, the address in a `<code>`, a copy button using `navigator.clipboard`
  with a 2 s "Copied!" state; PayID row shows "your bank will display: <name>"; Sponsors row
  is a plain link with the "choose one-time" hint; Lightning row is an `<a href="lightning:…">`
  plus a QR rendered by the existing `QRCode` component (design-system copy, no CDN, no new
  encoder). Header copy: voluntary gift, nothing owed. All strings in every locale file.
  *(Corrected 2026-09-29 — owner decision was to reuse the existing component rather than vendor
  a new canvas encoder; the original text was written before that component existed in this
  client.)*
- **Step 75 (B-17, 2026-10-17)**: two more optional vars, `DEPLOYER_KOFI_URL` and
  `DEPLOYER_BMC_URL` (`kofiUrl`, `bmcUrl` in the shape above), D-6(a) as amended. The order
  becomes PayID → Sponsors → Lightning → Ko-fi → Buy Me a Coffee → donate URL. Ko-fi and Buy
  Me a Coffee are full-width pill buttons in the brands' colours (#ff5e5b with white, #ffdd00
  with #10121a) with the books page's cup icons and sheen; each opens its page in a new tab and
  counts as gift rail `kofi` / `bmc`. PayID's and Lightning's titles carry a short note in a
  pill: "In Australia", "Crypto Bitcoin".
- **Step 153 (B-42, 2026-12-15)**: one more optional var, `DEPLOYER_PAYPAL_URL` (`paypalUrl`),
  a PayPal payment link at one set price (D-6(a) as amended: PayPal's only floor). The order
  becomes PayID → Sponsors → Lightning → Ko-fi → PayPal → Buy Me a Coffee → donate URL. The
  button is PayPal's wordmark, "Pay" #003087 and "Pal" #0070ba in bold italic, on #ffc439
  with the brighter sheen; the logo's own #009cde is 1.9:1 on that yellow, #0070ba 3.3:1. No
  string to translate: the wordmark is the same everywhere and `translate="no"`. It opens the
  link in a new tab and counts as gift rail `paypal`.
- Store shells (FM-APP-3): the screen stays in the bundle and is hidden at run time — a TWA
  renders the deployed web bundle, so no build flag can see it. `storeShell.ts` reports the
  Android app on either of two signals: `?shell=android` on the launch URL (set by the
  Bubblewrap project), or a referrer of `android-app://com.oursharedcode.funny37` (an invitation
  link the app opened). Only that package counts — other Android apps send `android-app://`
  referrers of their own. Either signal is kept in `sessionStorage`, since "new room" and
  "start over" drop both. `hasAnyRail()` returns false inside the shell, which removes the
  Home ♥, the end-screen entry and the screen itself together. No iOS signal exists or is
  planned: B-2 was cancelled 2026-10-05, and Safari on an iPhone is an ordinary web visit, so
  the screen shows there. *(Rewritten 2026-10-04, B-1c; owner decision the same day: two
  signals, hide entirely.)*
- Not built: any card checkout, key redemption, entitlement token, premium room flag.

## 11. Environment variables

| Var | Where | Notes |
|---|---|---|
| `CLOUDFLARE_WORKER_URL` / `CLOUDFLARE_WORKER_SECRET` | server | as SRC |
| `WORKER_SECRET` | Worker | as SRC |
| `MAX_IMAGES_PER_DAY` (25) / `MAX_ROOMS` (500) / `ROUND_DURATION_MS` (60000) | server | as SRC |
| `DEPLOYER_DONATE_URL` | server | operator donate button, as SRC |
| `DEPLOYER_PAYID` / `DEPLOYER_PAYID_NAME` | server | support rails (§10.2, D-6): PayID and the exact registered account name |
| `DEPLOYER_SPONSORS_URL` | server | support rails (§10.2): GitHub Sponsors profile; its last part is the account the pack's Sponsors checkout and webhook use (Step 125, §4.4) |
| `SPONSORS_TIER_ID` | server | the pack's one-time Sponsors tier, the number in its checkout link (Step 125, §4.4); unset, nothing sells through Sponsors |
| `SPONSORS_WEBHOOK_SECRET` | server | the Sponsors webhook's secret (Step 125, §4.4): checks `X-Hub-Signature-256`; unset, nothing sells through Sponsors and there is no webhook. The VM's `.env` only, never the repository |
| `DEPLOYER_LIGHTNING_ADDRESS` | server | support rails (§10.2): Lightning address (`user@wallet`) |
| `DEPLOYER_KOFI_URL` / `DEPLOYER_BMC_URL` | server | support rails (§10.2, D-6(a) as amended 2026-10-17): Ko-fi and Buy Me a Coffee pages |
| `DEPLOYER_PAYPAL_URL` | server | support rail (§10.2, D-6(a) as amended 2026-12-15, B-42): a PayPal payment link at one set price |
| `PACK_ROOMS` | server | `off` makes every new room an ordinary one (Step 117, §4.4) — the launch's lever; unset = packs offered |
| `PACK_FREE_DAYS` | server | the days a free Christmas room plays the whole pack (Step 155, B-29 #13, §4.4): `YYYY-MM-DD` days split by commas or spaces, or `off`; unset = the pack's own `freeDays` (2026-12-25, 2027-01-01); anything else is ignored with a warning at boot |
| `PACK_ADMIN_SECRET` | server | the owner's admin page's key (Step 124, §4.4): its address is `/admin/<key>`; unset or under 16 characters, there is no page. The VM's `.env` only, never the repository; a new one only moves the page |
| `PACK_CODE_SECRET` | server | signs and checks the paid codes (Step 122, §4.4); under 16 characters, every code is refused and no pack is on sale (Step 123: `/config` answers `pay: null`). The VM's `.env` only, never the repository: a new one voids every code sold |
| `RECEIPTS_FILE` | server | the paid codes' receipt log, JSONL (Step 122, §4.4); compose sets `/data/receipts.jsonl` in the stats volume; unset = memory only |

R2 bucket (`IMAGES`) and KV (`STATS_KV`) are wrangler.toml bindings, not env vars.

## 12. Store wrappers AND37/IOS37 (post-v1 sketch — FM-APP-*)

TWA (Bubblewrap) over the deployed origin for Android; Capacitor shell bundling the client
for iOS with the socket pointed at the production server. Both online-only; both reuse the
web PWA unmodified (FM-APP-4 keeps the client wrapper-safe). Detailed design deferred to the
post-v1 phase; nothing in v1 may preclude it.

**Amended 2026-10-05 (owner decision):** the iOS half is cancelled — too costly (FM-APP-2,
`tasks.md` B-2). Android stays a TWA (built, B-1d). An iPhone runs the same web client in
Safari, optionally from the Home Screen; what that relies on, and what is unproven without a
device, is under `tasks.md` B-14.

## 13. Testing strategy

- **Unit (Vitest)**: rotation (first test in repo); pool validation suite (§4.2); room lifecycle
  (codes, capacity, nickname bounds, lobby-splice vs. in-game-botify — new here, SRC had no
  dedicated `rooms.ts` suite); rate-limiter refill arithmetic against an injected clock,
  including the across-the-boundary 2× case a fixed window would allow (§6, new code so no
  inherited coverage); prompt determinism (same ids → same string; snapshot the skeleton; length
  bound); cap semantics incl. cache-hit refund (§7.3); grammar.ts RU polish (SRC tests copied);
  i18n coverage (SRC `i18n/index.test.ts` pattern extended to pools).
  *Prompt determinism landed stronger than planned (T-4.2): the assembled prompt is pinned in
  full, all 10 000 visual combinations are walked for collisions and non-ASCII, and a prose slot
  is asserted **not** to change the prompt — the only guard on DD-3's ×22 cache factor. The
  length bound is checked against the pools rather than enforced by truncation.*
- **Server integration**: SRC `game.test.ts` family adapted to option ids — full 3–7 player
  simulated games asserting rotation placement, bot fills, INVALID_OPTION rejection,
  reveal payloads carrying resolved texts + PictureRef. Lobby events are driven over a real
  Socket.IO connection on an ephemeral port rather than by calling handlers directly, since the
  ack-vs-`error` split and broadcast fan-out are exactly what a direct call would not cover.
- **Client**: `i18n/catalogs.test.ts` (T-3.1) holds the UI catalogues to one key set, matching
  `{{interpolations}}` and full `ErrorCode` coverage, because i18next falls back to English
  without complaint and a missed key surfaces as one English button in a Russian game. The
  error-code half is a compile-time `Record<ErrorCode, true>`, so a code added to the socket
  contract fails `npm run typecheck` until both catalogues explain it.
  *Component tests were **ruled out at T-3.1 and ruled back in at T-3.2*** *— the earlier
  position was that the screens are copies and a render harness would be new machinery guarding
  copied markup. What changed is that the screens stopped being copies. Every client-side
  divergence from SRC is a consequence of a server decision taken in Phase 1 or 2 — the content-
  language picker narrowed to `AUTHORED_LANGUAGES` (T-2.3), `game:start` losing its payload
  (T-1.6), a rejected `room:create` reporting by `error` event and never acking (T-2.2) — and
  each is invisible in the markup, silent at runtime, and only observable by rendering the
  screen and driving it. Those are exactly the assertions that pay, and the same reasoning
  Gate 2 applied when it replaced its manual 3-tab run. Scope stays deliberately narrow:
  behaviour that encodes a cross-boundary contract, not markup or styling. Screens carried
  unchanged from SRC still get no suite of their own.*
- **Worker**: `cloudflare/worker.test.js` (T-4.1) drives `fetch(request, env)` against fakes for
  the three bindings — no miniflare, since the Worker's whole environment is those three objects.
  What it holds is the part that cannot be checked by looking at a picture: the cache key is
  pinned to a sha256 vector (a shifted key orphans every image ever generated), `cached` is
  asserted on both the hit and the hit-after-miss race that §7.3 refunds on, the daily counter is
  asserted **not** to move on a hit, and `steps` is pinned at 4 (spec §18 — the one edit here that
  costs money without failing anything).
- **Manual gates** (per SRC build-order discipline): dead-Worker error path;
  `MAX_IMAGES_PER_DAY=1` cap path; cache-hit path (same picks twice → second reveal instant,
  counter unchanged); phone PWA install; RU full game (declined texts read grammatically); RTL
  sanity for `he`.
  *The two-tab lobby test and the 3-tab full game are **no longer manual** (Gate 2, resolved
  2026-08-13): `index.test.ts` and `game.socket.test.ts` drive real Socket.IO clients against a
  real server, so both run in CI on every build. A manual run needed a stub client no task
  created, and would have been performed once; the automated one regression-guards the same
  behaviour permanently. Checks that genuinely need eyes — combobox layout, timer-bar
  animation, phone install — remain manual at Gate 3 and later.*
- **Acceptance** (Phase 8): SRC spec §19 checklist adapted to combobox + URL images, run on
  real Android + iOS phones.

## 14. Design decision log

| # | Decision | Why |
|---|---|---|
| DD-1 | Wire format is option **ids**, texts resolved server-side | Server-authoritative validation (FM-ANS-2); reveal/gallery stay wire-compatible with SRC screens; ids are language-neutral so the room language can differ from UI language |
| DD-2 | Client renders pools from the shared package instead of receiving options over the socket | Zero protocol growth; client+server deploy as one unit so versions cannot skew; shuffle stays client-local |
| DD-3 | Slot 3 out of the image prompt | Cache effectiveness: 9⁴–12⁴ combos instead of ×25 more; aligns with ONE-10's four visual slots |
| DD-4 | One English prompt fragment per option concept, shared by all 15 languages | One R2 cache for the whole world; adding a language costs translations only (FM-POOL-2) |
| DD-5 | Worker-served `/i/<hash>` URLs instead of base64 or public R2 bucket | MUL-2 socket-size mandate; CORS + immutable caching control; unguessable content-hash keys need no auth |
| DD-6 | Cache-exists check + reservation refund instead of reserve-always | Cache hits must not consume the daily cap (FM-TIER-1) while keeping SRC's no-overshoot guarantee |
| DD-7 | Combobox = tap-card radio list, no dropdown, no search | Phone-first tap targets; typing anywhere would reintroduce a free-text affordance |
| DD-8 | Filter/translate stack deleted rather than disabled | Dead code invites re-enabling half of it; FM-CPL-4 guards the future instead |
| DD-9 | Lottie recording engine dropped, `wobbleEngine` field removed from protocol. *(2026-10-05, B-12: the monkey that engine drew is back, inside the one recorder — no engine choice, no field, no Lottie library; DD-9 stands.)* | ARC-3 locks the stack (no Lottie); removing the field is the honest protocol |
| DD-10 | ~~Premium as cap-bypass on the existing free path~~ Retired 2026-09-16 by D-6/D-7 — no premium tier; nothing was built | — |
| DD-11 | Pre-generate the whole 10⁴ library into R2 with the game's own `buildPrompt` (§10.1) | Player count decoupled from the Workers AI daily budget for ≈ $21 once (measured 2026-10-02; estimated ≈ $10); keys match because the same function makes them; free egress means no per-view cost |
| DD-12 | Support rails as deployer env vars rendered by a client screen, no payment code (§10.2) | Chargeback-free rails only (D-6) — since 2026-10-17 plus two optional card-based links, Ko-fi and Buy Me a Coffee (D-6(a) as amended), Buy Me a Coffee blank on the official deployment since 2026-12-14 (B-40), Ko-fi kept with a minimum gift above the dispute fee (B-41), and since 2026-12-15 a PayPal payment link at a fixed US$20 (B-42); the official deployment and every self-hoster show their own addresses from one code path; nothing to secure server-side |
| DD-13 | Multi-language room (B-15): each client renders questions, options and stories in its player's language from option ids; the server keeps one language per room (§5, §8.1, §8.2, §9) | DD-1's ids already make a story language-free, so the server needs no per-player language and no new event, and a chain written in three languages is still one story; client and server ship as one build (DD-2), so they render a story identically |
| DD-14 | Funny Family landing page (`apps/funny-family-site`, Step 72): pre-rendered static pages, one per language at `/<code>/` (English at `/`, a browser in another of the 15 languages is sent on to its page), vanilla TypeScript built by Vite, served by the same Caddy at `HUB_HOST`; two designs — A, a trailer card that plays on click; B, a muted background loop — split 50/50 per tab, `?v=a`/`?v=b` forces one | One screen needs no framework or server: ~5 kB of script, every language indexable, nothing running on the 1 GB VM; the split lets the funnel (DD-15) choose the design by its clicks to Funny Multi, judged by a two-proportion z-test on `/stats/` once each design has 100 visits |
| DD-15 | Visit and funnel counts kept first-party by Funny Multi's server (`analytics.ts`): events with allowlisted labels only (variant, language, source, target, referrer class, phone or not), summed per UTC day into one JSON file in a volume, kept 400 days; the landing page posts through its own host, the game from its client (`funnel.ts`); `/stats/` (public, `noindex`) reads `GET /api/stats/summary`. No IP address, cookie or identifier is stored; nothing is sent from the Android app or under Do Not Track / Global Privacy Control. Step 79 (B-20): a visit (a landing-page or game view, nothing else) also adds one to its country's daily total, a tally kept apart from the labels; the server finds the country from the address in DB-IP's free country file (CC BY 4.0), which it downloads itself once a month into the volume and searches in memory (`geo.ts`), and keeps no address; `/stats/` draws the totals on a world map of its own (Natural Earth shapes, public domain) | Answers "does the landing page lead to plays and gifts" without a third-party tracker, a database or a consent banner; FM-CPL-2 says exactly this. The country tally answers "where do visitors come from" without sending an address to a lookup service or loading a map from a third party; apart from the labels, a country cannot single out the one visitor who came from it |
| DD-16 | Packs (Step 103, B-29, §4.4): a pack is a second set of the seven pools, 5 options per slot, its ids carrying the pack inside the slug (`who.chr26-reindeer`); a story's content is `base`, `slice` (the pack on when, why and the ending only) or `full` (the pack in every slot); a scene's four picture slots come from one source, the base pools or one pack; a pack ending also gets an **aftermath** picture — the place and the ending, no characters — from its own skeleton and a style suffix without the character anchors | An id inside the slug keeps the wire format and `OPTION_ID_PATTERN` unchanged and cannot collide with a base id; a slice that never touches a picture slot gives every free room the pack's words at no picture cost, its scene already in the library; an aftermath without characters cannot fail to match the scene, as a second picture of the same characters would, and costs 25 pictures per pack instead of 3,125 |
| DD-17 | Seat windows by phase (Step 132, B-29, §6, §8.4): an away player keeps a lobby seat 10 min and a game seat 65 s; Socket.IO keeps a saved connection 12 min, longer than both plus the minute of the `recovery:mark` every page gets; removing a player deletes their saved state, so a page back late gets a new connection and goes Home; Start removes anyone still away and bots fill the seats | A phone closes the game's connection while its owner is in a messenger sending the invite, which closed a lone host's room before anyone could open it (Step 127's finding); mid-game the others are waiting for that seat, so B14's 65 s stays; a recovery that outlasts the window has to be ended by the removal, or a late page would recover into a seat that is no longer its own |
| DD-18 | Deploy by drain and notice (B-27, owner decisions D2–D9 of 2026-12-09/10, §6, §8.4): before replacing the container, refuse new rooms and games' starts and wait up to 30 min until no game is under way or less than 10 min past its reveal (a paid room past its lobby counts until left), else deploy nothing; at shutdown tell every page; nothing kept on the device | Rooms are in-memory, so any deploy ended every game (Step 94's finding). A drain plus a notice is the cheapest fix: no persistence, no rejoin, no privacy change (B-25), and the worst case is a deploy postponed, not a game lost; snapshots or two containers side by side stay unbuilt until players still lose games |
