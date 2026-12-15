"""Independent bottleneck DP and digital caliper on the exported SVG. Requires NumPy, Node.js."""
import json
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np

root = Path(__file__).resolve().parents[1]
js = """const c=require('./web/core')
let seed=55
function r(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const cases=[]
for(let i=0;i<103;i++){
 const p=c.demo(i%3)
 if(i>=3){
 p.score=p.score.map(row=>row.map(()=>r(11)))
 p.pins=p.pins.map((_,j)=>!j||r(5)===0)
 p.base=12+r(15);p.width=16+r(45);p.stroke=2+r(15)
 }
 const s=c.solve(p)
 cases.push([s,i<3?c.sheet(s):null])
}
console.log(JSON.stringify(cases))"""
cases = json.loads(subprocess.check_output(["node", "-e", js], cwd=root))

# At a fixed duration, solve the stationary points of the curvature polynomial
# in u = t(1-t). The high-t root is the only possible interior minimum.
deg = np.arange(361)
beta = np.deg2rad(np.maximum(1, deg))
u = 4/(12+np.sqrt(np.maximum(144-8*beta**2, 0)))
t = (1+np.sqrt(np.maximum(1-4*u, 0)))/2
curve = t**3*(10-15*t+6*t*t)+60*t*(1-t)*(1-2*t)/beta**2
curve = np.minimum(curve, 0)
duration = deg[:, None] - deg[None, :]


def independent(project, straight):
    previous = np.full(361, -np.inf)
    previous[0] = project["stroke"]
    for i, locked in enumerate(project["pins"][1:]+[True]):
        cap = np.full(361, float(project["stroke"]))
        for row in project["score"]:
            a, b = sorted((row[i]/10, row[(i+1)%6]/10))
            if a != b:
                cap = np.minimum(cap, beta*(project["width"]/2-1)/(1.875*(b-a)))
                cap = np.minimum(cap, (project["base"]-1.5)/np.maximum(1e-12, -a-(b-a)*curve))
        cap[:6] = -np.inf
        table = np.minimum(previous, cap[np.maximum(0, duration)])
        previous = table.max(axis=1)
        if locked or straight:
            previous[deg != (i+1)*60] = -np.inf
    return np.floor(previous[-1]*100+1e-8)/100


def caliper(result, svg):
    # Directly rotate all vertices against a horizontal line, compare to
    # the score reconstructed independently with quintic Bernstein weights.
    doc = ET.fromstring(svg)
    phases = np.arange(0, 360, 0.05)
    radians = np.deg2rad(phases)
    angles = np.array(result["angles"])
    i = np.searchsorted(angles, phases, side="right")-1
    q = (phases-angles[i])/np.diff(angles)[i]
    w = 10*q**3*(1-q)**2+5*q**4*(1-q)+q**5
    errors = []
    paths = [item.get("d") for item in doc.iter() if len(item.get("d", "")) > 500]
    assert len(paths) == 3
    for row, path in zip(result["p"]["score"], paths):
        xy = np.array(re.findall(r"-?\d+\.\d+", path), dtype=float).reshape(1440, 2)
        row = np.array(row)
        target = result["p"]["base"] + (row[i]*(1-w) + row[(i+1)%6]*w)*result["lift"]/10
        measured = []
        for a in np.array_split(radians, 24):
            support = -np.sin(a[:, None])*xy[:, 0]-np.cos(a[:, None])*xy[:, 1]
            measured.extend(support.max(axis=1))
        errors.append(float(np.max(np.abs(target-measured))))
    return max(errors)


for k, (plan, diagram) in enumerate(cases):
    optimum = independent(plan["p"], False)
    assert optimum == plan["lift"], (k, optimum, plan)
    if diagram:
        error = caliper(plan, diagram)
        print(k+1, independent(plan["p"], True), optimum, "mm | maximum sampled support error", error)
        assert error < 0.001
print("PASS", len(cases), "scores and", 3*3*7200*1440, "vertex projections")
