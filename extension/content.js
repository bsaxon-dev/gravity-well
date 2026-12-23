// The script can be injected into a tab that already has it.
if (!window.gravityWell) {
window.gravityWell = true;

const isTop = window === top;
const MARK = "data-dt-bg";
const INVERT = "invert(1) hue-rotate(180deg)";
const RESTORE = "hue-rotate(180deg) invert(1)"; // exact reverse order
const MEDIA = `img, video, picture > img, svg image, input[type=image], [${MARK}]`;

const style = document.createElement("style");
style.textContent = `
  ${isTop ? `html { filter: ${INVERT} !important; background: #fff; color-scheme: only light !important; }` : ""}
  :is(${MEDIA}) { filter: ${RESTORE} !important; }
  :is([${MARK}]) :is(img, video, svg image, [${MARK}]) { filter: none !important; }
  :fullscreen, :fullscreen :is(${MEDIA}) { filter: none !important; }
`;

// Background images are only known from computed style, so scan for them in idle time.
let active = false, queue = new Set(), scheduled = false;
function mark(el) {
  const bg = getComputedStyle(el).backgroundImage;
  // Frames from other sites are not darkened inside, so show them in their own colors, like a photo.
  const foreign = el.tagName === "IFRAME" && /^https?:/.test(el.src) && new URL(el.src).hostname !== location.hostname;
  const photo = foreign || (el !== document.body && el !== document.documentElement && bg.includes("url("));
  if (photo !== el.hasAttribute(MARK)) el.toggleAttribute(MARK, photo);
}
function scan(deadline) {
  for (const el of queue) {
    queue.delete(el);
    if (el.isConnected) mark(el);
    if (deadline.timeRemaining() < 1) break;
  }
  scheduled = false;
  schedule();
}
function schedule() {
  if (!scheduled && queue.size) { scheduled = true; requestIdleCallback(scan, { timeout: 500 }); }
}
function add(root) {
  if (root.nodeType !== 1) return;
  queue.add(root);
  for (const el of root.getElementsByTagName("*")) queue.add(el);
  schedule();
}
const observer = new MutationObserver(records => {
  for (const r of records) {
    if (r.type === "attributes") { queue.add(r.target); schedule(); }
    else r.addedNodes.forEach(add);
  }
});

function setActive(on) {
  if (on) {
    if (!style.isConnected) document.documentElement.appendChild(style);
    if (!active) {
      observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "src"] });
      add(document.documentElement);
    }
  } else {
    style.remove();
    observer.disconnect();
    queue.clear();
  }
  active = on;
}

if (isTop) {
  let host = location.hostname, wanted = false;
  // A page that is already dark should not be inverted back to light.
  const alreadyDark = () => {
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const [r, g, b, a = 1] = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      // Ignore our own white fallback on <html>.
      if (a > 0.5 && !(el === document.documentElement && style.isConnected)) return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 100;
    }
    return false;
  };
  const apply = () => {
    let on = wanted;
    if (on && document.body) {
      style.remove(); // read the page's own colors
      on = !alreadyDark();
    }
    setActive(on);
    chrome.runtime.sendMessage({ type: "state", active: on }).catch(() => {});
  };
  const use = sites => { wanted = (sites || []).includes(host); apply(); };
  chrome.storage.sync.get("onSites").then(({ onSites }) => use(onSites));
  chrome.storage.onChanged.addListener((c, area) => { if (area === "sync" && c.onSites) use(c.onSites.newValue); });
  document.addEventListener("DOMContentLoaded", apply);
  addEventListener("load", apply);
} else {
  // Only frames from the same site as the page follow it (blank frames have no hostname).
  const follow = s => setActive(!!s && s.active && (!location.hostname || location.hostname === s.host));
  let told = false; // a message from the page is newer than the answer to our question
  chrome.runtime.onMessage.addListener(m => { if (m.type === "frame") { told = true; follow(m); } });
  chrome.runtime.sendMessage({ type: "query" }).then(s => { if (!told) follow(s); }).catch(() => {});
}
}
