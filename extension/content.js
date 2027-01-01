// The script can be injected into a tab that already has it.
if (!window.gravityWell) {
window.gravityWell = true;

const isTop = window === top;
// High contrast: the page's colors are replaced, not inverted, so photos and videos are left as they are.
const FILL = "data-dt-fill"; // needs a solid black backing
const FLAT = "data-dt-flat"; // has a gradient to remove
const ICON = "data-dt-icon"; // small drawing to show in the text color
const TONE = "data-dt-tone"; // red, amber or green on the page, kept so status stays readable
const BOX = "data-dt-box"; // a card or panel with its own background, outlined so its edges show
const READ = "data-dt-read"; // briefly lets the page's own text color through
const MASK = "data-dt-mask"; // an icon cut out of its background color, filled with the text color
const BACK = "data-dt-back"; // a picture the page puts on a light backing, which is kept but softened
const INK = "data-dt-ink"; // dark line art on a see-through picture, lightened so it shows
const SOFT = "#d4d4d4"; // Default's color for headline and menu links where the theme's own is yellow
const EDGE = "data-dt-edge"; // has a border that shows
const CLEAR = "data-dt-clear"; // sides whose border the page keeps see-through, which stay that way
const BARE = "data-dt-bare"; // a button with no border or background of its own, which gets no box
const PROSE = "data-dt-prose"; // a link within running text, which has to show that it is one
const BLUE = "#86abd9"; // and its color, with an underline, in that case

const style = document.createElement("style");
const sheet = new CSSStyleSheet(); // the same rules for web components, whose shadow roots page styles do not reach
function paint(name, adapted) {
  const c = THEMES[name] || THEMES.black;
  const soft = adapted && (name === "black" || name === "pine"); // the yellow-link themes Default can pick
  const link = soft ? SOFT : c.link;
  const tones = ["bad", "warn", "ok"].map(k => `[${TONE}="${k}"]:not([${READ}]), [${TONE}="${k}"] *:not([${READ}]) { color: ${c[k]} !important; }`).join("\n  ");
  const clear = [["t", "top"], ["r", "right"], ["b", "bottom"], ["l", "left"]].map(([k, side]) => `[${CLEAR}~="${k}"][${CLEAR}][${CLEAR}] { border-${side}-color: transparent !important; }`).join("\n  ");
  const css = `
  :root { color-scheme: ${c.light ? "light" : "dark"} !important; }
  html:not([${READ}]), body:not([${READ}]) { background: ${c.bg} !important; }
  *, ::before, ::after { -webkit-text-fill-color: currentColor !important; text-shadow: none !important; transition: none !important; }
  *:not([${READ}]), ::before, ::after { border-color: ${c.border} !important; box-shadow: none !important; }
  *:not([${READ}]), ::before, ::after { color: ${c.fg} !important; }
  [${FILL}]:not([${READ}]) { background-color: ${c.bg} !important; }
  [${FLAT}] { background-image: none !important; }
  ${tones}
  a:any-link:not([${READ}]), a:any-link *:not([${READ}]) { color: ${link} !important; }
  ${soft ? `a:any-link[${PROSE}]:not([${READ}]), a:any-link[${PROSE}] *:not([${READ}]) { color: ${BLUE} !important; text-decoration: underline !important; }` : ""}
  [${BOX}] { outline: 1px solid ${c.border} !important; outline-offset: -1px; }
  button:not([${READ}]), input:not([${READ}]), select:not([${READ}]), textarea:not([${READ}]) { background-color: ${c.bg} !important; }
  :where(button, input, select, textarea):where(:not([${READ}], [${BARE}])) { border: 1px solid ${c.border} !important; }
  input[type=image] { border: 0 !important; }
  :disabled, :disabled *, [aria-disabled="true"], [aria-disabled="true"] * { color: ${c.off} !important; }
  [${EDGE}]:is(:disabled, :disabled *, [aria-disabled="true"], [aria-disabled="true"] *) { border-color: ${c.off} !important; border-style: dashed !important; }
  ${clear}
  [aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"]) { outline: 3px solid ${c.accent} !important; outline-offset: -3px; }
  ::placeholder { color: ${c.off} !important; }
  ::selection { background: ${c.accent} !important; color: ${c.bg} !important; }
  :focus-visible:focus-visible:focus-visible { outline: 3px solid ${c.focus} !important; outline-offset: 1px; }
  svg text { fill: ${c.fg} !important; }
  ::highlight(gw-info) { color: ${c.info} !important; -webkit-text-fill-color: ${c.info} !important; }
  ::highlight(gw-place) { color: ${c.place} !important; -webkit-text-fill-color: ${c.place} !important; }
  [${ICON}] { filter: brightness(0)${c.light ? "" : " invert(1)"} !important; }
  [${MASK}] { background-color: ${c.fg} !important; }
  a:any-link [${MASK}], a:any-link[${MASK}] { background-color: ${link} !important; }
  [${BACK}] { background-color: #cfcfcf !important; }
  [${INK}] { filter: invert(1) hue-rotate(180deg) !important; }
`;
  if (style.textContent === css) return; // rewriting it unchanged would count as a page change
  style.textContent = css;
  sheet.replaceSync(css);
}
// Auto picks the theme from the site's own main color.
function themeFor(color) {
  const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (a <= 0.5 || !(d >= 40)) return; // gray, see-through or no color
  const hue = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return hue < 15 || hue >= 320 ? "cherry" : hue < 65 ? "ember" : hue < 160 ? "pine" : hue < 200 ? "deepsea" : hue < 255 ? "navy" : "nebula";
}
// Holds page transitions still while the page's own colors are read.
const calm = document.createElement("style");
calm.textContent = "*, ::before, ::after { transition: none !important; }";

// Hue picks the family. A page without a strong color is matched by how bright it is.
function matchPage() {
  if (style.sheet) style.sheet.disabled = true; // read the page's own colors
  const styleOf = selector => { const el = document.querySelector(selector); return el && getComputedStyle(el); };
  const solid = color => color && !/, 0\)$/.test(color) && color !== "transparent" ? color : "";
  const back = solid(styleOf("body")?.backgroundColor) || solid(styleOf("html")?.backgroundColor) || "rgb(255, 255, 255)";
  const meta = () => {
    const pen = document.createElement("canvas").getContext("2d");
    pen.fillStyle = "#000";
    pen.fillStyle = document.querySelector('meta[name="theme-color"]')?.content || "";
    const hex = pen.fillStyle.match(/^#(..)(..)(..)$/);
    return hex ? `rgb(${hex.slice(1).map(h => parseInt(h, 16))})` : pen.fillStyle;
  };
  const link = () => {
    const color = styleOf("a[href]")?.color || "";
    return color === "rgb(0, 0, 238)" ? "" : color; // the browser's own link blue says nothing about the site
  };
  let name;
  for (const source of [meta, () => styleOf("header, [role=banner], nav")?.backgroundColor || "", () => back, link]) if ((name = themeFor(source()))) break;
  if (style.sheet) style.sheet.disabled = false;
  if (name) return name;
  const [r, g, b] = back.match(/[\d.]+/g).map(Number);
  const brightness = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return brightness > 0.6 ? "black" : brightness > 0.25 ? "graphite" : "slate";
}

// A site's own choice wins over the default, and with no choice at all it is Default (auto).
let themeHost = location.hostname;
let auto = "black"; // what Default last picked for this page; frames are told by the page
let adapting = false, timer = 0;
async function repaint() {
  const { theme, siteThemes = {} } = await chrome.storage.sync.get(["theme", "siteThemes"]);
  let name = [siteThemes[themeHost], theme].find(n => n === "auto" || THEMES[n]) || "auto";
  adapting = name === "auto";
  if (adapting) {
    if (isTop && active && document.readyState === "complete") {
      const next = matchPage();
      if (next !== auto) { auto = next; chrome.runtime.sendMessage({ type: "state", active, auto }).catch(() => {}); }
    }
    name = auto;
  }
  paint(name, adapting);
}
// Look again shortly after the page changes, at most once a second.
function adapt() {
  if (isTop && adapting && !timer) timer = setTimeout(() => { timer = 0; repaint(); }, 1000);
}
paint("black");
repaint();
chrome.storage.onChanged.addListener((c, area) => { if (area === "sync" && (c.theme || c.siteThemes)) repaint(); });

// Which status a color stands for, if it is a strong red, amber or green.
function tone(color) {
  const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (a <= 0.5 || d < 80) return;
  const hue = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return hue < 20 || hue > 340 ? "bad" : hue < 55 ? "warn" : hue > 80 && hue < 170 ? "ok" : undefined;
}

// Whether a picture is mostly see-through with dark ink, like a wordmark or a line chart.
const inks = new Map(); // address -> answer
function darkInk(src) {
  if (!inks.has(src)) inks.set(src, new Promise(done => {
    const copy = new Image();
    if (!src.startsWith("data:") && new URL(src, location.href).origin !== location.origin) copy.crossOrigin = "anonymous";
    copy.onerror = () => done(false); // the other site does not let its pixels be read
    copy.onload = () => {
      const size = 48, canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const pen = canvas.getContext("2d", { willReadFrequently: true });
      try {
        pen.drawImage(copy, 0, 0, size, size);
        const d = pen.getImageData(0, 0, size, size).data;
        let clear = 0, solid = 0, dark = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 40) { clear++; continue; }
          solid++;
          if (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2] < 90) dark++;
        }
        done(solid > 0 && clear > size * size * 0.3 && dark > solid * 0.55);
      } catch { done(false); }
    };
    copy.src = src;
  }));
  return inks.get(src);
}
function picture(img) {
  if (!img.complete) { img.addEventListener("load", () => { queue.add(img); schedule(); }, { once: true }); return; }
  const color = getComputedStyle(img).backgroundColor;
  const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
  if (a > 0.5) { if (r + g + b > 500) img.setAttribute(BACK, ""); return; } // the page already backs it
  const src = img.currentSrc || img.src;
  if (src && !/\.jpe?g($|\?)/i.test(src)) darkInk(src).then(yes => { if (yes && active && (img.currentSrc || img.src) === src) img.setAttribute(INK, ""); });
}

// Whether a link sits among other words. Headlines and menus already look clickable.
const INLINE = /^(SPAN|EM|STRONG|B|I|U|SUP|SUB|SMALL|CITE|CODE|MARK|ABBR|TIME|Q)$/;
function inText(a) {
  if (!a.textContent.trim() || a.querySelector("h1, h2, h3, h4, h5, h6, p, div")) return false;
  if (a.closest("h1, h2, h3, h4, h5, h6, nav, header, footer, button, [role=navigation], [role=menu], [role=menubar], [role=tablist]")) return false;
  if (a.closest("td, dd")) return true; // a value in a table looks like the text around it
  let box = a.parentNode; // a shadow root, for a link at the top of a web component
  while (box.parentElement && INLINE.test(box.tagName)) box = box.parentElement;
  const words = [...box.childNodes].filter(n => n.nodeType === 3 || (INLINE.test(n.nodeName) && !n.contains(a) && !n.querySelector("a")));
  if (box !== a.parentNode) words.push(...a.parentNode.childNodes);
  return words.filter(n => n !== a).map(n => n.nodeName === "A" ? "" : n.textContent).join("").replace(/[^\p{L}]/gu, "").length >= 3;
}

// What an element is drawn inside, stepping out of a web component to the element that holds it.
const around = el => el.assignedSlot || el.parentElement || el.getRootNode().host;

// The page's own background color behind an element, so only surfaces that stand out get outlined.
const grounds = new WeakMap(); // element -> its own solid background color
function backdrop(el) {
  for (let up = around(el); up; up = around(up)) if (grounds.get(up)) return grounds.get(up);
  return "rgb(255, 255, 255)";
}

// What an element needs depends on its computed style, so look at each one in idle time.
let active = false, queue = new Set(), scheduled = false;
function mark(el) {
  if (el.shadowRoot && !roots.has(el.shadowRoot)) enter(el.shadowRoot);
  for (const name of [FILL, FLAT, ICON, TONE, BOX, MASK, BACK, INK, PROSE, EDGE, CLEAR, BARE]) el.removeAttribute(name); // read the page's own style
  if (el === style || el === calm) return;
  el.setAttribute(READ, ""); // lets the page's own style through while it is read
  const own_style = getComputedStyle(el);
  const { backgroundImage: image, backgroundColor, maskImage, boxShadow } = own_style;
  const alpha = (backgroundColor.match(/[\d.]+/g) || [])[3] ?? 1;
  const gradient = image.includes("gradient(") && !image.includes("url(");
  let edge = false;
  const clear = [];
  for (const side of ["Top", "Right", "Bottom", "Left"]) {
    if (!parseFloat(own_style[`border${side}Width`]) || /none|hidden/.test(own_style[`border${side}Style`])) continue;
    const seen = (own_style[`border${side}Color`].match(/[\d.]+/g) || [])[3] ?? 1;
    if (seen > 0.1) edge = true; else clear.push(side[0].toLowerCase());
  }
  el.removeAttribute(READ);
  grounds.set(el, alpha > 0.5 ? backgroundColor : "");
  const bare = el.tagName === "BUTTON" && !edge && !gradient && !(alpha > 0.5);
  const forced = !bare && el.matches("button, input:not([type=image]), select, textarea"); // gets a border from us
  if (bare) el.setAttribute(BARE, "");
  if (edge || forced) el.setAttribute(EDGE, "");
  if (clear.length && !forced) el.setAttribute(CLEAR, clear.join(" "));
  if (el.tagName.toLowerCase() === "svg") {
    const { width, height } = el.getBoundingClientRect();
    if (width <= 48 && height <= 48) el.setAttribute(ICON, "");
    return;
  }
  if (el.tagName === "IMG") return picture(el);
  if (el.tagName === "A" && inText(el)) el.setAttribute(PROSE, "");
  if (maskImage.includes("url(") && el.offsetWidth <= 200 && el.offsetHeight <= 64) return el.setAttribute(MASK, "");
  // An empty layer that clicks pass through only fades out what is under it. Made solid, it would hide it.
  if (gradient && !(alpha > 0.5) && !el.childNodes.length && own_style.pointerEvents === "none") return el.setAttribute(FLAT, "");
  // Text gets its own backing, so it stays readable on top of a light picture.
  const text = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
  if (text || gradient || alpha > 0.5) el.setAttribute(FILL, "");
  if (gradient) el.setAttribute(FLAT, "");
  // A card shows its edge by a color of its own or a shadow. One that matches what is behind it needs no box.
  const raised = alpha > 0.5 && (backgroundColor !== backdrop(el) || boxShadow !== "none");
  if ((raised || gradient) && !edge && !el.matches("html, body, button, input, select, textarea")) el.setAttribute(BOX, "");
  // A status shows as a colored badge, or as a text color that differs from the surroundings.
  el.setAttribute(READ, "");
  const own = getComputedStyle(el).color;
  const status = tone(el.matches("button, input, select, textarea") ? "" : backgroundColor) || (around(el) && own !== getComputedStyle(around(el)).color && tone(own));
  el.removeAttribute(READ);
  if (status && el !== document.body && el !== document.documentElement && !el.closest("a[href]")) el.setAttribute(TONE, status);
}
function scan(deadline) {
  let done = 0;
  for (const el of queue) {
    queue.delete(el);
    if (el.isConnected) mark(el);
    // Out of idle time. After a timeout there is none, so still do a batch.
    if (deadline.timeRemaining() < 1 && !(deadline.didTimeout && ++done < 300)) break;
  }
  scheduled = false;
  schedule();
}
function schedule() {
  if (!scheduled && queue.size) { scheduled = true; requestIdleCallback(scan, { timeout: 500 }); }
}
function add(root) {
  if (root.nodeType !== 1) return;
  for (const el of [root, ...root.getElementsByTagName("*")]) {
    queue.add(el);
    if (el.shadowRoot) enter(el.shadowRoot);
    else if (el.localName.includes("-")) { waiting.add(el); wait(); }
  }
  schedule();
}

// Web components keep their content in a shadow root, which has to be styled and watched separately.
const WATCH = { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "src", "srcset"] };
let roots = new WeakSet(); // shadow roots being watched
function adopt(root) {
  if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets.push(sheet);
}
function enter(root) {
  adopt(root);
  if (!roots.has(root)) { roots.add(root); observer.observe(root, WATCH); }
  for (const el of root.children) add(el);
}
// A component whose code loads late gains its shadow root without any page change to notice, so check back.
const waiting = new Set();
let waitTimer = 0;
function wait() {
  waitTimer ||= setTimeout(() => {
    waitTimer = 0;
    for (const el of [...waiting]) {
      if (el.isConnected && !el.shadowRoot && !el.matches(":defined")) continue;
      waiting.delete(el);
      if (el.isConnected && el.shadowRoot) enter(el.shadowRoot);
    }
    if (waiting.size) wait();
  }, 300);
}
const observer = new MutationObserver(records => {
  if (records.some(r => r.target !== style && r.target !== document.documentElement && document.contains(r.target))) adapt();
  for (const r of records) {
    const target = r.target.nodeType === 11 ? r.target.host : r.target;
    if (target !== r.target) adopt(r.target); // the component may have replaced its stylesheets
    if (r.type === "attributes") { queue.add(target); schedule(); }
    else { queue.add(target); r.addedNodes.forEach(add); schedule(); } // the target may have gained text
    if (r.type === "childList" && r.target.nodeType === 1) for (const a of r.target.querySelectorAll(":scope > a")) queue.add(a);
  }
});

function setActive(on) {
  sheet.disabled = !on;
  if (on) {
    if (!style.isConnected) document.documentElement.append(calm, style);
    if (!active) {
      observer.observe(document.documentElement, WATCH);
      add(document.documentElement);
    }
  } else {
    style.remove();
    calm.remove();
    observer.disconnect();
    roots = new WeakSet();
    clearTimeout(waitTimer);
    waitTimer = 0;
    waiting.clear();
    queue.clear();
  }
  active = on;
  window.gwHighlighter?.(on);
}

if (isTop) {
  let host = location.hostname, wanted = false;
  const apply = () => {
    setActive(wanted);
    repaint();
    chrome.runtime.sendMessage({ type: "state", active: wanted, auto }).catch(() => {});
  };
  const use = sites => { wanted = (sites || []).includes(host); apply(); };
  chrome.storage.sync.get("onSites").then(({ onSites }) => use(onSites));
  chrome.storage.onChanged.addListener((c, area) => { if (area === "sync" && c.onSites) use(c.onSites.newValue); });
  // Stylesheets that arrive late change what elements need.
  addEventListener("load", () => { if (active) { add(document.documentElement); repaint(); } });
} else {
  // Only frames from the same site as the page follow it (blank frames have no hostname).
  const follow = s => {
    if (s) { themeHost = s.host; auto = s.auto || auto; repaint(); } // blank frames use the page's site
    setActive(!!s && s.active && (!location.hostname || location.hostname === s.host));
  };
  let told = false; // a message from the page is newer than the answer to our question
  chrome.runtime.onMessage.addListener(m => { if (m.type === "frame") { told = true; follow(m); } });
  chrome.runtime.sendMessage({ type: "query" }).then(s => { if (!told) follow(s); }).catch(() => {});
}
}
