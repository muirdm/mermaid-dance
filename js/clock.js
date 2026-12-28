// One clock for everything that moves. It never runs faster than it needs to: 60 pictures a second look smooth, and a screen that could do 120 would only empty the battery twice as fast.
// It stops as soon as draw(now) says false, or when the function that comes back is called.
// rate(now) may ask for less, for things that hardly move, or for 0 while nobody can see them.
export function clock(draw, rate = () => 60) {
  let last = 0,
    on = true;
  const tick = (now) => {
    if (!on) return;
    requestAnimationFrame(tick);
    const fps = rate(now);
    if (!fps || now - last < 1000 / fps - 4) return;
    last = now;
    if (draw(now) === false) on = false;
  };
  requestAnimationFrame(tick);
  return () => (on = false);
}
