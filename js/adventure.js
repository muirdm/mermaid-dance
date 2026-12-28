// Plays a story made of chapters, with puzzles in between. Used by the potion shop and the detective agency.
import { WHO } from './story.js';
import { stage } from './stage.js';
import { save, persist } from './store.js';
import { itemSVG, itemNames, creature } from './creatures.js';
import { SCENES } from './scenes.js';
import { $, h, btn, panel, first, sounds, playBtn, corners, chaptersBtn, maker } from './ui.js';
import { home } from './boot.js';
import { draw } from './kit.js';
import { count1 } from './feats.js';
import { rich } from '../math/frac.js';
import * as audio from './audio.js';

export function loadProgress(key, extra = {}) {
  const fresh = () => ({
    v: 1,
    pos: { ch: 0, i: 0 },
    best: { ch: 0, i: 0 },
    started: false,
    done: false,
    solved: {},
    misses: {},
    unlockAll: false,
    ...structuredClone(extra),
  });
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem(key));
  } catch {
    d = null;
  }
  const prog = d && d.v === 1 ? { ...fresh(), ...d } : fresh();
  return {
    prog,
    keep: () => {
      try {
        localStorage.setItem(key, JSON.stringify(prog));
        return true;
      } catch {
        return false;
      }
    },
    wipe: () => {
      for (const k of Object.keys(prog)) delete prog[k];
      Object.assign(prog, fresh());
    },
    code: () => JSON.stringify(prog),
    load: (t) => {
      const x = JSON.parse(t);
      if (!x || x.v !== 1 || !x.solved) throw new Error('not a save');
      Object.assign(prog, fresh(), x);
    },
  };
}

export function adventure(cfg) {
  const { chapters, kinds, names, hat, store } = cfg,
    { prog, keep } = store;
  Object.assign(WHO, names);
  stage.hat = hat;
  const game = $('#game'),
    ov = $('#overlay'),
    goon = $('#goon'),
    LEVELS = chapters.flatMap((c, ci) => c.beats.map((b, i) => (b.t === 'level' ? { ...b, ch: ci, at: i } : null)).filter(Boolean));
  let crowded = false,
    run = 0,
    onEsc = null,
    casting = [],
    go1 = null,
    mode = 'title',
    live = null;
  const sleep = (ms) => {
      const r = run;
      return new Promise((res) => setTimeout(() => r === run && res(), ms));
    },
    name = () => save.name || 'Pearl',
    fill = (t) => t.replaceAll('{name}', name());
  WHO.me = name();
  function toast(t, ms = 3200) {
    const x = $('#toast');
    x.textContent = t;
    x.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (x.hidden = true), ms);
  }
  const badges = () => {
    $('#badges').innerHTML = cfg.badges ? cfg.badges(prog) : '';
  };

  // Perfect puzzles: how many different ones in a row, and how many big fights.
  const dares = (b, clean) => {
    const F = cfg.feats;
    if (!F) return;
    const S = (prog.clean ||= LEVELS.filter((l) => prog.solved[l.id] && !prog.misses[l.id] && l.id !== b.id).map((l) => l.id));
    prog.row = clean ? [...new Set([...(prog.row || []), b.id])] : [];
    if (clean && !S.includes(b.id)) S.push(b.id);
    if (F.row) count1(F.row, prog.row.length);
    count1(F.boss, LEVELS.filter((l) => l.rounds && S.includes(l.id)).length);
    if (LEVELS.every((l) => prog.solved[l.id])) count1(F.all, 1);
  };

  /* ---------- story ---------- */
  function clearGo() {
    goon.replaceChildren();
    go1 = null;
    stage.bubble.onclick = null;
  }
  function waitGo(label = 'to go on') {
    return new Promise((res) => {
      const t0 = performance.now();
      clearGo();
      const f = () => {
        if (performance.now() - t0 < 200) return;
        clearGo();
        audio.pop();
        res();
      };
      go1 = f;
      stage.bubble.onclick = f;
      const b = h('button', { class: 'spacebar', type: 'button', onclick: f, html: '<kbd>space</kbd>' });
      b.append(label);
      goon.append(b);
      document.body.dataset.want = 'space';
    });
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!ov.hidden) onEsc && onEsc();
      else pause();
      return;
    }
    if (!ov.hidden || e.repeat || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    if (goon.querySelector('.picks') && /^[1-3]$/.test(e.key)) {
      goon.querySelectorAll('.pickb')[+e.key - 1]?.click();
      return;
    }
    if (go1 && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      go1();
    }
  });
  async function show1(svg, title, text, label = 'to keep it') {
    const d = h('div', { class: 'present', html: svg + '<h2></h2><p></p>' });
    d.querySelector('h2').textContent = title;
    d.querySelector('p').textContent = text;
    stage.fxl.append(d);
    stage.hush();
    audio.fanfare();
    stage.confetti();
    await waitGo(label);
    d.remove();
  }
  const play = {
    async scene(b) {
      crowded = false;
      stage.uncrowd();
      stage.setScene(b.bg);
      casting = b.cast;
      stage.setCast(casting);
    },
    async cast(b) {
      casting = b.cast;
      stage.setCast(casting);
    },
    async say(b) {
      const t = fill(b.text);
      if (!crowded && !['n', 'me', 'biscuit'].includes(b.who) && !casting.some((c) => c.replace('!', '') === b.who)) {
        casting = [...casting.slice(-1), b.who];
        stage.setCast(casting);
      }
      stage.say(b.who, t);
      audio.speak(t, b.who);
      await waitGo();
    },
    async pick(b) {
      const k = await new Promise((res) => {
        clearGo();
        document.body.dataset.want = 'pick';
        goon.append(
          h(
            'div',
            { class: 'picks' },
            ...b.opts.map((o, i) =>
              h(
                'button',
                {
                  class: 'pickb',
                  type: 'button',
                  onclick: () => {
                    clearGo();
                    audio.done();
                    res(i);
                  },
                },
                h('b', {}, String(i + 1)),
                fill(o.line),
              ),
            ),
          ),
        );
      });
      await play.say({ who: 'me', text: b.opts[k].line });
      for (const [who, text] of b.opts[k].re) await play.say({ who, text });
    },
    async fx(b) {
      if (b.name === 'shake') {
        stage.shake();
        audio.boom();
        await sleep(500);
      }
      if (b.name === 'boom') {
        stage.flash('#ffb52e');
        stage.shake();
        audio.boom();
        await sleep(900);
      }
      if (b.name === 'dark') {
        stage.hush();
        stage.el.classList.add('lightsout');
        await sleep(1500);
      }
      if (b.name === 'light') {
        stage.el.classList.remove('lightsout');
        stage.flash('#fff6c9');
        audio.shimmer();
        stage.confetti();
        await sleep(900);
      }
      if (b.name === 'glow') {
        stage.flash('#fff6c9');
        audio.shimmer();
        stage.confetti();
        await sleep(1000);
      }
    },
    async gift(b) {
      await show1(itemSVG(b.id), fill(b.title), fill(b.text));
    },
    async crowd(b) {
      crowded = true;
      stage.crowd(b.who);
    },
    async dance(b) {
      const t = fill(b.line);
      stage.say('biscuit', t);
      audio.speak(t, 'biscuit');
      stage.mode('dancing');
      stage.resetClock();
      const all = () => [stage.player, ...Object.values(stage.folk)];
      all().forEach((f) => {
        f.setMode('dance');
        f.setMood('happy');
      });
      audio.startDance();
      const r = run,
        party = setInterval(() => {
          if (r !== run) return clearInterval(party);
          stage.burst(Math.random() * stage.el.clientWidth, stage.el.clientHeight * 0.3, 5);
        }, 900);
      await new Promise((res) => {
        clearGo();
        document.body.dataset.want = 'dance';
        document.body.dataset.answer = b.answer;
        const inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': b.ask }),
          tip = h('span', { class: 'dtip' }, b.ask);
        let miss = 0;
        goon.append(
          h(
            'form',
            {
              class: 'dancer',
              onsubmit: (e) => {
                e.preventDefault();
                if (inp.value.trim().toLowerCase().replace(/\s+/g, '') === b.answer.toLowerCase()) {
                  clearGo();
                  res();
                } else {
                  audio.oops();
                  miss++;
                  tip.textContent = miss > 2 ? `Still dancing! Try ${b.answer}` : `Still dancing! ${b.ask}`;
                  inp.select();
                }
              },
            },
            tip,
            inp,
            h('button', { class: 'go', type: 'submit' }, 'Stop!'),
          ),
        );
        inp.focus({ preventScroll: true });
      });
      clearInterval(party);
      audio.stopDance();
      audio.fanfare();
      stage.confetti();
      stage.hush();
      all().forEach((f) => f.setMode('bow'));
      await sleep(1400);
      all().forEach((f) => f.setMode('float'));
      stage.player.setMood('smile');
      stage.mode('dancing', false);
      await sleep(400);
    },
    async end() {
      prog.done = true;
      keep();
    },
    async level(b, ctx) {
      const ls = LEVELS.filter((l) => l.ch === ctx.ch);
      await level(b, ctx.ch, `${ls.filter((l) => l.at <= ctx.i).length} of ${ls.length}`);
      casting = leave(chapters[ctx.ch].beats, ctx.i, casting);
      stage.setCast(casting);
      stage.hush();
    },
    ...(cfg.beats ? cfg.beats({ prog, keep, stage, waitGo: (l) => waitGo(l), show1, fill, sleep: (ms) => sleep(ms), badges }) : {}),
  };

  /* ---------- puzzles ---------- */
  function closeDesk() {
    live = null;
    $('#deskbody').replaceChildren();
    $('#deskfoot').replaceChildren();
    $('#deskhead').replaceChildren();
    $('#hud').hidden = true;
    game.classList.remove('work');
    stage.el.classList.remove('fighting');
    $('#toast').hidden = true;
  }
  const bgOf = (ch, b) => {
    let g = chapters[ch].bg;
    for (const x of chapters[ch].beats) {
      if (x.t === 'scene') g = x.bg;
      if (x === b || x.id === b.id) break;
    }
    return g;
  };
  function level(b, ch, where, opts = {}) {
    closeDesk();
    clearGo();
    document.body.dataset.want = 'level';
    document.body.dataset.level = b.id;
    stage.setScene(bgOf(ch, b));
    game.classList.add('work');
    let seed = Math.floor(Math.random() * 1e6),
      round = 0,
      hints = 0,
      miss = 0,
      asked = false,
      hp = 0;
    const rounds = b.rounds || null,
      token = {};
    live = token;
    hp = rounds ? rounds.length : 0;
    return new Promise((res) => {
      const foot = $('#deskfoot'),
        body = $('#deskbody'),
        headEl = $('#deskhead');
      let cur = null,
        d = null;
      const data = () => {
        const src = rounds ? rounds[round] : b,
          o = draw(src, seed + round * 977, kinds[src.kind || b.kind]);
        return { ...o, kind: src.kind || b.kind, npc: o.npc || b.npc, wide: o.wide ?? b.wide ?? kinds[src.kind || b.kind].wide };
      };
      const face = (who) => {
        const f = h('span', { class: 'face', 'aria-hidden': 'true' });
        f.append(creature(who));
        return f;
      };
      function note(cls, msg, extra, next) {
        foot.querySelector('.result')?.remove();
        const r = h(
          'div',
          { class: 'result ' + cls },
          face('biscuit'),
          h(
            'div',
            { role: 'status' },
            h('b', { html: rich(fill(msg)) }),
            extra ? (typeof extra === 'string' ? h('p', { html: rich(fill(extra)) }) : extra) : null,
          ),
          next || null,
        );
        spot().replaceChildren(r);
        if (next) next.focus({ preventScroll: true });
        r.scrollTop = 0;
      }
      // The new idea waits quietly under the puzzle, in the same spot as hints and answers.
      // Everything Biscuit says goes in one spot that is always there. It is always the same size, so nothing else on the page has to move.
      const spot = () => {
        let x = foot.querySelector('.notespot');
        if (!x) foot.prepend((x = h('div', { class: 'notespot' })));
        return x;
      };
      const idea = () => {
          foot.querySelector('.result')?.remove();
          spot().replaceChildren(
            h(
              'div',
              { class: 'result idea' },
              h('div', {}, h('b', {}, `New idea: ${d.teach.title}`), h('div', { class: 'teachin', html: d.teach.html })),
            ),
          );
        },
        rest = () => {
          foot.querySelector('.result')?.remove();
          if (d.teach && !prog.solved[b.id]) {
            idea();
            const x = foot.querySelector('.idea');
            if (x.offsetHeight > spot().offsetHeight + 4) x.remove();
          }
        }; // no room? it is still one click away
      const tools = () => {
        foot.querySelector('.tools')?.remove();
        const hs = d.hints || [];
        foot.append(
          h(
            'div',
            { class: 'row tools' },
            hs.length
              ? btn(
                  hints === 0 ? 'Give me a hint' : hints < hs.length ? 'Another hint' : 'Hints again',
                  () => {
                    note('hint', hs[hints % hs.length]);
                    hints++;
                    asked = true;
                    tools();
                  },
                  'linkish',
                )
              : null,
            d.teach ? btn('Show the new idea', idea, 'linkish ideab') : null,
            cur?.reset
              ? btn(
                  'Start again',
                  () => {
                    cur.reset();
                    rest();
                  },
                  'linkish',
                )
              : null,
            cur?.reveal && miss >= 3
              ? btn(
                  'Show me how it works',
                  () => {
                    cur.reveal((x) => note('hint', 'Here is how this one goes.', x));
                    if (b.make || (rounds && rounds[round].make)) {
                      seed += 31;
                      setTimeout(() => live === token && toast('When you are ready, press Start again for new numbers.'), 1200);
                      const again = cur.reset;
                      cur.reset = () => {
                        mount();
                        void again;
                      };
                    }
                  },
                  'linkish',
                )
              : null,
          ),
        );
      };
      const hud = () => {
        const x = $('#hud');
        if (!rounds) {
          x.hidden = true;
          return;
        }
        x.hidden = false;
        x.replaceChildren(
          h(
            'div',
            { class: 'theirs' },
            h('b', {}, b.foeName || names[b.npc] || WHO[b.npc] || b.title),
            h('span', { class: 'bar' }, h('i', { style: `width:${(100 * hp) / rounds.length}%` })),
            h('em', {}, hp ? `${hp} to go` : 'Beaten!'),
          ),
        );
      };
      const won = (msg) => {
        if (live !== token) return;
        const last = !rounds || round === rounds.length - 1;
        if (rounds) hp--;
        hud();
        audio.done();
        react('good');
        if (last) {
          prog.solved[b.id] = true;
          dares(b, !miss && !asked);
          if (miss) prog.misses[b.id] = miss;
          keep();
          audio.fanfare();
          stage.confetti();
        }
        body.classList.add('over');
        headEl.querySelector('.job')?.classList.add('over');
        foot.querySelector('.tools')?.classList.add('spent');
        note(
          'good',
          msg || d.win || b.win || 'Got it!',
          null,
          btn('Next', () => {
            if (last) {
              closeDesk();
              delete document.body.dataset.level;
              res();
            } else {
              round++;
              hints = 0;
              mount();
            }
          }),
        );
      };
      const oops = (msg, extra, effect) => {
        if (live !== token) return;
        miss++;
        audio.oops();
        react(effect || 'bad');
        note('oops', msg, extra);
        tools();
      };
      const react = (e) => {
        const el = casting1 && document.getElementById(casting1);
        if (!el) return;
        el.classList.remove('r-good', 'r-bad', 'r-grow', 'r-shrink', 'r-float', 'r-spin', 'r-sleep', 'r-green', 'r-stripe');
        void el.offsetWidth;
        el.classList.add('r-' + e);
      };
      let casting1 = null;
      function mount() {
        d = data();
        body.classList.remove('over');
        body.className = 'k-' + d.kind;
        game.classList.toggle('wide', !!d.wide);
        foot.replaceChildren();
        spot();
        casting1 = d.npc && d.npc !== 'biscuit' ? d.npc.replace('!', '') : null;
        game.classList.toggle('guide', !casting1 && !!d.ask);
        stage.setCast(d.npc && d.npc !== 'biscuit' ? [d.npc] : []);
        if (d.ask) stage.say((d.npc || 'biscuit').replace('!', ''), fill(d.ask));
        else stage.hush();
        if (d.ask) audio.speak(fill(d.ask), d.npc);
        // The job comes first and biggest: what to do, then any small print. A line break in the task separates them; without one, it is the first sentence.
        const [goal, ...more] =
            d.kind === 'ask'
              ? [fill(d.task || '')]
              : fill(d.task || '').includes('\n')
                ? fill(d.task).split('\n')
                : (/^(.+?[.?!]) (?=[A-Z])(.*)$/s.exec(fill(d.task || '')) || [0, fill(d.task || '')]).slice(1),
          card = h(
            'section',
            { class: 'job', 'aria-label': 'What to do' },
            h('p', { class: 'goal' + (goal.length > 105 ? ' long' : ''), html: rich(goal) }),
            more.length ? h('p', { class: 'fineprint', html: rich(more.join(' ')) }) : null,
          );
        headEl.replaceChildren(
          h(
            'div',
            { class: 'where' },
            h('h2', {}, fill(b.title)),
            h(
              'span',
              {},
              opts.where ||
                `${chapters[ch].title}. ${where}${rounds && rounds.length > 1 ? `. Round ${round + 1} of ${rounds.length}` : ''}`,
            ),
          ),
          card,
        );
        const ctx = {
          won,
          oops,
          note: (m, x) => note('hint', m, x),
          clear: () => {
            if (!foot.querySelector('.result.idea')) rest();
          },
          job: (el) => {
            el.classList.add('goal');
            card.replaceChildren(el, d.task ? h('p', { class: 'fineprint', html: rich([goal, ...more].join(' ')) }) : '');
          },
          stage,
          prog,
          keep,
          fill,
          alive: () => live === token,
        };
        body.replaceChildren();
        cur = kinds[d.kind].mount(body, d, ctx) || {};
        if (!cur.reset && d.again !== false) cur.reset = kinds[d.kind].fixed ? null : mount;
        tools();
        rest();
        hud();
        window.__level = { d, kind: d.kind };
      }
      mount();
    });
  }

  /* ---------- playing chapters ---------- */
  // Somebody who has got what they came for goes home, unless they still have something to say or do before the scene changes.
  function leave(beats, i, cs) {
    const b = beats[i],
      who = (b.npc || '').replace('!', ''),
      rest = beats.slice(i + 1),
      end = rest.findIndex((x) => x.t === 'scene' || x.t === 'cast'),
      near = end < 0 ? rest : rest.slice(0, end);
    return !who || ['star', 'dance'].includes(near[0]?.t) || near.some((x) => x.who === who || (x.npc || '').replace('!', '') === who)
      ? cs
      : cs.filter((c) => c.replace('!', '') !== who);
  }
  function restore(beats, i) {
    stage.uncrowd();
    stage.clearModes();
    stage.el.classList.remove('lightsout');
    let sc = null,
      cs = [],
      crowd = null;
    beats.slice(0, i).forEach((b, k) => {
      if (b.t === 'scene') {
        sc = b.bg;
        cs = b.cast;
        crowd = null;
      }
      if (b.t === 'cast') cs = b.cast;
      if (b.t === 'level') cs = leave(beats, k, cs);
      if (b.t === 'crowd') crowd = b;
    });
    if (sc) stage.setScene(sc);
    casting = cs;
    stage.setCast(cs);
    stage.setLook(false);
    if (crowd) play.crowd(crowd);
  }
  const after = (a, b) => a.ch > b.ch || (a.ch === b.ch && a.i > b.i);
  function halt() {
    run++;
    closeDesk();
    clearGo();
    audio.stopDance();
    audio.hush();
    stage.clearModes();
    stage.uncrowd();
    stage.el.classList.remove('lightsout');
    delete document.body.dataset.want;
    delete document.body.dataset.level;
  }
  function enter() {
    hide();
    game.classList.remove('fullstage');
    mode = 'play';
    WHO.me = name();
    save.princess = false;
    badges();
  }
  async function chapter(ch, from = 0, replay = false) {
    halt();
    enter();
    const r = run,
      beats = chapters[ch].beats;
    restore(beats, from);
    prog.started = true;
    for (let i = from; i < beats.length; i++) {
      if (!replay) {
        prog.pos = { ch, i };
        if (after(prog.pos, prog.best)) prog.best = { ch, i };
        keep();
      }
      audio.ahead(
        beats
          .slice(i + 1, i + 4)
          .filter((b) => b.t === 'say')
          .map((b) => fill(b.text)),
      );
      await play[beats[i].t](beats[i], { ch, i, replay });
      if (r !== run) return;
    }
    if (!replay && ch + 1 < chapters.length) {
      prog.pos = { ch: ch + 1, i: 0 };
      if (after(prog.pos, prog.best)) prog.best = { ...prog.pos };
      keep();
    }
    clearGo();
    if (ch === chapters.length - 1)
      return card(
        'The end',
        fill(cfg.ending),
        cfg.endButton || ['Back to the start', title],
        cfg.endButton ? ['Back to the start', title] : ['Chapters', map],
      );
    if (replay) return map();
    card(
      `End of the ${cfg.word.toLowerCase()}`,
      `Next up: ${chapters[ch + 1].title}. This is a good place to stop for today. Your place is saved.`,
      [`Next ${cfg.word.toLowerCase()}`, () => chapter(ch + 1)],
      ['Stop for today', title],
    );
  }
  async function one(l, o = {}) {
    halt();
    enter();
    const r = run;
    stage.setLook(false);
    await level(l, l.ch, 'Trying it again', o);
    if (r === run) (o.then || map)();
  }

  /* ---------- screens ---------- */
  function show(node, { cls = '', esc = null } = {}) {
    ov.className = cls;
    ov.replaceChildren(...[].concat(node).filter(Boolean));
    ov.hidden = false;
    onEsc = esc;
    ov.scrollTop = 0;
    (ov.querySelector('[data-first]') || ov.querySelector('button'))?.focus({ focusVisible: false, preventScroll: true });
  }
  function hide() {
    ov.hidden = true;
    ov.replaceChildren();
    onEsc = null;
  }
  const card = (t, text, a, b) =>
    show(panel('small', h('h1', {}, t), h('p', {}, text), h('div', { class: 'row mid' }, first(btn(...a)), btn(b[0], b[1], 'go soft'))), {
      esc: title,
    });
  const begin = () => chapter(0),
    make = (back) =>
      show(
        maker({
          heading: back ? 'Change my mermaid' : cfg.makerTitle,
          hat,
          needName: true,
          start: !back,
          done: back || begin,
          back: back || title,
        }),
        { esc: back || title },
      );
  function title() {
    halt();
    mode = 'title';
    game.classList.add('fullstage');
    stage.setCast([]);
    stage.setScene(cfg.titleBg);
    stage.setLook(false);
    stage.resetClock();
    stage.player.setMode('dance');
    stage.player.setMood('happy');
    const on = prog.started;
    show(
      [
        h('h1', { class: 'wordmark quest' }, h('span', {}, cfg.name[0]), h('span', {}, cfg.name[1])),
        h(
          'p',
          { class: 'sub' },
          prog.done
            ? `Welcome back, ${cfg.rank} ${name()}.`
            : on
              ? `${cfg.word} ${prog.pos.ch + 1}: ${chapters[prog.pos.ch].title}`
              : cfg.sub,
        ),
        h(
          'div',
          { class: 'row starts' },
          playBtn(() => (prog.done ? map() : on ? chapter(prog.pos.ch, prog.pos.i) : save.look && save.name ? begin() : make())),
          on || prog.unlockAll ? chaptersBtn(map) : null,
        ),
        corners(home, () => grownups(title), on ? () => make(title) : null),
      ].flat(),
      { cls: 'title' + (cfg.light ? ' light' : ''), esc: home },
    );
  }
  function map() {
    halt();
    mode = 'title';
    game.classList.add('fullstage');
    const to = prog.unlockAll ? { ch: 99, i: 0 } : prog.best;
    const extra = cfg.extra ? cfg.extra({ prog, one, chapter, title, map, show, halt, enter, level, LEVELS, stage, toast, fill }) : [];
    show(
      panel(
        'wide',
        h('h1', {}, 'Chapters'),
        h(
          'ol',
          { class: 'chart' },
          ...chapters.map((c, ci) => {
            const on = ci <= to.ch,
              S = SCENES[c.bg],
              ls = LEVELS.filter((l) => l.ch === ci);
            return h(
              'li',
              { class: on ? '' : 'shut' },
              h(
                'div',
                { class: 'pic', style: `background:linear-gradient(${S.water[0]}, ${S.water[1]})` },
                h('span', { html: itemNames.includes(c.icon) ? itemSVG(c.icon) : c.icon || '' }),
              ),
              h(
                'div',
                { class: 'info' },
                h('b', {}, on ? c.title : 'Not found yet'),
                h('span', {}, on ? c.idea : ''),
                on
                  ? h(
                      'div',
                      { class: 'dots' },
                      ...ls.map((l, k) => {
                        const ok = ci < to.ch || l.at <= to.i,
                          b = h(
                            'button',
                            {
                              type: 'button',
                              class: 'lv' + (prog.solved[l.id] ? ' won' : '') + (l.rounds ? ' boss' : ''),
                              title: ok ? fill(l.title) : '',
                              'aria-label': `${fill(l.title)}${prog.solved[l.id] ? ', solved' : ''}`,
                              onclick: () => one(l),
                            },
                            String(k + 1),
                          );
                        b.disabled = !ok;
                        return b;
                      }),
                    )
                  : null,
              ),
              on
                ? btn(
                    ci === prog.pos.ch && !prog.done ? 'Play' : 'Read it again',
                    () => (ci === prog.pos.ch && !prog.done ? chapter(ci, prog.pos.i) : chapter(ci, 0, true)),
                    'go soft',
                  )
                : null,
            );
          }),
        ),
        h('div', { class: 'row' }, first(btn('Back', title)), ...extra),
      ),
      { esc: title },
    );
  }
  function pause() {
    if (mode === 'title' || !ov.hidden) return;
    audio.hush();
    show(
      [
        panel('small', h('h1', {}, 'Paused'), h('div', { class: 'menu' }, playBtn(hide), chaptersBtn(map))),
        ...corners(home, () =>
          grownups(() => {
            hide();
            pause();
          }),
        ),
      ],
      { esc: hide },
    );
  }
  function grownups(back) {
    const again = () => grownups(back),
      done = LEVELS.filter((l) => prog.solved[l.id]).length,
      wipeRow = h(
        'div',
        { class: 'row' },
        btn(
          'Start over from the beginning',
          () =>
            wipeRow.replaceChildren(
              h('b', {}, 'This erases all progress in this game. The other games are not touched.'),
              btn('Yes, erase it', () => {
                store.wipe();
                keep();
                title();
              }),
              btn('Keep it', again, 'go soft'),
            ),
          'linkish',
        ),
      );
    show(
      panel(
        '',
        h('h1', {}, 'Settings'),
        sounds(),
        h('h2', {}, 'For parents'),
        ...cfg.grownups.map((t) => h('p', {}, t)),
        h('h2', {}, 'Progress'),
        h('p', {}, `${done} of ${LEVELS.length} puzzles solved.`),
        cfg.report ? cfg.report(prog, LEVELS) : null,
        h('h2', {}, `${cfg.word}s`),
        h(
          'div',
          { class: 'row' },
          (() => {
            const b = h(
              'button',
              {
                class: 'pill',
                type: 'button',
                'aria-pressed': String(prog.unlockAll),
                onclick: () => {
                  prog.unlockAll = !prog.unlockAll;
                  keep();
                  b.setAttribute('aria-pressed', String(prog.unlockAll));
                },
              },
              'Unlock everything',
            );
            return b;
          })(),
        ),
        h('h2', {}, 'Keep progress safe'),
        h(
          'p',
          {},
          'Progress is saved in this browser. In the settings on the home screen, you can back up every game at once, or move everything to another device.',
        ),
        wipeRow,
        h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back))),
      ),
      { esc: back },
    );
  }
  $('#menuBtn').onclick = pause;
  if (!keep()) toast('This browser is blocking saved data, so progress will be lost when the page closes.', 8000);
  addEventListener('resize', () => stage.panTo(stage.pan));
  persist();
  title();
  return { title, map, one, level };
}
