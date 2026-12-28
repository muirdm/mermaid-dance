// The adventure's side of the party: one world, run by the host's browser, and everybody else sees what happens in it.
import { party, PALS } from '../js/party.js';
import { Host, follow, placed, found, EVERY } from './share.js';

// g: the game. world(), level(), playing(), enter(id), echo(id), alone(), react(e), show, resume, toast, mine() and crew().
export function friends(g) {
  let side = null,
    sent = 0,
    heard = 0,
    ticker = null,
    asked = 0,
    walked = 0,
    told = '',
    toldAt = 0;
  const ready = new Set(),
    last = new Map();
  // Everybody follows the host from place to place.
  const go = (seat) => P.link.to(seat, { t: 'go', id: g.level() });
  function drop(seat) {
    ready.delete(seat);
    last.delete(seat);
    side?.go(seat);
    if (!ready.size && side) {
      side.w.team = false;
      side = null;
    }
  }
  // Where everybody is at home. The host hands it on to the others.
  function strolls(from, m) {
    const link = P.link,
      l = link.host ? [[from, m.p]] : Array.isArray(m.l) ? m.l.slice(0, 4) : [],
      w = g.world(),
      H = w.L.home;
    if (link.host) for (const c of P.others()) if (c.seat !== from) link.to(c.seat, { t: 'c', l });
    if (H && g.level() === 'cove')
      for (const [seat, a] of l) {
        const p = seat !== P.seat && w.players.find((q) => q.far && q.seat === seat),
          b = p && found(a, H);
        if (b) follow(p, b, w, EVERY * 1.5);
      }
  }
  function stroll(dt) {
    walked += dt;
    if (walked < EVERY) return;
    walked = 0;
    const w = g.world(),
      p = placed(w.players[0], w.L.home),
      t = JSON.stringify(p),
      now = performance.now();
    if (t === told && now - toldAt < 1000) return;
    told = t;
    toldAt = now;
    P.link.host ? P.link.all({ t: 'c', l: [[0, p]] }) : P.link.send({ t: 'c', p });
  }
  const P = party({
    place: 'play',
    show: g.show,
    resume: g.resume,
    toast: g.toast,
    dressed: g.dressed,
    playing: g.playing,
    leave: g.home,
    far: () => !!g.world()?.far,
    crew: g.crew,
    came: go,
    left: drop,
    entered: () => {
      heard = performance.now();
    },
    stopped: () => {
      for (const s of [...ready]) drop(s);
      side = null;
    },
    lost: (bye) => {
      g.toast(
        bye ? 'Your friend stopped playing. You can carry on by yourself.' : 'You lost each other. You can carry on by yourself.',
        5000,
      );
      if (g.world().far) g.alone();
    },
    door: (place, who) => {
      if (g.level() === 'cove' && g.playing()) g.open(place, who);
    },
    msg: (from, m) => {
      const link = P.link;
      if (m.t === 'c') return strolls(from, m);
      if (link.host) {
        last.set(from, performance.now());
        if (m.t === 'need' && m.id === g.level() && m.id !== 'cove') {
          side ||= new Host(g.world());
          side.come(from, m);
          ready.add(from);
          link.to(from, { ...side.all(from), id: m.id });
          g.crew();
        } else if (m.t === 'p' && side && ready.has(from)) for (const e of side.hear(from, m)) g.react({ ...e, far: true });
      } else {
        heard = performance.now();
        const w = g.world();
        if (m.t === 'go' && typeof m.id === 'string') g.follow(m.id);
        else if (m.t === 'w' && w.far && m.id === w.L.id) {
          const full = !!m.full;
          w.take(m);
          if (full) g.landed();
        }
      }
    },
  });
  // A hidden page hardly gets any time. But if she is the host, her friends are still playing.
  document.addEventListener('visibilitychange', () => {
    ticker?.terminate();
    ticker = null;
    if (document.hidden && P.link?.host && ready.size) {
      try {
        ticker = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)'], { type: 'text/javascript' })));
        ticker.onmessage = () => {
          if (document.hidden) g.beat();
        };
        // A laptop can go on like that. A phone in a pocket should not.
        if (matchMedia('(pointer: coarse)').matches) {
          const mine = ticker;
          setTimeout(() => mine.terminate(), 30000);
        }
      } catch {
        /* they will have to wait */
      }
    }
  });
  return Object.defineProperties(
    {
      PALS,
      // Is this a world that somebody else is in as well?
      get live() {
        return !!side || !!g.world()?.far;
      },
      started(id, again) {
        if (!P.link?.host) return;
        for (const s of [...ready]) {
          ready.delete(s);
        }
        side = null;
        if (again) return;
        for (const c of P.others()) go(c.seat);
      },
      need(id, more) {
        P.link?.send({ t: 'need', id, ...more });
      },
      note(events) {
        const w = g.world();
        if (side) side.note(events);
        else if (w.far) w.hear1(events);
      },
      tick(dt) {
        const link = P.link,
          w = g.world(),
          now = performance.now();
        if (side) {
          const m = side.news(dt);
          if (m) {
            m.id = g.level();
            for (const s of ready) link.to(s, m);
          }
          for (const [s, t] of [...last]) {
            const p = side?.player(s);
            if (now - t > 4000 && p) p.away = true;
            if (now - t > 14000) link.kick(s);
          }
        } else if (w.far && link) {
          sent += dt;
          if (sent >= 1 / 30) {
            sent = Math.min(sent - 1 / 30, 1 / 30);
            if (w.full) link.send(w.word());
          }
          const late = now - heard;
          g.waiting(late > 2500);
          if (late > 6000 && now - (asked || 0) > 5000) {
            asked = now;
            link.again();
          }
        } else if (link && link.crew.length > 1 && g.level() === 'cove') stroll(dt);
      },
    },
    Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(P)).filter(([k]) => k !== 'live')),
  );
}
