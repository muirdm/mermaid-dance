// Every creature is a flat paper puppet in its own viewBox. Creatures stand on the
// right of the stage and look left; Biscuit swims on the left and looks right.
const INK = '#2a1838';
let uid = 0;

const eye = (x, y, r = 7, look = -1) =>
  `<g class="blink" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="none"/><circle cx="${x + look * r * 0.22}" cy="${y + r * 0.08}" r="${r * 0.72}" fill="${INK}" stroke="none"/><circle cx="${x + look * r * 0.22 + r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.25}" fill="#fff" stroke="none"/></g>`;
const blush = (x, y, r = 8) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#ff6f7d" opacity=".45" stroke="none"/>`;
const line = (d, w = 4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const ART = {
  biscuit: ['-24 -6 280 160', `
    <g class="wag" style="transform-origin:26px 98px"><path d="M28 98 C10 84 -6 76 -16 80 C-8 90 -2 97 0 102 C-8 108 -14 118 -12 127 C4 125 18 113 30 104Z" fill="#4f86b8"/></g>
    <path d="M124 38 C122 16 104 4 90 3 C98 16 98 32 92 48Z" fill="#4f86b8"/>
    <path d="M18 98 C40 60 90 28 142 32 C178 34 204 50 214 68 C230 68 246 74 248 84 C249 94 234 99 214 99 C190 122 130 130 84 114 C58 106 36 104 18 98Z" fill="#6aa8d8"/>
    <path d="M247 88 C246 95 232 99 214 99 C190 122 130 130 84 114 C122 112 156 92 200 90 C218 90 236 90 247 88Z" fill="#e8f4fb"/>
    <g class="flap" style="transform-origin:138px 104px"><path d="M148 102 C146 124 130 142 112 147 C112 130 116 114 126 102Z" fill="#4f86b8"/></g>
    ${line('M247 87 C230 92 212 92 200 84', 3.5)}${blush(196, 94, 9)}${eye(192, 68, 8.5, 1)}${line('M183 54 Q191 48 199 53', 3.5)}`],

  gill: ['0 0 260 200', `
    <g><path d="M196 96 C216 72 238 66 250 70 C242 84 240 106 250 126 C234 128 214 118 196 106Z" fill="#e0552f"/>
    <path d="M90 52 C108 20 150 18 170 44 L160 62 L96 62Z" fill="#e0552f"/>
    <path d="M36 100 C52 56 104 42 146 52 C182 60 204 82 206 100 C204 120 180 142 142 150 C100 156 52 142 36 100Z" fill="#ff8a4c"/>
    <path d="M116 50 C104 78 104 122 116 152 L136 151 C124 122 124 78 138 51Z M160 57 C152 82 152 118 160 144 L176 134 C170 116 170 86 176 67Z" fill="#fff1e0"/>
    <path class="flap" style="transform-origin:128px 104px" d="M126 98 C146 92 160 104 158 120 C142 122 128 114 124 106Z" fill="#e0552f"/></g>
    ${eye(72, 90, 10)}<g fill="none" stroke="${INK}" stroke-width="4"><circle cx="72" cy="90" r="17"/><path d="M89 88 L112 82"/><path d="M55 88 L46 84"/></g>
    ${line('M42 114 Q56 124 68 116')}
    <path d="M60 46 L98 34 L118 50 L80 62Z" fill="#23264f"/><path d="M78 58 L80 70 Q96 70 104 60 L103 52Z" fill="#343a70"/>${line('M89 47 L66 54 L64 72', 3, '#ffd45e')}<circle cx="64" cy="75" r="5" fill="#ffd45e"/>
    <g class="bob2"><path d="M196 166 l16 -10 v20z" fill="#2d9e8f"/><ellipse cx="184" cy="166" rx="18" ry="12" fill="#58cbb8"/>${eye(176, 163, 5)}</g>
    <g class="bob3"><path d="M132 182 l16 -10 v20z" fill="#c23a72"/><ellipse cx="120" cy="182" rx="18" ry="12" fill="#f07aa8"/>${eye(112, 179, 5)}</g>`],

  pinch: ['0 0 240 200', `
    <path d="M96 150 C84 90 116 34 160 26 C158 20 166 10 176 14 C180 18 178 24 174 28 C214 46 236 104 220 152 C200 172 120 172 96 150Z" fill="#f2a7c3"/>
    <path d="M118 146 C112 104 134 60 166 48 M150 156 C148 120 162 82 184 62 M184 158 C186 130 194 104 204 90" fill="none" stroke="#d1689a" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="108" cy="146" rx="30" ry="26" fill="#a83e6d"/>
    <path d="M60 178 L74 160 M84 188 L92 166 M112 190 L112 168" stroke="#d6432f" stroke-width="9" stroke-linecap="round"/>
    <path d="M44 146 C44 118 70 106 92 112 C114 116 120 140 112 158 C98 176 52 174 44 146Z" fill="#f2643f"/>
    <path d="M66 116 L58 90 M90 112 L90 86" stroke="#f2643f" stroke-width="7" stroke-linecap="round"/>
    ${eye(57, 84, 11)}${eye(90, 80, 11)}${line('M44 70 L64 74 M104 64 L82 70', 5)}${line('M62 154 Q74 144 86 154')}
    <g class="flap" style="transform-origin:46px 150px"><path d="M50 148 L30 136" stroke="#f2643f" stroke-width="10" stroke-linecap="round"/><path d="M34 140 C10 142 0 120 10 102 C14 112 20 114 24 116 C22 106 28 98 36 96 C48 112 48 132 34 140Z" fill="#f2643f"/></g>
    <g class="notes" fill="#a83e6d" font-family="'Sansita Swashed'" font-weight="600" font-size="22" stroke="none"><text x="196" y="22">hee</text></g>`],

  duncan: ['0 0 340 220', `
    <g class="wag" style="transform-origin:286px 104px"><path d="M280 98 C300 70 314 44 334 34 C328 66 324 86 318 104 C326 118 332 134 332 152 C310 144 294 126 280 114Z" fill="#5f7192"/></g>
    <path d="M150 46 C166 20 186 6 206 4 C202 24 206 42 214 56Z" fill="#5f7192"/>
    <path d="M20 104 C40 58 104 38 168 42 C224 46 268 76 290 104 C262 138 210 164 150 166 C92 168 34 148 20 104Z" fill="#8093b8"/>
    <path d="M24 116 C70 128 210 132 278 114 C250 144 204 164 150 166 C96 168 44 152 24 116Z" fill="#eef2fa"/>
    <path d="M34 122 L44 136 L53 124 L63 139 L73 126 L83 141 L93 128 L101 140 L110 128Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${line('M30 120 Q70 130 116 126', 4)}
    ${eye(78, 88, 11)}${line('M62 70 Q74 62 88 70', 4)}${blush(104, 110, 11)}
    <path d="M132 52 C122 84 122 130 136 166 L166 166 C152 130 152 84 164 44Z" fill="#ff5f6e"/><path d="M127 74 L152 70 M124 98 L152 96 M126 122 L154 122 M131 146 L158 146" stroke="#ffd45e" stroke-width="8"/>
    <path d="M140 160 C134 182 138 200 130 214 L158 214 C164 198 160 182 166 162Z" fill="#ff5f6e"/><path d="M137 184 L162 184 M135 202 L160 202" stroke="#ffd45e" stroke-width="7"/>
    <g class="flap" style="transform-origin:196px 146px"><path d="M186 142 C180 172 158 192 138 196 C142 172 152 152 166 140Z" fill="#5f7192"/>${line('M170 202 L116 168 M112 200 L160 168', 5, '#c98a2e')}<circle cx="114" cy="167" r="6" fill="#c98a2e"/><circle cx="163" cy="166" r="6" fill="#c98a2e"/></g>`],

  moss: ['0 0 320 220', `
    <path d="M236 176 C262 176 286 184 296 198 C272 204 244 200 226 190Z" fill="#7a9a52"/>
    <path d="M100 160 C92 184 78 200 58 206 C50 190 62 168 82 154Z M196 170 C200 190 194 208 180 214 C166 204 166 186 172 168Z" fill="#8fb262"/>
    <path d="M86 160 C84 88 136 44 194 46 C252 50 284 106 272 164 C214 186 140 186 86 160Z" fill="#4d7a45"/>
    <path d="M140 74 L176 62 L206 78 L200 110 L160 116 L134 98Z M216 76 L244 92 L254 124 L224 126 L208 110Z M112 106 L128 104 L152 122 L144 154 L104 152Z M166 124 L204 118 L216 134 L208 162 L158 162Z M226 134 L258 132 L260 156 L220 162Z" fill="#84ad55"/>
    <path d="M190 48 C190 34 198 24 208 24 M216 52 C222 40 232 38 240 42 M160 52 C156 40 148 36 142 40" stroke="#a8cc6a" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M96 158 C70 164 50 150 38 132 C24 128 16 112 20 96 C26 74 56 66 76 80 C92 92 92 112 108 124Z" fill="#a3c472"/>
    ${eye(50, 102, 9)}${line('M38 88 Q48 80 60 88')}${line('M26 122 Q40 130 54 122')}${line('M66 128 Q78 138 90 140 M74 116 Q84 126 96 128', 3, '#7a9a52')}${blush(66, 114)}
    <g class="glasses" fill="#d9f2ff" fill-opacity=".85" stroke="#8a4b22" stroke-width="4.5"><circle cx="38" cy="68" r="13"/><circle cx="68" cy="64" r="13"/><path d="M51 66 L55 65"/></g>`],

  otto: ['0 0 300 260', `
    <g fill="none" stroke-linecap="round" stroke-width="22"><g stroke="#b3388a"><path d="M112 150 C70 176 60 206 30 200"/><path d="M190 150 C232 176 240 206 270 200"/></g><g stroke="#d957ac"><path d="M128 160 C110 196 118 230 88 240"/><path d="M174 160 C192 196 184 230 214 240"/><path d="M142 164 C140 200 150 220 138 244"/><path d="M162 164 C164 196 156 222 174 244"/>
    <path class="flap" style="transform-origin:110px 130px" d="M112 132 C76 134 52 120 40 92"/><path class="flap" style="transform-origin:190px 130px" d="M190 132 C226 134 250 120 262 92"/></g></g>
    <g class="flap" style="transform-origin:110px 130px"><ellipse cx="38" cy="80" rx="34" ry="8" fill="#fff"/><path d="M18 76 C20 58 56 58 58 76Z" fill="#ffb84d"/><circle cx="38" cy="58" r="5" fill="#ff5f6e"/></g>
    <g class="flap" style="transform-origin:190px 130px"><ellipse cx="264" cy="80" rx="34" ry="8" fill="#fff"/><rect x="250" y="48" width="26" height="28" rx="5" fill="#7fe0c3"/><path d="M276 54 q12 2 10 12 q-2 6 -10 6" fill="none" stroke="#7fe0c3" stroke-width="5"/></g>
    <path d="M92 138 C74 90 94 30 150 30 C206 30 226 90 208 138 C200 172 100 172 92 138Z" fill="#e874c0"/>
    <circle cx="176" cy="54" r="8" fill="#f3a5d8"/><circle cx="194" cy="74" r="6" fill="#f3a5d8"/><circle cx="116" cy="58" r="6" fill="#f3a5d8"/>
    ${eye(126, 102, 13)}${eye(170, 102, 13)}${line('M130 130 Q148 144 166 130')}${blush(108, 122, 10)}${blush(190, 122, 10)}
    <path d="M150 158 L128 146 L128 172Z M150 158 L172 146 L172 172Z" fill="#23264f"/><circle cx="150" cy="158" r="6" fill="#ffd45e"/>
    <path d="M124 34 C118 6 140 -4 150 8 C164 -6 186 8 176 36 C160 28 140 28 124 34Z" fill="#fff"/>`],

  norman: ['0 0 200 200', `
    <path d="M98 18 C108 18 116 60 126 68 C138 74 182 66 186 78 C188 88 150 106 146 118 C144 132 168 170 158 178 C148 184 116 154 102 154 C88 154 56 186 46 178 C36 170 58 132 56 118 C52 106 10 92 14 80 C18 68 62 74 74 68 C84 60 88 18 98 18Z" fill="#ffc23d"/>
    <g fill="#ff9d2e"><circle cx="98" cy="48" r="5"/><circle cx="50" cy="84" r="5"/><circle cx="150" cy="86" r="5"/><circle cx="66" cy="152" r="5"/><circle cx="138" cy="152" r="5"/><circle cx="118" cy="70" r="3.5"/></g>
    ${line('M72 100 Q82 108 92 100 M110 100 Q120 108 130 100')}${line('M92 120 Q101 128 110 120')}${blush(70, 114)}${blush(132, 114)}
    <path d="M84 52 C80 30 100 -4 140 10 C130 14 124 30 122 52 C112 44 96 44 84 52Z" fill="#6b5bd6"/><path d="M80 54 Q102 40 126 54" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="142" cy="12" r="8" fill="#fff"/>
    <g class="notes" fill="#fff" stroke="none" font-family="'Sansita Swashed'" font-weight="600"><text x="152" y="50" font-size="24">z</text><text x="170" y="32" font-size="18">z</text></g>`],

  glimmer: ['0 0 220 200', `
    <path d="M178 112 C196 92 210 90 218 94 C212 108 212 126 218 140 C204 142 190 134 178 124Z" fill="#3d3a78"/>
    <path d="M30 118 C34 70 78 48 120 56 C164 64 188 96 186 120 C180 160 132 178 90 172 C52 166 28 150 30 118Z" fill="#5a55a8"/>
    <path d="M34 134 C62 150 104 148 128 130 C126 160 106 174 86 172 C56 168 38 154 34 134Z" fill="#2a1838"/>
    <path d="M46 141 L52 152 L60 145Z M70 147 L77 158 L85 147Z M96 146 L104 155 L111 141Z" fill="#fff"/>
    <path d="M104 58 C104 24 78 10 58 18" fill="none" stroke="#3d3a78" stroke-width="6" stroke-linecap="round"/>
    <g class="glow"><circle cx="52" cy="24" r="28" fill="#fff3a8" opacity=".35" stroke="none"/><circle cx="52" cy="24" r="13" fill="#fff3a8"/></g>
    ${eye(74, 102, 15)}${eye(116, 100, 13)}${blush(56, 124, 9)}
    <path class="flap" style="transform-origin:140px 130px" d="M140 122 C160 120 170 134 166 150 C150 150 138 142 134 132Z" fill="#3d3a78"/>`],

  puck: ['0 0 240 220', `
    <g fill="#e8a91c"><path d="M112 18 l10 -18 l10 18z M56 40 l-6 -20 l20 10z M176 40 l8 -20 l-20 10z M24 92 l-22 -6 l20 -14z M212 92 l22 -6 l-20 -14z M28 148 l-20 10 l12 -22z M206 148 l20 10 l-12 -22z M80 192 l-6 20 l22 -12z M156 192 l8 20 l-22 -12z"/></g>
    <circle cx="118" cy="108" r="92" fill="#ffd23f"/><path d="M34 132 C60 170 176 170 202 132 C196 176 160 200 118 200 C76 200 42 176 34 132Z" fill="#fff6d6"/>
    <g fill="#e8a91c"><circle cx="150" cy="44" r="7"/><circle cx="172" cy="62" r="5"/><circle cx="82" cy="40" r="6"/></g>
    <path d="M58 82 H108 C108 104 98 112 84 112 C68 112 58 104 58 82Z M122 82 H172 C172 104 162 112 146 112 C132 112 122 104 122 82Z" fill="${INK}"/><path d="M54 82 H176" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M68 90 l12 0 M132 90 l12 0" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    ${line('M100 132 Q114 126 130 134', 5)}${blush(60, 126, 10)}${blush(174, 126, 10)}
    <path d="M118 166 L92 152 L92 182Z M118 166 L144 152 L144 182Z" fill="#c2255c"/><circle cx="118" cy="166" r="7" fill="#ff8fab"/>`],

  evie: ['0 0 280 240', `
    <path d="M252 214 C180 236 120 214 136 178 C150 150 216 168 214 128 C212 98 160 104 128 104" fill="none" stroke="#2fb58a" stroke-width="44" stroke-linecap="round"/>
    <path d="M246 222 C186 238 134 220 144 188 C158 164 224 178 224 130" fill="none" stroke="#a8f0c8" stroke-width="9" stroke-linecap="round"/>
    <path d="M150 104 C146 132 112 146 78 138 C44 130 30 108 40 86 C50 62 90 54 118 62 C142 70 152 84 150 104Z" fill="#3fd0a0"/>
    ${eye(74, 90, 12)}${eye(108, 88, 11)}<path d="M58 112 Q82 118 104 110 Q100 132 80 132 Q62 130 58 112Z" fill="#7a1f3d"/>${blush(52, 106)}${blush(126, 106)}
    <path d="M74 60 L98 4 L122 62 Q98 50 74 60Z" fill="#ff5f8a"/><path d="M82 42 L112 38 M89 24 L105 22" stroke="#ffd45e" stroke-width="7"/><circle cx="98" cy="4" r="9" fill="#ffd45e"/>
    <g class="glow" fill="#fff06a"><path d="M20 60 l16 -4 l-6 14 l14 -2 l-22 24 l6 -18 l-12 2z M190 60 l16 -4 l-6 14 l14 -2 l-22 24 l6 -18 l-12 2z M254 150 l12 -4 l-4 12 l10 -2 l-18 20 l5 -15 l-10 2z"/></g>`],

  zaza: ['0 0 340 220', `
    <path d="M170 60 C236 34 300 60 334 118 C290 112 258 128 236 154 C214 178 190 182 170 182 C150 182 126 178 104 154 C82 128 50 112 6 118 C40 60 104 34 170 60Z" fill="#3c4fa8"/>
    <path d="M170 98 C216 90 252 100 292 108 C262 116 240 132 224 150 C204 168 186 170 170 170 C154 170 136 168 116 150 C100 132 78 116 48 108 C88 100 124 90 170 98Z" fill="#cfd8ff"/>
    <path d="M128 66 C120 46 124 34 134 30 C140 44 146 54 150 62Z M212 66 C220 46 216 34 206 30 C200 44 194 54 190 62Z" fill="#3c4fa8"/>
    <path d="M170 182 C172 200 184 212 200 214" fill="none" stroke="#3c4fa8" stroke-width="7" stroke-linecap="round"/>
    ${eye(144, 114, 12)}${eye(196, 114, 12)}<path d="M146 136 Q170 144 194 136 Q188 160 170 160 Q152 160 146 136Z" fill="#7a1f3d"/><path d="M152 139 Q170 144 188 139 L186 145 Q170 149 154 145Z" fill="#fff"/>
    <path d="M170 174 L148 162 L148 188Z M170 174 L192 162 L192 188Z" fill="#ff5f6e"/><circle cx="170" cy="174" r="6" fill="#ffd45e"/>
    <g fill="#ffd45e"><path d="M60 80 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z M280 80 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z"/></g>`],

  snip: ['0 0 280 240', `
    <path d="M150 168 C160 200 190 222 224 226 L236 206 L246 230 L262 212 C240 200 200 190 190 156Z" fill="#b5272f"/>
    <path d="M104 170 L84 210 M124 178 L112 220 M156 178 L160 220" stroke="#b5272f" stroke-width="9" stroke-linecap="round"/>
    <path d="M92 120 C86 80 112 56 142 56 C174 58 196 86 188 126 C184 164 164 186 140 186 C114 186 96 160 92 120Z" fill="#e0404a"/>
    <path d="M100 146 Q140 160 182 146 M108 166 Q140 178 172 166" fill="none" stroke="#b5272f" stroke-width="5"/>
    <path d="M118 62 C96 30 60 30 34 44 M162 62 C184 30 220 30 246 44" fill="none" stroke="#b5272f" stroke-width="4" stroke-linecap="round"/>
    <g class="flap" style="transform-origin:96px 120px"><path d="M100 124 L66 118" stroke="#e0404a" stroke-width="14" stroke-linecap="round"/><path d="M70 126 C36 138 10 112 20 76 C30 90 38 94 44 96 C40 80 48 66 62 62 C82 80 90 112 70 126Z" fill="#e0404a"/></g>
    <g><path d="M184 124 L216 118" stroke="#e0404a" stroke-width="14" stroke-linecap="round"/><path d="M212 126 C244 136 266 110 256 78 C248 90 240 94 234 96 C238 80 230 68 216 64 C198 82 194 112 212 126Z" fill="#e0404a"/></g>
    ${eye(122, 100, 11)}${eye(158, 100, 11)}<path d="M140 124 C126 114 108 124 108 134 C120 132 130 138 140 130 C150 138 160 132 172 134 C172 124 154 114 140 124Z" fill="#fff"/>
    <path d="M102 70 C104 40 176 40 180 70 Q140 58 102 70Z" fill="#23264f"/><path d="M96 74 Q140 58 186 74 L180 82 Q140 68 102 82Z" fill="#343a70"/><circle cx="141" cy="54" r="7" fill="#ffd45e"/>`],

  dragon: ['0 0 340 300', `
    <g opacity=".93"><path d="M170 292 C120 290 128 244 176 238 C262 228 296 196 276 154 C262 124 226 122 206 132" fill="none" stroke="#69e3c0" stroke-width="42" stroke-linecap="round"/>
    <path d="M176 238 C262 228 296 196 276 154" fill="none" stroke="#c8fff0" stroke-width="10" stroke-dasharray="4 16" stroke-linecap="round"/>
    <path d="M296 202 l26 6 l-18 -26z M300 170 l28 -4 l-26 -18z M282 136 l22 -16 l-32 -4z M250 118 l8 -26 l-26 14z" fill="#ffd45e"/>
    <path d="M190 62 C206 34 232 20 260 22 C246 36 240 54 226 74Z M150 52 C156 24 176 6 200 4 C190 20 188 38 182 58Z" fill="#ffd45e"/>
    <path d="M36 112 C28 94 46 82 66 86 C84 58 128 40 168 50 C214 60 236 96 226 130 C218 158 186 170 150 164 C124 168 92 164 74 146 C50 146 38 132 36 112Z" fill="#8df5d6"/>
    <path d="M52 132 C84 142 124 142 152 130 C150 150 140 162 124 164 C96 164 80 156 72 146 C62 144 54 140 52 132Z" fill="#1d5c56"/><path d="M70 137 l5 10 l8 -8z M100 140 l6 10 l8 -10z M128 138 l5 9 l9 -12z" fill="#fff"/>
    <path d="M214 96 C238 92 252 104 256 120 C240 120 232 128 226 136Z M206 134 C226 140 232 154 228 168 C214 162 204 162 194 162Z" fill="#69e3c0"/>
    <path d="M48 104 C26 96 14 76 18 58 M58 98 C42 82 38 64 44 48" fill="none" stroke="#ffd45e" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="104" r="4.5" fill="#1d5c56"/><circle cx="66" cy="100" r="4" fill="#1d5c56"/></g>
    ${eye(116, 92, 14)}${eye(160, 92, 13)}${line('M96 74 Q110 64 126 72 M150 70 Q164 64 176 74', 6, '#ffd45e')}`],
};

export const CREATURES = Object.keys(ART);

export function creature(name) {
  const [vb, inner] = ART[name];
  const id = 'cr' + ++uid;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', vb.split(' ').map((n, i) => +n + [-8, -8, 16, 16][i]).join(' '));
  svg.setAttribute('class', `puppet creature c-${name}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<use href="#${id}" stroke="${name === 'dragon' ? '#e9fff8' : '#fff6f0'}" stroke-width="8" stroke-linejoin="round" ${name === 'dragon' ? 'opacity=".55"' : ''}/><g id="${id}">${inner}</g>`;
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
  letter: `<rect x="14" y="14" width="72" height="72" rx="16" fill="#fff"/><text x="50" y="70" text-anchor="middle" font-family="'Sansita Swashed'" font-weight="800" font-size="58" fill="#6b2d73" stroke="none">B</text>`,
};
export const itemNames = Object.keys(ITEMS);
export const itemSVG = (n, cls = '') => `<svg class="item ${cls}" viewBox="0 0 100 100" aria-hidden="true">${ITEMS[n]}</svg>`;
