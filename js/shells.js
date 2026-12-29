// The page furniture each game needs. boot.js puts one of these in place when she picks a game.
const MENU =
  '<button id="menuBtn" type="button" aria-label="Menu"><svg viewBox="0 0 40 40"><path d="M9 13H31M9 20H31M9 27H31" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></button>';
const BUBBLE = '<div id="bubble" hidden><b class="who"></b><p aria-live="polite"></p></div>';
const TAIL = '<div id="overlay" hidden></div><div id="toast" role="status" hidden></div>';
const SHORE =
  '<svg class="shoreV" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M40 0 H20 C4 90 34 170 20 260 S6 420 22 520 S34 680 18 780 S8 920 20 1000 H40Z"/></svg>';
export const TYPING = `<main id="game"><section id="stage" aria-label="Story"><div id="scenery"></div><div id="actors"></div><div id="fx" aria-hidden="true"></div><div id="necklace" aria-hidden="true"></div><div id="tokens" aria-hidden="true"></div>${BUBBLE}${MENU}</section>
  <section id="console" aria-label="Typing"><svg class="shore" viewBox="0 0 1600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 V22 C120 2 210 34 340 22 S560 4 700 20 S930 36 1060 20 S1330 4 1440 22 S1560 26 1600 16 V40Z"/></svg><div id="strip"></div><div id="kbd"></div></section>${TAIL}</main>`;
export const CODE = `<main id="game"><section id="stage" aria-label="Story"><div id="scenery"></div><div id="actors"></div><div id="board"></div><div id="fx" aria-hidden="true"></div><div id="tokens" aria-hidden="true"></div><div id="hud" hidden></div><div id="bow" aria-hidden="true"></div>${BUBBLE}<div id="goon"></div>${MENU}</section>
  <section id="tray" aria-label="What happened"><div id="said" aria-live="polite"></div><div id="mem"></div></section><section id="bench" aria-label="Your program">${SHORE}<div id="brief"></div><div id="edhost"></div><div id="foot"></div></section>${TAIL}</main>`;
export const ADVENTURE = `<main id="game"><section id="stage" aria-label="Story"><div id="scenery"></div><div id="actors"></div><div id="fx" aria-hidden="true"></div><div id="tokens" aria-hidden="true"></div><div id="hud" hidden></div><div id="badges" aria-hidden="true"></div>${BUBBLE}<div id="goon"></div>${MENU}</section>
  <section id="desk" aria-label="Puzzle">${SHORE}<div id="deskhead"></div><div id="deskbody"></div><div id="deskfoot"></div></section>${TAIL}</main>`;
export const ACTION = `<main id="game" class="act"><section id="stage" aria-label="The game"><canvas id="world"></canvas><div id="stats" hidden></div><div id="foe" hidden></div>${MENU}</section>${TAIL}</main>`;
export const STORY = `<main id="game" class="st-game"><section id="st-top" aria-label="The theater"></section><section id="st-desk" aria-label="The story"></section>${MENU}${TAIL}</main>`;
export const MACHINE = `<main id="game" class="act mk"><header id="mk-top"></header><section id="mk-board" aria-label="The room"></section><section id="mk-tray" aria-label="Parts"></section>${MENU}${TAIL}</main>`;
export const YOUNG = `<main id="game" class="yg"><div id="yg-scene" aria-hidden="true"></div><section id="yg-play" aria-label="The game"></section>${MENU}${TAIL}</main>`;
export const REEF = `<main id="game" class="reef"><section id="rf-stage" aria-label="The games"></section>${MENU}${TAIL}</main>`;

export const MERPAL = `<main id="game" class="act merpal"><section id="stage" aria-label="The game"><canvas id="world"></canvas>${MENU}</section>${TAIL}</main>`;
export const INSIDE = `<main id="game" class="act inside"><section id="stage" aria-label="The game"><canvas id="world"></canvas>${MENU}</section>${TAIL}</main>`;
export const TWO = `<main id="game" class="act two"><section id="stage" aria-label="The game"><canvas id="world"></canvas>${MENU}</section>${TAIL}</main>`;
export const TRADEWIND = `<main id="game" class="act tradewind"><section id="stage" aria-label="The game"><canvas id="world"></canvas>${MENU}</section>${TAIL}</main>`;
