// The party. Up to four mermaids find each other at home, and then they stay together from game to game: whoever invited the others opens the doors for everybody.
// Only one place knows about the connection, and it is this one. The games get their news through it.
import { me } from './frame.js';
import { SEATS, connect, newCode, cleanCode, looksRight, newToken } from './link.js';
import { h, btn, panel, first, maker } from './ui.js';
import { save } from './store.js';
import { Merfolk, playerLook, headView } from './rig.js';
import { go } from './boot.js';
import { parents } from './parents.js';
import * as audio from './audio.js';
import * as backup from './backup.js';
import * as pals from './online.js';
// Where a whole party can be. home is on the same page as the adventure.
const TOGETHER = ['play', 'escape', 'reef', 'two', 'merpal', 'tradewind'];
const KEEP = 'mermaid-friends',
  stored = {
    get: () => {
      try {
        const r = JSON.parse(sessionStorage.getItem(KEEP));
        return r && Date.now() - r.at < 3 * 3600e3 ? r : null;
      } catch {
        return null;
      }
    },
    set: (r) => {
      try {
        r ? sessionStorage.setItem(KEEP, JSON.stringify({ ...r, at: Date.now() })) : sessionStorage.removeItem(KEEP);
      } catch {
        /* she can still play */
      }
    },
  };
const PALS =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor"><circle cx="14" cy="13" r="6.500"/><path d="M2.500 33C2.500 25.500 7 21.500 14 21.500S25.500 25.500 25.500 33Z"/><circle cx="28.500" cy="14.500" r="5.200"/><path d="M24.500 21.800C32.500 20 37.500 25 37.500 32H28.200C28.200 27.500 27 24.200 24.500 21.800Z"/></g></svg>';
const YES =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.500 5.500L20 6.500" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  NO =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
  MIC = (off) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500" fill="currentColor"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/>${off ? '<path d="M4 3l16 18" stroke="#fff6f0" stroke-width="5"/><path d="M4 3l16 18" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/>' : ''}</svg>`;
export { PALS, MIC };
export const face = (look) => {
  const m = new Merfolk(playerLook(look), { mood: 'happy' });
  m.update(0);
  m.svg.setAttribute('viewBox', headView(look));
  m.svg.removeAttribute('class');
  return m.svg;
};

// g: what the game on this page does. place: where this is. show, resume, toast, dressed. playing(): is she free to open a menu?
// came(seat), left(seat, who), crew(), entered(), lost(for good?), leave(), far(): is she in somebody else's world?, door(place), and msg(from, m) for everything else.
export function party(g) {
  let link = null,
    room = null,
    view = null,
    back = null,
    turn = 0,
    quiet = null,
    blocked = false,
    lastCrew = '',
    gone = false;
  const slip = h('div', { id: 'knock', hidden: true });
  const others = () => (link ? link.crew.filter((c) => c.seat !== link.seat) : []),
    keep = () => stored.set(room && { ...room, known: link?.friends || room.known });
  function heardFrom(on, d) {
    if (on === 'knock' || on === 'unknock') {
      if (on === 'knock') audio.done();
      return knocks();
    }
    // Whoever comes in is told where everybody is.
    if (on === 'came') {
      keep();
      if (!d.again) audio.fanfare();
      link.to(d.seat, { t: 'at', place: g.place });
      g.came?.(d.seat);
      return;
    }
    if (on === 'left') {
      const c = link.crew.find((q) => q.seat === d.seat);
      g.left?.(d.seat, c, d);
      if (c && !d.again && !gone) g.toast(`${c.name} ${d.bye ? 'went home' : 'dropped out for a moment'}.`, 2600);
      return;
    }
    if (on === 'crew') greet();
    if (on === 'crew') {
      const now = JSON.stringify(d);
      if (now === lastCrew && view !== 'room') return g.crew?.();
      if (now === lastCrew) return;
      lastCrew = now;
      g.crew?.();
      return view === 'room' ? show() : undefined;
    }
    if (on === 'voice') {
      g.crew?.();
      return view === 'room' ? show() : undefined;
    }
    if (on === 'in') {
      keep();
      if (!quiet) audio.fanfare();
      if (view === 'look' || view === 'door') close();
      g.entered?.();
      return;
    }
    if (on === 'door') return quiet && !view ? undefined : door(d);
    if (on === 'blocked') {
      blocked = true;
      return view === 'look' ? looking() : undefined;
    }
    if (on === 'no' || on === 'full' || on === 'old') {
      const quietly = quiet && !view;
      stop(false);
      return quietly ? undefined : sorry(on);
    }
    if (on === 'lost' || on === 'bye') {
      if (gone) return;
      if (on === 'bye') stop(false);
      else quiet = true;
      g.crew?.();
      g.lost?.(on === 'bye');
      return;
    }
    if (on !== 'msg') return;
    const { from, m } = d;
    if (m.t === 'at' && !link.host) {
      if (TOGETHER.includes(m.place) && m.place !== g.place) {
        gone = true;
        keep();
        go(m.place === 'play' ? null : m.place);
      }
      return;
    }
    if (m.t === 'pal') {
      pals.meet(m).catch(() => {});
      if (link.host) share(m, from);
      return;
    }
    if (m.t === 'env' || m.t === 'want') return safely(from, m);
    if (m.t === 'door' && link.host)
      return g.door?.(
        String(m.place || 'plug'),
        link.crew.find((c) => c.seat === from),
      );
    g.msg?.(from, m);
  }
  // Copies of everybody's progress, scrambled (see backup.js). Everything goes past the host, who hands it on. Whoever has what somebody wants sends it back the same way.
  const share = (m, but) => {
    if (!link) return;
    if (!link.host) return link.send(m);
    for (const c of others()) if (c.seat !== but) link.to(c.seat, m);
  };
  function safely(from, m) {
    if (m.t === 'env') {
      if (backup.keep(m.e) && link.host) share(m, from);
      return;
    }
    if (typeof m.id !== 'string') return;
    for (const e of backup.kept(m.id).slice(0, 2)) {
      const x = { t: 'env', e: { id: e.id, at: e.at, z: e.z, d: e.d } };
      link.host ? link.to(from, x) : link.send(x);
    }
    if (link.host) share(m, from);
  }
  // Everybody in the party gets to know everybody else, so that next time a tap is enough (see online.js).
  let greeted = '';
  const greet = async () => {
    const who = others()
      .map((c) => c.id)
      .join();
    if (!who || who === greeted) return;
    greeted = who;
    const pub = await pals.myKey().catch(() => null);
    if (pub) setTimeout(() => share({ t: 'pal', pub, ...me() }), 800);
  };
  let copied = 0,
    went = '';
  setInterval(async () => {
    const who = link
      ? others()
          .map((c) => c.name)
          .join()
      : '';
    if (!who || document.hidden || performance.now() - copied < (who === went ? 90000 : 6000)) return;
    copied = performance.now();
    went = who;
    const e = await backup.copy(others().map((c) => c.name)).catch(() => null);
    if (e) share({ t: 'env', e });
  }, 2000);
  async function open(code, host, old = {}) {
    const n = ++turn;
    blocked = false;
    room = { code, host, token: old.token || newToken(), known: old.known || [] };
    keep();
    try {
      const l = await connect({
        code,
        host,
        me: me(),
        token: room.token,
        known: room.known,
        on: (e, d) => {
          if (n === turn && link) heardFrom(e, d);
        },
      });
      if (n !== turn) return l.close();
      link = l;
      g.crew?.();
      if (view === 'wait') show();
    } catch (e) {
      console.warn(e);
      if (n === turn) {
        stop(false);
        g.toast('This browser could not open a connection.', 5000);
        if (view) show();
      }
    }
  }
  function stop(bye = true) {
    turn++;
    g.stopped?.();
    link?.close(bye);
    link = null;
    room = null;
    quiet = null;
    stored.set(null);
    knocks();
    g.crew?.();
  }
  /* ---------- what she sees ---------- */
  // Somebody is at the door. A small slip at the top, so that the game can go on.
  function knocks() {
    const k = link?.host ? link.waiting[0] : null;
    slip.hidden = !k;
    slip.replaceChildren();
    if (!k) return;
    const b = (cls, label, svg, yes) =>
      h('button', {
        type: 'button',
        class: cls,
        'aria-label': label,
        title: label,
        html: svg,
        onclick: () => {
          link.admit(k.id, yes);
          knocks();
          if (view === 'room') show();
        },
      });
    slip.append(
      h('span', { class: 'face' }, face(k.look)),
      h('span', {}, h('b', {}, k.name), ' is knocking. Do you know them?'),
      b('yes', `Let ${k.name} in`, YES, true),
      b('no', `Keep ${k.name} out`, NO, false),
    );
  }
  const put = (v, ...k) => {
      view = v;
      g.show([panel('small', ...k)], { esc: close });
    },
    close = () => {
      const b = back;
      view = back = null;
      b ? b() : g.resume();
    },
    dots = () => h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
    bar = (...k) => h('div', { class: 'row mid' }, ...k);
  function show() {
    const known = pals.list();
    if (!link && !room)
      return put(
        'ask',
        h('h1', {}, 'Play together'),
        known.length
          ? h('div', { class: 'seats knows' }, known.slice(0, 8).map(friend))
          : h(
              'p',
              {},
              'Up to four of you, each on your own screen. You stay together from game to game, and the one who invites opens the doors.',
            ),
        h(
          'div',
          { class: 'ways' },
          first(
            btn(known.length ? 'Invite somebody new' : 'Invite friends', () => {
              quiet = null;
              open(newCode(), true);
              view = 'wait';
              show();
            }),
          ),
          btn('I have the secret words', () => words(), 'go soft'),
        ),
        h(
          'div',
          { class: 'row mid' },
          btn('Back', close, 'linkish'),
          btn(
            'For parents',
            () => {
              view = 'parents';
              parents((n, esc) => g.show([n], { esc }), show);
            },
            'linkish',
          ),
        ),
      );
    if (!link) return put('wait', h('h1', {}, 'Play together'), dots(), btn('Back', close, 'linkish'));
    if (!link.host && link.seat < 0) return looking();
    const crew = link.crew.length ? link.crew : [{ seat: 0, ...me() }],
      url = `${location.origin}/play/#${link.code}`,
      copy = btn('Copy the link', async () => {
        try {
          await navigator.clipboard.writeText(url);
          copy.textContent = 'Copied!';
        } catch {
          g.toast(url, 12000);
        }
      }),
      can = !!navigator.mediaDevices?.getUserMedia && crew.length > 1,
      on = link.mic === 'on';
    const mic =
      can &&
      h('button', {
        type: 'button',
        class: `go soft pict${on ? ' micon' : ''}`,
        html: `${MIC(!on)}<span>${on ? 'Mute' : 'Talk'}</span>`,
        onclick: async () => {
          audio.wake();
          if (on) return link.mute();
          try {
            await link.talk();
          } catch (e) {
            g.toast(e?.name === 'NotAllowedError' ? 'The browser said no to the microphone.' : 'No microphone was found.', 5000);
          }
        },
      });
    put(
      'room',
      h('h1', {}, 'Play together'),
      h(
        'div',
        { class: 'seats' },
        Array.from({ length: SEATS }, (_, i) => {
          const c = crew[i],
            f = !c && link.host && known.filter((q) => q.on && q.st !== 2 && !crew.some((x) => x.name === q.name))[i - crew.length];
          if (f) return friend(f);
          return h('figure', { class: c ? '' : 'empty' }, h('span', {}, c ? face(c.look) : '+'), h('figcaption', {}, c ? c.name : ''));
        }),
      ),
      ...(link.host
        ? [
            h('p', {}, 'Send this link to somebody you know, or read them the secret words. You decide who comes in.'),
            h('p', { class: 'code1' }, link.code),
          ]
        : []),
      bar(...(link.host ? [first(copy)] : []), mic || null, btn('Back', close, 'go soft')),
      btn(
        link.host ? 'Stop playing together' : 'Leave',
        () => {
          const was = !link.host && g.far?.();
          stop(true);
          if (was) {
            view = back = null;
            g.leave();
          } else show();
        },
        'linkish',
      ),
    );
  }
  // Somebody she has played with before. In color, she is there now, and one tap calls her. asked: waiting for her answer.
  const asked = new Map();
  function friend(f) {
    const wait = asked.get(f.pub) > Date.now(),
      can = f.on && f.st !== 2 && !wait;
    return h(
      'figure',
      { class: `${f.on ? (f.st === 2 ? 'busy' : 'here') : 'away'}${wait ? ' asked' : ''}` },
      h(
        'button',
        {
          type: 'button',
          disabled: !can,
          'aria-label': f.on ? (f.st === 2 ? `${f.name} is busy` : `Call ${f.name}`) : `${f.name} is not here`,
          onclick: () => {
            audio.wake();
            audio.pluck();
            call(f);
          },
        },
        face(f.look),
      ),
      h('figcaption', {}, f.name),
    );
  }
  async function call(f) {
    asked.set(f.pub, Date.now() + 45000);
    setTimeout(() => view && show(), 45100);
    if (f.st === 1 && !link) {
      pals.ask(f.pub);
      return show();
    }
    if (!link) {
      quiet = null;
      view = 'wait';
      await open(newCode(), true);
    }
    if (!link?.host) return;
    link.expect(pals.invite(f.pub, link.code));
    if (view) show();
  }
  let seen1 = '';
  pals.onChange(() => {
    const now = JSON.stringify(pals.list().map((f) => [f.pub, f.name, f.look, f.on, f.st]));
    if (now === seen1) return;
    seen1 = now;
    if (view === 'ask' || view === 'room') show();
  });
  pals.onNo((pub, name) => {
    if (!asked.delete(pub)) return;
    g.toast(`${name} can't come right now.`, 3000);
    if (view === 'ask' || view === 'room') show();
  });
  pals.setStatus(() => (!link || link.crew.length < 2 ? 0 : link.host && link.crew.length < SEATS ? 1 : 2));
  // Somebody called, and she said yes. In the cove she can go straight away. From anywhere else the page is loaded again first.
  pals.onAnswer((kind, pub, m) => {
    if (kind === 'ask') {
      if (link?.host) link.expect(pals.invite(pub, link.code));
      return;
    }
    if (link) stop(true);
    if (g.place !== 'play' || button.hidden || button.offsetParent === null) return pals.leaveFor(m);
    accept(m.code, m.pass);
  });
  const accept = (code, pass) => {
    quiet = null;
    back = null;
    open(code, false, { token: pass });
    looking();
  };
  function words(start = '', wrong = '') {
    const inp = h('input', {
        type: 'text',
        class: 'namebox',
        value: start,
        placeholder: 'purple-otter-pancake-47',
        'aria-label': 'The secret words',
        autocomplete: 'off',
        autocapitalize: 'off',
        spellcheck: 'false',
      }),
      knock = () => {
        const c = cleanCode(inp.value);
        if (!looksRight(c)) return words(inp.value, 'It should be three words and then a number, like purple-otter-pancake-47.');
        join(c);
      };
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') knock();
      e.stopPropagation();
    };
    put(
      'words',
      h('h1', {}, 'The secret words'),
      h('p', {}, 'Your friend can see them on their screen.'),
      inp,
      wrong ? h('p', { class: 'wrong1' }, wrong) : null,
      h(
        'div',
        { class: 'row mid', style: 'margin-top:16px' },
        btn('Knock', knock),
        btn(
          'Back',
          () => {
            view = null;
            show();
          },
          'go soft',
        ),
      ),
    );
    inp.focus();
  }
  const quit = () => {
    stop(false);
    show();
  };
  function looking() {
    put(
      'look',
      h('h1', {}, 'Looking for your friend'),
      h('p', { class: 'code1' }, room.code),
      dots(),
      blocked
        ? h(
            'p',
            { class: 'wrong1' },
            'You found each other, but your networks will not let you connect. This happens on some school and phone networks. Home Wi-Fi usually works.',
          )
        : null,
      bar(btn('Stop', quit, 'linkish')),
    );
  }
  function door(d) {
    put(
      'door',
      h('h1', {}, 'Knock, knock!'),
      h('div', { class: 'seats' }, h('figure', {}, h('span', {}, face(d.look)), h('figcaption', {}, d.name))),
      h('p', {}, `${d.name} has to let you in.`),
      dots(),
      bar(btn('Stop', quit, 'linkish')),
    );
  }
  const sorry = (why) =>
    put(
      'sorry',
      h('h1', {}, { no: 'Not this time', full: 'It is full', old: 'One of you has an older game' }[why]),
      h(
        'p',
        {},
        {
          no: 'They did not let you in. Check that you have the right words.',
          full: 'There are already four of them.',
          old: 'Both of you: load the page again, and then try once more.',
        }[why],
      ),
      bar(first(btn('Back', close))),
    );
  function join(code) {
    quiet = null;
    open(code, false);
    looking();
  }
  // Her friends need a name to call her by.
  const named = (then) =>
    save.name
      ? then()
      : g.show(
          maker({
            heading: 'My mermaid',
            needName: true,
            done: () => {
              g.dressed();
              then();
            },
            back: close,
          }),
          { esc: close },
        );
  const button = h('button', {
    class: 'edgebtn pals',
    type: 'button',
    'aria-label': 'Play together',
    title: 'Play together',
    html: PALS,
    onclick: () => {
      audio.wake();
      if (g.playing()) menu(null);
    },
  });
  function menu(b) {
    back = b;
    named(show);
  }
  // However an outfit got changed, everybody hears about it within a second. And now and then the host simply says it all again.
  let told = '',
    said = 0;
  setInterval(() => {
    if (!link) {
      told = '';
      return;
    }
    const now = JSON.stringify(me());
    if (now !== told) {
      told = now;
      link.look(me());
    } else if (link.host && ++said % 5 === 0) link.tellAll();
  }, 1000);
  addEventListener('pagehide', () => {
    if (link) keep();
  });
  return {
    // Whatever she had open about the party, the game has moved on.
    away: () => {
      view = back = null;
    },
    slip,
    button,
    menu,
    stop,
    others,
    named,
    join,
    get link() {
      return link;
    },
    get room() {
      return room;
    },
    busy: () => !!view,
    get on() {
      return !!link;
    },
    get host() {
      return !link || link.host;
    },
    get seat() {
      return link && link.seat > 0 ? link.seat : 0;
    },
    get guest() {
      return !!link && !link.host && link.seat > 0;
    },
    get hostName() {
      return link?.crew.find((c) => c.seat === 0)?.name || 'your friend';
    },
    get talking() {
      return link ? link.talking : {};
    },
    // How many of them there are, herself included.
    get size() {
      return link ? Math.max(1, link.crew.length) : 1;
    },
    get seats() {
      return link?.crew.length ? link.crew.map((c) => c.seat).sort((a, b) => a - b) : [0];
    },
    dressed: () => link?.look(me()),
    invite() {
      quiet = null;
      view = 'wait';
      back = null;
      g.show([panel('small', h('h1', {}, 'Play together'), dots())], {});
      open(newCode(), true).then(() => {
        if (link && view === 'wait') show();
      });
    },
    words: (b) => {
      back = b;
      words();
    },
    // Through a door, and everybody comes along. The connection is made again on the other side.
    async travel(place) {
      if (link?.host && link.crew.length > 1) {
        gone = true;
        keep();
        await Promise.race([link.all({ t: 'at', place: place || 'play' }), new Promise((r) => setTimeout(r, 500))]);
        await new Promise((r) => setTimeout(r, 120));
      }
      go(place);
    },
    want: (id) => share({ t: 'want', id }),
    askDoor(place) {
      link?.send({ t: 'door', place });
    },
    // Somebody opened an invitation, or loaded the page again in the middle of a game.
    begin(invite) {
      const old = stored.get(),
        [code, pass] = String(invite || '').split('|');
      if (pass && looksRight(code)) return accept(code, pass);
      if (invite && looksRight(invite)) return named(() => join(invite));
      if (old?.code) {
        quiet = true;
        open(old.code, old.host, old);
        return old;
      }
      return null;
    },
  };
}
