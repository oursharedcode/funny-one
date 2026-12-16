// SPDX-License-Identifier: AGPL-3.0-only

// T-3.2. The Home screen is the only place a room's *content* language is
// chosen, and the choice is unrecoverable — a room created in a language whose
// pools are not authored plays seven full rounds and throws at reveal. T-2.3
// closed that server-side by narrowing `isValidLanguage` to
// `AUTHORED_LANGUAGES`; the create-mode picker here is the client half of the
// same constraint, and it is what most of this suite is about.
//
// Assertions read rendered *text*, not translation keys: the real catalogue is
// initialised, so a screen referring to a key that does not exist renders the
// bare key and fails here. `catalogs.test.ts` checks en/ru agree with each
// other; this checks the screens agree with the catalogue.

import { afterEach, describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, within, act, cleanup } from '@testing-library/react';
import { AUTHORED_LANGUAGES, LANGUAGES } from '@funny/shared';
import type { SupportConfig } from '@funny/shared';
import { createSocketMock, setUrl } from '../testutils/socketMock';
import i18n from '../i18n';
import {
  __resetPackCodeForTest,
  capturePackCodeFromUrl,
  forgetPackCode,
  readPackCode,
  rememberPackCode,
} from '../packCode';
import { __resetProPackForTest } from '../proPack';

const NO_RAILS: SupportConfig = {
  payId: null,
  payIdName: null,
  sponsorsUrl: null,
  lightningAddress: null,
  kofiUrl: null,
  bmcUrl: null,
  paypalUrl: null,
  donateUrl: null,
};

const socketMock = createSocketMock();
vi.mock('../socket', () => ({ socket: socketMock }));

// Imported after the mock is registered.
const { default: HomeScreen } = await import('./HomeScreen');

function renderHome(onJoined = vi.fn(), onChristmas = vi.fn()) {
  render(<HomeScreen onJoined={onJoined} onChristmas={onChristmas} />);
  return { onJoined, onChristmas };
}

// By role, not placeholder: the nickname field is the only text input on this
// screen, and the placeholder is translated — so a language-switch test would
// otherwise have to know which language it is in.
function nicknameField(): HTMLElement {
  return screen.getByRole('textbox');
}

function typeNickname(value: string): void {
  fireEvent.change(nicknameField(), { target: { value } });
}

/** Language codes offered by a picker, read off its flag rows. */
function pickerCodes(label: string): string[] {
  const picker = screen.getByRole('group', { name: label });
  return within(picker)
    .getAllByRole('button')
    .map((b) => b.getAttribute('title'))
    .map((name) => LANGUAGES.find((l) => l.name === name)?.code ?? `unknown:${name}`);
}

/**
 * Pick a room content language on the create screen.
 *
 * In create mode this deliberately switches the *interface* too (SRC
 * behaviour): the host is choosing the language the game will be played in, so
 * they get to preview it. That makes it global i18next state, which is why the
 * reset below exists — see the note there.
 */
async function chooseContentLanguage(code: string): Promise<void> {
  // Picker rows are titled with the language's *native* name ("Русский
  // (Россия)"), so look it up rather than hard-coding it here.
  const name = LANGUAGES.find((l) => l.code === code)?.name;
  if (!name) throw new Error(`no such language: ${code}`);
  await act(async () => {
    fireEvent.click(screen.getByTitle(name));
  });
}

beforeEach(async () => {
  socketMock.reset();
  setUrl('');
  // i18next's active language is module-global and survives unmount, so a test
  // that switches to Russian leaves every later test asserting English strings
  // against a Russian screen. Six tests failed this way on the first run.
  await act(async () => {
    await i18n.changeLanguage('en');
  });
});

describe('mode selection', () => {
  it('opens in create mode when the URL carries no room', () => {
    renderHome();
    expect(screen.getByText('Create room')).toBeTruthy();
    expect(screen.queryByText('Join room')).toBeNull();
  });

  it('opens in join mode when the URL carries a room, showing the code', () => {
    setUrl('?room=abcd');
    renderHome();
    expect(screen.getByText('Join room')).toBeTruthy();
    // Upper-cased for display — room codes are a fixed uppercase alphabet.
    expect(screen.getByText('ABCD')).toBeTruthy();
  });
});

// Step 132 (B-29, D4 A): App sends a page whose seat is gone back here.
describe('a page back too late', () => {
  const AWAY = 'You were away too long — the room went on without you.';

  it('says the player was away too long, over the create screen', () => {
    render(<HomeScreen onJoined={vi.fn()} awayTooLong />);
    expect(screen.getByText(AWAY).getAttribute('role')).toBe('status');
    expect(screen.getByText('Create room')).toBeTruthy();
  });

  it('says nothing of the kind on an ordinary visit', () => {
    renderHome();
    expect(screen.queryByText(AWAY)).toBeNull();
  });
});

describe('content-language gating (T-2.3 server constraint)', () => {
  it('offers only authored languages as the room content language', () => {
    renderHome();
    expect(pickerCodes('Language')).toEqual([...AUTHORED_LANGUAGES]);
  });

  it('now offers every registry language on the create picker (T-6.3)', () => {
    renderHome();
    // `de` is a real registry entry with a flag and a UI catalogue slot.
    // Before T-6.3 authored its pool texts it was excluded from this picker
    // (SRC's picker would have offered it); now that AUTHORED_LANGUAGES
    // covers the full registry, content and interface language pickers
    // offer the same set.
    expect(LANGUAGES.some((l) => l.code === 'de')).toBe(true);
    expect(pickerCodes('Language')).toContain('de');
  });

  it('still offers all 23 registry languages as the joiner UI language', () => {
    // The mirror of the test above: the narrowing must not leak onto the
    // interface picker, where any language is legitimate (i18next falls back
    // to English for the 13 catalogues Phase 6 adds).
    setUrl('?room=abcd');
    renderHome();
    expect(pickerCodes('Tap to change the interface language')).toEqual(
      LANGUAGES.map((l) => l.code),
    );
  });

  it('sends the picked authored language on room:create', async () => {
    renderHome();
    await chooseContentLanguage('ru');

    // The host previews the room language: picking it switches the interface
    // too, so the create button is now Russian. Asserting that here is what
    // makes the click below meaningful rather than incidental.
    expect(screen.queryByText('Create room')).toBeNull();
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Создать комнату'));

    const [payload] = socketMock.onlyEmitOf('room:create').args;
    expect(payload).toMatchObject({ nickname: 'hostie', language: 'ru' });
  });
});

describe('room:create payload', () => {
  it('carries no wobbleEngine (T-1.6 removed it from the contract)', () => {
    renderHome();
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));

    const [payload] = socketMock.onlyEmitOf('room:create').args;
    expect(payload).not.toHaveProperty('wobbleEngine');
    expect(Object.keys(payload as object).sort()).toEqual([
      'language',
      'multiLanguage',
      'nickname',
    ]);
  });

  it('sends an ordinary room unless the host ticks the multi-language box (B-15)', () => {
    const { onJoined } = renderHome();
    expect(
      (screen.getByRole('checkbox', { name: /Multi-language room/ }) as HTMLInputElement).checked,
    ).toBe(false);
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));

    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({ multiLanguage: false });
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1' });
    expect(onJoined.mock.calls[0][0]).toMatchObject({
      language: 'en',
      multiLanguage: false,
      myLanguage: 'en',
    });
  });

  it("creates a multi-language room in which the host's own language is the flag picked here", async () => {
    const { onJoined } = renderHome();
    await chooseContentLanguage('fr');
    fireEvent.click(
      screen.getByRole('checkbox', { name: new RegExp(i18n.t('home.multiLanguage')) }),
    );
    typeNickname('hostie');
    fireEvent.click(screen.getByText(i18n.t('home.create')));

    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({
      language: 'fr',
      multiLanguage: true,
    });
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1' });
    expect(onJoined.mock.calls[0][0]).toMatchObject({
      language: 'fr',
      multiLanguage: true,
      myLanguage: 'fr',
    });
  });

  it('hands App a lobby state with no wobbleEngine and the created language', async () => {
    const { onJoined } = renderHome();
    await chooseContentLanguage('ru');
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Создать комнату'));

    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1' });

    expect(onJoined).toHaveBeenCalledTimes(1);
    const state = onJoined.mock.calls[0][0];
    expect(state).not.toHaveProperty('wobbleEngine');
    expect(state).toMatchObject({
      roomCode: 'WXYZ',
      socketId: 's1',
      // The creator is their own host.
      hostId: 's1',
      language: 'ru',
    });
    expect(state.players).toEqual([{ id: 's1', nickname: 'hostie', isBot: false }]);
  });

  it("hands App the room's pack as the ack says it, so the snow carries on (Step 133)", () => {
    const { onJoined } = renderHome();
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    const pack = { id: 'chr26', on: true, paid: false };
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1', pack });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ pack });
  });

  it("starts with no pack when an older server's ack has none: the lobby brings it", () => {
    const { onJoined } = renderHome();
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1' });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ pack: null });
  });

  it('trims the nickname before sending it', () => {
    renderHome();
    typeNickname('  hostie  ');
    fireEvent.click(screen.getByText('Create room'));
    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({ nickname: 'hostie' });
  });
});

describe("the device's language (Step 88)", () => {
  // The interface now starts in the device's language (i18n/uiLanguage.ts).
  // The reset above stands for an English phone; this stands for a Korean one.
  beforeEach(async () => {
    await act(async () => {
      await i18n.changeLanguage('ko');
    });
  });

  it('starts the create flag on it, and creates the room in it when the host taps none', () => {
    const { onJoined } = renderHome();
    const picker = screen.getByRole('group', { name: 'Language' });
    expect(within(picker).getByRole('button', { pressed: true }).getAttribute('title')).toBe(
      LANGUAGES.find((l) => l.code === 'ko')?.name,
    );
    typeNickname('hostie');
    fireEvent.click(screen.getByText(i18n.t('home.create')));

    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({ language: 'ko' });
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1' });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ language: 'ko', myLanguage: 'ko' });
  });

  it("lets a link's language win over it", async () => {
    setUrl('?lang=de');
    renderHome();
    await act(async () => {});
    expect(i18n.language).toBe('de');
    typeNickname('hostie');
    fireEvent.click(screen.getByText(i18n.t('home.create')));

    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({ language: 'de' });
  });

  it('is the own language of a joiner whose multi-language invite names none (B-15)', () => {
    setUrl('?room=abcd&multi=1');
    const { onJoined } = renderHome();
    typeNickname('joiner');
    fireEvent.click(screen.getByText(i18n.t('home.join')));
    socketMock.ackFor('room:join')({
      socketId: 's2',
      hostId: 's1',
      language: 'ru',
      multiLanguage: true,
      players: [{ id: 's1', nickname: 'hostie', isBot: false }],
    });

    expect(onJoined.mock.calls[0][0]).toMatchObject({ language: 'ru', myLanguage: 'ko' });
  });
});

describe('nickname bounds (server rejects outside 2–20)', () => {
  // Gate 2 found this the expensive way: a 2-character fixture nickname passed
  // every in-process test and failed on the wire, when the server's minimum
  // was 3. The button is the client-side half of `validateNickname`, and since
  // Step 120 (B-29, D3 A) both read NICKNAME_MIN = 2 from @funny/shared.
  it.each([
    ['', false],
    ['a', false],
    ['  a  ', false],
    ['ab', true],
    ['  ab  ', true],
    ['ゆい', true],
    ['王芳', true],
    ['민수', true],
    ['王', false],
    ['a'.repeat(20), true],
  ])('nickname %j enables create: %s', (value, enabled) => {
    renderHome();
    typeNickname(value);
    const button = screen.getByText('Create room') as HTMLButtonElement;
    expect(button.disabled).toBe(!enabled);
  });

  it.each([
    ['a', false],
    ['Li', true],
  ])('nickname %j enables join: %s', (value, enabled) => {
    setUrl('?room=abcd');
    renderHome();
    typeNickname(value);
    const button = screen.getByText('Join room') as HTMLButtonElement;
    expect(button.disabled).toBe(!enabled);
  });

  it('caps typed input at 20 characters in the field itself', () => {
    renderHome();
    expect(screen.getByPlaceholderText('Pick a nickname').getAttribute('maxLength')).toBe('20');
  });
});

describe('join flow', () => {
  beforeEach(() => {
    setUrl('?room=abcd');
  });

  it('joins with the URL room code and adopts the room language', () => {
    const { onJoined } = renderHome();
    typeNickname('joiner');
    fireEvent.click(screen.getByText('Join room'));

    expect(socketMock.onlyEmitOf('room:join').args[0]).toMatchObject({
      roomCode: 'ABCD',
      nickname: 'joiner',
    });

    socketMock.ackFor('room:join')({
      socketId: 's2',
      hostId: 's1',
      // The host's choice wins over anything this screen had selected.
      language: 'ru',
      multiLanguage: false,
      players: [{ id: 's1', nickname: 'hostie', isBot: false }],
    });

    expect(onJoined.mock.calls[0][0]).toMatchObject({
      roomCode: 'ABCD',
      language: 'ru',
      multiLanguage: false,
      // An ordinary room: this player plays in the room language too.
      myLanguage: 'ru',
    });
  });

  it("keeps the joiner's own language in a multi-language room (B-15)", async () => {
    setUrl('?room=abcd&lang=ru&multi=1');
    const { onJoined } = renderHome();
    // The link's language paints first; the joiner then taps their own flag.
    await act(async () => {});
    expect(i18n.language).toBe('ru');
    await act(async () => {
      fireEvent.click(screen.getByTitle('English (United Kingdom)'));
    });
    typeNickname('joiner');
    fireEvent.click(screen.getByText('Join room'));

    socketMock.ackFor('room:join')({
      socketId: 's2',
      hostId: 's1',
      language: 'ru',
      multiLanguage: true,
      players: [{ id: 's1', nickname: 'hostie', isBot: false }],
    });

    expect(onJoined.mock.calls[0][0]).toMatchObject({
      language: 'ru',
      multiLanguage: true,
      myLanguage: 'en',
    });
    // Not switched to the room language, as an ordinary room would be.
    expect(i18n.language).toBe('en');
  });

  it("takes the link's language as the joiner's own when they tap no flag (B-15)", async () => {
    setUrl('?room=abcd&lang=de&multi=1');
    const { onJoined } = renderHome();
    await act(async () => {});
    typeNickname('joiner');
    fireEvent.click(screen.getByText(i18n.t('home.join')));
    socketMock.ackFor('room:join')({
      socketId: 's2',
      hostId: 's1',
      language: 'de',
      multiLanguage: true,
      players: [{ id: 's1', nickname: 'hostie', isBot: false }],
    });

    expect(onJoined.mock.calls[0][0]).toMatchObject({ language: 'de', myLanguage: 'de' });
  });

  it('tells the invitee of a multi-language room to pick their language first (B-15)', () => {
    setUrl('?room=abcd&multi=1');
    renderHome();
    expect(screen.getByText('Multi-language room')).toBeTruthy();
    expect(
      screen.getByText('Each player plays in the language picked with the flags above.'),
    ).toBeTruthy();
  });

  it('says nothing about languages to the invitee of an ordinary room', () => {
    renderHome();
    expect(screen.queryByText('Multi-language room')).toBeNull();
  });

  it('offers the escape hatch rather than a raw error when the room is gone', () => {
    renderHome();
    typeNickname('joiner');
    fireEvent.click(screen.getByText('Join room'));
    socketMock.ackFor('room:join')({ error: { code: 'ROOM_NOT_FOUND', message: 'gone' } });

    expect(screen.getByText(/That room no longer exists/)).toBeTruthy();
    expect(screen.queryByText('Room not found')).toBeNull();
    expect(screen.getByText('Create a new room')).toBeTruthy();
  });

  it('shows other join errors translated by code', () => {
    renderHome();
    typeNickname('joiner');
    fireEvent.click(screen.getByText('Join room'));
    socketMock.ackFor('room:join')({ error: { code: 'ROOM_FULL', message: 'raw server text' } });

    expect(screen.getByText('Room is full')).toBeTruthy();
    expect(screen.queryByText('raw server text')).toBeNull();
  });

  it('leaves join mode for create mode via the escape hatch', () => {
    renderHome();
    typeNickname('joiner');
    fireEvent.click(screen.getByText('Join room'));
    socketMock.ackFor('room:join')({ error: { code: 'ROOM_NOT_FOUND', message: 'gone' } });
    fireEvent.click(screen.getByText('Create a new room'));

    expect(screen.getByText('Create room')).toBeTruthy();
    // The dead link is stripped, so a refresh does not return to it.
    expect(window.location.search).toBe('');
  });
});

describe('failures reported as an error event, not an ack', () => {
  // `room:create`'s ack has no error branch, so the rate limiter (T-2.2) emits
  // `error` instead — confirmed against the real server, where an unacceptable
  // `room:create` never acks at all. Without this the busy flag latches and the
  // button is dead until reload.
  it('re-enables Create after a rate-limit error', () => {
    renderHome();
    typeNickname('hostie');
    const button = screen.getByText('Create room') as HTMLButtonElement;

    fireEvent.click(button);
    expect(button.disabled).toBe(true);

    socketMock.fire('error', { code: 'RATE_LIMITED', message: 'Slow down a moment' });
    expect(button.disabled).toBe(false);
  });

  it('re-enables Join after an error event', () => {
    setUrl('?room=abcd');
    renderHome();
    typeNickname('joiner');
    const button = screen.getByText('Join room') as HTMLButtonElement;

    fireEvent.click(button);
    expect(button.disabled).toBe(true);

    socketMock.fire('error', { code: 'RATE_LIMITED', message: 'Slow down a moment' });
    expect(button.disabled).toBe(false);
  });

  it('leaves the toast to App rather than showing the message twice', () => {
    renderHome();
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    socketMock.fire('error', { code: 'RATE_LIMITED', message: 'Slow down a moment' });
    expect(screen.queryByText('Slow down a moment')).toBeNull();
  });
});

describe('support entry point (T-9.4)', () => {
  it('shows no ♥ when the deployer set no rail', () => {
    render(<HomeScreen onJoined={vi.fn()} support={NO_RAILS} />);
    expect(screen.queryByLabelText('Support Author')).toBeNull();
  });

  it('shows no ♥ when App has not fetched a config yet', () => {
    render(<HomeScreen onJoined={vi.fn()} />);
    expect(screen.queryByLabelText('Support Author')).toBeNull();
  });

  it('shows the ♥ once at least one rail is set, and opens the support screen', () => {
    const onOpenSupport = vi.fn();
    render(
      <HomeScreen
        onJoined={vi.fn()}
        support={{ ...NO_RAILS, donateUrl: 'https://example.com/give' }}
        onOpenSupport={onOpenSupport}
      />,
    );
    fireEvent.click(screen.getByLabelText('Support Author'));
    expect(onOpenSupport).toHaveBeenCalledTimes(1);
  });
});

describe('stats', () => {
  it('renders no counter while the stats ack goes unanswered', () => {
    renderHome();
    // T-5.3's real server does answer this ack; the mock here just hasn't,
    // which is what the rest of this file exercises deliberately.
    expect(socketMock.emitsOf('stats:get')).toHaveLength(1);
    expect(screen.queryByText(/Open rooms/)).toBeNull();
  });

  it('renders the counter once a stats payload arrives', () => {
    renderHome();
    socketMock.ackFor('stats:get')({
      openRooms: 4,
      imagesGeneratedToday: 2,
      imagesLimit: 50,
      liveGeneration: true,
    });
    expect(screen.getByText('Open rooms: 4')).toBeTruthy();
    expect(screen.getByText(/Up to 50 cartoons per day/)).toBeTruthy();
  });

  it('leaves the daily cap out on a library-only server, which has nothing to cap (B-13)', () => {
    renderHome();
    socketMock.ackFor('stats:get')({
      openRooms: 4,
      imagesGeneratedToday: 0,
      imagesLimit: 50,
      liveGeneration: false,
    });
    expect(screen.getByText('Open rooms: 4')).toBeTruthy();
    expect(screen.queryByText(/cartoons per day/)).toBeNull();
  });

  it('brings the daily cap back when a live update reports generation switched on', () => {
    renderHome();
    socketMock.ackFor('stats:get')({
      openRooms: 4,
      imagesGeneratedToday: 0,
      imagesLimit: 50,
      liveGeneration: false,
    });
    socketMock.fire('stats:update', {
      openRooms: 4,
      imagesGeneratedToday: 0,
      imagesLimit: 50,
      liveGeneration: true,
    });
    expect(screen.getByText(/Up to 50 cartoons per day/)).toBeTruthy();
  });

  it('does not ask for stats in join mode', () => {
    setUrl('?room=abcd');
    renderHome();
    expect(socketMock.emitsOf('stats:get')).toHaveLength(0);
  });
});

describe('the paid code (Step 122)', () => {
  const CODE = 'XMAS26-K7QM-3FPA';

  function resetCode(): void {
    forgetPackCode();
    __resetPackCodeForTest();
    sessionStorage.clear();
  }

  beforeEach(() => {
    resetCode();
    // A December day, whatever day the suite runs on: the paid part lasts
    // until noon UTC on 2 August 2027.
    vi.useFakeTimers({ now: Date.parse('2026-12-20T09:00:00Z'), toFake: ['Date'] });
  });
  afterEach(() => {
    vi.useRealTimers();
    resetCode();
  });

  it('shows the code this phone keeps with its last day, and sends it with room:create', () => {
    rememberPackCode(CODE);
    const { onJoined } = renderHome();
    const line = screen.getByText(
      (_, el) => el?.tagName === 'P' && /Christmas pack/.test(el.textContent ?? ''),
    );
    expect(line.textContent).toBe(`🔔 Your Christmas pack: ${CODE}`);
    // The code never breaks across lines.
    expect(screen.getByText(CODE).className).toContain('whitespace-nowrap');
    expect(
      screen.getByText(
        'Every room you create on this phone plays all the Christmas stories, until 1 August 2027.',
      ),
    ).toBeTruthy();

    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({
      nickname: 'hostie',
      code: CODE,
    });
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1' });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ roomCode: 'WXYZ', codeError: null });
  });

  it("hands the lobby a refused code's reason with the room", () => {
    rememberPackCode(CODE);
    const { onJoined } = renderHome();
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    const codeError = { code: 'CODE_BLOCKED', message: 'blocked' };
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1', codeError });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ roomCode: 'WXYZ', codeError });
  });

  it('welcomes a gift link once the code is on the phone (Step 134)', () => {
    setUrl(`?code=${CODE}&gift=1`);
    capturePackCodeFromUrl();
    renderHome();
    expect(document.querySelector('[data-gift="new"]')?.textContent).toBe(
      '🎁 A Christmas gift: all the Christmas stories, in every game, until 1 August 2027.',
    );
    expect(screen.getByText(CODE)).toBeTruthy();
  });

  it('says a gift was not used on a phone that has a pack (Step 134)', () => {
    rememberPackCode('XMAS26-AAAA-BBBB');
    setUrl(`?code=${CODE}&gift=1`);
    capturePackCodeFromUrl();
    renderHome();
    expect(document.querySelector('[data-gift="kept"]')?.textContent).toBe(i18n.t('home.giftKept'));
    expect(screen.getByText('XMAS26-AAAA-BBBB')).toBeTruthy();
  });

  it('links the pack card to giving it, only while that pack is on sale (Step 134)', () => {
    rememberPackCode(CODE);
    const open = vi.fn();
    const { rerender } = render(<HomeScreen onJoined={vi.fn()} />);
    expect(document.querySelector('[data-home-gift]')).toBeNull();
    rerender(<HomeScreen onJoined={vi.fn()} gift={{ pack: 'chr26', open }} />);
    fireEvent.click(document.querySelector('[data-home-gift]')!);
    expect(open).toHaveBeenCalledOnce();
  });

  it('forgets the code on Remove, and creates the next room without it', () => {
    rememberPackCode(CODE);
    renderHome();
    fireEvent.click(screen.getByText('Remove'));
    expect(screen.queryByText(/Your Christmas pack/)).toBeNull();
    expect(readPackCode()).toBeNull();

    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    expect(socketMock.onlyEmitOf('room:create').args[0]).not.toHaveProperty('code');
  });

  it('says the edition has ended once the paid part is over, sends nothing, and still removes', () => {
    vi.setSystemTime(Date.parse('2027-08-02T12:00:00Z'));
    rememberPackCode(CODE);
    renderHome();
    expect(
      screen.getByText('Your Christmas 2026 edition has ended. Thank you for playing!'),
    ).toBeTruthy();
    expect(screen.queryByText(/Your Christmas pack/)).toBeNull();

    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    expect(socketMock.onlyEmitOf('room:create').args[0]).not.toHaveProperty('code');
    fireEvent.click(screen.getByText('Remove'));
    expect(screen.queryByText(/edition has ended/)).toBeNull();
  });

  it("writes the last day the way the interface's language does", async () => {
    rememberPackCode(CODE);
    renderHome();
    await chooseContentLanguage('de');
    expect(screen.getByText(/1\. August 2027/)).toBeTruthy();
  });

  it('falls back to the nearest date the browser has, as Chrome has none in Yoruba or Cantonese', async () => {
    // Node knows both languages; Chrome skips them in a list, as this does.
    const Real = Intl.DateTimeFormat;
    class ChromeLike extends Real {
      constructor(locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
        super(
          [locales ?? []].flat().filter((l) => !/^(yo|yue)-/.test(l)),
          options,
        );
      }
    }
    Intl.DateTimeFormat = ChromeLike as unknown as typeof Intl.DateTimeFormat;
    try {
      rememberPackCode(CODE);
      renderHome();
      await chooseContentLanguage('yo');
      expect(screen.getByText(/di 1 August 2027\.$/)).toBeTruthy();
      await chooseContentLanguage('yue');
      expect(screen.getByText(/直到 2027年8月1日為止/)).toBeTruthy();
    } finally {
      Intl.DateTimeFormat = Real;
    }
  });

  it("says so when the page's link carried something that is not a code", () => {
    setUrl('?code=XMAS26-K7QM');
    capturePackCodeFromUrl();
    renderHome();
    expect(
      screen.getByText("That Christmas code isn't right. Check it and try again."),
    ).toBeTruthy();
    expect(screen.queryByText('Remove')).toBeNull();
  });

  it('shows and sends nothing in the Android app, whatever Chrome keeps', () => {
    rememberPackCode(CODE);
    setUrl('?shell=android');
    renderHome();
    expect(screen.queryByText(/Your Christmas pack/)).toBeNull();
    typeNickname('hostie');
    fireEvent.click(screen.getByText('Create room'));
    expect(socketMock.onlyEmitOf('room:create').args[0]).not.toHaveProperty('code');
  });
});

describe('the Christmas dressing (B-29, 2026-11-26)', () => {
  const LINE = '🔔 One Christmas story in every new room';
  const PEEK = 'Christmas pack — free!';
  const at = (iso: string): void => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(iso));
  };
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('dresses the create screen while a new room gets the free pack', () => {
    at('2026-12-01T10:00:00Z');
    const { onChristmas } = renderHome();
    expect(screen.getByText(LINE)).toBeTruthy();
    expect(screen.getByRole('button', { name: PEEK })).toBeTruthy();
    // The reindeer holds up a bell in each hoof.
    expect(screen.getAllByTestId('peek-bell')).toHaveLength(2);
    expect(screen.getByTestId('christmas-lights')).toBeTruthy();
    // App draws the snow, behind every screen (Step 133): Home tells it when.
    expect(onChristmas).toHaveBeenLastCalledWith(true);
  });

  it('follows the picked language: none for a language outside the pack', async () => {
    at('2026-12-01T10:00:00Z');
    const { onChristmas } = renderHome();
    await chooseContentLanguage('ru');
    expect(screen.getByText('🔔 В каждой новой комнате — одна новогодняя история')).toBeTruthy();
    expect(onChristmas).toHaveBeenLastCalledWith(true);
    await chooseContentLanguage('ar');
    expect(onChristmas).toHaveBeenLastCalledWith(false);
    expect(screen.queryByTestId('christmas-lights')).toBeNull();
    expect(screen.queryByText(/🔔/)).toBeNull();
  });

  // Step 155 (B-29 #13): App tells Home when today is a free day.
  it('says on a free day that the whole pack is free today', async () => {
    at('2026-12-25T10:00:00Z');
    render(<HomeScreen onJoined={vi.fn()} freeDay />);
    expect(
      screen.getByText('🎁 A holiday gift: the whole Christmas pack is free today'),
    ).toBeTruthy();
    expect(screen.queryByText(LINE)).toBeNull();
    expect(screen.getByRole('button', { name: PEEK })).toBeTruthy();
    await chooseContentLanguage('ru');
    expect(
      screen.getByText('🎁 Праздничный подарок: сегодня весь новогодний набор бесплатно'),
    ).toBeTruthy();
  });

  it('is gone once the free part has ended', () => {
    at('2027-07-03T00:00:00Z');
    const { onChristmas } = renderHome();
    expect(screen.queryByText(LINE)).toBeNull();
    expect(onChristmas).toHaveBeenCalledWith(false);
    expect(onChristmas).not.toHaveBeenCalledWith(true);
  });

  it('stays off the join screen', () => {
    at('2026-12-01T10:00:00Z');
    setUrl('?room=abcd');
    const { onChristmas } = renderHome();
    expect(screen.queryByText(LINE)).toBeNull();
    expect(screen.queryByTestId('christmas-lights')).toBeNull();
    expect(onChristmas).not.toHaveBeenCalledWith(true);
  });

  it('rings the sleigh bells when the reindeer is tapped, and again from the start', () => {
    at('2026-12-01T10:00:00Z');
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    renderHome();
    const deer = screen.getByRole('button', { name: PEEK });
    fireEvent.click(deer);
    expect(play).toHaveBeenCalledTimes(1);
    const bells = play.mock.contexts[0] as HTMLAudioElement;
    expect(bells.src).toContain('sounds/sleigh-bells.mp3');
    expect(bells.volume).toBe(0.5);
    fireEvent.click(deer);
    expect(play).toHaveBeenCalledTimes(2);
    expect(play.mock.contexts[1]).toBe(bells);
  });

  it('carries on quietly when the browser will not sound', () => {
    at('2026-12-01T10:00:00Z');
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() =>
      Promise.reject(new DOMException('no', 'NotAllowedError')),
    );
    renderHome();
    expect(() => fireEvent.click(screen.getByRole('button', { name: PEEK }))).not.toThrow();
  });
});

// B-43 (Step 157, owner request 2026-12-16): the bells of a paid phone, and the
// reindeer or Santa on a paid room's join screen.
describe('the paid Christmas bells (B-43)', () => {
  const CODE = 'XMAS26-K7QM-3FPA';
  const PAID_LINE = '🔔 Every story in your rooms is a Christmas story';
  const ROOM_LINE = '🔔 Every story in this game is a Christmas story';

  function playing(): ReturnType<typeof vi.spyOn> {
    return vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  }
  /** A touch screen's coarse pointer, or a mouse's fine one. */
  function pointer(coarse: boolean): void {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: coarse && query === '(pointer: coarse)',
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );
  }
  const sitter = (): string | null =>
    document.querySelector('[data-sitter]')?.getAttribute('data-sitter') ?? null;
  /**
   * The figure's button — Home's reindeer, or the join screen's sitter — and
   * its bubble's words. (Not `getByRole`: naming every button on a dressed
   * Home takes seconds when the suite runs in full.)
   */
  function figure(words: string): HTMLButtonElement {
    const button =
      document.querySelector<HTMLButtonElement>('[data-sitter] > button') ??
      document.querySelector('.xmas-peek')?.closest('button');
    expect(button?.querySelector('bdi')?.textContent).toBe(words);
    return button!;
  }

  beforeEach(() => {
    forgetPackCode();
    __resetPackCodeForTest();
    // A December day, and timers the test moves itself.
    vi.useFakeTimers({
      now: Date.parse('2026-12-20T09:00:00Z'),
      toFake: ['Date', 'setTimeout', 'clearTimeout'],
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    forgetPackCode();
    __resetPackCodeForTest();
  });

  it('asks a mouse to click the reindeer on a paid phone, and says every story is a Christmas one', () => {
    rememberPackCode(CODE);
    const play = playing();
    renderHome();
    expect(screen.getByText(PAID_LINE)).toBeTruthy();
    expect(screen.queryByText('🔔 One Christmas story in every new room')).toBeNull();
    // The bubble's words are the button's name.
    expect(screen.getByRole('button', { name: 'Click me' })).toBe(figure('Click me'));

    fireEvent.click(figure('Click me'));
    expect(play).toHaveBeenCalledOnce();
    const bells = play.mock.contexts[0] as HTMLAudioElement;
    expect(bells.src).toContain('sounds/sleigh-bells.mp3');
    figure('Jingle!!!');

    // The label comes back when the bells stop.
    act(() => {
      bells.dispatchEvent(new Event('ended'));
      vi.advanceTimersByTime(0);
    });
    figure('Click me');
  });

  it('asks a touch screen to press it, in the picked language', async () => {
    rememberPackCode(CODE);
    pointer(true);
    renderHome();
    figure('Press me');
    await chooseContentLanguage('ru');
    expect(screen.getByText('🔔 В твоих комнатах каждая история — новогодняя')).toBeTruthy();
    const deer = figure('Нажми меня');
    playing();
    fireEvent.click(deer);
    figure('Дзынь!!!');
  });

  it('says "Jingle!!!" for a moment when the browser will not sound', async () => {
    rememberPackCode(CODE);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() =>
      Promise.reject(new DOMException('no', 'NotAllowedError')),
    );
    renderHome();
    fireEvent.click(figure('Click me'));
    await act(async () => {
      await Promise.resolve();
    });
    figure('Jingle!!!');
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    figure('Click me');
  });

  it('gives the label back after 8 s if the bells never say they ended', () => {
    rememberPackCode(CODE);
    playing();
    renderHome();
    fireEvent.click(figure('Click me'));
    act(() => {
      vi.advanceTimersByTime(7999);
    });
    figure('Jingle!!!');
    act(() => {
      vi.advanceTimersByTime(1);
    });
    figure('Click me');
  });

  it('keeps "Jingle!!!" while bells that loaded slowly ring on', () => {
    rememberPackCode(CODE);
    const play = playing();
    renderHome();
    fireEvent.click(figure('Click me'));
    const bells = play.mock.contexts[0] as HTMLAudioElement;
    // They start 6 s after the tap, and last 5 s.
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    Object.defineProperty(bells, 'duration', { value: 5, configurable: true });
    Object.defineProperty(bells, 'currentTime', { value: 0, configurable: true, writable: true });
    act(() => {
      bells.dispatchEvent(new Event('playing'));
      vi.advanceTimersByTime(4000);
    });
    // 10 s after the tap: past the 8 s, still ringing.
    figure('Jingle!!!');
    // No end heard: the word goes 1 s after it was due.
    act(() => {
      vi.advanceTimersByTime(1999);
    });
    figure('Jingle!!!');
    act(() => {
      vi.advanceTimersByTime(1);
    });
    figure('Click me');
  });

  it("seats the reindeer on a paid room's join screen, with its bubble and bells", () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.2);
    const play = playing();
    setUrl('?room=abcd&lang=en&xmas=1');
    renderHome();
    expect(sitter()).toBe('reindeer');
    expect(screen.getByText(ROOM_LINE)).toBeTruthy();
    const imgs = [...document.querySelectorAll('[data-sitter] img')].map((i) =>
      i.getAttribute('src'),
    );
    expect(imgs.every((src) => src?.includes('reindeer/'))).toBe(true);
    // Each raised hoof holds a bell.
    expect(document.querySelectorAll('[data-sitter] [data-testid="peek-bell"]')).toHaveLength(2);

    fireEvent.click(figure('Click me'));
    expect(play).toHaveBeenCalledOnce();
    figure('Jingle!!!');
    // The join form is still there, under the line.
    expect(screen.getByText('Join room')).toBeTruthy();
  });

  it('seats Santa there the other half of the time', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.7);
    setUrl('?room=abcd&lang=en&xmas=1');
    renderHome();
    expect(sitter()).toBe('santa');
    const imgs = [...document.querySelectorAll('[data-sitter] img')].map((i) =>
      i.getAttribute('src'),
    );
    expect(imgs).toHaveLength(6);
    expect(imgs.every((src) => src?.includes('santa/'))).toBe(true);
  });

  it('seats no one without the mark, once the codes have stopped, or on the create screen', () => {
    setUrl('?room=abcd&lang=en');
    renderHome();
    expect(sitter()).toBeNull();
    cleanup();

    setUrl('?xmas=1');
    renderHome();
    expect(sitter()).toBeNull();
    cleanup();

    vi.setSystemTime(Date.parse('2027-08-02T12:00:00Z'));
    setUrl('?room=abcd&lang=en&xmas=1');
    renderHome();
    expect(sitter()).toBeNull();
    expect(screen.queryByText(ROOM_LINE)).toBeNull();
  });
});

describe('a professional pack’s link (B-33)', () => {
  const CODE = 'XMAS26-K7QM-3FPA';

  beforeEach(() => {
    __resetProPackForTest();
    forgetPackCode();
    __resetPackCodeForTest();
    vi.useFakeTimers({ now: Date.parse('2026-12-20T09:00:00Z'), toFake: ['Date'] });
  });
  afterEach(() => {
    vi.useRealTimers();
    __resetProPackForTest();
    forgetPackCode();
    __resetPackCodeForTest();
  });

  /** The pack's word under the title (B-35), or null for none. */
  function tag(): string | null {
    const word = screen.getByRole('heading', { level: 1 }).querySelector('[data-pro-pack]');
    return word ? `${(word as HTMLElement).dataset.proPack}: ${word.textContent}` : null;
  }

  it('puts the pack’s word under the title, keeps the link’s language and sends the pack with room:create, not the code', async () => {
    // B-36 (F4 A): the link's `&lang=` wins, as on a plain Home; until then a
    // pack link switched the screen to English.
    setUrl('?pack=dev&lang=ru');
    rememberPackCode(CODE);
    const { onJoined, onChristmas } = renderHome();
    await act(async () => {});
    expect(i18n.language).toBe('ru');
    expect(tag()).toBe('dev: AI SLOP');
    // B-35: the word, not the pack's name, says it on Home — English in a
    // Russian interface too (B-36 F5 A).
    expect(screen.queryByText('Dev Neuroslop Stories')).toBeNull();
    expect(screen.queryByText(CODE)).toBeNull();
    expect(onChristmas).toHaveBeenLastCalledWith(false);

    typeNickname('hostie');
    fireEvent.click(screen.getByText(i18n.t('home.create')));
    const [payload] = socketMock.onlyEmitOf('room:create').args;
    expect(payload).toMatchObject({ language: 'ru', pack: 'dev' });
    expect(payload).not.toHaveProperty('code');
    const pack = { id: 'dev', on: true, paid: false };
    socketMock.ackFor('room:create')({ roomCode: 'WXYZ', socketId: 's1', pack });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ language: 'ru', pack });
  });

  it('opens in the device’s language, not English (B-36)', async () => {
    await act(async () => {
      await i18n.changeLanguage('ko');
    });
    setUrl('?pack=gis');
    renderHome();
    await act(async () => {});
    expect(i18n.language).toBe('ko');
    expect(tag()).toBe('gis: SPATIAL');
    typeNickname('hostie');
    fireEvent.click(screen.getByText(i18n.t('home.create')));
    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({
      language: 'ko',
      pack: 'gis',
    });
  });

  it('keeps the pack on whatever language the host picks (B-36)', async () => {
    setUrl('?pack=gis');
    renderHome();
    expect(tag()).toBe('gis: SPATIAL');
    await chooseContentLanguage('de');
    expect(tag()).toBe('gis: SPATIAL');
    await chooseContentLanguage('ar');
    expect(tag()).toBe('gis: SPATIAL');
    typeNickname('hostie');
    fireEvent.click(screen.getByText(i18n.t('home.create')));
    expect(socketMock.onlyEmitOf('room:create').args[0]).toMatchObject({
      language: 'ar',
      pack: 'gis',
    });
  });

  // B-33b: App shows the pack's own background while Home says so.
  it('tells App the pack for its background, in every language', async () => {
    setUrl('?pack=gis');
    const onProPack = vi.fn();
    render(<HomeScreen onJoined={vi.fn()} onProPack={onProPack} />);
    expect(onProPack).toHaveBeenLastCalledWith('gis');
    await chooseContentLanguage('de');
    await chooseContentLanguage('he');
    expect(onProPack).toHaveBeenLastCalledWith('gis');
    expect(onProPack).not.toHaveBeenCalledWith(null);
  });

  it('tells App no pack on a plain join link or a plain Home', () => {
    setUrl('?room=ABCD&lang=en');
    const onProPack = vi.fn();
    const join = render(<HomeScreen onJoined={vi.fn()} onProPack={onProPack} />);
    expect(onProPack).toHaveBeenCalledWith(null);
    expect(onProPack).toHaveBeenCalledTimes(1);
    join.unmount();
    __resetProPackForTest();
    setUrl('');
    onProPack.mockClear();
    render(<HomeScreen onJoined={vi.fn()} onProPack={onProPack} />);
    expect(onProPack).toHaveBeenCalledWith(null);
    expect(onProPack).toHaveBeenCalledTimes(1);
  });

  it('ignores a link that names no professional pack', () => {
    setUrl('?pack=chr26');
    const first = render(<HomeScreen onJoined={vi.fn()} />);
    expect(document.querySelector('[data-pro-pack]')).toBeNull();
    first.unmount();
    __resetProPackForTest();
    setUrl('?room=ABCD&pack=chr26');
    renderHome();
    expect(document.querySelector('[data-pro-pack]')).toBeNull();
  });
});

// B-35 (owner request 2026-12-09): a pack room's invitation dresses the join
// screen as the room is dressed, and does nothing else.
describe('a professional pack room’s invitation (B-35)', () => {
  beforeEach(() => {
    __resetProPackForTest();
  });
  afterEach(() => {
    __resetProPackForTest();
  });

  function word(): string | null {
    const tag = screen.getByRole('heading', { level: 1 }).querySelector('[data-pro-pack]');
    return tag ? `${(tag as HTMLElement).dataset.proPack}: ${tag.textContent}` : null;
  }

  it('puts the pack’s word under the title of the join screen and tells App the pack', () => {
    setUrl('?room=ABCD&lang=en&pack=gis');
    const onProPack = vi.fn();
    render(<HomeScreen onJoined={vi.fn()} onProPack={onProPack} />);
    expect(screen.getByText('Join room')).toBeTruthy();
    expect(word()).toBe('gis: SPATIAL');
    expect(onProPack).toHaveBeenLastCalledWith('gis');
  });

  it('joins as any invitation does, and takes the pack from the room, not the link', () => {
    setUrl('?room=ABCD&lang=en&pack=dev');
    const { onJoined } = renderHome();
    typeNickname('guestie');
    fireEvent.click(screen.getByText('Join room'));
    expect(socketMock.onlyEmitOf('room:join').args[0]).toEqual({
      roomCode: 'ABCD',
      nickname: 'guestie',
    });
    // The host has switched the pack off since the invitation went out.
    const pack = { id: 'dev', on: false, paid: false };
    socketMock.ackFor('room:join')({
      socketId: 's2',
      hostId: 's1',
      language: 'en',
      multiLanguage: false,
      players: [],
      pack,
    });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ roomCode: 'ABCD', pack });
  });

  it("starts with no pack when an older server's join ack has none: the lobby brings it", () => {
    setUrl('?room=ABCD&lang=en&pack=dev');
    const { onJoined } = renderHome();
    typeNickname('guestie');
    fireEvent.click(screen.getByText('Join room'));
    socketMock.ackFor('room:join')({
      socketId: 's2',
      hostId: 's1',
      language: 'en',
      multiLanguage: false,
      players: [],
    });
    expect(onJoined.mock.calls[0][0]).toMatchObject({ pack: null });
  });

  it('makes none of the invitee’s own rooms the pack’s', () => {
    setUrl('?room=ABCD&lang=en&pack=dev');
    const onProPack = vi.fn();
    render(<HomeScreen onJoined={vi.fn()} onProPack={onProPack} />);
    typeNickname('guestie');
    fireEvent.click(screen.getByText('Join room'));
    socketMock.ackFor('room:join')({ error: { code: 'ROOM_NOT_FOUND', message: 'gone' } });
    fireEvent.click(screen.getByText('Create a new room'));

    expect(screen.getByText('Create room')).toBeTruthy();
    expect(word()).toBeNull();
    expect(onProPack).toHaveBeenLastCalledWith(null);
    fireEvent.click(screen.getByText('Create room'));
    expect(socketMock.onlyEmitOf('room:create').args[0]).not.toHaveProperty('pack');
  });
});
