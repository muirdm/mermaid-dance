import { render } from './tracks.js';
import { SR } from './synth.js';
onmessage = (e) => {
  const { L, R } = render(e.data);
  postMessage({ id: e.data, sr: SR, L, R }, [L.buffer, R.buffer]);
};
