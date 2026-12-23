"""Run: python run_tests.py  (needs playwright and pillow)"""
import io, json, os, shutil, sys, tempfile, threading, functools, http.server
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
EXT = os.path.join(HERE, "..", "extension")
SITE = tempfile.mkdtemp()
# The tests cannot answer Chrome's permission prompt, so they load a copy that already has site access.
manifest = json.load(open(os.path.join(EXT, "manifest.json")))
asks_broad = "host_permissions" in manifest or "content_scripts" in manifest
EXT = shutil.copytree(EXT, os.path.join(tempfile.mkdtemp(), "extension"))
manifest["host_permissions"] = manifest["optional_host_permissions"]
json.dump(manifest, open(os.path.join(EXT, "manifest.json"), "w"))
COLORS = {"gray": (128, 128, 128), "skin": (198, 150, 120), "sky": (110, 160, 200), "red": (230, 20, 20), "yellow": (250, 210, 20)}
for n, c in COLORS.items():
    Image.new("RGB", (60, 60), c).save(f"{SITE}/{n}.png")

def box(i, x, y, extra=""):
    return f"position:absolute;left:{x}px;top:{y}px;width:60px;height:60px;{extra}"

imgs = "".join(f'<img id="{n}" src="{n}.png" style="{box(n, 10 + 70 * i, 10)}">' for i, n in enumerate(COLORS))
page = f"""<style>body{{margin:0;background:#fff;height:600px}} .bg{{background-image:url(sky.png)}}</style>
{imgs}
<div id="bg" class="bg" style="{box('bg', 10, 90)}"></div>
<div id="later" style="{box('later', 80, 90)}"></div>
<div id="nested" class="bg" style="{box('nested', 150, 90)}"><img src="skin.png" width="60" height="60" style="display:block"></div>
<iframe src="frame.html" style="{box('f', 10, 170, 'border:0')}"></iframe>"""
open(f"{SITE}/index.html", "w").write(page)
open(f"{SITE}/frame.html", "w").write('<body style="margin:0;background:#fff"><img src="skin.png" style="display:block">')
open(f"{SITE}/dark.html", "w").write('<body style="margin:0;background:#111;height:600px">')
open(f"{SITE}/big.html", "w").write("<body style='background:#fff'>" + "<div><span>row</span></div>" * 10000)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{server.server_port}/"
failed = []

def check(name, ok, detail=""):
    print("PASS" if ok else "FAIL", name, detail)
    if not ok:
        failed.append(name)

def diff(a, b):
    return max(abs(x - y) for x, y in zip(a, b))

with sync_playwright() as p:
    check("no access to every site at install", not asks_broad)
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), channel="chromium", headless=True,
        args=[f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker")
    pg = ctx.new_page()
    def shot():
        pg.wait_for_timeout(900)
        return Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
    toggle = lambda: sw.evaluate(f"toggle({{url:'{BASE}'}})")

    pg.goto(BASE + "index.html")
    check("light by default", shot().getpixel((600, 400)) == (255, 255, 255))
    toggle()
    im = shot()
    check("click turns page dark", sum(im.getpixel((600, 400))) < 60, im.getpixel((600, 400)))
    for i, (n, c) in enumerate(COLORS.items()):
        got = im.getpixel((40 + 70 * i, 40))
        check(f"photo keeps color: {n}", diff(got, c) <= 12, f"want {c} got {got}")
    for name, xy, key in (("background image", (40, 120), "sky"), ("image inside background", (180, 120), "skin"), ("image inside iframe", (40, 200), "skin")):
        got = im.getpixel(xy)
        check(name, diff(got, COLORS[key]) <= 12, got)
    pg.evaluate("document.getElementById('later').className='bg'")
    got = shot().getpixel((110, 120))
    check("background added later", diff(got, COLORS["sky"]) <= 12, got)
    pg.reload()
    check("remembered after reload", sum(shot().getpixel((600, 400))) < 60)
    toggle()
    im = shot()
    check("second click turns it off", im.getpixel((600, 400)) == (255, 255, 255) and diff(im.getpixel((40, 120)), COLORS["sky"]) <= 3)
    toggle()
    pg.goto(BASE + "dark.html")
    got = shot().getpixel((600, 400))
    check("already-dark page is left alone", got == (17, 17, 17), got)
    other = f"http://localhost:{server.server_port}/frame.html"
    pg.goto(BASE + "index.html")
    pg.evaluate(f"document.body.insertAdjacentHTML('beforeend', '<iframe src=\"{other}\" style=\"position:absolute;left:200px;top:170px;width:60px;height:60px;border:0\">')")
    got = shot().getpixel((230, 200))
    check("iframe from another site keeps image color", diff(got, COLORS["skin"]) <= 12, got)
    pg.goto(BASE + "big.html")
    pg.wait_for_timeout(2500)
    cdp = ctx.new_cdp_session(pg)
    pg.evaluate("""()=>{window.long=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>long=Math.max(long,e.duration))).observe({entryTypes:['longtask']})}""")
    ms = pg.evaluate("""async()=>{const t=performance.now();for(let i=0;i<2000;i++){const d=document.createElement('div');d.textContent=i;document.body.prepend(d)}
        document.body.offsetHeight;const took=performance.now()-t;await new Promise(r=>setTimeout(r,1500));return took}""")
    check("adding 2000 elements to a big page stays quick", ms < 200, f"{ms:.0f} ms, longest task {pg.evaluate('long'):.0f} ms")
    ctx.close()

    # A tab opened before the extension is added must respond without a reload.
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), channel="chromium", headless=True,
        args=["--enable-unsafe-extension-debugging"], ignore_default_args=["--disable-extensions"])
    pg = ctx.new_page()
    pg.goto(BASE + "index.html")
    ctx.browser.new_browser_cdp_session().send("Extensions.loadUnpacked", {"path": os.path.abspath(EXT)})
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker")
    pg.wait_for_timeout(1000)
    toggle()
    im = shot()
    check("tab open before install turns dark", sum(im.getpixel((600, 400))) < 60, im.getpixel((600, 400)))
    got = im.getpixel((40, 200))
    check("iframe in that tab keeps image color", diff(got, COLORS["skin"]) <= 12, got)
    ctx.close()
server.shutdown()
print(f"\n{len(failed)} failed")
sys.exit(1 if failed else 0)
