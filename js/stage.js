// Everything you see above the sand: scenery, actors, speech bubbles, effects.
import { Merfolk, FOLK, playerLook } from './rig.js';
import { creature, CREATURES, itemSVG } from './creatures.js';
import { SCENES, renderScene } from './scenes.js';
import { PEARLS } from './lessons.js';
import { save, shine } from './store.js';
import { WHO } from './story.js';
import { clock } from './clock.js';
import * as audio from './audio.js';

const $ = (s) => document.querySelector(s);
const SIZE = {
  pudding: 44,
  polly: 46,
  biscuit: 27,
  gill: 50,
  pinch: 52,
  duncan: 60,
  moss: 56,
  otto: 66,
  norman: 46,
  glimmer: 52,
  puck: 62,
  evie: 62,
  zaza: 58,
  snip: 60,
  dragon: 84,
  opaline: 95,
  witch: 95,
  triton: 99,
  prince: 97,
  pearl: 34,
  cloth: 50,
  finder: 48,
};
const HOVER = { polly: 16, gill: 14, glimmer: 16, zaza: 20, duncan: 14, dragon: 6, pearl: 18, puck: 10, norman: 8 };
Object.assign(SIZE, {
  oracle: 66,
  glump: 92,
  kevin: 52,
  grace: 74,
  lettuce: 58,
  clank: 80,
  jelly: 50,
  ada: 97,
  book: 40,
  rainbow: 40,
  queen: 74,
  haggle: 62,
  boing: 80,
  bookworm: 62,
  inky: 66,
  agatha: 62,
  moray: 70,
  fizzwick: 74,
  bertha: 70,
  goldie: 50,
  bookmoth: 64,
  clarence: 60,
  gladys: 66,
  sheldon: 84,
  toasty: 56,
  clam: 60,
});
Object.assign(HOVER, {
  oracle: 12,
  grace: 8,
  jelly: 20,
  ada: 3,
  queen: 14,
  haggle: 6,
  goldie: 18,
  bookmoth: 18,
  bertha: 8,
  sheldon: 8,
  fizzwick: 4,
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

class Stage {
  constructor() {
    this.el = $('#stage');
    this.actors = $('#actors');
    this.bubble = $('#bubble');
    this.fxl = $('#fx');
    this.tok = $('#tokens');
    this.folk = {};
    this.cast = [];
    this.pan = 0;
    this.sceneName = null;
    this.player = new Merfolk(playerLook(save.look, false));
    this.addActor('player', this.player.svg);
    this.addActor('biscuit', creature('biscuit'));
    this.t0 = performance.now();
    this.onTick = null;
    this.speaker = null;
    let looked = 0,
      was = false;
    this.bubble.insertAdjacentHTML('beforeend', '<svg class="tail" aria-hidden="true"><path/></svg>');
    this.tail = this.bubble.lastElementChild;
    const ov = $('#overlay'),
      game = $('#game'),
      loop = (now) => {
        if (!this.bubble.hidden && now - looked > 160) {
          looked = now;
          this.point();
        }
        const t = (now - this.t0) / 1000;
        for (const f of all()) f.smooth = true;
        if (!game.classList.contains('work')) this.player.update(t);
        for (const k in this.folk) this.folk[k].update(t);
        this.onTick && this.onTick(now);
      };
    // Dancing and swimming need every picture. Somebody who is only floating there does not, and nobody has to move at all behind a menu.
    const all = () => [this.player, ...Object.values(this.folk)];
    // alive: a card that comes right after a dance does not freeze her. Behind any other menu she stands still, but not in the middle of a blink.
    const behind = () => {
      const yes = !ov.hidden && !!ov.querySelector('.panelwrap');
      if (!yes) this.alive = false;
      else if (!this.alive && !was)
        for (const f of all()) {
          f.awake = true;
          f.update(f.t || 0);
          f.awake = false;
        }
      return (was = yes);
    };
    clock(loop, () =>
      behind()
        ? this.alive
          ? 30
          : 0
        : this.onTick || all().some((f) => f.mode !== 'float') || this.el.classList.contains('swimming')
          ? 60
          : 30,
    );
    if (!document.body.dataset.quest) this.buildNecklace();
  }
  // Somebody else's mermaid, for games with two players.
  // Up to three friends next to her. They are called friend, friend2 and friend3.
  buddies(looks, hat) {
    ['friend', 'friend2', 'friend3'].forEach((id, i) => {
      const l = looks[i],
        key = l && JSON.stringify(l),
        was = document.getElementById(id);
      if (was && was.dataset.look === key) return;
      was?.remove();
      delete this.folk[id];
      if (!l) return;
      const f = new Merfolk({ ...playerLook(l, false), crown: hat || null });
      this.folk[id] = f;
      this.addActor(id, f.svg);
      document.getElementById(id).dataset.look = key;
    });
    this.el.dataset.pals = String(looks.length);
  }
  addActor(id, svg, cls = '') {
    const d = document.createElement('div');
    d.id = id;
    d.className = 'actor ' + cls;
    if (svg) d.append(svg);
    this.actors.append(d);
    return d;
  }
  resetClock() {
    this.t0 = performance.now();
  }

  setLook(princess) {
    this.player.setLook(this.hat ? { ...playerLook(save.look, false), crown: this.hat } : playerLook(save.look, princess));
  }
  setScene(name) {
    if (name === this.sceneName) return;
    this.sceneName = name;
    document.documentElement.style.setProperty('--edge', `color-mix(in srgb, ${SCENES[name].water[0]}, ${SCENES[name].water[1]})`);
    const host = $('#scenery');
    [...host.children].forEach((c) => {
      c.classList.add('leaving');
      setTimeout(() => c.remove(), 700);
    });
    host.prepend(renderScene(name));
    this.pan = 0;
  }
  panTo(k) {
    this.pan = k;
    const b = $('#scenery').firstElementChild;
    if (!b) return;
    const w = this.el.clientWidth,
      h = this.el.clientHeight,
      full = Math.max(h * 5.33, w * 1.65) - w;
    b.querySelectorAll('.layer').forEach((l) => (l.style.transform = `translateX(${-full * k * l.dataset.speed}px)`));
  }
  setSolo(on) {
    this.el.classList.toggle('solo', on);
  }

  // A ! after a name means that character has gone gray.
  setCast(list) {
    const keep = [],
      names = list.map((w) => w.replace('!', ''));
    this.cast.forEach((a) => {
      if (names.includes(a.name)) keep.push(a);
      else {
        a.el.style.opacity = 0;
        setTimeout(() => a.el.remove(), 400);
        delete this.folk[a.name];
      }
    });
    this.cast = names.map((name, i) => {
      let a = keep.find((k) => k.name === name);
      if (!a) {
        let node;
        if (FOLK[name]) {
          const look =
              name === 'ada'
                ? { ...FOLK.ada, skin: this.player.look.skin, hair: this.player.look.hair, style: this.player.look.style }
                : FOLK[name],
            f = new Merfolk(look, { flip: true, mood: name === 'witch' ? 'smirk' : 'smile' });
          this.folk[name] = f;
          node = f.svg;
        } else if (CREATURES.includes(name)) node = creature(name);
        else {
          const d = document.createElement('div');
          d.innerHTML = itemSVG(name);
          node = d.firstChild;
          node.classList.add('creature');
        }
        const el = this.addActor(name, node, 'right enterR');
        el.style.setProperty('--h', SIZE[name] + 'cqh');
        el.style.bottom = 3 + (HOVER[name] || 0) + 'cqh';
        a = { name, el };
      }
      a.el.classList.toggle('second', i === 1);
      a.el.classList.toggle('tall', !!FOLK[name]);
      a.el.classList.toggle('drab', list[i].endsWith('!'));
      return a;
    });
  }
  crowd(guests = ['duncan', 'gill', 'pinch', 'moss', 'glimmer', 'zaza', 'puck', 'otto', 'evie', 'snip', 'norman']) {
    this.el.classList.add('crowd');
    guests.forEach((g, i) => {
      const el = this.addActor('guest-' + g, creature(g), 'guest');
      el.style.setProperty('--h', (i % 2 ? 25 : 29) + 'cqh');
      el.style.left = 2 + i * 8.9 + 'cqw';
      el.style.bottom = (i % 2 ? 50 : 36) + 'cqh';
      el.querySelector('.creature').style.animationDelay = -(i % 3) * 0.16 + 's';
    });
  }
  // Somebody is behind bars: the cell goes around them, and the bars slide up when they get out.
  cell(state, wide) {
    let c = this.actors.querySelector('#cell');
    if (!state) {
      c?.remove();
      this.actors.querySelector('#bars')?.remove();
      return;
    }
    if (!c) {
      this.addActor('cell');
      this.addActor('bars').innerHTML =
        `<i>${(wide ? [3, 26, 49, 63, 87, 97] : [4, 25, 75, 96]).map((x) => `<i style="left:${x}%"></i>`).join('')}<i></i></i>`;
    }
    this.actors.querySelector('#bars').classList.toggle('up', state === 'open');
    if (!wide) this.folk.friend?.setMood(state === 'open' ? 'happy' : 'sad');
  }
  uncrowd() {
    this.el.classList.remove('crowd');
    this.actors.querySelectorAll('.guest').forEach((g) => g.remove());
  }

  // The tail of the bubble always points at whoever is really talking, wherever they are standing.
  point() {
    const b = this.bubble,
      id = this.speaker === 'me' ? 'player' : this.speaker,
      el = id && id !== 'n' && (document.getElementById(id) || document.getElementById('guest-' + id)),
      svg = this.tail;
    let d = '';
    if (el && b.offsetWidth && getComputedStyle(el).opacity > 0.05) {
      const B = b.getBoundingClientRect(),
        E = el.getBoundingClientRect(),
        S = this.el.getBoundingClientRect(),
        k = B.width / b.offsetWidth || 1,
        w = b.offsetWidth,
        h = b.offsetHeight,
        x = E.left + E.width / 2;
      if (E.width > 4 && x > S.left - 10 && x < S.right + 10) {
        const tx = (x - B.left) / k,
          top = (E.top + E.height * (el.querySelector('.merfolk') ? 0.12 : 0.22) - B.top) / k,
          side = (tx < -8 || tx > w + 8) && top < h - 12;
        if (side) {
          const l = tx < 0,
            y = Math.max(30, Math.min(h - 30, top)),
            far = Math.min(40, Math.max(16, (l ? -tx : tx - w) - 14)),
            e = l ? 3 : w - 3;
          d = `M${e} ${y - 13} L${l ? -far : w + far} ${Math.max(y - 10, Math.min(y + 22, top))} L${e} ${y + 15}Z`;
        } else {
          const c = Math.max(48, Math.min(w - 48, tx)),
            dx = tx - c,
            dy = Math.max(26, top - h),
            n = Math.hypot(dx, dy),
            far = Math.max(22, Math.min(46, n * 0.8));
          d = `M${c - 16} ${h - 3} L${c + (dx / n) * far} ${h + (dy / n) * far} L${c + 16} ${h - 3}Z`;
        }
      }
    }
    d = d.replace(/-?\d+\.\d+/g, (v) => Math.round(v));
    if (d !== this._d) {
      this._d = d;
      svg.firstChild.setAttribute('d', d || 'M0 0');
    }
  }
  say(who, text) {
    const b = this.bubble;
    this.speaker = who;
    b.hidden = false;
    b.className = who === 'n' ? 'fromN' : '';
    void b.offsetWidth;
    b.classList.add('pop');
    b.querySelector('.who').textContent = who === 'me' && save.princess ? `Princess ${save.name}` : WHO[who] || '';
    b.querySelector('p').textContent = text;
    this.talk(who);
    const happy = /!/.test(text);
    this.player.setMood(who === 'me' && happy ? 'happy' : 'smile');
    const f = this.folk[who];
    if (f) f.setMood(happy ? 'happy' : who === 'witch' ? 'smirk' : 'smile');
  }
  talk(who) {
    this.actors.querySelectorAll('.talking').forEach((n) => n.classList.remove('talking'));
    this.player.talking = who === 'me';
    for (const k in this.folk) this.folk[k].talking = k === who;
    const el = document.getElementById(who) || document.getElementById('guest-' + who);
    if (el && who !== 'n') el.classList.add('talking');
    clearTimeout(this._tk);
    this._tk = setTimeout(() => {
      this.actors.querySelectorAll('.talking').forEach((n) => n.classList.remove('talking'));
      this.player.talking = false;
      for (const k in this.folk) this.folk[k].talking = false;
    }, 1700);
  }
  hush() {
    this.bubble.hidden = true;
  }
  // A whole dance: everybody dances to `line` until `done()` is through, which is the question that stops it. Then they bow, and she goes back to her place.
  // live() says whether this is still going on, or somebody left in the middle of it. least: how long it takes at least.
  async dance(line, done, { sleep, live, least = 0 }) {
    const all = () => [this.player, ...Object.values(this.folk)],
      t0 = performance.now();
    this.say('biscuit', line);
    audio.speak(line, 'biscuit');
    this.mode('dancing');
    this.resetClock();
    all().forEach((f) => {
      f.setMode('dance');
      f.setMood('happy');
    });
    audio.startDance();
    const party = setInterval(() => {
      if (!live()) return clearInterval(party);
      this.burst(Math.random() * this.el.clientWidth, this.el.clientHeight * 0.3, 5);
    }, 900);
    await done();
    clearInterval(party);
    if (least) await sleep(Math.max(300, least - (performance.now() - t0)));
    audio.stopDance();
    audio.fanfare();
    this.confetti();
    this.hush();
    all().forEach((f) => f.setMode('bow'));
    await sleep(1700);
    all().forEach((f) => f.setMode('float'));
    this.mode('dancing', false);
    await sleep(1100);
    this.player.setMood('smile');
  }
  mode(cls, on = true) {
    this.el.classList.toggle(cls, on);
  }
  clearModes() {
    ['swimming', 'dancing', 'working', 'solo', 'crowd'].forEach((c) => this.el.classList.remove(c));
    this.player.setMode('float');
    this.player.setMood('smile');
    this.tok.replaceChildren();
    this.tok.className = '';
    this.fxl.replaceChildren();
    this.hush();
    for (const k in this.folk) this.folk[k].setMode('float');
  }

  tokens(kind, icon, n) {
    this.tok.className = kind;
    this.tok.innerHTML = kind === 'pips' ? '<i class="pip"></i>'.repeat(n) : Array(n).fill(itemSVG(icon)).join('');
    if (kind === 'rocks')
      [...this.tok.children].forEach((r, i) => {
        r.style.left = 30 + ((i * 37) % 44) + 'cqw';
        if (i === 0) requestAnimationFrame(() => r.classList.add('falling'));
        else r.style.top = '-30cqh';
      });
  }
  gotToken(i) {
    const t = this.tok.children[i];
    if (!t) return;
    t.classList.add('got');
    if (this.tok.className === 'rocks') {
      const nx = this.tok.children[i + 1];
      if (nx) {
        nx.style.top = '';
        nx.classList.add('falling');
      }
    }
    if (this.tok.className !== 'pips') {
      const r = t.getBoundingClientRect(),
        s = this.el.getBoundingClientRect();
      this.burst(r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, 7);
    }
  }

  burst(x, y, n = 10, colors = ['#fff', '#ffd45e', '#8df5d6', '#ffb3cf'], far = 90) {
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'),
        a = Math.random() * 6.28,
        r = far * (0.5 + Math.random());
      d.className = 'bit';
      const z = 7 + Math.random() * 11;
      d.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px;border-radius:${Math.random() > 0.4 ? '50%' : '3px'};background:${colors[i % colors.length]};--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;--r:${Math.random() * 400}deg;--d:${0.6 + Math.random() * 0.6}s`;
      this.fxl.append(d);
      setTimeout(() => d.remove(), 1300);
    }
  }
  confetti() {
    const w = this.el.clientWidth,
      h = this.el.clientHeight;
    for (let i = 0; i < 5; i++)
      setTimeout(
        () =>
          this.burst(
            w * (0.15 + 0.175 * i),
            h * (0.25 + (i % 2) * 0.12),
            14,
            ['#ff6f59', '#ffd45e', '#8df5d6', '#ffb3cf', '#c9a6ff', '#fff'],
            170,
          ),
        i * 110,
      );
  }
  flash(c) {
    if (reduced) return;
    const d = document.createElement('div');
    d.className = 'flash';
    d.style.setProperty('--c', c);
    this.fxl.append(d);
    setTimeout(() => d.remove(), 1100);
  }
  shake() {
    this.el.classList.remove('shake');
    void this.el.offsetWidth;
    this.el.classList.add('shake');
    setTimeout(() => this.el.classList.remove('shake'), 850);
  }
  present(id, title, text) {
    const d = document.createElement('div');
    d.className = 'present';
    d.innerHTML = itemSVG(id) + '<h2></h2><p></p>';
    d.children[1].textContent = title;
    d.children[2].textContent = text;
    this.fxl.append(d);
    return () => d.remove();
  }

  buildNecklace() {
    const n = PEARLS.length,
      W = 940;
    let s = `<path d="M-60 6 Q${W / 2} 54 ${W + 60} 6" fill="none" stroke="#fff6f0" stroke-width="3" opacity=".8"/>`;
    this.pearls = {};
    PEARLS.forEach((c, i) => {
      const k = (i + 0.5) / n,
        x = k * W,
        y = 19 + 2 * (1 - k) * k * 34;
      s += `<g class="pearl" data-c="${c}"><circle class="halo" cx="${x}" cy="${y}" r="21"/><circle class="b" cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 5.5}">${c}</text></g>`;
    });
    $('#necklace').innerHTML = `<svg viewBox="0 0 ${W} 48">${s}</svg>`;
    $('#necklace')
      .querySelectorAll('.pearl')
      .forEach((g) => (this.pearls[g.dataset.c] = g));
  }
  lightPearls(learned) {
    for (const c in this.pearls) {
      this.pearls[c].classList.toggle('lit', learned.has(c));
      this.pearls[c].style.setProperty('--s', shine(c));
    }
  }
  wakePearl(c) {
    const p = this.pearls[c];
    if (!p) return;
    p.classList.add('lit', 'wake');
    setTimeout(() => p.classList.remove('wake'), 1100);
  }
}
export const stage = new Stage();
