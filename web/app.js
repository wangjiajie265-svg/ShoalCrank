"use strict";
const $ = (id) => document.getElementById(id),
  C = Shoal;
const abc = "ABC",
  cfg = ["stroke", "base", "width"],
  colors = ["#e96041", "#246cb2", "#09917e"];
let p = C.demo(),
  plan,
  even,
  angle = 113,
  playing = false,
  then = 0;
const historyList = [];
function remember() {
  const s = JSON.stringify(p);
  if (s === historyList.at(-1)) return;
  historyList.push(s);
  if (historyList.length > 100) historyList.shift();
  $("undo").disabled = false;
}
$("window").innerHTML = stageArt();
const range = (n) => Array.from({ length: n }, (_, i) => i);
$("pins").innerHTML =
  "<span>拍点</span>" +
  range(6)
    .map(
      (i) =>
        `<div><button id="jump${i}" title="跳到第 ${i + 1} 拍">0${i + 1}</button><button class="pin" id="pin${i}" ${i === 0 ? "disabled" : ""}></button></div>`,
    )
    .join("");
$("tracks").innerHTML = range(3)
  .map(
    (j) =>
      `<div class="lane lane${j}" style="--color:${colors[j]}"><b>${abc[j]}</b>${range(6)
        .map(
          (i) =>
            `<div class="tile"><input id="height${j}${i}" type="range" min="0" max="10" aria-label="${abc[j]} 轨第 ${i + 1} 拍的高度"><span id="bar${j}${i}"></span></div>`,
        )
        .join("")}</div>`,
  )
  .join("");
for (const i of range(6)) {
  $("jump" + i).onclick = () => {
    pause();
    angle = plan.angles[i];
    render();
  };
  $("pin" + i).onclick = () => {
    if (!i) return;
    remember();
    p.pins[i] = !p.pins[i];
    update();
  };
  for (const j of range(3)) {
    const input = $("height" + j + i);
    drag(input, (value) => (p.score[j][i] = value));
  }
}
function drag(input, set) {
  let changing = false;
  input.oninput = () => {
    if (!changing) remember();
    changing = true;
    set(+input.value);
    update();
  };
  input.onchange = input.onblur = () => {
    changing = false;
  };
}
for (const key of cfg) drag($(key), (value) => (p[key] = value));
function fill(input) {
  input.style.setProperty("--pct", (100 * (input.value - input.min)) / (input.max - input.min) + "%");
}
function render() {
  $("angle").value = angle;
  fill($("angle"));
  $("deg").textContent = Math.round(angle) + "°";
  for (let j = 0; j < 3; j++) {
    const { i, y, dx, h } = C.state(plan, j, angle);
    $("cam" + j).setAttribute("transform", `rotate(${angle})`);
    $("lift" + j).setAttribute("transform", `translate(0 ${-y * 2.45})`);
    $("dot" + j).setAttribute("cx", -dx * 2.45);
    $("dot" + j).setAttribute("cy", -h * 2.45);
    $("read" + j).textContent = abc[j] + " " + y.toFixed(2) + " mm";
    if (j === 0) {
      for (const k of range(6)) {
        $("jump" + k).classList.toggle("current", i === k);
        $("phase" + k).classList.toggle("current", i === k);
      }
    }
  }
}
function update() {
  plan = C.solve(p);
  even = C.solve(p, true);
  for (const key of cfg) {
    $(key).value = p[key];
    $(key + "Val").textContent = p[key] + " mm";
    fill($(key));
  }
  for (const j of range(3)) {
    const d = C.path(plan, j, 720);
    for (const part of ["under", "disk"]) {
      $(part + j).setAttribute("d", d);
      $(part + j).setAttribute("transform", `translate(0 ${part === "under" ? 5 : 0})scale(2.45)`);
    }
    $("ring" + j).setAttribute("r", p.base * 2.45 - 6);
    const offset = 55 - p.base * 2.45;
    $("pad" + j).setAttribute("transform", "translate(0 " + offset + ")");
    for (const el of ["rod", "glint"]) $(el + j).setAttribute("height", 144 + offset);
    const w = p.width * 2.45;
    $("shoe" + j).setAttribute("x", -w / 2);
    $("shoe" + j).setAttribute("width", w);
    $("edge" + j).setAttribute("d", `M${2 - w / 2} 313h${w - 4}`);
    for (const i of range(6)) {
      const t = p.score[j][i],
        bar = $("bar" + j + i);
      $("height" + j + i).value = t;
      bar.style.setProperty("--fill", t * 10 + "%");
      bar.textContent = t;
    }
  }
  $("lift").textContent = plan.lift.toFixed(2);
  $("ratio").textContent = "× " + (plan.lift / even.lift).toFixed(2);
  $("even").textContent = even.lift.toFixed(2);
  $("meter").style.setProperty("--bar", (100 * even.lift) / plan.lift + "%");
  const sentence =
    plan.lift === p.stroke ? "已达到目标升程。" : `比目标少 ${(p.stroke - plan.lift).toFixed(2)} mm。`;
  const tip = plan.slack === 0 ? "保留六个等拍位置。" : `最大拍点偏移 ${plan.slack}°。`;
  $("note").textContent = sentence + tip;
  $("ribbon").innerHTML = plan.steps
    .map(({ track, why, need }, i) => {
      const size = plan.angles[i + 1] - plan.angles[i];
      const reason = { rest: "最短停留", curve: "曲率限制", pad: "托板宽度" }[why];
      return `<button id="phase${i}" style="--color:${colors[track] || "#b2ab96"};flex:${size}" title="第 ${i + 1} 段 · ${abc[track] || ""} ${reason} · 至少 ${need}°" aria-label="第 ${i + 1} 段，占 ${size} 度">${size >= 26 ? size + "°" : ""}</button>`;
    })
    .join("");
  for (const i of range(6)) {
    $("phase" + i).onclick = () => $("jump" + i).click();
    const b = $("pin" + i);
    b.textContent = (p.pins[i] ? "● " : "") + plan.angles[i] + "°";
    b.setAttribute("aria-pressed", String(p.pins[i]));
    b.setAttribute(
      "aria-label",
      `第 ${i + 1} 拍 ${plan.angles[i]} 度，${p.pins[i] ? "已固定" : "固定至 " + 60 * i + " 度"}`,
    );
    b.title = i === 0 ? "起点" : p.pins[i] ? "点击释放" : "锁定到 " + 60 * i + "°";
  }
  render();
}
function pause() {
  playing = false;
  $("play").setAttribute("aria-label", "播放");
  $("glyph").setAttribute("d", "M5 2 18 10 5 18Z");
}
let frame;
function tick(now) {
  if (!playing) return;
  angle = (angle + Math.min(100, now - then) * 0.006 * +$("speed").value) % 360;
  then = now;
  render();
  frame = requestAnimationFrame(tick);
}
$("play").onclick = () => {
  if (playing) return pause();
  cancelAnimationFrame(frame);
  $("play").setAttribute("aria-label", "暂停");
  $("glyph").setAttribute("d", "M4 3H8V17H4ZM12 3H16V17H12Z");
  playing = true;
  then = performance.now();
  frame = requestAnimationFrame(tick);
};
$("rewind").onclick = () => {
  pause();
  angle = 0;
  render();
};
$("angle").oninput = (e) => {
  pause();
  angle = +e.target.value;
  render();
};
$("help").onclick = () => {
  pause();
  $("guide").showModal();
};
$("preset").onchange = $("reset").onclick = () => {
  remember();
  p = C.demo($("preset").selectedIndex);
  update();
};
$("undo").onclick = () => {
  if (!historyList.length) return;
  p = JSON.parse(historyList.pop());
  $("undo").disabled = !historyList.length;
  update();
};
function download(name, type, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("print").onclick = () => download("ShoalCrank-A4.svg", "image/svg+xml", C.sheet(plan));
$("save").onclick = () => download("ShoalCrank.json", "application/json", JSON.stringify(p, null, 2));
$("open").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    if (f.size > 16000) throw new Error();
    const data = C.validate(JSON.parse(await f.text()));
    remember();
    p = data;
    update();
    $("message").textContent = "已打开工程";
  } catch {
    $("message").textContent = "无法读取，请选择保存的 ShoalCrank JSON 工程。";
  }
  setTimeout(() => ($("message").textContent = ""), 4500);
};
update();
