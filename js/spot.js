// Where in a drawing is her finger? From where the drawing is on the page, and nothing else.
// getScreenCTM() would say so, too, but on an iPad it is wrong for a page inside of a frame (see index.html): every place came out as the upper left corner.
export function spot(svg, x, y) {
  const r = svg.getBoundingClientRect(),
    v = svg.viewBox.baseVal,
    k = Math.min(r.width / v.width, r.height / v.height) || 1;
  return [v.x + (x - r.left - (r.width - v.width * k) / 2) / k, v.y + (y - r.top - (r.height - v.height * k) / 2) / k];
}
