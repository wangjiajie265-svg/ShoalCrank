from pathlib import Path
import argparse
import json
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("path", type=Path, nargs="?", default=Path("dist/ShoalCrank.html"))
parser.add_argument("--channel")
parser.add_argument("--screens", type=Path)
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=args.channel)
    page = browser.new_page(offline=True, viewport={"width": 1400, "height": 950})
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
    page.goto(args.path.resolve().as_uri())
    loc = page.locator
    for width in (1400, 1024, 820, 320, 390):
        page.set_viewport_size({"width":width, "height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        if args.screens and width in (1400,390):
            args.screens.mkdir(exist_ok=True, parents=True)
            img = "preview.png" if width == 1400 else "mobile.png"
            page.screenshot(path=args.screens / img, full_page=True)
    assert loc("#lift").inner_text()=="10.43"
    loc("#pin1").click()
    assert loc("#lift").inner_text()=="4.49"
    loc("#undo").click()
    assert loc("#lift").inner_text()=="10.43"
    loc("#jump2").click()
    assert loc("#deg").inner_text()=="143°"
    loc("#play").click()
    page.wait_for_function("document.getElementById('deg').textContent!=='143°'")
    loc("#play").click()
    loc("#rewind").click()
    for i in range(3):
        pad = loc(f"#shoe{i}").bounding_box()
        dot = loc(f"#dot{i}").bounding_box()
        assert abs(dot['y']+dot['height']/2-pad['y']-pad['height']) < .02
    loc("#height00").press("ArrowUp")
    assert loc("#bar00").inner_text()=="1"
    loc("#base").fill("17")
    with page.expect_download() as get:
        loc("#save").click()
    data=get.value.path()
    assert json.loads(data.read_bytes())["base"]==17
    loc("#reset").click()
    loc("#file").set_input_files(data)
    page.wait_for_function("document.querySelector('#base').value==='17'")
    loc("#file").set_input_files({"name":"bad.json","mimeType":"application/json","buffer":b"{}"})
    page.wait_for_function("document.querySelector('#message').textContent.startsWith('无法')")
    assert loc("#base").input_value()=="17"
    loc("#help").click()
    assert loc("#guide").is_visible()
    page.keyboard.press("Escape")
    loc("#preset").select_option(index=1)
    with page.expect_download() as get:
        loc("#print").click()
    import xml.etree.ElementTree as ET
    doc=ET.parse(get.value.path())
    assert doc.getroot().get("width")=="210mm"
    assert len(doc.findall(".//{*}circle"))==3
    assert not errors, errors
    browser.close()
    print("PASS offline desktop, mobile, interactions and exports")
