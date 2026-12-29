// The table where two captains trade, on the screen. What is allowed is in deal.js.
import { h, btn, panel, first } from '../js/ui.js';
import { me } from '../js/frame.js';
import { face } from '../js/party.js';
import * as audio from '../js/audio.js';
import { PORTS, RARE, itemOf } from './world.js';
import { SHIPS } from './ship.js';
import { pic } from './goods.js';
import { Deal, empty, mark } from './deal.js';
export class Table extends Deal {
  // Who is here, and where are they?
  lobby() {
    this.lobbied = true;
    const L = this.others(),
      out = () => {
        this.lobbied = false;
        this.o.hide();
      };
    this.o.show(
      panel(
        '',
        h('h1', {}, 'Friends'),
        h(
          'p',
          {},
          'Every captain has other prices, and is known in other places. Meet in the same harbor to trade crates. Coins and rare things can fly to any harbor.',
        ),
        L.length
          ? L.map((q) =>
              h(
                'div',
                { class: 'tw-friend' },
                h('span', { class: 'tw-face' }, face(this.look(q.seat))),
                h(
                  'div',
                  {},
                  h('b', {}, q.name),
                  h(
                    'p',
                    {},
                    `${q.boat || 'Her ship'}, a ${SHIPS[q.n].name.toLowerCase()}. ${q.sea ? 'At sea right now.' : q.at ? `In ${PORTS[q.at].name}.` : ''}`,
                  ),
                  q.knows?.length ? h('i', {}, `Can buy ${q.knows.map((g) => RARE[g].name.toLowerCase()).join(', ')}`) : null,
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'tw-b big',
                    disabled: q.sea,
                    onclick: () => (
                      audio.wake(),
                      (this.asked = q.seat),
                      this.send(q.seat, { k: 'ask' }),
                      out(),
                      this.o.toast(`You asked ${q.name}.`, 2600)
                    ),
                  },
                  'Trade',
                ),
              ),
            )
          : h('p', { class: 'tw-note' }, 'Nobody else is on the water yet. They have to open Tradewind and start.'),
        h('div', { class: 'row', style: 'margin-top:14px' }, first(btn('Close', out))),
      ),
      { esc: out },
    );
  }
  asks(s) {
    audio.done();
    this.o.show(
      panel(
        'small',
        h('div', { class: 'tw-face mid' }, face(this.look(s))),
        h('h1', {}, `${this.name(s)} wants to trade`),
        h(
          'div',
          { class: 'row mid' },
          first(btn('Show me', () => (this.send(s, { k: 'yes' }), this.start(s)))),
          btn('Not now', () => (this.o.hide(), this.send(s, { k: 'busy' })), 'go soft'),
        ),
      ),
      { esc: () => (this.o.hide(), this.send(s, { k: 'busy' })) },
    );
  }
  shook(who) {
    audio.fanfare();
    this.o.show(
      panel(
        'small',
        h('h1', {}, 'Deal!'),
        h('p', {}, `You and ${who} shake hands.`),
        h('div', { class: 'row mid' }, first(btn('Go on', () => this.o.hide()))),
      ),
      { esc: () => this.o.hide() },
    );
  }
  draw() {
    const D = this.deal,
      c = this.o.c(),
      who = this.name(D.with),
      worth = (o) => Math.round(o.coins + Object.entries(o.g).reduce((s, [g, n]) => s + itemOf(g).base * n, 0)),
      side = (title, look, o, ok, mine) =>
        h(
          'div',
          { class: `tw-side${ok ? ' ok' : ''}` },
          h('header', {}, h('span', { class: 'tw-face' }, face(look)), h('b', {}, title), ok ? h('i', {}, 'agrees') : null),
          empty(o) ? h('p', { class: 'tw-note' }, mine ? 'Tap below what you want to give.' : 'Nothing yet.') : null,
          Object.entries(o.g).map(([g, n]) =>
            h(
              'div',
              { class: 'tw-put' },
              pic(g, 40),
              h('span', {}, `${n} ${itemOf(g).name}`),
              mine
                ? [
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'tw-b sq',
                        'aria-label': 'Less',
                        onclick: () => this.put((q) => (q.g[g] > 1 ? q.g[g]-- : delete q.g[g])),
                      },
                      '−',
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'tw-b sq',
                        'aria-label': 'More',
                        disabled: n >= Math.floor(c.goods[g]?.n || 0),
                        onclick: () => this.put((q) => q.g[g]++),
                      },
                      '+',
                    ),
                  ]
                : null,
            ),
          ),
          o.coins
            ? h(
                'div',
                { class: 'tw-put' },
                pic('coin', 40),
                h('span', {}, `${o.coins} coins`),
                mine
                  ? h(
                      'button',
                      { type: 'button', class: 'tw-b sq', 'aria-label': 'No coins', onclick: () => this.put((q) => (q.coins = 0)) },
                      '−',
                    )
                  : null,
              )
            : null,
          empty(o) ? null : h('p', { class: 'tw-note' }, `Usually worth about ${worth(o)}`),
        ),
      have = Object.keys(c.goods).filter((g) => !D.mine.g[g] && c.goods[g].n >= 1 && (!D.far || RARE[g])),
      full = !this.fits(),
      nothing = empty(D.mine) && empty(D.his),
      off = () => {
        this.send(D.with, { k: 'off' });
        this.stop();
      };
    this.o.show(
      panel(
        'wide tw-table',
        h(
          'div',
          { class: 'tw-sides' },
          side(me().name, me().look, D.mine, D.ok, true),
          side(who, this.look(D.with), D.his, D.hisOk, false),
        ),
        D.far
          ? h(
              'p',
              { class: 'tw-note' },
              `${who} is in another harbor, so a gull has to carry everything. It can take coins and rare things, but no crates. Meet in the same harbor to trade those.`,
            )
          : null,
        h('h3', {}, D.far ? 'What a gull can carry' : 'On board'),
        h(
          'div',
          { class: 'tw-give' },
          have.map((g) =>
            h(
              'button',
              { type: 'button', onclick: () => this.put((q) => (q.g[g] = 1)) },
              pic(g, 40),
              h('b', {}, itemOf(g).name),
              h('i', {}, String(Math.floor(c.goods[g].n))),
            ),
          ),
          [50, 500]
            .filter((n) => c.coins - D.mine.coins >= n)
            .map((n) =>
              h('button', { type: 'button', onclick: () => this.put((q) => (q.coins += n)) }, pic('coin', 40), h('b', {}, `${n} coins`)),
            ),
        ),
        full ? h('p', { class: 'tw-note' }, 'That does not fit into your hold.') : null,
        h(
          'div',
          { class: 'row mid' },
          h(
            'button',
            {
              type: 'button',
              class: 'go',
              disabled: full || nothing || !!D.ok,
              onclick: () => (
                audio.wake(),
                (D.ok = mark(D.mine, D.his)),
                this.send(D.with, { k: 'ok', mark: D.ok }),
                this.settle() || this.draw()
              ),
            },
            D.ok ? `Waiting for ${who}` : 'I agree',
          ),
          btn('Leave the table', off, 'go soft'),
        ),
      ),
      { esc: off },
    );
  }
}
