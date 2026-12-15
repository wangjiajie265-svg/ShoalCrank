# ShoalCrank · 鲸游手摇剧场

[Download the offline studio](https://github.com/wangjiajie265-svg/ShoalCrank/releases/download/v0.1.0/ShoalCrank.html) · [Mobile view](docs/mobile.png) · MIT

Draw six poses for three paper whales. ShoalCrank finds how far the three can rise together on a shared hand crank, retimes the beats and draws an A4 cutting sheet. Lock a beat to hear the rhythm in your head and watch the cost of that constraint on screen.

![Whales, followers, cams and the synchronized score](docs/preview.png)

## 试一试

下载 HTML 后用现代浏览器打开。全部计算和纸模预演都在本地进行，页面无外部请求。界面为中文。

1. 播放「逐浪」，再把第 2 拍的 83° 锁回 60°。同样的基圆和托板下，满幅升程会从 10.43 mm 降到 4.49 mm。点撤销恢复。
2. 拖动三轨高度，或聚焦后按方向键。点拍号跳转，色带提示哪些轨道的曲率或托板宽度在限制转角。满幅数值对应 0 到 10 的高度差，单轨可能只用到一部分。
3. 保存 JSON 以便接着改。导出 SVG 后按 A4 原尺寸打印，复核 50 mm 线。剪红线，字朝前，蓝箭头向上对齐零位。三片沿同一轴错开，分别在各自的平面内旋转。制作指引见页面。
4. 这是纸模几何试验。图纸只含凸轮，需自备水平托板、直线导向和轴。未做实物验证，忽略惯性、摩擦、载荷、回程、材料和装配误差。

## What the timing search solves

A [segment-based cam designer](https://geekychris.github.io/tools/cam-designer/) provides a useful reference for individual profiles. This studio takes the three-way timing problem as its input. One transition needs enough angle for **every** follower. Spare degrees from a slower passage can be spent on any other passage between fixed beats.

For a translating flat follower, the profile is the envelope of the support lines. With angle in radians and upward support height h, the screen-coordinate point is h n + h′ n′, where n = (−sin θ, −cos θ). At contact the horizontal offset is −h′ and the radius of curvature is h + h″. See the [flat follower derivation in Design of Machinery](https://designofmachinery.com/CDH/Chap07p171.pdf).

* For each rise set h = L + D f(t) with f = 10t³ − 15t⁴ + 6t⁵ and t the fraction of the local span β. Reverse the same rise for a fall. The maximum offset is 1.875 D / β. The usable pad half-width reserves 1 mm at each edge.
* To keep h + h″ ≥ 1.5 mm, β² must reach the maximum of D (−f″)/(h − 1.5) on the second half. For g = −f″ the derivative numerator is g′(h − 1.5) − g D f′. It decreases up to the peak of g since g″ ≤ −180, f ≥ 1/2 and g² ≤ 100/3 there. After that peak the ratio decreases. Bisection locates its maximum. Constant spans also keep a 6° minimum.
* Round each joint duration requirement up to a whole degree. At a given stroke, earliest possible beat placement detects infeasibility under pins and a maximum phase shift. These tests are monotone. Binary searches maximize the common full-scale stroke on a 0.01 mm grid up to the request, then minimize the largest beat shift. A prefix-minimum dynamic program minimizes the sum of squared shifts at that optimum.

The objective applies to this motion law and these grids. The three views show parallel planes side by side. Speed controls preview playback only. The display uses 720 vertices per cam and the cutting sheet uses 1,440. The curvature constraint applies to the smooth envelope. Polygon edges and physical cuts have different local curvature.

## Reproducible checks

```sh
python build.py
node --test tests/core.test.js
python -m pip install playwright numpy
python -m playwright install chromium
python tests/browser.py
python tools/crosscheck.py
```

Node 22 and Python 3.12 work. Tests include exhaustive small timing problems, geometry sweeps, malformed files and offline export/import at five viewport widths.

The extra NumPy check solves the inverse problem with a full bottleneck DP on all integer angles. It independently computes the allowed stroke at each duration using the roots of the curvature derivative. All 103 scores matched. It also projects every vertex read back from three example SVGs against a horizontal line every 0.05°, comparing with the score in Bernstein form.

| Score | Equal beats, mm | Optimized, mm | Largest sampled SVG height error, mm |
|---|---:|---:|---:|
| 逐浪 | 4.49 | 10.43 | 0.000095 |
| 呼应 | 4.99 | 15.00 | 0.000089 |
| 浪花 | 4.49 | 6.39 | 0.000079 |

These are rounded numerical checks across 93,312,000 vertex projections. They say nothing about real paper tolerances.
