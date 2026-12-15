"use strict";
const Shoal = (() => {
  const rad = Math.PI / 180,
    minTurn = 6,
    rho = 1.5,
    edge = 1;
  const patterns = [
    [
      [0, 10, 10, 9, 1, 0],
      [1, 7, 10, 10, 5, 2],
      [2, 3, 8, 10, 10, 4],
    ],
    [
      [0, 1, 10, 9, 1, 0],
      [10, 9, 0, 1, 9, 10],
      [0, 1, 10, 9, 1, 0],
    ],
    [
      [0, 10, 3, 8, 1, 4],
      [2, 4, 1, 10, 4, 6],
      [10, 4, 0, 1, 2, 9],
    ],
  ];
  function demo(id = 0) {
    return {
      score: patterns[id].map((a) => a.slice()),
      base: 21,
      width: 36,
      stroke: 15,
      pins: [true, false, false, false, false, false],
    };
  }
  function validate(p) {
    if (
      !p ||
      !["base", "width", "stroke"].every(
        (k, i) => Number.isInteger(p[k]) && p[k] >= [12, 16, 2][i] && p[k] <= [26, 60, 16][i],
      ) ||
      !Array.isArray(p.pins) ||
      p.pins.length !== 6 ||
      p.pins[0] !== true ||
      !p.pins.every((b) => typeof b === "boolean") ||
      !Array.isArray(p.score) ||
      p.score.length !== 3 ||
      !p.score.every(
        (a) =>
          Array.isArray(a) && a.length === 6 && a.every((x) => Number.isInteger(x) && x >= 0 && x <= 10),
      )
    )
      throw new Error("需要六拍、三轨的 ShoalCrank 工程");
    return {
      score: p.score.map((a) => a.slice()),
      base: p.base,
      width: p.width,
      stroke: p.stroke,
      pins: p.pins.slice(),
    };
  }
  const f = (t) => t ** 3 * (10 - 15 * t + 6 * t * t),
    v = (t) => 30 * t * t * (1 - t) ** 2,
    accel = (t) => 60 * t * (1 - t) * (1 - 2 * t);
  // On a rise, only the second half can reduce convexity. The return is its time reversal.
  function limit(p, a, b, lift) {
    const low = p.base + (lift * Math.min(a, b)) / 10,
      delta = (lift * Math.abs(b - a)) / 10;
    if (!delta) return { curve: 0, pad: 0 };
    let l = 0.5,
      r = 0.5 + Math.sqrt(3) / 6;
    for (let i = 0; i < 40; i++) {
      const t = (l + r) / 2;
      const slope = (360 * t * (1 - t) - 60) * (low - rho + delta * f(t)) + accel(t) * delta * v(t);
      if (slope > 0) l = t;
      else r = t;
    }
    const t = (l + r) / 2;
    return {
      curve: Math.sqrt((-delta * accel(t)) / (low - rho + delta * f(t))) / rad,
      pad: (1.875 * delta) / (p.width / 2 - edge) / rad,
    };
  }
  function demands(p, lift) {
    return p.pins.map((_, i) => {
      let best = { deg: minTurn, why: "rest", track: -1 };
      for (const [track, row] of p.score.entries()) {
        const d = limit(p, row[i], row[(i + 1) % 6], lift);
        for (const why of ["curve", "pad"]) if (d[why] > best.deg) best = { deg: d[why], why, track };
      }
      return { ...best, need: Math.ceil(best.deg) };
    });
  }
  // Minimax shift under hard anchors and per-transition lower bounds.
  function place(bounds, pins, slack = 360) {
    let angle = 0;
    for (let i = 1; i <= 6; i++) {
      const window = i === 6 || pins[i] ? 0 : slack;
      angle = Math.max(angle + bounds[i - 1], 60 * i - window);
      if (angle > 60 * i + window) return false;
    }
    return true;
  }
  function retime(bounds, pins) {
    if (!place(bounds, pins)) return null;
    let lo = -1,
      hi = 360;
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1;
      if (place(bounds, pins, mid)) hi = mid;
      else lo = mid;
    }
    let cost = Array(361).fill(Infinity);
    cost[0] = 0;
    const links = [];
    for (let i = 1; i <= 6; i++) {
      const next = Array(361).fill(Infinity),
        back = [],
        w = pins[i] || i === 6 ? 0 : hi;
      let best = Infinity,
        k = -1;
      for (let x = bounds[i - 1]; x <= 360; x++) {
        const j = x - bounds[i - 1];
        if (cost[j] < best) {
          best = cost[j];
          k = j;
        }
        if (Math.abs(x - i * 60) <= w) {
          next[x] = best + (x - i * 60) ** 2;
          back[x] = k;
        }
      }
      links.push(back);
      cost = next;
    }
    const angles = [360];
    for (let i = 5; i >= 0; i--) angles.unshift(links[i][angles[0]]);
    return { angles, slack: hi, cost: cost[360] };
  }
  function solve(project, straight = false) {
    const p = validate(project),
      pins = straight ? p.pins.map(() => true) : p.pins;
    let lo = 0,
      hi = p.stroke * 100 + 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (
        place(
          demands(p, m / 100).map((x) => x.need),
          pins,
        )
      )
        lo = m;
      else hi = m;
    }
    const lift = lo / 100,
      steps = demands(p, lift);
    return {
      ...retime(
        steps.map((x) => x.need),
        pins,
      ),
      steps,
      lift,
      p,
    };
  }
  function state(plan, track, degree) {
    const { angles, lift, p } = plan;
    const theta = ((degree % 360) + 360) % 360;
    let i = 0;
    while (theta >= angles[i + 1]) i++;
    const span = angles[i + 1] - angles[i],
      t = (theta - angles[i]) / span;
    const row = p.score[track],
      d = ((row[(i + 1) % 6] - row[i]) * lift) / 10;
    const y = (row[i] * lift) / 10 + d * f(t),
      h = p.base + y,
      dx = (d * v(t)) / (span * rad);
    return { i, y, h, dx, curvature: h + (d * accel(t)) / (span * rad) ** 2 };
  }
  function point(plan, track, angle) {
    const { h, dx } = state(plan, track, angle),
      s = Math.sin(angle * rad),
      c = Math.cos(angle * rad);
    return [-h * s - dx * c, -h * c + dx * s];
  }
  function path(plan, track, n = 1440) {
    return (
      Array.from(
        { length: n },
        (_, i) =>
          (i ? "L" : "M") +
          point(plan, track, (360 * i) / n)
            .map((v) => v.toFixed(5))
            .join(" "),
      ).join("") + "Z"
    );
  }
  function sheet(plan) {
    const { p, lift, angles } = plan;
    const groups = [
      [56, 64],
      [154, 64],
      [56, 162],
    ]
      .map(
        ([x, y], i) => `
 <g transform="translate(${x} ${y})">
 <g stroke="#bc2241" stroke-width=".18" fill="none"><path d="${path(plan, i)}"/><circle r="2"/></g>
 <g stroke="#2360b3" stroke-width=".2" fill="none"><path d="M0 -4V-9 M-1 -8 L0 -9 L1 -8"/></g>
 <text text-anchor="middle" y="2" x="6">${"ABC"[i]}</text>
 <text text-anchor="middle" y="47">${"ABC"[i]}   /   ${p.score[i].join(" · ")}</text></g>`,
      )
      .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm">
 <rect width="210" height="297" fill="white"/>
 <g font-family="monospace" font-size="3.2" fill="#193656"><text x="12" y="13" font-size="5">ShoalCrank   /   01   +   ${lift.toFixed(2)} mm</text>${groups}
 <g transform="translate(115 137)"><text font-size="5">ASSEMBLY</text>
 <text y="10">01   Red outlines + Ø4 mm bore</text>
 <text y="17">02   Arrows up at zero</text>
 <text y="24">03   Clockwise, front view</text>
 <text y="31">04   Separate parallel planes</text>
 <text y="38">05   Centered ${p.width} mm flat feet</text>
 <text y="45">06   Static paper model only</text>
 <text y="52">07   Base ${p.base} mm, no kerf</text>
 </g>
 <g transform="translate(12 228)"><text>BEATS   /   ${angles.join("   ")} deg</text>
 ${p.score.map((row, i) => `<text y="${10 + 7 * i}">${"ABC"[i]}   mm     ${row.map((a) => ((a * lift) / 10).toFixed(3)).join("    ")}</text>`).join("")}
 <path d="M0 37v5m0 -2.5h50m0 -2.5v5" fill="none" stroke="#193656" stroke-width=".2"/>
 <text y="41" x="54">50 mm   /   Print A4 at 100%</text><text y="53">Cut only the red paths. Keep the blue marks facing you.</text></g>
 </g></svg>`;
  }
  return { demo, validate, limit, demands, place, retime, solve, state, point, path, sheet };
})();
if (typeof module !== "undefined") module.exports = Shoal;
