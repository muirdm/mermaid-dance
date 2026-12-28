// Every creature is a flat paper puppet in its own viewBox. Creatures stand on the
// right of the stage and look left; Biscuit swims on the left and looks right.
const INK = '#2a1838';
let uid = 0;

const eye = (x, y, r = 7, look = -1) =>
  `<g class="blink" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="none"/><circle cx="${x + look * r * 0.22}" cy="${y + r * 0.08}" r="${r * 0.72}" fill="${INK}" stroke="none"/><circle cx="${x + look * r * 0.22 + r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.25}" fill="#fff" stroke="none"/></g>`;
const blush = (x, y, r = 8) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#ff6f7d" opacity=".45" stroke="none"/>`;
const line = (d, w = 4, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const ART = {
  pudding: [
    '0 0 200 230',
    `
    <path d="M60 200 l-12 18 M84 208 l-6 18 M112 208 l6 18 M136 200 l12 18" fill="none" stroke="#e8708f" stroke-width="8" stroke-linecap="round"/>
    <path d="M42 160 C40 122 66 104 98 104 C132 104 156 124 154 162 C152 196 128 212 98 212 C68 212 44 196 42 160Z" fill="#ff8fb8"/><path data-in="" d="M50 178 Q98 196 146 178 M58 194 Q98 208 138 194" fill="none" stroke="#e8708f" stroke-width="5" stroke-linecap="round"/>
    <path d="M44 150 C24 150 14 136 18 122 M152 150 C172 148 182 160 180 176" fill="none" stroke="#ff8fb8" stroke-width="11" stroke-linecap="round"/><path d="M180 176 C180 194 164 198 160 186" fill="none" stroke="#c9ced9" stroke-width="7" stroke-linecap="round"/>
    <path d="M12 84 C30 34 60 14 100 14 C142 14 172 36 188 84 C160 70 130 100 100 100 C70 100 40 70 12 84Z" fill="#23264f"/><path data-in="" d="M18 78 C42 68 70 92 100 92 C130 92 158 68 182 78" fill="none" stroke="#ffd45e" stroke-width="6" stroke-linecap="round"/>
    <circle cx="100" cy="50" r="15" fill="#fff"/><path d="M88 66 h24 v9 h-24z" fill="#fff"/><circle cx="94" cy="50" r="4" fill="${INK}"/><circle cx="106" cy="50" r="4" fill="${INK}"/>
    ${eye(80, 134, 10)}${eye(116, 134, 10)}${line('M66 118 L90 124 M130 118 L108 124', 5)}${line('M84 164 Q98 154 112 164', 4.5)}${blush(64, 156, 9)}${blush(134, 156, 9)}`,
  ],
  polly: [
    '0 0 200 190',
    `
    <path d="M158 92 C182 62 198 62 196 82 C186 94 186 104 196 118 C194 138 176 134 156 112Z" fill="#ff9d2e"/><path d="M80 42 C94 10 132 8 144 36 L138 56Z" fill="#ffd45e"/><path d="M96 146 C100 170 124 176 134 160 L130 140Z" fill="#ffd45e"/>
    <path d="M22 96 C26 54 66 34 108 38 C146 42 168 66 168 98 C168 130 138 152 104 152 C64 152 26 134 22 96Z" fill="#2fb7a3"/><path data-in="" d="M92 62 C104 82 104 114 92 134 M118 58 C132 82 132 114 118 140" fill="none" stroke="#ff8fb8" stroke-width="7" stroke-linecap="round"/>
    <path d="M34 78 C12 78 2 96 14 118 C22 124 30 120 34 112 C44 104 44 88 34 78Z" fill="#ffc23d"/>${line('M10 102 Q24 100 36 104', 4)}
    <path class="flap" style="transform-origin:104px 104px" d="M100 100 C122 92 138 104 136 124 C118 128 104 120 98 108Z" fill="#1f8a7c"/>${eye(62, 80, 12)}${line('M46 60 L72 66', 5)}${blush(70, 110, 9)}`,
  ],

  biscuit: [
    '-24 -6 280 160',
    `
    <g class="wag" style="transform-origin:26px 98px"><path d="M28 98 C10 84 -6 76 -16 80 C-8 90 -2 97 0 102 C-8 108 -14 118 -12 127 C4 125 18 113 30 104Z" fill="#4f86b8"/></g>
    <path d="M124 38 C122 16 104 4 90 3 C98 16 98 32 92 48Z" fill="#4f86b8"/>
    <path d="M18 98 C40 60 90 28 142 32 C178 34 204 50 214 68 C230 68 246 74 248 84 C249 94 234 99 214 99 C190 122 130 130 84 114 C58 106 36 104 18 98Z" fill="#6aa8d8"/>
    <path d="M247 88 C246 95 232 99 214 99 C190 122 130 130 84 114 C122 112 156 92 200 90 C218 90 236 90 247 88Z" fill="#e8f4fb"/>
    <g class="flap" style="transform-origin:138px 104px"><path d="M148 102 C146 124 130 142 112 147 C112 130 116 114 126 102Z" fill="#4f86b8"/></g>
    ${line('M247 87 C230 92 212 92 200 84', 3.5)}${blush(196, 94, 9)}${eye(192, 68, 8.5, 1)}${line('M183 54 Q191 48 199 53', 3.5)}`,
  ],

  gill: [
    '0 0 260 200',
    `
    <g><path d="M196 96 C216 72 238 66 250 70 C242 84 240 106 250 126 C234 128 214 118 196 106Z" fill="#e0552f"/>
    <path d="M90 52 C108 20 150 18 170 44 L160 62 L96 62Z" fill="#e0552f"/>
    <path d="M36 100 C52 56 104 42 146 52 C182 60 204 82 206 100 C204 120 180 142 142 150 C100 156 52 142 36 100Z" fill="#ff8a4c"/>
    <path d="M116 50 C104 78 104 122 116 152 L136 151 C124 122 124 78 138 51Z M160 57 C152 82 152 118 160 144 L176 134 C170 116 170 86 176 67Z" fill="#fff1e0"/>
    <path class="flap" style="transform-origin:128px 104px" d="M126 98 C146 92 160 104 158 120 C142 122 128 114 124 106Z" fill="#e0552f"/></g>
    ${eye(72, 90, 10)}<g fill="none" stroke="${INK}" stroke-width="4"><circle cx="72" cy="90" r="17"/><path d="M89 88 L112 82"/><path d="M55 88 L46 84"/></g>
    ${line('M42 114 Q56 124 68 116')}
    <path d="M60 46 L98 34 L118 50 L80 62Z" fill="#23264f"/><path d="M78 58 L80 70 Q96 70 104 60 L103 52Z" fill="#343a70"/>${line('M89 47 L66 54 L64 72', 3, '#ffd45e')}<circle cx="64" cy="75" r="5" fill="#ffd45e"/>
    <g class="bob2"><path d="M196 166 l16 -10 v20z" fill="#2d9e8f"/><ellipse cx="184" cy="166" rx="18" ry="12" fill="#58cbb8"/>${eye(176, 163, 5)}</g>
    <g class="bob3"><path d="M132 182 l16 -10 v20z" fill="#c23a72"/><ellipse cx="120" cy="182" rx="18" ry="12" fill="#f07aa8"/>${eye(112, 179, 5)}</g>`,
  ],

  pinch: [
    '0 0 240 200',
    `
    <path d="M96 150 C84 90 116 34 160 26 C158 20 166 10 176 14 C180 18 178 24 174 28 C214 46 236 104 220 152 C200 172 120 172 96 150Z" fill="#f2a7c3"/>
    <path d="M118 146 C112 104 134 60 166 48 M150 156 C148 120 162 82 184 62 M184 158 C186 130 194 104 204 90" fill="none" stroke="#d1689a" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="108" cy="146" rx="30" ry="26" fill="#a83e6d"/>
    <path d="M60 178 L74 160 M84 188 L92 166 M112 190 L112 168" stroke="#d6432f" stroke-width="9" stroke-linecap="round"/>
    <path d="M44 146 C44 118 70 106 92 112 C114 116 120 140 112 158 C98 176 52 174 44 146Z" fill="#f2643f"/>
    <path d="M66 116 L58 90 M90 112 L90 86" stroke="#f2643f" stroke-width="7" stroke-linecap="round"/>
    ${eye(57, 84, 11)}${eye(90, 80, 11)}${line('M44 70 L64 74 M104 64 L82 70', 5)}${line('M62 154 Q74 144 86 154')}
    <g class="flap" style="transform-origin:46px 150px"><path d="M50 148 L30 136" stroke="#f2643f" stroke-width="10" stroke-linecap="round"/><path d="M34 140 C10 142 0 120 10 102 C14 112 20 114 24 116 C22 106 28 98 36 96 C48 112 48 132 34 140Z" fill="#f2643f"/></g>
    <g class="notes" fill="#a83e6d" font-family="'Sansita Swashed'" font-weight="600" font-size="22" stroke="none"><text x="196" y="22">hee</text></g>`,
  ],

  duncan: [
    '0 0 340 220',
    `
    <g class="wag" style="transform-origin:286px 104px"><path d="M280 98 C300 70 314 44 334 34 C328 66 324 86 318 104 C326 118 332 134 332 152 C310 144 294 126 280 114Z" fill="#5f7192"/></g>
    <path d="M150 46 C166 20 186 6 206 4 C202 24 206 42 214 56Z" fill="#5f7192"/>
    <path d="M20 104 C40 58 104 38 168 42 C224 46 268 76 290 104 C262 138 210 164 150 166 C92 168 34 148 20 104Z" fill="#8093b8"/>
    <path d="M24 116 C70 128 210 132 278 114 C250 144 204 164 150 166 C96 168 44 152 24 116Z" fill="#eef2fa"/>
    <path d="M34 122 L44 136 L53 124 L63 139 L73 126 L83 141 L93 128 L101 140 L110 128Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${line('M30 120 Q70 130 116 126', 4)}
    ${eye(78, 88, 11)}${line('M62 70 Q74 62 88 70', 4)}${blush(104, 110, 11)}
    <path d="M132 52 C122 84 122 130 136 166 L166 166 C152 130 152 84 164 44Z" fill="#ff5f6e"/><path d="M127 74 L152 70 M124 98 L152 96 M126 122 L154 122 M131 146 L158 146" stroke="#ffd45e" stroke-width="8"/>
    <path d="M140 160 C134 182 138 200 130 214 L158 214 C164 198 160 182 166 162Z" fill="#ff5f6e"/><path d="M137 184 L162 184 M135 202 L160 202" stroke="#ffd45e" stroke-width="7"/>
    <g class="flap" style="transform-origin:196px 146px"><path d="M186 142 C180 172 158 192 138 196 C142 172 152 152 166 140Z" fill="#5f7192"/>${line('M170 202 L116 168 M112 200 L160 168', 5, '#c98a2e')}<circle cx="114" cy="167" r="6" fill="#c98a2e"/><circle cx="163" cy="166" r="6" fill="#c98a2e"/></g>`,
  ],

  moss: [
    '0 0 320 220',
    `
    <path d="M236 176 C262 176 286 184 296 198 C272 204 244 200 226 190Z" fill="#7a9a52"/>
    <path d="M100 160 C92 184 78 200 58 206 C50 190 62 168 82 154Z M196 170 C200 190 194 208 180 214 C166 204 166 186 172 168Z" fill="#8fb262"/>
    <path d="M86 160 C84 88 136 44 194 46 C252 50 284 106 272 164 C214 186 140 186 86 160Z" fill="#4d7a45"/>
    <path d="M140 74 L176 62 L206 78 L200 110 L160 116 L134 98Z M216 76 L244 92 L254 124 L224 126 L208 110Z M112 106 L128 104 L152 122 L144 154 L104 152Z M166 124 L204 118 L216 134 L208 162 L158 162Z M226 134 L258 132 L260 156 L220 162Z" fill="#84ad55"/>
    <path d="M190 48 C190 34 198 24 208 24 M216 52 C222 40 232 38 240 42 M160 52 C156 40 148 36 142 40" stroke="#a8cc6a" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M96 158 C70 164 50 150 38 132 C24 128 16 112 20 96 C26 74 56 66 76 80 C92 92 92 112 108 124Z" fill="#a3c472"/>
    ${eye(50, 102, 9)}${line('M38 88 Q48 80 60 88')}${line('M26 122 Q40 130 54 122')}${line('M66 128 Q78 138 90 140 M74 116 Q84 126 96 128', 3, '#7a9a52')}${blush(66, 114)}
    <g class="glasses" fill="#d9f2ff" fill-opacity=".85" stroke="#8a4b22" stroke-width="4.5"><circle cx="38" cy="68" r="13"/><circle cx="68" cy="64" r="13"/><path d="M51 66 L55 65"/></g>`,
  ],

  otto: [
    '0 0 300 260',
    `
    <g fill="none" stroke-linecap="round" stroke-width="22"><g stroke="#b3388a"><path d="M112 150 C70 176 60 206 30 200"/><path d="M190 150 C232 176 240 206 270 200"/></g><g stroke="#d957ac"><path d="M128 160 C110 196 118 230 88 240"/><path d="M174 160 C192 196 184 230 214 240"/><path d="M142 164 C140 200 150 220 138 244"/><path d="M162 164 C164 196 156 222 174 244"/>
    <path class="flap" style="transform-origin:110px 130px" d="M112 132 C76 134 52 120 40 92"/><path class="flap" style="transform-origin:190px 130px" d="M190 132 C226 134 250 120 262 92"/></g></g>
    <g class="flap" style="transform-origin:110px 130px"><ellipse cx="38" cy="80" rx="34" ry="8" fill="#fff"/><path d="M18 76 C20 58 56 58 58 76Z" fill="#ffb84d"/><circle cx="38" cy="58" r="5" fill="#ff5f6e"/></g>
    <g class="flap" style="transform-origin:190px 130px"><ellipse cx="264" cy="80" rx="34" ry="8" fill="#fff"/><rect x="250" y="48" width="26" height="28" rx="5" fill="#7fe0c3"/><path d="M276 54 q12 2 10 12 q-2 6 -10 6" fill="none" stroke="#7fe0c3" stroke-width="5"/></g>
    <path d="M92 138 C74 90 94 30 150 30 C206 30 226 90 208 138 C200 172 100 172 92 138Z" fill="#e874c0"/>
    <circle cx="176" cy="54" r="8" fill="#f3a5d8"/><circle cx="194" cy="74" r="6" fill="#f3a5d8"/><circle cx="116" cy="58" r="6" fill="#f3a5d8"/>
    ${eye(126, 102, 13)}${eye(170, 102, 13)}${line('M130 130 Q148 144 166 130')}${blush(108, 122, 10)}${blush(190, 122, 10)}
    <path d="M150 158 L128 146 L128 172Z M150 158 L172 146 L172 172Z" fill="#23264f"/><circle cx="150" cy="158" r="6" fill="#ffd45e"/>
    <path d="M124 34 C118 6 140 -4 150 8 C164 -6 186 8 176 36 C160 28 140 28 124 34Z" fill="#fff"/>`,
  ],

  norman: [
    '0 0 200 200',
    `
    <path d="M98 18 C108 18 116 60 126 68 C138 74 182 66 186 78 C188 88 150 106 146 118 C144 132 168 170 158 178 C148 184 116 154 102 154 C88 154 56 186 46 178 C36 170 58 132 56 118 C52 106 10 92 14 80 C18 68 62 74 74 68 C84 60 88 18 98 18Z" fill="#ffc23d"/>
    <g fill="#ff9d2e"><circle cx="98" cy="48" r="5"/><circle cx="50" cy="84" r="5"/><circle cx="150" cy="86" r="5"/><circle cx="66" cy="152" r="5"/><circle cx="138" cy="152" r="5"/><circle cx="118" cy="70" r="3.5"/></g>
    ${line('M72 100 Q82 108 92 100 M110 100 Q120 108 130 100')}${line('M92 120 Q101 128 110 120')}${blush(70, 114)}${blush(132, 114)}
    <path d="M84 52 C80 30 100 -4 140 10 C130 14 124 30 122 52 C112 44 96 44 84 52Z" fill="#6b5bd6"/><path d="M80 54 Q102 40 126 54" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="142" cy="12" r="8" fill="#fff"/>
    <g class="notes" fill="#fff" stroke="none" font-family="'Sansita Swashed'" font-weight="600"><text x="152" y="50" font-size="24">z</text><text x="170" y="32" font-size="18">z</text></g>`,
  ],

  glimmer: [
    '0 0 220 200',
    `
    <path d="M178 112 C196 92 210 90 218 94 C212 108 212 126 218 140 C204 142 190 134 178 124Z" fill="#3d3a78"/>
    <path d="M30 118 C34 70 78 48 120 56 C164 64 188 96 186 120 C180 160 132 178 90 172 C52 166 28 150 30 118Z" fill="#5a55a8"/>
    <path d="M34 134 C62 150 104 148 128 130 C126 160 106 174 86 172 C56 168 38 154 34 134Z" fill="#2a1838"/>
    <path d="M46 141 L52 152 L60 145Z M70 147 L77 158 L85 147Z M96 146 L104 155 L111 141Z" fill="#fff"/>
    <path d="M104 58 C104 24 78 10 58 18" fill="none" stroke="#3d3a78" stroke-width="6" stroke-linecap="round"/>
    <g class="glow"><circle cx="52" cy="24" r="28" fill="#fff3a8" opacity=".35" stroke="none"/><circle cx="52" cy="24" r="13" fill="#fff3a8"/></g>
    ${eye(74, 102, 15)}${eye(116, 100, 13)}${blush(56, 124, 9)}
    <path class="flap" style="transform-origin:140px 130px" d="M140 122 C160 120 170 134 166 150 C150 150 138 142 134 132Z" fill="#3d3a78"/>`,
  ],

  puck: [
    '0 0 240 220',
    `
    <g fill="#e8a91c"><path d="M112 18 l10 -18 l10 18z M56 40 l-6 -20 l20 10z M176 40 l8 -20 l-20 10z M24 92 l-22 -6 l20 -14z M212 92 l22 -6 l-20 -14z M28 148 l-20 10 l12 -22z M206 148 l20 10 l-12 -22z M80 192 l-6 20 l22 -12z M156 192 l8 20 l-22 -12z"/></g>
    <circle cx="118" cy="108" r="92" fill="#ffd23f"/><path d="M34 132 C60 170 176 170 202 132 C196 176 160 200 118 200 C76 200 42 176 34 132Z" fill="#fff6d6"/>
    <g fill="#e8a91c"><circle cx="150" cy="44" r="7"/><circle cx="172" cy="62" r="5"/><circle cx="82" cy="40" r="6"/></g>
    <path d="M58 82 H108 C108 104 98 112 84 112 C68 112 58 104 58 82Z M122 82 H172 C172 104 162 112 146 112 C132 112 122 104 122 82Z" fill="${INK}"/><path d="M54 82 H176" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M68 90 l12 0 M132 90 l12 0" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    ${line('M100 132 Q114 126 130 134', 5)}${blush(60, 126, 10)}${blush(174, 126, 10)}
    <path d="M118 166 L92 152 L92 182Z M118 166 L144 152 L144 182Z" fill="#c2255c"/><circle cx="118" cy="166" r="7" fill="#ff8fab"/>`,
  ],

  evie: [
    '0 0 280 240',
    `
    <path d="M252 214 C180 236 120 214 136 178 C150 150 216 168 214 128 C212 98 160 104 128 104" fill="none" stroke="#2fb58a" stroke-width="44" stroke-linecap="round"/>
    <path d="M246 222 C186 238 134 220 144 188 C158 164 224 178 224 130" fill="none" stroke="#a8f0c8" stroke-width="9" stroke-linecap="round"/>
    <path d="M150 104 C146 132 112 146 78 138 C44 130 30 108 40 86 C50 62 90 54 118 62 C142 70 152 84 150 104Z" fill="#3fd0a0"/>
    ${eye(74, 90, 12)}${eye(108, 88, 11)}<path d="M58 112 Q82 118 104 110 Q100 132 80 132 Q62 130 58 112Z" fill="#7a1f3d"/>${blush(52, 106)}${blush(126, 106)}
    <path d="M74 60 L98 4 L122 62 Q98 50 74 60Z" fill="#ff5f8a"/><path data-in="" d="M82 42 L112 38 M89 24 L105 22" stroke="#ffd45e" stroke-width="7"/><circle cx="98" cy="4" r="9" fill="#ffd45e"/>
    <g class="glow" fill="#fff06a"><path d="M20 60 l16 -4 l-6 14 l14 -2 l-22 24 l6 -18 l-12 2z M190 60 l16 -4 l-6 14 l14 -2 l-22 24 l6 -18 l-12 2z M254 150 l12 -4 l-4 12 l10 -2 l-18 20 l5 -15 l-10 2z"/></g>`,
  ],

  zaza: [
    '0 0 340 220',
    `
    <path d="M170 60 C236 34 300 60 334 118 C290 112 258 128 236 154 C214 178 190 182 170 182 C150 182 126 178 104 154 C82 128 50 112 6 118 C40 60 104 34 170 60Z" fill="#3c4fa8"/>
    <path d="M170 98 C216 90 252 100 292 108 C262 116 240 132 224 150 C204 168 186 170 170 170 C154 170 136 168 116 150 C100 132 78 116 48 108 C88 100 124 90 170 98Z" fill="#cfd8ff"/>
    <path d="M128 66 C120 46 124 34 134 30 C140 44 146 54 150 62Z M212 66 C220 46 216 34 206 30 C200 44 194 54 190 62Z" fill="#3c4fa8"/>
    <path d="M170 182 C172 200 184 212 200 214" fill="none" stroke="#3c4fa8" stroke-width="7" stroke-linecap="round"/>
    ${eye(144, 114, 12)}${eye(196, 114, 12)}<path d="M146 136 Q170 144 194 136 Q188 160 170 160 Q152 160 146 136Z" fill="#7a1f3d"/><path d="M152 139 Q170 144 188 139 L186 145 Q170 149 154 145Z" fill="#fff"/>
    <path d="M170 174 L148 162 L148 188Z M170 174 L192 162 L192 188Z" fill="#ff5f6e"/><circle cx="170" cy="174" r="6" fill="#ffd45e"/>
    <g fill="#ffd45e"><path d="M60 80 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z M280 80 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z"/></g>`,
  ],

  snip: [
    '0 0 280 240',
    `
    <path d="M150 168 C160 200 190 222 224 226 L236 206 L246 230 L262 212 C240 200 200 190 190 156Z" fill="#b5272f"/>
    <path d="M104 170 L84 210 M124 178 L112 220 M156 178 L160 220" stroke="#b5272f" stroke-width="9" stroke-linecap="round"/>
    <path d="M92 120 C86 80 112 56 142 56 C174 58 196 86 188 126 C184 164 164 186 140 186 C114 186 96 160 92 120Z" fill="#e0404a"/>
    <path d="M100 146 Q140 160 182 146 M108 166 Q140 178 172 166" fill="none" stroke="#b5272f" stroke-width="5"/>
    <path d="M118 62 C96 30 60 30 34 44 M162 62 C184 30 220 30 246 44" fill="none" stroke="#b5272f" stroke-width="4" stroke-linecap="round"/>
    <g class="flap" style="transform-origin:96px 120px"><path d="M100 124 L66 118" stroke="#e0404a" stroke-width="14" stroke-linecap="round"/><path d="M70 126 C36 138 10 112 20 76 C30 90 38 94 44 96 C40 80 48 66 62 62 C82 80 90 112 70 126Z" fill="#e0404a"/></g>
    <g><path d="M184 124 L216 118" stroke="#e0404a" stroke-width="14" stroke-linecap="round"/><path d="M212 126 C244 136 266 110 256 78 C248 90 240 94 234 96 C238 80 230 68 216 64 C198 82 194 112 212 126Z" fill="#e0404a"/></g>
    ${eye(122, 100, 11)}${eye(158, 100, 11)}<path d="M140 124 C126 114 108 124 108 134 C120 132 130 138 140 130 C150 138 160 132 172 134 C172 124 154 114 140 124Z" fill="#fff"/>
    <path d="M102 70 C104 40 176 40 180 70 Q140 58 102 70Z" fill="#23264f"/><path d="M96 74 Q140 58 186 74 L180 82 Q140 68 102 82Z" fill="#343a70"/><circle cx="141" cy="54" r="7" fill="#ffd45e"/>`,
  ],

  dragon: [
    '0 0 340 300',
    `
    <g opacity=".93"><path d="M170 292 C120 290 128 244 176 238 C262 228 296 196 276 154 C262 124 226 122 206 132" fill="none" stroke="#69e3c0" stroke-width="42" stroke-linecap="round"/>
    <path d="M176 238 C262 228 296 196 276 154" fill="none" stroke="#c8fff0" stroke-width="10" stroke-dasharray="4 16" stroke-linecap="round"/>
    <path d="M296 202 l26 6 l-18 -26z M300 170 l28 -4 l-26 -18z M282 136 l22 -16 l-32 -4z M250 118 l8 -26 l-26 14z" fill="#ffd45e"/>
    <path d="M190 62 C206 34 232 20 260 22 C246 36 240 54 226 74Z M150 52 C156 24 176 6 200 4 C190 20 188 38 182 58Z" fill="#ffd45e"/>
    <path d="M36 112 C28 94 46 82 66 86 C84 58 128 40 168 50 C214 60 236 96 226 130 C218 158 186 170 150 164 C124 168 92 164 74 146 C50 146 38 132 36 112Z" fill="#8df5d6"/>
    <path d="M52 132 C84 142 124 142 152 130 C150 150 140 162 124 164 C96 164 80 156 72 146 C62 144 54 140 52 132Z" fill="#1d5c56"/><path d="M70 137 l5 10 l8 -8z M100 140 l6 10 l8 -10z M128 138 l5 9 l9 -12z" fill="#fff"/>
    <path d="M214 96 C238 92 252 104 256 120 C240 120 232 128 226 136Z M206 134 C226 140 232 154 228 168 C214 162 204 162 194 162Z" fill="#69e3c0"/>
    <path d="M48 104 C26 96 14 76 18 58 M58 98 C42 82 38 64 44 48" fill="none" stroke="#ffd45e" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="104" r="4.5" fill="#1d5c56"/><circle cx="66" cy="100" r="4" fill="#1d5c56"/></g>
    ${eye(116, 92, 14)}${eye(160, 92, 13)}${line('M96 74 Q110 64 126 72 M150 70 Q164 64 176 74', 6, '#ffd45e')}`,
  ],
  oracle: [
    '0 0 300 250',
    `
    <g fill="none" stroke="#e9a7c8" stroke-width="13" stroke-linecap="round"><path d="M92 168 C60 176 50 206 20 204"/><path d="M96 178 C76 196 74 224 46 230"/><path d="M106 184 C98 204 104 226 84 242"/><path class="flap" style="transform-origin:96px 160px" d="M90 158 C58 158 44 142 16 150"/></g>
    <path d="M150 226 C78 222 74 130 128 92 C176 56 262 78 276 142 C288 204 222 232 150 226Z" fill="#fff1d6"/>
    <path d="M276 142 C262 78 176 56 128 92 C150 96 158 112 156 126 C190 100 240 108 276 142Z M286 158 C252 128 200 128 164 150 C166 164 160 178 152 186 C196 162 246 170 278 194Z M262 212 C234 190 196 188 154 206 C152 214 150 220 150 226 C196 230 238 226 262 212Z" fill="#e0793f"/>
    <path d="M74 146 C74 106 108 92 134 104 C160 118 162 166 138 184 C112 198 74 186 74 146Z" fill="#f4bdd6"/>
    ${eye(100, 136, 13)}${eye(134, 138, 12)}${line('M96 162 Q112 174 130 164')}${blush(86, 156, 8)}
    <g fill="none" stroke="#7a3b8c" stroke-width="4"><circle cx="100" cy="136" r="19"/><circle cx="135" cy="138" r="18"/></g>
    <path d="M78 104 C96 66 150 70 156 108 C132 92 102 92 78 104Z" fill="#7a3b8c"/><path d="M84 100 Q116 82 152 102" stroke="#ffd45e" stroke-width="5" fill="none"/><path d="M118 72 l5 10 l11 1 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -1z" fill="#ffd45e"/>`,
  ],

  glump: [
    '0 0 380 330',
    `
    <path d="M44 312 C24 210 70 96 190 92 C316 92 356 214 340 312 C300 326 90 328 44 312Z" fill="#5b2a6e"/><path d="M52 306 C40 230 70 132 150 104 L120 300Z" fill="#7a3b8c"/>
    <path d="M74 296 C44 210 82 104 188 102 C296 102 334 206 308 294 C280 322 104 324 74 296Z" fill="#f29ab0"/>
    <path d="M98 246 C130 268 252 268 284 244 C292 284 262 306 190 308 C120 306 90 286 98 246Z" fill="#f7b9c9"/>
    <path d="M192 176 C222 176 236 206 232 226 C228 250 206 252 190 250 C166 252 148 244 148 224 C148 200 164 176 192 176Z" fill="#e67f9b"/>
    <path class="cross" d="M112 262 C140 244 160 262 190 262 C222 262 240 244 270 262 C262 280 226 276 190 276 C156 276 122 282 112 262Z" fill="#8c2f52"/><path class="jolly" d="M112 254 C150 268 230 268 270 254 C262 290 226 298 190 298 C156 298 122 290 112 254Z" fill="#8c2f52"/>
    ${eye(134, 178, 17)}${eye(246, 178, 17)}<path class="jolly" d="M112 150 Q132 138 152 150 M228 150 Q248 138 268 150" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path class="cross" d="M108 156 L154 168 M272 156 L226 168" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>${blush(102, 214, 15)}${blush(282, 214, 15)}
    <path d="M132 108 L118 46 L156 78 L190 30 L224 78 L262 46 L248 108 Q190 86 132 108Z" fill="#ffc23d"/><circle cx="190" cy="30" r="10" fill="#4cb944"/><circle cx="118" cy="46" r="8" fill="#4cb944"/><circle cx="262" cy="46" r="8" fill="#4cb944"/>
    <path class="flap" style="transform-origin:76px 240px" d="M84 224 C44 214 18 236 12 262 C40 272 74 262 92 250Z" fill="#e67f9b"/><path d="M298 224 C338 214 362 236 368 262 C340 272 306 262 290 250Z" fill="#e67f9b"/>`,
  ],

  kevin: [
    '0 0 250 210',
    `
    <path d="M66 172 L52 196 M92 182 L84 204 M122 186 L120 208 M152 184 L158 206 M180 176 L194 198" stroke="#8a7fa8" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 150 C36 96 84 60 138 62 C196 66 232 108 226 156 C210 190 60 194 40 150Z" fill="#c5bbdf"/>
    <path data-in="" d="M96 68 C84 100 84 150 96 182 M132 62 C124 98 124 152 134 188 M168 68 C164 100 166 150 176 180 M200 88 C198 114 200 144 208 166" stroke="#9d92bf" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M36 142 C34 110 52 88 76 88 C98 90 104 124 98 150 C88 170 44 170 36 142Z" fill="#d9d1ee"/>
    ${eye(54, 122, 10)}${eye(82, 120, 10)}${line('M54 146 Q66 152 78 145')}${blush(44, 140, 7)}
    <path d="M58 90 C48 66 34 56 20 54 M80 88 C80 64 72 48 60 40" stroke="#9d92bf" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M42 96 C46 66 98 60 104 96 Q74 82 42 96Z" fill="none" stroke="#c98a2e" stroke-width="6"/><path d="M50 90 L66 70 M62 86 L84 68 M78 85 L98 78 M54 76 L74 86 M70 68 L96 88" stroke="#fff" stroke-width="2.5"/>
    <g class="flap" style="transform-origin:40px 160px"><rect x="4" y="150" width="40" height="50" rx="5" fill="#c98a2e"/><rect x="9" y="158" width="30" height="38" fill="#fff"/><path d="M14 167 H34 M14 175 H34 M14 183 H27" stroke="#8a7fa8" stroke-width="3"/><rect x="15" y="145" width="18" height="10" rx="3" fill="#6b5bd6"/></g>`,
  ],

  grace: [
    '0 0 200 270',
    `
    <path d="M118 222 C126 254 90 268 74 250 C64 236 84 224 92 236" fill="none" stroke="#5f55c9" stroke-width="16" stroke-linecap="round"/>
    <path d="M142 120 C172 112 184 134 176 158 C158 160 144 150 138 140Z" class="flap" style="transform-origin:142px 136px" fill="#ffd45e"/>
    <path d="M84 96 C74 130 84 150 82 172 C80 204 104 232 124 228 C148 220 160 178 150 142 C146 122 140 108 138 92Z" fill="#7a70e0"/>
    <path d="M88 126 C82 150 90 160 88 180 C88 200 102 216 112 214 C122 196 118 148 104 122Z" fill="#c9c4ff"/><path d="M88 144 H114 M89 160 H117 M89 176 H117 M93 192 H116" stroke="#9a92ee" stroke-width="4" stroke-linecap="round"/>
    <path d="M22 86 C18 72 34 66 62 68 C68 44 124 34 144 64 C156 92 138 116 104 114 C82 114 70 104 62 96 C40 98 26 98 22 86Z" fill="#7a70e0"/>
    ${eye(96, 76, 12)}${line('M26 90 Q38 96 48 90')}${blush(78, 94, 8)}
    <path d="M58 50 C76 10 138 6 156 48 C176 46 172 60 152 60 C122 46 92 48 66 62 C44 64 40 52 58 50Z" fill="#23264f"/><path d="M60 54 Q108 34 156 52" stroke="#ffd45e" stroke-width="6" fill="none"/><path d="M108 18 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z" fill="#ffd45e"/>
    <circle cx="122" cy="142" r="8" fill="#ffd45e"/><path d="M116 128 h12 l-4 9 h-4z" fill="#ff5f6e"/>`,
  ],

  lettuce: [
    '0 0 380 230',
    `
    <path d="M24 196 C16 150 60 120 130 118 C230 112 340 140 368 204 C300 222 90 224 24 196Z" fill="#8fd06a"/>
    <path d="M20 200 C60 188 80 206 112 200 C150 192 170 210 206 202 C246 194 272 210 306 202 C332 198 352 200 368 204 C330 226 90 228 20 200Z" fill="#d3f0a8"/>
    <path d="M118 124 C104 84 128 48 152 60 C158 30 196 26 204 54 C224 28 262 40 258 72 C288 60 314 84 300 112 C330 112 344 140 330 160 C262 128 190 118 118 124Z" fill="#3f9e4a"/>
    <path d="M140 118 C136 92 144 78 154 70 M180 118 C178 88 184 68 194 60 M222 124 C228 98 236 84 246 78 M264 134 C274 116 284 108 294 104" stroke="#8fd06a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M58 132 C48 104 44 90 34 78 M94 124 C92 98 92 84 98 68" stroke="#8fd06a" stroke-width="13" stroke-linecap="round"/><circle cx="33" cy="76" r="12" fill="#ff8fab"/><circle cx="99" cy="66" r="12" fill="#ff8fab"/>
    ${eye(58, 156, 12)}${eye(98, 152, 12)}<path d="M42 146 L70 142 M86 138 L112 138" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${line('M58 180 Q78 190 100 178')}${blush(40, 174, 9)}${blush(118, 170, 9)}`,
  ],

  clank: [
    '0 0 360 290',
    `
    <path d="M104 214 L70 276 M140 228 L122 284 M220 228 L238 284 M256 214 L290 276" stroke="#6d5a52" stroke-width="16" stroke-linecap="round"/>
    <g class="flap" style="transform-origin:90px 160px"><path d="M100 164 L58 130" stroke="#8c6b5a" stroke-width="20" stroke-linecap="round"/><path d="M62 138 C22 140 0 98 24 58 C32 76 42 82 52 84 C50 62 62 48 78 44 C98 72 96 120 62 138Z" fill="#b5764f"/></g>
    <path d="M260 164 L302 130" stroke="#8c6b5a" stroke-width="20" stroke-linecap="round"/><path d="M298 138 C338 140 360 98 336 58 C328 76 318 82 308 84 C310 62 298 48 282 44 C262 72 264 120 298 138Z" fill="#b5764f"/>
    <path d="M78 176 C76 114 124 82 180 82 C238 82 286 114 282 176 C278 224 230 240 180 240 C130 240 82 224 78 176Z" fill="#c98a5e"/><path d="M80 184 Q180 214 280 184 C274 226 230 240 180 240 C130 240 86 226 80 184Z" fill="#8c6b5a"/>
    <g fill="#6d5a52"><circle cx="98" cy="150" r="6"/><circle cx="262" cy="150" r="6"/><circle cx="180" cy="98" r="6"/><circle cx="130" cy="112" r="6"/><circle cx="230" cy="112" r="6"/></g>
    <circle cx="142" cy="150" r="27" fill="#6d5a52"/><circle cx="218" cy="150" r="27" fill="#6d5a52"/><circle cx="142" cy="150" r="19" fill="#fff3a8"/><circle cx="218" cy="150" r="19" fill="#fff3a8"/>${eye(142, 150, 11)}${eye(218, 150, 11)}
    <rect x="136" y="196" width="88" height="24" rx="6" fill="${INK}"/><path d="M150 196 V220 M165 196 V220 M180 196 V220 M195 196 V220 M210 196 V220" stroke="#c98a5e" stroke-width="5"/>
    <g class="wag" style="transform-origin:180px 60px"><path d="M180 84 V52" stroke="#6d5a52" stroke-width="10"/><path d="M180 52 C150 60 136 36 152 24 C168 14 180 32 180 44 C180 32 192 14 208 24 C224 36 210 60 180 52Z" fill="#ffc23d"/></g>`,
  ],

  jelly: [
    '0 0 160 190',
    `
    <g fill="none" stroke="#f3a5d8" stroke-width="8" stroke-linecap="round"><path class="flap" style="transform-origin:80px 90px" d="M44 98 C34 124 56 138 42 172"/><path d="M68 102 C62 130 80 146 68 182 M96 102 C104 130 84 146 96 180"/><path class="flap" style="transform-origin:80px 90px" d="M118 98 C128 124 106 138 120 170"/></g>
    <path d="M16 98 C10 40 46 10 80 10 C116 10 150 40 144 98 C130 110 122 92 110 104 C98 112 92 96 80 106 C68 112 62 96 50 104 C38 110 30 94 16 98Z" fill="#e874c0"/><path d="M34 60 C38 36 54 26 68 24" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".6"/>
    ${eye(60, 68, 10)}${eye(100, 68, 10)}${line('M70 86 Q80 93 90 86')}`,
  ],
  queen: [
    '0 0 300 300',
    `
    <g fill="none" stroke="#ff9ec4" stroke-width="11" stroke-linecap="round"><path class="flap" style="transform-origin:150px 150px" d="M62 168 C36 206 78 226 52 284"/><path d="M98 176 C84 214 118 236 98 290 M136 180 C128 220 154 240 142 292 M176 180 C188 220 156 244 178 290 M212 174 C228 212 192 236 214 288"/><path class="flap" style="transform-origin:150px 150px" d="M242 166 C268 204 224 228 254 282"/></g>
    <path d="M24 164 C10 66 78 30 150 30 C224 30 292 66 278 164 C254 186 240 156 218 176 C196 194 184 162 162 180 C142 196 126 162 106 178 C84 194 70 156 50 174 C36 182 28 178 24 164Z" fill="#f0447e"/><path d="M52 104 C58 70 84 54 108 48" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none" opacity=".55"/>
    <path d="M98 34 L88 -6 L118 14 L150 -16 L182 14 L212 -6 L202 34 Q150 18 98 34Z" fill="#ffd45e"/><circle cx="150" cy="-16" r="8" fill="#8df5d6"/><circle cx="88" cy="-6" r="6" fill="#8df5d6"/><circle cx="212" cy="-6" r="6" fill="#8df5d6"/>
    ${eye(114, 106, 16)}${eye(186, 106, 16)}<path d="M94 88 l-10 -9 M102 84 l-6 -12 M206 88 l10 -9 M198 84 l6 -12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M130 136 Q150 146 170 136 Q164 156 150 156 Q136 156 130 136Z" fill="#7a1f3d"/>${blush(82, 130, 13)}${blush(218, 130, 13)}`,
  ],

  haggle: [
    '0 0 330 250',
    `
    <path d="M306 226 C230 244 166 232 178 196 C190 164 262 176 262 136 C262 100 208 96 160 104" fill="none" stroke="#c97b4a" stroke-width="54" stroke-linecap="round"/><path d="M300 234 C232 246 180 234 190 204 C204 180 270 182 274 140" fill="none" stroke="#f0b27a" stroke-width="10" stroke-linecap="round"/>
    <path d="M182 104 C178 144 130 160 86 150 C42 140 26 112 40 84 C54 54 104 44 144 56 C170 64 184 80 182 104Z" fill="#d98a55"/><path d="M34 112 C24 108 14 112 8 122 M36 122 C28 124 20 132 18 142 M44 132 C38 138 36 148 38 156" stroke="#a65f33" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(82, 88, 13)}${eye(124, 86, 12)}<path d="M64 72 L94 66 M112 64 L140 70" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M52 118 Q86 136 126 116 Q118 140 88 140 Q62 138 52 118Z" fill="#7a1f3d"/><path d="M70 125 h12 v9 h-10z" fill="#ffd21f"/>
    <path d="M52 58 C60 20 134 14 146 52 C166 50 170 62 152 66 C116 52 82 56 52 70 C34 72 34 60 52 58Z" fill="#4c7a3f"/><path d="M56 60 Q98 44 146 56" stroke="#ffd21f" stroke-width="7" fill="none"/><rect x="104" y="18" width="34" height="22" rx="4" fill="#fff6d6" transform="rotate(12 120 30)"/><path d="M112 27 l20 4 M111 34 l14 3" stroke="#a65f33" stroke-width="3"/>
    <g class="flap" style="transform-origin:196px 150px"><path d="M196 152 C206 184 176 206 146 196" fill="none" stroke="#c97b4a" stroke-width="16" stroke-linecap="round"/><circle cx="140" cy="192" r="19" fill="#ffd21f"/><circle cx="140" cy="192" r="12" fill="none" stroke="#c98a2e" stroke-width="4"/></g>`,
  ],

  boing: [
    '0 0 300 330',
    `
    <path d="M56 214 H244 V318 H56Z" fill="#f0447e"/><path d="M56 214 H94 V318 H56Z M132 214 H168 V318 H132Z M206 214 H244 V318 H206Z" fill="#ffd21f"/><path d="M46 206 H254 V224 H46Z" fill="#8a2f7a"/><path d="M244 214 L286 170 L296 184 L256 224Z" fill="#8a2f7a"/><path d="M150 252 l8 17 l19 2 l-14 13 l4 19 l-17 -10 l-17 10 l4 -19 l-14 -13 l19 -2z" fill="#fff"/>
    <g class="boingy" style="transform-origin:150px 210px"><path d="M112 208 L188 198 L112 186 L188 176 L112 164 L188 154" fill="none" stroke="#8d8798" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
    <g class="flap" style="transform-origin:110px 120px"><path d="M108 124 C70 136 58 112 44 96" fill="none" stroke="#2fa8a0" stroke-width="16" stroke-linecap="round"/><circle cx="38" cy="86" r="24" fill="#e0404a"/><path d="M26 98 h26" stroke="#fff" stroke-width="6"/></g><path d="M192 124 C230 136 242 112 256 96" fill="none" stroke="#2fa8a0" stroke-width="16" stroke-linecap="round"/><circle cx="262" cy="86" r="24" fill="#e0404a"/><path d="M250 98 h26" stroke="#fff" stroke-width="6"/>
    <path d="M96 150 C82 92 104 46 150 22 C196 46 218 92 204 150 C190 166 176 148 164 160 C154 168 146 168 136 160 C124 148 110 166 96 150Z" fill="#3cc4ba"/><path d="M150 22 C118 32 96 48 86 70 C106 66 124 58 150 54 C176 58 194 66 214 70 C204 48 182 32 150 22Z" fill="#2fa8a0"/>
    ${eye(128, 98, 15)}${eye(172, 98, 15)}<path d="M108 78 L138 86 M192 78 L162 86" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M124 126 Q150 144 176 126 L168 138 L158 131 L150 140 L142 131 L132 138Z" fill="#7a1f3d"/></g>`,
  ],

  bookworm: [
    '0 0 320 270',
    `
    <g><path d="M30 214 H292 V240 H30Z" fill="#c23a50"/><path d="M40 219 H292 V235 H40Z" fill="#fff6d6"/><path d="M52 188 H304 V214 H52Z" fill="#2f7fd6"/><path d="M52 193 H294 V209 H52Z" fill="#fff6d6"/><path d="M36 240 H300 V264 H36Z" fill="#4c9a52"/><path d="M36 245 H290 V259 H36Z" fill="#fff6d6"/></g>
    <g fill="#9bd05a"><circle cx="252" cy="160" r="29"/><circle cx="212" cy="140" r="31"/><circle cx="170" cy="150" r="32"/></g><g fill="#7ab53f"><circle cx="252" cy="172" r="15"/><circle cx="212" cy="154" r="16"/><circle cx="170" cy="164" r="16"/></g>
    <path d="M154 104 C156 146 118 164 84 158 C46 152 30 122 42 92 C54 62 94 52 124 62 C146 70 154 86 154 104Z" fill="#aede6c"/><path d="M86 60 C82 40 72 28 58 24 M112 60 C116 40 126 30 140 28" stroke="#7ab53f" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="56" cy="22" r="9" fill="#c23a50"/><circle cx="143" cy="26" r="9" fill="#c23a50"/>
    ${eye(74, 98, 13)}${eye(116, 98, 13)}<g fill="none" stroke="#7a3b2c" stroke-width="5"><circle cx="74" cy="98" r="21"/><circle cx="117" cy="98" r="21"/></g><path d="M66 130 Q94 146 124 130 Q118 150 94 150 Q72 148 66 130Z" fill="#7a1f3d"/><path d="M82 137 h10 v8 h-9z M95 138 h10 l-1 8 h-9z" fill="#fff"/>
    <path class="flap" style="transform-origin:60px 170px" d="M18 150 L60 140 L68 176 L26 188Z" fill="#fff6d6"/><path d="M28 156 l26 -7 M31 166 l26 -7 M34 176 l18 -5" stroke="#b9a07a" stroke-width="3"/>`,
  ],

  inky: [
    '0 0 280 280',
    `
    <g fill="none" stroke-linecap="round" stroke-width="20"><g stroke="#3a3560"><path d="M98 190 C60 206 58 240 26 244"/><path d="M182 190 C220 206 222 240 254 244"/><path d="M122 200 C108 228 116 250 96 268"/><path d="M158 200 C172 228 164 250 184 268"/></g></g>
    <path d="M78 186 C56 116 78 60 140 58 C202 60 224 116 202 186 C186 208 94 208 78 186Z" fill="#524c86"/><path d="M74 176 C104 200 176 200 206 176 L214 212 C178 234 102 234 66 212Z" fill="#b98a4e"/><path d="M140 194 L118 176 L106 214 L140 226 L174 214 L162 176Z" fill="#d6a868"/><circle cx="140" cy="208" r="4" fill="#7a4a1e"/>
    ${eye(116, 132, 15)}${eye(164, 132, 15)}${line('M124 162 Q140 168 156 162')}<path d="M98 112 L132 118 M182 112 L148 118" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M42 92 C70 78 210 78 238 92 C246 106 34 106 42 92Z" fill="#8a5a2e"/><path d="M82 86 C78 40 112 26 140 40 C168 26 202 40 198 86 C164 78 116 78 82 86Z" fill="#b98a4e"/><path d="M82 84 Q140 70 198 84" stroke="#2a1838" stroke-width="9" fill="none"/>
    <g class="flap" style="transform-origin:80px 190px"><path d="M84 184 C50 180 40 156 48 136" fill="none" stroke="#3a3560" stroke-width="18" stroke-linecap="round"/><rect x="14" y="98" width="56" height="40" rx="5" fill="#fff6d6" transform="rotate(-10 42 118)"/><path d="M22 116 l36 -7 M25 126 l26 -5" stroke="#b0405c" stroke-width="4"/></g>`,
  ],

  racer: [
    '0 0 200 140',
    `
    <g class="legs" stroke="VAR2" stroke-width="9" stroke-linecap="round"><path d="M58 104 L42 128 M80 110 L70 134 M120 110 L130 134 M142 104 L158 128"/></g>
    <path d="M36 82 C36 48 66 34 100 34 C134 34 164 48 164 82 C160 112 130 118 100 118 C70 118 40 112 36 82Z" fill="VAR1"/><path d="M58 60 C66 50 80 46 92 46" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>
    <path d="M150 60 L170 44" stroke="VAR2" stroke-width="11" stroke-linecap="round"/><path d="M166 50 C158 28 170 12 186 10 C184 20 188 24 194 26 C196 42 184 54 166 50Z" fill="VAR1"/><path d="M46 62 L28 48" stroke="VAR2" stroke-width="11" stroke-linecap="round"/><path d="M32 54 C12 56 4 40 8 26 C16 30 22 28 26 22 C40 26 44 44 32 54Z" fill="VAR1"/>
    ${eye(98, 70, 12, 1)}${eye(134, 70, 12, 1)}${line('M100 94 Q118 104 134 94')}`,
  ],
  agatha: [
    '0 0 290 250',
    `
    <path d="M92 196 L74 230 M122 206 L112 240 M168 206 L178 240 M198 196 L216 230" stroke="#b5623f" stroke-width="12" stroke-linecap="round"/>
    <path d="M54 146 C54 98 96 78 146 78 C196 78 236 98 236 146 C232 194 190 212 146 212 C102 212 58 194 54 146Z" fill="#e08a5b"/><path d="M58 164 C96 142 196 142 232 164 C226 200 188 212 146 212 C104 212 64 200 58 164Z" fill="#7a5aa8"/><path d="M58 164 l12 12 l12 -14 l13 13 l13 -15 l13 13 l13 -14 l13 14 l13 -14 l13 14 l13 -13 l13 14 l12 -13 l13 13 l12 -11" fill="none" stroke="#c7b2ec" stroke-width="5"/><circle cx="146" cy="172" r="9" fill="#ffd45e"/>
    ${eye(114, 124, 14)}${eye(172, 124, 14)}<g fill="none" stroke="#5a3a24" stroke-width="5"><circle cx="114" cy="124" r="22"/><circle cx="172" cy="124" r="22"/><path d="M136 122 q7 -5 14 0"/></g>${line('M128 154 Q144 164 162 152')}${blush(86, 146, 9)}${blush(202, 146, 9)}
    <path d="M74 92 C78 58 110 42 146 42 C184 42 214 58 218 92 C178 76 112 76 74 92Z" fill="#a9455f"/><path d="M58 98 C84 76 208 76 234 98 C224 110 66 110 58 98Z" fill="#c25873"/><path d="M170 50 C196 20 224 28 226 44 C212 42 196 50 186 66Z" fill="#5fc3b8"/><circle cx="178" cy="62" r="9" fill="#ffd45e"/>
    <g class="flap" style="transform-origin:62px 170px"><path d="M66 164 L34 146" stroke="#b5623f" stroke-width="13" stroke-linecap="round"/><path d="M36 154 C10 150 4 124 18 108 C22 120 30 124 36 126 C36 114 44 108 52 108 C62 126 56 148 36 154Z" fill="#e08a5b"/></g>
    <path d="M226 164 L252 150" stroke="#b5623f" stroke-width="13" stroke-linecap="round"/><circle cx="254" cy="100" r="25" fill="#cdf1ff" fill-opacity=".8" stroke="#ffd45e" stroke-width="8"/><path d="M252 128 L250 160" stroke="#8a4b22" stroke-width="10" stroke-linecap="round"/><path d="M242 94 a14 14 0 0 1 10 -9" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  ],

  moray: [
    '0 0 300 270',
    `
    <path d="M268 250 C190 262 138 242 152 204 C166 172 236 186 236 142 C236 112 200 104 168 112" fill="none" stroke="#3f6b4f" stroke-width="46" stroke-linecap="round"/><path d="M264 256 C206 262 158 246 168 214 C182 190 246 196 250 146" fill="none" stroke="#7fae7c" stroke-width="9" stroke-linecap="round"/>
    <path d="M196 96 C246 100 282 150 268 224 C246 196 214 196 190 212 C200 176 188 144 160 132Z" fill="#4a2a55"/><path d="M196 96 C220 116 224 150 214 176 C206 152 190 138 164 130Z" fill="#c23a50"/>
    <path d="M190 104 C190 142 146 156 100 148 C58 142 30 118 42 90 C54 62 106 52 146 62 C174 68 190 82 190 104Z" fill="#558a63"/><path d="M40 106 C70 124 122 126 158 114 C146 140 110 146 84 140 C60 134 44 122 40 106Z" fill="#7a1f3d"/><path d="M56 113 l5 10 l8 -7z M84 119 l5 10 l8 -9z M112 120 l5 9 l8 -10z" fill="#fff"/>
    ${eye(92, 88, 13)}${eye(136, 88, 13)}<circle cx="136" cy="88" r="21" fill="none" stroke="#ffd45e" stroke-width="5"/><path d="M152 102 C162 122 158 140 150 152" stroke="#ffd45e" stroke-width="3" fill="none"/><path d="M72 68 L104 72 M156 66 L124 72" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M68 104 C54 98 46 104 38 98 M74 106 C84 100 92 104 98 98" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M78 62 L84 8 H146 L152 62Z" fill="#23264f"/><path d="M54 64 H176" stroke="#23264f" stroke-width="13" stroke-linecap="round"/><path d="M80 50 H150" stroke="#c23a50" stroke-width="10"/>`,
  ],

  fizzwick: [
    '0 0 250 280',
    `
    <path d="M150 238 C186 250 214 240 222 214 L240 226 L238 200 L214 196 C198 214 178 212 164 200Z" fill="#e86a7f"/><path d="M96 196 L74 226 M112 212 L98 246 M132 222 L126 256" stroke="#c94b63" stroke-width="8" stroke-linecap="round"/>
    <path d="M94 104 C74 142 84 190 116 216 C142 236 178 232 184 212 C160 206 146 184 150 156 C152 134 156 116 150 98Z" fill="#ff8fa3"/><path d="M88 140 C108 148 134 146 152 138 M86 166 C106 174 132 172 150 164 M96 192 C114 196 136 192 156 184" stroke="#e86a7f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M96 128 L148 122 L156 170 L120 180 L88 166Z" fill="#2f6f8f"/><path d="M121 126 L117 180" stroke="#ffd45e" stroke-width="5"/><circle cx="110" cy="146" r="4" fill="#ffd45e"/><circle cx="108" cy="162" r="4" fill="#ffd45e"/>
    <path d="M44 84 C46 54 84 40 124 46 C158 52 170 76 160 98 C148 122 94 128 66 116 C50 108 42 98 44 84Z" fill="#ff9fb0"/><path d="M56 62 C36 40 20 36 6 42 M72 52 C60 26 44 16 28 16" stroke="#c94b63" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(82, 80, 12)}${eye(122, 78, 12)}<path d="M102 104 C86 92 62 100 54 116 C70 112 86 118 100 110 C114 118 132 110 148 112 C140 98 118 92 102 104Z" fill="#6b3a2a"/>
    <path d="M84 48 L88 -4 H148 L152 46Z" fill="#7a2f86"/><path d="M62 50 C90 38 150 36 176 46" stroke="#7a2f86" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M86 34 L151 32" stroke="#ffd45e" stroke-width="10"/>
    <g class="flap" style="transform-origin:148px 146px"><path d="M150 144 C176 142 192 128 200 108" fill="none" stroke="#e86a7f" stroke-width="12" stroke-linecap="round"/><path d="M190 64 H212 V80 L226 108 C230 120 222 126 212 126 H190 C180 126 172 120 176 108 L190 80Z" fill="#d6f3ff"/><path d="M182 100 H220 L226 110 C229 119 222 126 212 126 H190 C180 126 173 119 176 110Z" fill="#8be04e"/><rect x="186" y="56" width="30" height="10" rx="4" fill="#c98a2e"/></g>`,
  ],

  bertha: [
    '0 0 420 280',
    `
    <path d="M352 122 C376 92 398 84 414 90 C410 114 398 128 380 138 C400 146 412 162 412 184 C388 186 364 166 350 144Z" fill="#3f6fa8"/><path d="M16 168 C16 92 104 48 206 52 C306 56 364 104 368 142 C362 200 282 250 184 250 C84 250 18 222 16 168Z" fill="#5a8fcb"/><path d="M20 184 C90 206 260 206 344 176 C312 226 248 250 184 250 C96 250 32 228 20 184Z" fill="#e6f1fb"/><path d="M66 206 C80 228 92 238 108 246 M116 212 C126 232 138 242 150 249 M168 214 C176 232 186 242 196 249 M222 210 C230 228 236 236 246 243" stroke="#b9d3ec" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(96, 148, 14)}${eye(152, 146, 14)}<path d="M82 130 l-9 -10 M90 126 l-5 -12 M166 128 l9 -10 M158 124 l5 -12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${line('M92 178 Q126 198 162 176', 5)}${blush(66, 172, 13)}${blush(188, 170, 13)}<path class="flap" style="transform-origin:236px 196px" d="M226 190 C262 200 276 230 262 256 C236 250 216 226 214 200Z" fill="#3f6fa8"/>
    <path d="M196 54 C196 30 190 18 176 12 M206 54 C208 28 216 16 232 12 M201 54 V8" stroke="#bfe6f7" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M226 60 C240 36 262 40 260 58 C280 52 290 70 274 80 C284 96 264 108 252 94 C240 106 222 92 232 78 C216 74 214 60 226 60Z" fill="#ff8fab"/><circle cx="251" cy="76" r="9" fill="#ffd45e"/>`,
  ],

  goldie: [
    '0 0 250 200',
    `
    <path d="M176 100 C204 60 232 52 246 62 C236 82 234 118 246 138 C228 146 200 138 176 108Z" fill="#ffb52e"/><path d="M98 46 C116 14 158 16 172 48 L156 64Z" fill="#ffb52e"/><path d="M24 104 C28 62 76 40 122 46 C166 52 190 80 190 104 C186 136 150 160 104 158 C60 156 26 136 24 104Z" fill="#ffd24a"/><path d="M104 74 q10 10 20 0 M126 74 q10 10 20 0 M104 96 q10 10 20 0 M126 96 q10 10 20 0 M148 96 q8 9 16 0 M112 118 q10 10 20 0 M134 118 q10 10 20 0" stroke="#ffb52e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path class="flap" style="transform-origin:112px 126px" d="M112 122 C134 126 142 146 132 160 C116 156 104 144 104 130Z" fill="#ffb52e"/>${eye(66, 90, 14)}${line('M50 72 Q62 64 78 68', 5)}<path d="M34 114 Q46 122 58 114" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>${blush(82, 116, 10)}<path d="M54 50 C46 26 66 22 72 38 C84 24 100 36 86 50 C78 58 62 58 54 50Z" fill="#e8548f"/><circle cx="72" cy="46" r="7" fill="#fff"/>`,
  ],

  bookmoth: [
    '0 0 320 270',
    `
    <g class="flap" style="transform-origin:170px 150px"><path d="M176 146 C200 50 290 26 308 74 C318 116 262 156 190 160Z" fill="#f2a7e0"/><path d="M186 162 C240 162 290 190 272 226 C250 254 196 216 176 178Z" fill="#c98ae8"/><circle cx="256" cy="88" r="17" fill="#ffd45e"/><circle cx="240" cy="196" r="11" fill="#ffd45e"/></g>
    <g fill="#9bd05a"><circle cx="212" cy="188" r="20"/><circle cx="188" cy="168" r="24"/><circle cx="160" cy="150" r="28"/></g><path d="M154 104 C156 146 118 164 84 158 C46 152 30 122 42 92 C54 62 94 52 124 62 C146 70 154 86 154 104Z" fill="#aede6c"/><path d="M86 60 C74 36 56 30 42 38 C40 50 52 54 58 48 M112 60 C120 34 140 30 152 40 C152 52 140 54 136 48" stroke="#7ab53f" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${eye(74, 98, 13)}${eye(116, 98, 13)}<g fill="none" stroke="#7a3b2c" stroke-width="5"><circle cx="74" cy="98" r="21"/><circle cx="117" cy="98" r="21"/></g>${line('M72 132 Q94 148 118 132')}${blush(56, 124, 9)}`,
  ],

  clarence: [
    '0 0 320 250',
    `
    <path d="M22 150 C40 214 100 238 160 238 C220 238 280 214 298 150 C270 170 242 150 222 164 C200 180 180 152 160 166 C140 180 118 152 98 164 C78 176 48 168 22 150Z" fill="#c78ad6"/><path data-in="" d="M60 176 L92 226 M106 178 L124 236 M160 180 V238 M214 178 L196 236 M260 176 L228 226" stroke="#a566b8" stroke-width="7" stroke-linecap="round"/>
    <path d="M30 146 C60 172 92 146 108 158 C130 172 146 150 160 160 C176 172 194 148 212 158 C234 168 264 162 290 146 L282 132 H38Z" fill="#ff9fb5"/><g class="flap" style="transform-origin:160px 140px"><path d="M22 138 C26 60 92 14 160 14 C228 14 294 60 298 138 C270 122 244 142 222 128 C200 114 180 142 160 128 C140 114 120 142 98 128 C76 116 50 142 22 138Z" fill="#dba0e8"/><path data-in="" d="M62 112 L96 32 M108 112 L128 18 M160 112 V14 M212 112 L192 18 M258 112 L224 32" stroke="#b978cc" stroke-width="7" stroke-linecap="round"/>${eye(124, 78, 15)}${eye(196, 78, 15)}${blush(92, 102, 11)}${blush(228, 102, 11)}</g>`,
  ],
  gladys: [
    '0 0 300 280',
    `
    <path d="M196 60 V24 Q196 6 214 6 H252" fill="none" stroke="#8a5a1e" stroke-width="26" stroke-linecap="round"/><path d="M196 60 V24 Q196 6 214 6 H250" fill="none" stroke="#e8b04a" stroke-width="16" stroke-linecap="round"/><circle cx="256" cy="8" r="14" fill="#cdf1ff" stroke="#8a5a1e" stroke-width="6"/>
    <path d="M22 160 C22 86 74 50 150 50 C226 50 280 86 280 160 C280 232 226 262 150 262 C74 262 22 232 22 160Z" fill="#5fa39a"/><path d="M26 178 C70 204 232 204 276 178 C268 236 220 262 150 262 C80 262 34 236 26 178Z" fill="#437f7a"/><g fill="#d6ece8"><circle cx="52" cy="116" r="5"/><circle cx="82" cy="80" r="5"/><circle cx="124" cy="64" r="5"/><circle cx="178" cy="64" r="5"/><circle cx="220" cy="80" r="5"/><circle cx="250" cy="116" r="5"/></g>
    <circle cx="100" cy="128" r="37" fill="#e8b04a"/><circle cx="196" cy="128" r="37" fill="#e8b04a"/><circle cx="100" cy="128" r="27" fill="#cdf1ff"/><circle cx="196" cy="128" r="27" fill="#cdf1ff"/>${eye(98, 130, 17)}${eye(194, 130, 17)}<path d="M70 98 l-12 -12 M84 90 l-6 -15 M226 98 l12 -12 M212 90 l6 -15" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M112 200 C122 186 138 190 148 196 C158 190 174 186 184 200 C174 222 122 222 112 200Z" fill="#e8485f"/><path d="M116 201 Q148 212 180 201" stroke="#8f1f38" stroke-width="4" fill="none"/>${blush(60, 172, 12)}${blush(238, 172, 12)}
    <path d="M118 262 h64 l8 16 h-80z" fill="#8a5a1e"/>`,
  ],

  sheldon: [
    '0 0 360 330',
    `
    <g class="flap" style="transform-origin:180px 200px"><path d="M120 214 C80 240 60 280 20 270 C8 262 18 248 30 252 M146 226 C120 270 112 310 76 316 C62 312 68 296 82 298 M178 230 C172 280 188 304 164 322 C150 324 148 310 158 306 M212 226 C232 272 230 304 264 316 C278 314 276 298 262 298 M238 214 C282 236 300 280 338 266 C350 256 338 244 328 250" fill="none" stroke="#c25a94" stroke-width="24" stroke-linecap="round"/></g>
    <path d="M180 6 C232 44 262 104 254 160 C250 206 220 236 180 236 C140 236 110 206 106 160 C98 104 128 44 180 6Z" fill="#e57fb4"/><path d="M118 62 C88 58 66 78 58 104 C80 108 98 104 110 96 M242 62 C272 58 294 78 302 104 C280 108 262 104 250 96" fill="#c25a94"/><g fill="#f6b3d3"><circle cx="150" cy="60" r="9"/><circle cx="208" cy="72" r="11"/><circle cx="176" cy="38" r="6"/></g>
    ${eye(146, 142, 25)}${eye(212, 142, 25)}<path d="M116 116 L156 102 M242 116 L202 102" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${line('M162 194 Q180 184 198 194', 6)}${blush(120, 182, 13)}${blush(240, 182, 13)}
    <path d="M136 220 L180 240 L224 220 L218 252 L180 240 L142 252Z" fill="#2f6fa8"/><circle cx="180" cy="238" r="8" fill="#ffd45e"/>`,
  ],

  toasty: [
    '0 0 280 250',
    `
    <path d="M72 84 V34 Q72 14 96 14 H140 Q160 14 160 34 V84Z" fill="#d99a4e"/><path d="M84 84 V38 Q84 26 98 26 H136 Q148 26 148 38 V84Z" fill="#f3cf8e"/>
    <path d="M30 92 Q30 70 54 70 H214 Q238 70 238 92 V196 Q238 218 214 218 H54 Q30 218 30 196Z" fill="#e8604f"/><path d="M34 176 H234 V198 Q234 218 214 218 H54 Q34 218 34 198Z" fill="#b83f3a"/><path d="M66 82 H202" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M238 108 H262 V126 H238" fill="#ffd45e"/><path d="M58 218 V236 M210 218 V236" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    ${eye(92, 128, 18)}${eye(152, 128, 18)}<path d="M64 98 L108 110 M182 98 L136 110" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M82 172 L98 162 L114 172 L130 162 L146 172 L162 162" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 104 q-5 30 0 58" stroke="#ffb3a6" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
};

export const CREATURES = Object.keys(ART);

// The white edge is a fatter copy of the drawing, placed behind it. Lines have to get fatter too, or legs and tentacles would lose their edge.
// Stripes marked data-in belong inside the body, so they are left out.
const fatter = (s, c) =>
  s
    .replace(/<path data-in=""[^>]*\/>/g, '')
    .replace(/stroke="(?!none)[^"]*"/g, `stroke="${c}"`)
    .replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${+n + 8}"`);
export function creature(name, c1 = '#ff6f59', c2 = '#c23a50') {
  const [vb, raw] = ART[name],
    inner = raw.replaceAll('VAR1', c1).replaceAll('VAR2', c2);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute(
    'viewBox',
    vb
      .split(' ')
      .map((n, i) => +n + [-8, -8, 16, 16][i])
      .join(' '),
  );
  svg.setAttribute('class', `puppet creature c-${name}`);
  svg.setAttribute('aria-hidden', 'true');
  const c = name === 'dragon' ? '#e9fff8' : '#fff6f0';
  svg.innerHTML = `<g stroke="${c}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" ${name === 'dragon' ? 'opacity=".55"' : ''}>${fatter(inner, c)}</g><g>${inner}</g>`;
  return svg;
}

// Quest items and little tokens.
const ITEMS = {
  shell: `<path d="M50 90 C14 84 6 46 20 22 C28 30 32 30 36 14 C42 26 46 26 50 10 C54 26 58 26 64 14 C68 30 72 30 80 22 C94 46 86 84 50 90Z" fill="#f2a7c3"/><path d="M50 86 V26 M42 84 C32 66 28 48 30 34 M58 84 C68 66 72 48 70 34" stroke="#d1689a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="40" cy="58" r="4" fill="${INK}"/><circle cx="60" cy="58" r="4" fill="${INK}"/><path d="M42 67 Q50 78 58 67Z" fill="#7a1f3d"/>`,
  lens: `<path d="M64 62 L88 88" stroke="#8a4b22" stroke-width="12" stroke-linecap="round"/><circle cx="42" cy="42" r="30" fill="#c5f1ff" stroke="#ffc23d" stroke-width="8"/><path d="M26 40 A18 18 0 0 1 42 24" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  star: `<path d="M50 8 L62 36 L92 40 L70 60 L76 90 L50 74 L24 90 L30 60 L8 40 L38 36Z" fill="#ffc23d" stroke="#ffc23d" stroke-width="8" stroke-linejoin="round"/><path d="M34 50 q6 5 12 0 M54 50 q6 5 12 0 M44 62 q6 5 12 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  spark: `<path d="M28 26 H72 C84 40 82 74 74 88 H26 C18 74 16 40 28 26Z" fill="#d6f3ff" fill-opacity=".85" stroke="#8bb8d6" stroke-width="4"/><rect x="28" y="12" width="44" height="14" rx="4" fill="#c98a2e"/><path d="M54 34 L34 60 H48 L42 80 L66 52 H52Z" fill="#ffd21f" stroke="#ff9d2e" stroke-width="3" stroke-linejoin="round"/>`,
  quartz: `<path d="M50 6 L74 32 L66 90 L34 90 L26 32Z" fill="#c9a6ff"/><path d="M50 6 L50 90 M26 32 L50 40 L74 32" stroke="#8d6cc9" stroke-width="3" fill="none"/><path d="M50 6 L50 40 L26 32Z" fill="#efe2ff"/><path d="M80 52 L92 62 L86 90 L68 90Z M18 56 L8 66 L14 90 L32 90Z" fill="#a987e8"/>`,
  pearl: `<circle cx="50" cy="50" r="40" fill="#e9fff8"/><path d="M50 10 A40 40 0 0 1 50 90 A60 60 0 0 0 50 10Z" fill="#8df5d6"/><path d="M24 40 A28 28 0 0 1 44 22" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M40 62 C52 72 68 62 62 50 C58 42 46 46 50 54" stroke="#1f9e78" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  finder: `<path d="M20 88 H80 L72 62 H28Z" fill="#b9802b"/><rect x="40" y="40" width="20" height="26" fill="#8a5a1a"/><circle cx="50" cy="34" r="24" fill="#c5f1ff" stroke="#d9a441" stroke-width="7"/><path d="M50 18 L55 30 L68 31 L58 39 L61 51 L50 44 L39 51 L42 39 L32 31 L45 30Z" fill="#ffc23d"/><path d="M76 58 q14 -8 12 -24" stroke="#d9a441" stroke-width="5" fill="none"/><circle cx="88" cy="30" r="7" fill="#c9a6ff"/><path d="M24 58 q-14 -8 -12 -24" stroke="#d9a441" stroke-width="5" fill="none"/><circle cx="12" cy="30" r="7" fill="#f2a7c3"/>`,
  cloth: `<path d="M16 92 C22 60 20 44 40 30 C42 12 60 12 62 30 C80 42 78 60 86 92 C76 86 70 94 60 90 C52 86 46 94 38 90 C30 86 24 94 16 92Z" fill="#e8dcff"/><path d="M40 36 C36 56 36 70 34 86 M60 36 C66 54 64 70 68 86" stroke="#b9a2e6" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  bubble: `<circle cx="50" cy="50" r="40" fill="#d8f6ff" fill-opacity=".7" stroke="#fff" stroke-width="5"/><path d="M28 40 A26 26 0 0 1 44 26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  yarn: `<circle cx="50" cy="50" r="38" fill="#ff5f6e"/><path d="M18 38 Q50 20 80 32 M14 54 Q50 34 88 50 M20 70 Q52 48 82 68 M34 18 Q60 50 40 86 M58 14 Q80 50 62 86" stroke="#c23247" stroke-width="4" fill="none"/>`,
  plate: `<ellipse cx="50" cy="66" rx="44" ry="13" fill="#fff"/><path d="M24 60 C26 30 74 30 76 60Z" fill="#ffb84d"/><circle cx="50" cy="34" r="8" fill="#ff5f6e"/><path d="M28 52 q8 8 14 0 q8 10 16 0 q6 8 14 0" stroke="#fff1e0" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  lantern: `<path d="M50 4 V18" stroke="#fff" stroke-width="5"/><rect x="34" y="16" width="32" height="10" rx="4" fill="#8a4b22"/><path d="M28 26 H72 C84 44 82 64 72 80 H28 C18 64 16 44 28 26Z" fill="#fff3a8"/><path d="M40 26 C32 46 32 62 40 80 M60 26 C68 46 68 62 60 80" stroke="#ffc23d" stroke-width="5" fill="none"/><rect x="34" y="80" width="32" height="9" rx="4" fill="#8a4b22"/>`,
  cupcake: `<path d="M24 54 H76 L68 92 H32Z" fill="#7fe0c3"/><path d="M38 56 L42 90 M50 56 V90 M62 56 L58 90" stroke="#2d9e8f" stroke-width="4"/><path d="M18 56 C10 42 24 32 32 34 C34 16 64 14 68 32 C82 30 90 44 82 56Z" fill="#ffb3cf"/><circle cx="50" cy="16" r="8" fill="#e0404a"/>`,
  note: `<rect x="12" y="24" width="76" height="54" rx="6" fill="#fff"/><path d="M12 28 L50 58 L88 28" stroke="#8fd3ff" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="50" cy="60" r="9" fill="#ff5f6e"/>`,
  rock: `<path d="M20 78 L10 50 L28 22 L62 12 L88 34 L90 68 L66 88Z" fill="#6b5566"/><path d="M28 22 L44 46 L62 12 M44 46 L36 80 M44 46 L90 68" stroke="#4a3848" stroke-width="4" fill="none"/>`,
  flower: `<g fill="#ff8fab"><circle cx="50" cy="26" r="18"/><circle cx="74" cy="44" r="18"/><circle cx="65" cy="72" r="18"/><circle cx="35" cy="72" r="18"/><circle cx="26" cy="44" r="18"/></g><circle cx="50" cy="52" r="14" fill="#ffd45e"/>`,
  book: `<path d="M14 18 C28 10 42 12 50 20 C58 12 72 10 86 18 V84 C72 76 58 78 50 86 C42 78 28 76 14 84Z" fill="#fff6d6"/><path d="M8 22 L14 18 V84 C28 76 42 78 50 86 C58 78 72 76 86 84 V18 L92 22 V92 C74 86 60 88 50 95 C40 88 26 86 8 92Z" fill="#6b2d73"/><path d="M50 20 V86 M24 32 q9 -4 17 0 M24 44 q9 -4 17 0 M24 56 q9 -4 17 0 M59 32 q9 -4 17 0" stroke="#c9a06a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M68 44 C60 52 76 56 68 68 M68 50 q8 -2 9 -8 M69 60 q-8 -2 -9 -8" stroke="#3f9e4a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  rainbow: `<g fill="none" stroke-width="7"><circle cx="50" cy="50" r="45" stroke="#f0443e"/><circle cx="50" cy="50" r="39" stroke="#ff9330"/><circle cx="50" cy="50" r="33" stroke="#ffd21f"/><circle cx="50" cy="50" r="27" stroke="#4cb944"/><circle cx="50" cy="50" r="21" stroke="#2f8fe0"/><circle cx="50" cy="50" r="15" stroke="#5a4fcf"/></g><circle cx="50" cy="50" r="12" fill="#e9fff8"/><path d="M22 34 A32 32 0 0 1 40 18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  potion: `<path d="M38 12 H62 V34 L84 74 C90 88 82 96 70 96 H30 C18 96 10 88 16 74 L38 34Z" fill="#d6f3ff"/><path d="M26 56 H74 L84 74 C90 88 82 96 70 96 H30 C18 96 10 88 16 74Z" fill="#e8548f"/><circle cx="40" cy="74" r="6" fill="#ffb3cf"/><circle cx="58" cy="82" r="4" fill="#ffb3cf"/><circle cx="56" cy="66" r="4" fill="#ffb3cf"/><rect x="34" y="4" width="32" height="12" rx="5" fill="#c98a2e"/><path d="M26 78 C24 70 30 60 34 54" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
  badge: `<path d="M50 4 L62 18 L80 16 L82 34 L96 46 L86 60 L88 78 L70 82 L60 96 L44 88 L26 92 L22 74 L6 64 L14 48 L8 30 L26 26 L34 10Z" fill="#ffc23d"/><circle cx="50" cy="50" r="27" fill="#fff6d6"/><path d="M50 32 l6 12 l13 2 l-9 9 l2 13 l-12 -6 l-12 6 l2 -13 l-9 -9 l13 -2z" fill="#e8548f"/>`,
  letter: `<rect x="14" y="14" width="72" height="72" rx="16" fill="#fff"/><text x="50" y="70" text-anchor="middle" font-family="'Sansita Swashed'" font-weight="800" font-size="58" fill="#6b2d73" stroke="none">B</text>`,
};
export const scaleSVG = (c, cls = '') =>
  `<svg class="item scale ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 C78 16 92 38 88 62 C84 82 66 92 50 96 C34 92 16 82 12 62 C8 38 22 16 50 6Z" fill="${c}"/><path d="M50 6 C78 16 92 38 88 62 C84 82 66 92 50 96 C62 74 64 34 50 6Z" fill="#2a1838" opacity=".16"/><path d="M26 42 C28 32 34 25 41 21" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
export const itemNames = Object.keys(ITEMS);
export const itemSVG = (n, cls = '') => `<svg class="item ${cls}" viewBox="0 0 100 100" aria-hidden="true">${ITEMS[n]}</svg>`;
