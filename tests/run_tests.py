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
Image.new("RGB", (300, 80), (255, 255, 255)).save(f"{SITE}/white.png")
open(f"{SITE}/contrast.html", "w").write("""<style>body{margin:0;background:#fff;color:#999;font:40px sans-serif}div,p,a,button{position:absolute;left:10px;margin:0;width:300px;height:60px}</style>
<div style="top:10px;background:#eee"><span></span></div>
<div style="top:90px;background:linear-gradient(#fff,#ddd)"></div>
<img src="white.png" style="position:absolute;left:10px;top:170px"><p style="top:180px">Text on a picture</p>
<a href="#x" style="top:270px">A link</a>""")
open(f"{SITE}/status.html", "w").write("""<style>body{margin:12px;background:#fff;color:#888;font:15px sans-serif}.card{background:#f3f3f3;padding:8px;margin:8px 0;width:330px}.pic{background:#bfe0f5;padding:14px 8px;width:330px}</style>
<h3>Help desk coverage</h3><p>Password resets are handled online. <a href="#x">Read the guide</a></p>
<button>Submit</button> <button disabled id="off">Disabled</button> <button aria-pressed="true">Selected</button>
<div class="card"><input placeholder="Search tickets"></div>
<div class="card"><span id="ok" style="color:#1a8f3c">Online</span> &nbsp; <span id="warn" style="color:#c77700">Degraded</span> &nbsp; <span id="bad" style="color:#d22"><b id="child">Outage</b></span> &nbsp; <span id="badge" style="background:#d22;color:#fff;padding:2px 6px">Critical</span></div>
<div class="pic"><span>Text on a picture</span></div>""")
AUTO = {"#1565c0": "navy", "#2e7d32": "pine", "#00838f": "deepsea", "#6a1b9a": "nebula", "#c62828": "cherry", "#e65100": "ember", "#777777": "black"}
for color, theme in AUTO.items():
    open(f"{SITE}/auto-{theme}.html", "w").write(f'<meta name="theme-color" content="{color}"><body style="background:#fff">Page')
open(f"{SITE}/auto-header.html", "w").write('<body style="background:#fff"><header style="background:#2e7d32">Top</header>')
open(f"{SITE}/auto-link.html", "w").write('<body style="background:#fff"><a href="#x" style="color:#c62828">Link</a>')
for name, back in (("black", "#fafafa"), ("graphite", "#777777"), ("slate", "#181818")):
    open(f"{SITE}/auto-bright-{name}.html", "w").write(f'<body style="background:{back}">Page')
open(f"{SITE}/auto-frame.html", "w").write('<meta name="theme-color" content="#2e7d32"><body style="background:#fff"><iframe src="auto-link.html"></iframe>')
ink = Image.new("RGBA", (120, 40), (0, 0, 0, 0))
for x in range(120):
    for y in (18, 19, 20, 21): ink.putpixel((x, y), (20, 20, 20, 255))
ink.save(f"{SITE}/ink.png")
bright = Image.new("RGBA", (120, 40), (0, 0, 0, 0))
bright.paste((250, 210, 20, 255), (0, 15, 120, 25))
bright.save(f"{SITE}/bright.png")
mask = "url(&quot;data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20'><circle cx='10' cy='10' r='9'/></svg>&quot;)"
open(f"{SITE}/art.html", "w").write(f"""<body style="margin:0;background:#fff;height:300px">
<span id="icon" style="display:block;width:20px;height:20px;background-color:#333;mask-image:{mask}"></span>
<img id="chart" src="ink.png" style="display:block;background:#fff"><img id="ink" src="ink.png" style="display:block">
<img id="bright" src="bright.png" style="display:block"><img id="other" src="ink.png" style="display:block">
<img id="photo" src="skin.png" style="display:block"><p><a id="link" href="#x">A link</a></p>""")
open(f"{SITE}/links.html", "w").write("""<body style="background:#fff;color:#222;font:16px sans-serif">
<nav><a id="menu" href="#a">World</a> News</nav><h2><a id="headline" href="#b">A big headline</a></h2>
<p>Read the <a id="prose" href="#c">full report</a> today.</p><ul><li><a id="item" href="#d">Menu item</a></li><li>See <a id="listed" href="#e">the guide</a> first</li></ul>
<p><em>Also <a id="nested" href="#f">this one</a></em></p><table><tr><td><a id="cell" href="#g">Value</a></td></tr></table>
<a id="card" href="#h"><div>Card title</div></a><p id="late"></p>""")
open(f"{SITE}/dark.html", "w").write('<body style="margin:0;background:#111;height:600px">')
open(f"{SITE}/edges.html", "w").write("""<style>body{background:#fff}div{background:#fff;padding:4px}.clear{border:1px solid transparent}.card{background:#f3f3f3}</style>
<div id="flat" class="clear">Menu</div><button id="bare" style="border:0;background:none">Undo</button>
<div class="clear" aria-disabled="true"><div id="inner">Merge</div></div><div id="card" class="card">Card</div>
<div id="fade" style="height:20px;background:linear-gradient(transparent,#fff);pointer-events:none"></div>""")
open(f"{SITE}/big.html", "w").write("<body style='background:#fff'>" + "<div><span>row</span></div>" * 10000)

open(f"{SITE}/shadow.html", "w").write("""<body style="margin:0;background:#fff"><x-outer></x-outer><x-late></x-late><x-slot><p id="slotted">Slotted</p></x-slot><script>
const make = (tag, html) => customElements.define(tag, class extends HTMLElement { connectedCallback() {
  if (this.shadowRoot) return;
  const sheet = new CSSStyleSheet(); sheet.replaceSync("div{background:#fff;color:#222;height:60px}");
  this.attachShadow({mode: "open"}).adoptedStyleSheets = [sheet]; this.shadowRoot.innerHTML = html; } });
make("x-inner", '<div id="tile">Tile <img src="skin.png" width="40" height="40"></div><a href="#x">Top link</a>');
make("x-outer", '<div id="results">Results</div><x-inner></x-inner>');
make("x-slot", '<div><slot></slot></div>');
setTimeout(() => make("x-late", '<div id="late">Late</div>'), 1500);
</script>""")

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
    pg.goto(BASE + "contrast.html")
    im = shot()
    for name, xy in (("light card turns black", (200, 40)), ("gradient turns black", (200, 120)), ("text over a picture gets a black backing", (305, 185))):
        check(name, im.getpixel(xy) == (0, 0, 0), im.getpixel(xy))
    colour = lambda s: pg.evaluate(f"getComputedStyle(document.querySelector('{s}')).color")
    check("gray text turns white", colour("p") == "rgb(255, 255, 255)", colour("p"))
    check("default links are muted white, not yellow", colour("a") == "rgb(212, 212, 212)", colour("a"))
    pg.evaluate("document.querySelector('span').textContent='Added later'")
    pg.wait_for_timeout(900)
    check("text added later is backed", pg.evaluate("document.querySelector('span').hasAttribute('data-dt-fill')"))
    pg.goto(BASE + "edges.html")
    pg.wait_for_timeout(900)
    edge = lambda i: pg.evaluate(f"(s=>[s.borderTopStyle,s.borderTopColor,s.outlineStyle])(getComputedStyle(document.getElementById('{i}')))")
    clear = "rgba(0, 0, 0, 0)"
    check("a see-through border stays see-through", edge("flat")[1] == clear, edge("flat"))
    check("a surface matching its backdrop gets no outline", edge("flat")[2] == "none", edge("flat"))
    check("a borderless button gets no box", edge("bare")[0] == "none", edge("bare"))
    check("inside a disabled control gets no dashed box", edge("inner")[0] == "none", edge("inner"))
    fade = pg.evaluate("(s=>[s.backgroundImage,s.backgroundColor,s.outlineStyle])(getComputedStyle(document.getElementById('fade')))")
    check("a fade over the page does not turn solid", fade == ["none", clear, "none"], fade)
    check("a card that stands out is still outlined", edge("card")[2] == "solid", edge("card"))
    # Web components: their shadow roots are themed too, however deep or late.
    pg.goto(BASE + "shadow.html")
    inside = lambda path, k="backgroundColor": pg.evaluate("""([path, k]) => { let at = document;
        path.forEach((s, i) => { at = (i ? at.shadowRoot : at).querySelector(s); }); return getComputedStyle(at)[k]; }""", [path, k])
    dark, white = "rgb(0, 0, 0)", "rgb(255, 255, 255)"
    im = shot()
    check("web component turns dark", inside(["x-outer", "#results"]) == dark and im.getpixel((600, 30)) == (0, 0, 0), im.getpixel((600, 30)))
    check("nested web component turns dark", inside(["x-outer", "x-inner", "#tile"]) == dark and im.getpixel((600, 90)) == (0, 0, 0), im.getpixel((600, 90)))
    check("web component text turns light", inside(["x-outer", "x-inner", "#tile"], "color") == white)
    check("link at the top of a web component", inside(["x-outer", "x-inner", "a"], "color") == "rgb(212, 212, 212)")
    got = im.getpixel((55, 80))
    check("photo in a web component keeps its color", diff(got, COLORS["skin"]) <= 12, got)
    pg.wait_for_timeout(1500)
    check("web component defined late turns dark", inside(["x-late", "#late"]) == dark, inside(["x-late", "#late"]))
    pg.evaluate("document.querySelector('x-outer').shadowRoot.append(document.createElement('x-inner'))")
    pg.wait_for_timeout(900)
    check("web component added inside another turns dark", inside(["x-outer", "x-inner:last-child", "#tile"]) == dark)
    sw.evaluate("chrome.storage.sync.set({theme:'slate'})")
    pg.wait_for_timeout(900)
    check("web components follow a theme change", inside(["x-outer", "#results"]) == "rgb(45, 50, 54)", inside(["x-outer", "#results"]))
    sw.evaluate("chrome.storage.sync.remove('theme')")
    toggle()
    pg.wait_for_timeout(900)
    check("turning off restores web components", inside(["x-outer", "x-inner", "#tile"]) == white and inside(["x-outer", "x-inner", "#tile"], "color") == "rgb(34, 34, 34)")
    toggle()
    pg.wait_for_timeout(900)
    check("turning on again darkens web components", inside(["x-outer", "x-inner", "#tile"]) == dark)
    pg.goto(BASE + "art.html")
    pg.evaluate(f"document.getElementById('other').src='http://localhost:{server.server_port}/ink.png'")  # another site, pixels not readable
    for theme in ("auto", "black", "nebula", "slate", "amber", "pine"):
        sw.evaluate(f"chrome.storage.sync.set({{theme:'{theme}'}})")
        im = shot()
        css = lambda i, k: pg.evaluate(f"getComputedStyle(document.getElementById('{i}')).{k}")
        fg = sw.evaluate(f"THEMES['{'black' if theme == 'auto' else theme}'].fg")
        want_fg = "rgb(%d, %d, %d)" % tuple(int(fg[i:i + 2], 16) for i in (1, 3, 5))
        check(f"{theme}: cut-out icon shows in the text color", css("icon", "backgroundColor") == want_fg, css("icon", "backgroundColor"))
        check(f"{theme}: a backed chart keeps a soft light backing", css("chart", "backgroundColor") == "rgb(207, 207, 207)" and css("chart", "filter") == "none")
        check(f"{theme}: dark line art is lightened", "invert" in css("ink", "filter"), css("ink", "filter"))
        check(f"{theme}: colored art and photos are untouched", css("bright", "filter") == css("photo", "filter") == "none")
        check(f"{theme}: unreadable pictures are left alone", css("other", "filter") == "none")
    sw.evaluate("chrome.storage.sync.set({theme:'black'})")
    pg.wait_for_timeout(500)
    check("a chosen Black theme keeps yellow links", colour("#link") == "rgb(255, 255, 0)", colour("#link"))
    sw.evaluate("chrome.storage.sync.remove('theme')")
    pg.goto(BASE + "links.html")
    pg.wait_for_timeout(900)
    pg.evaluate("document.getElementById('late').innerHTML = 'Added <a id=\\'added\\' href=\\'#i\\'>afterwards</a> here'")
    shot()
    look = lambda i: pg.evaluate(f"(s=>[s.color,s.textDecorationLine])(getComputedStyle(document.getElementById('{i}')))")
    for i in ("prose", "listed", "nested", "cell", "added"):
        check(f"default: a link in text is blue and underlined ({i})", look(i) == ["rgb(134, 171, 217)", "underline"], look(i))
    for i in ("menu", "headline", "item", "card"):
        check(f"default: a headline or menu link stays muted white ({i})", look(i)[0] == "rgb(212, 212, 212)", look(i))
    pg.screenshot(path=os.path.join(tempfile.gettempdir(), "gravity-links.png"))
    sw.evaluate("chrome.storage.sync.set({theme:'black'})")
    pg.wait_for_timeout(500)
    check("a chosen theme treats all links alike", look("prose")[0] == look("menu")[0] == "rgb(255, 255, 0)", (look("prose"), look("menu")))
    sw.evaluate("chrome.storage.sync.remove('theme')")
    # Highlighting: on by default on themed pages, and switched off from the Options page.
    open(f"{SITE}/marks.html", "w").write("<body style='background:#fff'><p>Pay $5 on Friday at 3pm.</p>")
    pg.goto(BASE + "marks.html")
    pg.wait_for_timeout(900)
    painted = lambda: pg.evaluate("getComputedStyle(document.querySelector('p'), '::highlight(gw-info)').color")
    shade = "rgb(95, 215, 192)"  # the Black theme's key-information color
    def marked():  # pixels near the key-information color: proof it is really drawn
        im = shot()
        return sum(1 for px in im.crop((0, 0, 400, 60)).getdata() if diff(px, (95, 215, 192)) < 30)
    check("highlighting is on by default", marked() > 10 and painted() == shade, (marked(), painted()))
    opts = ctx.new_page()
    opts.goto(f"chrome-extension://{sw.url.split('/')[2]}/options.html")
    opts.wait_for_timeout(800)
    check("options page shows highlighting on", opts.is_checked("#highlight"))
    opts.uncheck("#highlight")
    opts.wait_for_timeout(500)
    check("highlighting can be switched off", marked() <= 10, marked())  # a few stray smoothing pixels
    opts.reload()
    opts.wait_for_timeout(800)
    check("the switch is remembered", not opts.is_checked("#highlight"))
    opts.check("#highlight")
    opts.wait_for_timeout(500)
    check("highlighting can be switched back on", marked() > 10, marked())
    toggle()
    pg.wait_for_timeout(900)
    check("turning a site off removes highlighting", marked() == 0, marked())
    toggle()
    pg.wait_for_timeout(900)
    check("turning it on again restores highlighting", marked() > 10, marked())
    opts.close()
    sw.evaluate("chrome.storage.local.remove('opened')")  # later checks expect a first visit
    pg.set_viewport_size({"width": 380, "height": 330})
    pg.goto(BASE + "status.html")
    shot()
    def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    def contrast(a, b):
        def lum(h):
            v = [c / 255 for c in rgb(h)]
            v = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v]
            return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
        hi, lo = sorted([lum(a), lum(b)], reverse=True)
        return (hi + .05) / (lo + .05)
    palette, names = sw.evaluate("THEMES"), sw.evaluate("THEME_NAMES")
    check("every theme has a name and colors", ["auto", *palette] == list(names), (list(palette), list(names)))
    for name, c in palette.items():
        low = {k: round(contrast(c[k], c["bg"]), 1) for k, least in (("fg", 7), ("link", 7), ("off", 4.5), ("bad", 4.5), ("warn", 4.5), ("ok", 4.5), ("border", 3), ("focus", 3), ("accent", 3)) if contrast(c[k], c["bg"]) < least}
        check(f"theme {name} has enough contrast", not low, low)
        check(f"theme {name} is in the icon menu", sw.evaluate(f"new Promise(r=>chrome.contextMenus.update('{name}',{{}},()=>r(!chrome.runtime.lastError)))"))
    themes = {name: ("rgb(%d, %d, %d)" % rgb(c["fg"]), rgb(c["bg"])) for name, c in palette.items()}
    for name, (text, back) in themes.items():
        sw.evaluate(f"chrome.storage.sync.set({{theme:'{name}'}})")
        im = shot()
        check(f"theme {name}", colour("h3") == text and im.getpixel((375, 325)) == back, (colour("h3"), im.getpixel((375, 325))))
        seen = [colour(s) for s in ("#ok", "#warn", "#bad", "#badge")]
        check(f"theme {name} keeps status colors", len(set(seen[:3])) == 3 and text not in seen and seen[3] == seen[2] and colour("#child") == seen[2], seen)
        check(f"theme {name} marks disabled", colour("#off") != text and pg.evaluate("getComputedStyle(document.querySelector('#off')).borderTopStyle") == "dashed")
        pg.focus("a")
        pg.keyboard.press("Tab")  # from the link to the Submit button
        outline = lambda s: pg.evaluate(f"(e=>[e.outlineStyle,e.outlineColor])(getComputedStyle(document.querySelector('{s}')))")
        card, focused, selected = outline(".card"), outline(":focus"), outline("[aria-pressed]")
        check(f"theme {name} outlines cards", card[0] == "solid", card)
        check(f"theme {name} has its own focus color", focused[0] == "solid" and focused[1] not in (card[1], selected[1]), (focused, selected))
        check(f"theme {name} leaves disabled dashed", outline("#off")[0] == "none")
        pg.screenshot(path=os.path.join(tempfile.gettempdir(), f"gravity-{name}.png"))
        pg.evaluate("document.activeElement.blur()")
    sw.evaluate("chrome.storage.sync.set({theme:'black'})")
    pg.set_viewport_size({"width": 1280, "height": 720})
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
    pg.set_viewport_size({"width": 520, "height": 640})
    pg.goto(sw.evaluate("chrome.runtime.getURL(chrome.runtime.getManifest().options_ui.page)"))
    links = pg.eval_on_selector_all("a", "a => a.map(x => x.href)")
    check("options page offers support", links == ["mailto:support@hyperpotion.xyz", "https://github.com/bsaxon-dev/gravity-well/blob/main/SUPPORT.md"], links)
    stored = lambda: sw.evaluate("chrome.storage.sync.get(null)")
    def art():
        pg.wait_for_timeout(600)
        assert pg.evaluate("document.querySelector('#art').naturalWidth") > 0
        return pg.evaluate("document.querySelector('#art').src.split('/').pop().split('.')[0]")
    check("first visit shows the ring", art() == "ring", art())
    pg.reload()
    check("a later visit shows the eclipse", art() == "eclipse", art())
    back = lambda: pg.evaluate("getComputedStyle(document.documentElement).backgroundColor")
    check("options page is high contrast", back() == "rgb(0, 0, 0)", back())
    check("options page shows the icon", pg.evaluate("document.querySelector('h1 img').naturalWidth") == 128)
    pg.screenshot(path=os.path.join(tempfile.gettempdir(), "gravity-options-black.png"))
    pg.fill("#site", "not a site")
    pg.click("#add button")
    check("options rejects a bad site", pg.inner_text("#status").startswith("Enter a site"), pg.inner_text("#status"))
    pg.fill("#site", "https://localhost/some/page")
    pg.click("#add button")
    pg.wait_for_selector('tr[data-host="localhost"]')
    check("options adds a site", "localhost" in stored()["onSites"], stored()["onSites"])
    pg.select_option('tr[data-host="localhost"] select', label="Ember (warm charcoal)")
    pg.wait_for_timeout(500)
    check("there is no Save button", pg.locator("#save").count() == 0)
    check("saving shows the halo", art() == "halo", art())
    check("options saves a site theme", stored()["siteThemes"] == {"localhost": "ember"}, stored().get("siteThemes"))
    pg.screenshot(path=os.path.join(tempfile.gettempdir(), "gravity-options.png"))
    site = ctx.new_page()
    color = lambda url: (site.goto(url), site.wait_for_timeout(900), site.evaluate("getComputedStyle(document.body).backgroundColor"))[2]
    own = color(f"http://localhost:{server.server_port}/status.html")
    other = color(BASE + "status.html")
    check("a site theme wins over the default", own == "rgb(28, 18, 16)" and other == "rgb(0, 0, 0)", (own, other))
    site.close()
    pg.select_option("#default", "slate")
    pg.wait_for_timeout(500)
    check("options saves the default theme", stored()["theme"] == "slate", stored()["theme"])
    for where, select in (("all sites", "#default"), ("one site", 'tr[data-host="localhost"] select')):
        pg.select_option(select, label="Yellow on black")
        pg.wait_for_timeout(500)
        check(f"yellow on black can be chosen for {where}", pg.input_value(select) == "yellow")
    check("yellow on black is saved", stored()["theme"] == "yellow" and stored()["siteThemes"] == {"localhost": "yellow"}, stored())
    pg.select_option("#default", "slate")
    pg.wait_for_timeout(500)
    check("options page follows the default theme", back() == "rgb(45, 50, 54)", back())
    pg.click('tr[data-host="localhost"] button')
    pg.wait_for_selector('tr[data-host="localhost"]', state="detached")
    check("options removes a site", "localhost" not in stored()["onSites"] and stored()["siteThemes"] == {}, stored())
    sw.evaluate("chrome.storage.sync.set({onSites: ['a.test', 'b.test', 'c.test']})")
    pg.reload()
    check("three saved sites is not many", art() == "eclipse", art())
    pg.fill("#site", "localhost")
    pg.click("#add button")
    pg.wait_for_selector('tr[data-host="localhost"]')
    pg.wait_for_timeout(300)
    check("a fourth site shows the nebula", art() == "nebula", art())
    pg.reload()
    check("the nebula stays on later visits", art() == "nebula", art())
    pg.wait_for_timeout(2600)
    pg.screenshot(path=os.path.join(tempfile.gettempdir(), "gravity-options-art.png"))
    sw.evaluate("chrome.storage.sync.set({theme: 'auto', onSites: ['127.0.0.1', 'localhost']})")
    pg.wait_for_timeout(500)
    site = ctx.new_page()
    def auto(page):
        site.goto(f"http://localhost:{server.server_port}/auto-{page}.html")
        site.wait_for_timeout(1000)
        return site.evaluate("getComputedStyle(document.body).backgroundColor")
    want = lambda name: "rgb(%d, %d, %d)" % rgb(palette[name]["bg"])
    for page, theme in [(t, t) for t in AUTO.values()] + [("header", "pine"), ("link", "cherry")]:
        got = auto(page)
        check(f"auto matches {page}", got == want(theme), (got, theme))
    for name in ("black", "graphite", "slate"):
        got = auto(f"bright-{name}")
        check(f"default follows brightness: {name}", got == want(name), got)
    auto("header")
    site.evaluate("document.querySelector('header').style.background = '#1565c0'")
    site.wait_for_timeout(2500)
    got = site.evaluate("getComputedStyle(document.body).backgroundColor")
    check("default adapts when the page changes", got == want("navy"), got)
    auto("frame")
    got = site.frames[1].evaluate("getComputedStyle(document.body).backgroundColor")
    check("a frame follows the page's theme", got == want("pine"), got)
    sw.evaluate("chrome.storage.sync.set({siteThemes: {localhost: 'ember'}})")
    site.wait_for_timeout(600)
    got = site.evaluate("getComputedStyle(document.body).backgroundColor")
    check("a chosen theme wins over auto", got == want("ember"), got)
    site.close()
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
