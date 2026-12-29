// A fight with cannons. The ship rolls on the waves, and the cannons with it: the line of fire goes up and down, and the trick is when to fire.
// Heights in units, measured on the other ship: 0 is the water. No screen in here.
import { dice } from './dice.js';
export const ZONES = { hull: [0, 17], deck: [17, 26], sail: [26, 62] };
export class Fight {
  // me: { hull, max, guns, balls, quick }   foe: { name, hull, guns, lv, boss }
  constructor(me, foe, seed = 1) {
    this.r = dice(seed);
    this.t = 0;
    this.me = { ...me, load: 1, turn: 0, away: false };
    this.foe = { ...foe, max: foe.hull, sail: 100, load: 2.6, warn: 0 };
    this.shots = [];
    this.ripple = 0; // guns of this broadside that still have to go off
    this.over = null;
    this.fired = 0;
    this.news = [];
    this.wave = 0.9 + this.r() * 0.3;
    this.ph = this.r() * 6;
  }
  // Where the cannons point right now, on the other ship.
  aim(t = this.t) {
    const w = this.wave;
    return 21 + 25 * Math.sin(t * w * 1.35 + this.ph) + 7 * Math.sin(t * w * 2.9 + 1);
  }
  bob(t = this.t) {
    return 3.5 * Math.sin(t * 1.1 + 2);
  }
  smoke() {
    // Captain Halfprice hides in it
    return this.foe.boss && this.foe.hull < this.foe.max * 0.6 && Math.sin(this.t * 0.8) > 0.35;
  }
  get ready() {
    return this.me.load >= 1 && !this.ripple && this.me.turn < 0.2 && this.me.balls - this.fired > 0;
  }
  fire() {
    if (this.over || !this.ready) return false;
    this.ripple = Math.min(this.me.guns, this.me.balls - this.fired);
    this.gap = 0;
    this.me.load = 0;
    return true;
  }
  turn(on) {
    this.me.away = on;
  }
  leave() {
    if (this.foe.sail <= 0 && !this.over) this.end('away');
  }
  end(how) {
    this.over = how;
    this.news.push({ k: how });
  }
  step(dt) {
    if (this.over) return;
    this.t += dt;
    const { me, foe } = this;
    me.turn += ((me.away ? 1 : 0) - me.turn) * Math.min(1, dt * 5);
    if (!this.ripple) me.load = Math.min(1, me.load + (dt / (me.quick ? 1.9 : 3.4)) * (1 + 0.15 * (me.pal || 0)) * (me.away ? 0.6 : 1));
    if (this.ripple && (this.gap -= dt) <= 0) {
      this.gap = Math.min(0.13, 0.7 / me.guns);
      this.ripple--;
      this.fired++;
      this.shots.push({ mine: true, y: this.aim() + (this.r() - 0.5) * 3, t: 0, n: this.ripple });
      this.news.push({ k: 'bang', mine: true, n: this.ripple });
    }
    // the other side: first they open the hatches, then it bangs
    foe.load -= dt;
    if (foe.load <= 1.1 && !foe.warn) {
      foe.warn = 1;
      this.news.push({ k: 'warn' });
    }
    if (foe.load <= 0) {
      foe.load = 4.6 - Math.min(1.2, foe.lv * 0.25) + this.r() * 1.4;
      foe.warn = 0;
      for (let i = 0; i < foe.guns; i++) this.shots.push({ t: -i * 0.12, n: i, hit: this.r() < 0.8, y: 4 + this.r() * 22 });
      this.news.push({ k: 'bang' });
    }
    for (const s of this.shots) {
      s.t += dt / 0.75;
      if (s.t < 1 || s.done) continue;
      s.done = true;
      if (s.mine) {
        const y = s.y - this.bob();
        if (y >= 0 && y < 17) {
          foe.hull -= 7;
          this.news.push({ k: 'hull', y: s.y });
        } else if (y >= 17 && y < 26) {
          foe.hull -= 3;
          foe.load += 0.35;
          this.news.push({ k: 'deck', y: s.y });
        } else if (y >= 26 && y < 62) {
          const was = foe.sail;
          foe.sail -= foe.boss ? 5 : 13;
          this.news.push({ k: 'sail', y: s.y, torn: was > 0 && foe.sail <= 0 });
        } else this.news.push({ k: 'miss', y: s.y });
        if (foe.hull <= 0) return this.end('won');
      } else {
        // turned away, she is a narrow target
        const hit = s.hit && this.r() > me.turn * 0.86;
        if (hit) me.hull -= (4.5 + foe.lv * 1.3) * (1 - 0.15 * (me.armor || 0));
        this.news.push({ k: hit ? 'ouch' : 'splash', y: s.y });
        if (me.hull <= me.max * 0.12) return this.end('lost');
      }
    }
    this.shots = this.shots.filter((s) => s.t < 1.05);
    // no balls and no way to get away: they come aboard
    if (me.balls - this.fired <= 0 && !this.ripple && !this.shots.length && foe.sail > 0) this.end('lost');
  }
}
