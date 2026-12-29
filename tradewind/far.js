// Made by tools/distances.mjs: sea miles between the harbors, in tens. The order is the one in world.js.
import { PORTS } from './world.js';
const D =
  '2l 47 1k 57 2k 1y 59 7v 9g af 5r 8e 9y ay 32 5v 8h a2 b1 3a 1y 48 6t 8e 9d 8i 92 95 80 al c6 d5 c9 ct cx 3s e6 gr ic jb ig j0 j3 9y 76 kw nh p2 q1 p6 pq pt go dv 6q pj s4 tp uo tt ud ug lb ii bd 54 qw ti v3 w2 v6 vq vt mp jw cr 6w 4y qa sv ug vf uj v3 v7 m2 j9 c4 6p 5i 1l qa sv ug vf uk v4 v7 m2 j9 c4 73 66 2h w tt st s8 qs y2 ym yq pl ms fn ba ah 6s 57 4f sm rr r6 pp xr yb ye ro ov hq f2 f0 bb 9q 8z 4m q3 p6 ok n4 v8 vs vv t0 qd j7 f3 ea al 90 88 3u 56 n7 ma lp k8 sc sx t0 q5 sz lu hw h3 df bt b2 6n 6a 2z v4 vh ug tf ze zy 101 qx o4 gy hx jp gs f7 eg ba 6v by c0 uo v5 u4 t9 yz zk zn ql pn ih kh ma jd hs h1 dc 8w dy dq 39 s8 rv qt qt xd xy y1 pu pt lx qj sb ol n0 m7 ht dd h4 ff 97 65 ln la k8 k5 qs rd rg ol sc sf rr qr n2 lh kp ga co dm b1 c7 aj 6l lc ky jw k0 qg r1 r4 o9 s0 rr vu v1 rc pr oz kl hz h1 e2 hw fq a4 5s pl s3 to un tw uh uk lh lh hv o4 st u2 t3 sw t3 ou rw p2 jg ga bn ed b2 m6 on q8 r7 qg r1 r4 i2 i2 ef ko pd qn pn pg qo nk sj rb h9 ep bu gh e9 3l en h5 iq jp iy jj jm am bb a7 gs li ms m4 m4 or oy s6 tv ij gh fu lw lf bk 84 bp e8 fs gs g0 gl go 7n 8h 91 fq kg lq l3 l4 on px s2 uq l1 iy ib oe nx e1 al 30 ad bo by dl f9 ft fw 9g cu hf o4 su u4 th th vi uf rt ox w6 u4 tg ne mz p6 lr e8 bb 7p 89 8b 9z cr db de 8y co in pe u3 vd uq uq ru qs o6 la ty tm qc jq jc qz nj g1 d3 4e 6q 7a 7d 90 bs cc cf 88 by i1 or th ur u4 u4 qw pt n7 kc t0 so pe is id qo n9 fq ct 4w z cx fi h3 i2 h6 hq ht 8o 7b 46 au fj gt g5 g6 jo l7 n2 pp j0 jd j2 p6 on er bb 62 4z e8 fz fn'
    .split(' ')
    .map((s) => parseInt(s, 36) * 10);
const K = Object.keys(PORTS);
export const far = (a, b) => {
  const i = K.indexOf(a),
    j = K.indexOf(b);
  if (i === j) return 0;
  return i > j ? D[(i * (i - 1)) / 2 + j] : D[(j * (j - 1)) / 2 + i];
};
