const test = require("node:test"),
  assert = require("node:assert/strict"),
  c = require("../web/core");
test("three choreographies, phase and peak scale", () => {
  const p = c.demo();
  const { angles, lift } = c.solve(p);
  assert.deepEqual(angles, [0, 83, 143, 180, 255, 319, 360]);
  assert.equal(lift, 10.43);
  assert.equal(c.solve(p, true).lift, 4.49);
  assert.equal(c.solve(c.demo(1)).lift, 15);
  assert.equal(c.solve(c.demo(2)).lift, 6.39);
});
let seed = 550;
const rand = (n) => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n;
test("dynamic retiming minimizes absolute then squared beat shifts against enumeration", () => {
  for (let z = 0; z < 150; z++) {
    const b = Array.from({ length: 6 }, () => 54 + rand(10)),
      pins = [true, false, false, true, false, false];
    const s = c.retime(b, pins);
    let best = null;
    for (let a = b[0]; a <= 180 - b[1] - b[2]; a++)
      for (let d = a + b[1]; d <= 180 - b[2]; d++)
        for (let e = 180 + b[3]; e <= 360 - b[4] - b[5]; e++)
          for (let f = e + b[4]; f <= 360 - b[5]; f++) {
            const diff = [a - 60, d - 120, e - 240, f - 300],
              k = Math.max(...diff.map(Math.abs)),
              q = diff.reduce((v, x) => v + x * x, 0);
            if (!best || k < best[0] || (k === best[0] && q < best[1])) best = [k, q];
          }
    assert.deepEqual(s && [s.slack, s.cost], best);
  }
});
test("random scores meet curvature, edge, pin and cycle constraints at sub-degree samples", () => {
  for (let z = 0; z < 72; z++) {
    const p = c.demo();
    p.base = 12 + rand(15);
    p.width = 16 + rand(45);
    p.stroke = 2 + rand(15);
    p.score = p.score.map((row) => row.map(() => rand(11)));
    p.pins = p.pins.map((x, i) => i === 0 || rand(4) === 1);
    const s = c.solve(p);
    assert.ok(s.lift >= c.solve(p, true).lift);
    if (s.lift < p.stroke)
      assert.ok(
        !c.place(
          c.demands(p, s.lift + 0.01).map((m) => m.need),
          p.pins,
        ),
      );
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 6; i++) {
        if (p.pins[i]) assert.equal(s.angles[i], i * 60);
        const a = c.state(s, j, s.angles[i]);
        assert.equal(Math.abs(a.dx), 0);
        assert.ok(Math.abs(a.y - (p.score[j][i] * s.lift) / 10) < 1e-9);
      }
      for (let x = 0; x <= 360; x += 0.25) {
        const st = c.state(s, j, x);
        assert.ok(st.curvature >= 1.5 - 1e-7);
        assert.ok(Math.abs(st.dx) <= p.width / 2 - 1 + 1e-7);
        assert.ok(Math.hypot(...c.point(s, j, x)) <= s.p.base + s.lift + 1e-7);
      }
    }
  }
});
test("flat and tiny motions, invalid score and symmetric segment directions", () => {
  const p = c.demo();
  p.score.forEach((row) => row.fill(0));
  assert.equal(c.solve(p).lift, p.stroke);
  assert.equal(c.solve(p).slack, 0);
  assert.throws(() => c.validate({ ...p, pins: [true] }));
  assert.throws(() => c.validate({ ...p, width: 0 }));
  assert.throws(() => c.validate({ ...p, score: ["<img>"] }));
  assert.deepEqual(c.limit(p, 0, 10, 7), c.limit(p, 10, 0, 7));
  const svg = c.sheet(c.solve(p));
  assert.equal(svg.match(/<circle r="2"/g).length, 3);
  assert.ok(!svg.includes("NaN"));
});
