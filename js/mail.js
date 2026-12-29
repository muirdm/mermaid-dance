// The gull post: one game leaves something for another one, and it is picked up there the next time she comes by.
const KEY = 'mermaid-mail/v1';
const read = () => {
  try {
    const m = JSON.parse(localStorage.getItem(KEY));
    return m && typeof m === 'object' ? m : {};
  } catch {
    return {};
  }
};
const write = (m) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
    return true;
  } catch {
    return false; /* no room: the gull keeps its hat on */
  }
};
// what: { item } or { pal }
export const post = (to, what) => {
  const m = read();
  (m[to] = Array.isArray(m[to]) ? m[to] : []).push(what);
  return write(m);
};
export const waiting = (to) => (Array.isArray(read()[to]) ? read()[to].filter(Boolean) : []);
// Take the first one out.
export const take = (to) => {
  const m = read(),
    [x] = waiting(to);
  m[to] = waiting(to).slice(1);
  write(m);
  return x;
};
