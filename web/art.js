"use strict";
function stageArt() {
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const waves = (y, color, off, amp) =>
    `<path d="M${off - 120} ${y}${repeat(10, () => ` q24 -${amp} 48 0 t48 0`)} V230H-120Z" fill="${color}"/>`;
  const cloud = (x, y, s) =>
    `<path transform="translate(${x} ${y})scale(${s})" d="M0 0 Q1 -17 20 -13 C22 -37 55 -47 65 -21 Q86 -28 90 -10 Q109 -10 111 0Z" fill="#fff9df"/>`;
  const seaweed = (x, y, rot, s) =>
    `<g transform="translate(${x} ${y})rotate(${rot})scale(${s})" stroke="#27606b" fill="#286b73"><path d="M0 0Q16 -73 -5 -124" stroke-width="4" fill="none"/>${repeat(6, (i) => `<path transform="translate(${4 - i * i * 0.22} ${-i * 15 - 13})scale(${i % 2 ? -1 : 1} 1)" d="M0 0 Q2 -25 27 -40 Q27 -15 0 0"/>`)}</g>`;
  const whale = (i, c) => `<g transform="translate(0 158)scale(${i === 1 ? -0.97 : 0.96} 0.96)">
 <path d="M-102 3 C-39 -24 8 20 91 -26" fill="none"/>
 <path fill="#234057" d="M-99 13 Q-100 -26 -64 -33 Q-32 -41 -2 -21 Q72 23 76 -28 Q54 -29 52 -52 Q75 -54 82 -38 Q94 -57 112 -52 Q112 -29 88 -26 Q79 26 17 38 Q-85 51 -99 13Z"/>
 <path fill="${c}" d="M-101 6 Q-100 -29 -68 -38 Q-32 -46 -2 -26 Q72 18 76 -32 Q54 -33 52 -56 Q75 -58 82 -42 Q94 -61 112 -56 Q112 -33 88 -30 Q79 22 17 34 Q-85 47 -101 6Z"/>
 <path d="M-70 -20Q-68 -34 -39 -29" fill="none" stroke="white" opacity=".38" stroke-width="6" stroke-linecap="round"/>
 <path d="M-100 5 Q-82 22 -52 9 Q-32 3 -7 16 Q13 25 46 20 C8 43 -85 50 -100 5Z" fill="#fff2ce"/>
 ${repeat(8, (j) => `<path d="M${-75 + j * 11} ${j < 3 ? 15 : 12}l${6 + j * 0.4} ${13 + Math.sin((j / 8) * Math.PI) * 9}" stroke="#d6ae7d" stroke-width="1.4" fill="none"/>`)}
 <circle cx="-57" cy="-5" r="5.5" fill="#13273b"/><circle cx="-58" cy="-6" r="1.8" fill="white"/>
 <ellipse cx="-44" cy="2" rx="7" ry="3.6" fill="#ffab7c"/>
 <path d="M-35 5Q-14 1 -3 16L4 34Q-23 35 -35 5" fill="#132e43" opacity=".28"/>
 <path d="M-35 1Q-12 -2 4 30Q-23 31 -35 1" fill="${c}"/>
 <path d="M-33 4Q-24 20 1 28" fill="none" stroke="#142f44" opacity=".3" stroke-width="2"/>
 <g fill="none" stroke="#fff8db" stroke-width="5.5" stroke-linecap="round">
 <path d="M-14 -41q-1 -29 -25 -27 M-6 -41q10 -25 27 -18 M-12 -53l1 -16"/></g>
 <g fill="#fff8db"><circle cx="-45" cy="-61" r="3"/><circle cx="25" cy="-53" r="3.7"/><circle cx="-9" cy="-80" r="3.5"/></g></g>`;
  const colors = ["#f06548", "#2068b4", "#10a48d"];
  const wheels = ["#ff835f", "#74c7ff", "#5fdbc0"];
  const track = (x, i) => `<g transform="translate(${x} 0)">
 <g transform="translate(0 375)"><circle r="113" stroke="#a6e3d8" stroke-width="1.6" stroke-dasharray="1 7" fill="none"/>
 <circle r="94" stroke="#2f5b70" stroke-width="1" fill="#0f2e46"/>
 </g><g id="lift${i}">
 <rect x="-6" width="12" y="167" height="147" id="rod${i}" fill="#e2b474"/><rect x="-4" width="4" y="167" height="147" id="glint${i}" fill="#fff3c1"/>
 ${whale(i, colors[i])}
 <g id="pad${i}"><rect y="303" x="-10" width="20" height="12" rx="4" fill="#ab7654"/>
 <rect y="310" height="10" rx="2" fill="#efba74" id="shoe${i}"/><path id="edge${i}" stroke="#ffebbc" stroke-width="3"/></g>
 </g>
 <g transform="translate(0 375)">
 <g id="cam${i}"><path id="under${i}" fill="#071c31" transform="translate(0 5)"/><path id="disk${i}" fill="${wheels[i]}"/>
 <circle id="ring${i}" stroke="#132e46" opacity=".32" stroke-width="1.6" stroke-dasharray="2 4" fill="none"/>
 <path d="M-4 -21 0 -28 4 -21Z" fill="#15324c"/>
 <circle r="19" fill="#173951"/><circle r="13" fill="#ffe2a2"/><path d="M-7 0H7" stroke-linecap="round" stroke="#87543e" stroke-width="4"/></g>
 <circle id="dot${i}" r="4.6" fill="#fff" stroke="#112a42" stroke-width="1.7"/>
 </g>
 <g transform="translate(0 242)"><rect x="-24" y="-11" width="48" height="22" rx="5" fill="#16314b"/>
 <rect x="-20" y="-8" width="40" height="16" rx="3" fill="#9a7963"/>
 <path d="M-17 0H17" stroke="#ffdfa0" stroke-dasharray="3 28" stroke-width="4"/>
 <rect x="-6" y="-12" width="12" height="24" fill="#e2b474"/><rect x="-4" y="-12" width="4" height="24" fill="#fff3c1"/></g>
 <rect x="-55" y="486" width="110" height="28" rx="14" fill="#0b273e"/>
 <text y="505" text-anchor="middle" font-size="15" font-weight="700" fill="${wheels[i]}" id="read${i}"></text></g>`;
  return `<svg viewBox="0 0 840 530" aria-label="顺时针旋转三片凸轮，同步抬起三只鲸鱼" role="img">
 <defs><linearGradient id="ocean" x2="0" y2="1"><stop stop-color="#218e98"/><stop offset="1" stop-color="#15394f"/></linearGradient>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8ed4e1"/><stop offset="1" stop-color="#ffedbd"/></linearGradient>
 <pattern id="grain" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".62" fill="#2b4054" opacity=".17"/></pattern>
 </defs>
 <rect width="840" height="530" fill="url(#ocean)"/><rect width="840" height="231" fill="url(#sky)"/>
 <circle cx="589" cy="89" r="68" fill="#ffc357"/><circle cx="589" cy="89" r="76" fill="none" stroke="#ffea9d" stroke-width="2"/>
 ${cloud(-36, 76, 1.06)}${cloud(102, 46, 0.54)}${cloud(320, 98, 0.65)}${cloud(625, 80, 0.63)}${cloud(741, 61, 1.25)}
 <path d="M0 109L59 170L131 126L210 150L288 129L381 196L538 166L629 183L790 114L853 122V230H0Z" fill="#84bdbd"/>
 <path d="M-6 121L88 164L135 167L230 140L324 188L491 202L608 154L682 170L781 135L847 153V214H0Z" fill="#579bb0"/>
 <g stroke="#254961" stroke-width="3" fill="none" stroke-linecap="round"><path d="M252 53q9 -2 14 5q4 -9 14 -10M279 32q6 -1 10 4q3 -7 10 -6M695 101q7 -1 12 6q4 -9 12 -8"/></g>
 ${waves(182, "#288eaa", 0, 19)}${waves(204, "#166589", 18, 22)}${waves(210, "#9fefdc", 30, 14)}
 <rect width="840" height="212" fill="url(#grain)"/>
 <rect width="840" y="216" height="25" fill="#184c64"/>
 ${seaweed(1, 542, 9, 1.53)}${seaweed(44, 554, -20, 1.05)}${seaweed(827, 545, -17, 1.17)}${seaweed(851, 536, 11, 1.9)}
 ${repeat(26, (i) => `<circle cx="${[18, 278, 554, 818][i % 4] + 19 * Math.cos(i * 8)}" cy="${265 + ((i * 71) % 209)}" r="${2 + (i % 6)}" stroke="#b2eaec" stroke-width="1.3" opacity=".6" fill="none"/>`)}
 ${[148, 420, 692].map(track).join("")}
 <path d="M-100 193${repeat(12, () => ` q24 -21 48 0t48 0`)} V213 H-100Z" fill="#d1f5df"/>
 <path d="M-100 200${repeat(12, () => ` q24 -21 48 0t48 0`)} V229 H-100Z" fill="#258ba1"/>
 <path d="M-81 216${repeat(12, () => ` q24 -17 48 0t48 0`)} V230 H-100Z" fill="#164d6a"/>
 <rect y="223" width="840" height="5" fill="#143148"/>
 </svg>`;
}
