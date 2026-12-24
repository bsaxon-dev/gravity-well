importScripts("themes.js");

// Access is asked for one site at a time, so the content script is registered only for those sites.
const patterns = host => [`http://${host}/*`, `https://${host}/*`];
const allowed = host => chrome.permissions.contains({ origins: patterns(host) });
const onList = async () => (await chrome.storage.sync.get("onSites")).onSites || [];

let queue = Promise.resolve(); // one registration at a time
function register() {
  return (queue = queue.catch(() => {}).then(async () => {
    const matches = [];
    for (const host of await onList()) if (await allowed(host)) matches.push(...patterns(host));
    await chrome.scripting.unregisterContentScripts();
    if (!matches.length) return;
    await chrome.scripting.registerContentScripts([{
      id: "dark", matches, js: ["themes.js", "content.js", "highlight.js"], runAt: "document_start", allFrames: true, matchOriginAsFallback: true,
    }]);
  }));
}

// Registration only covers pages loaded from now on, so add the script to tabs already open.
async function inject(host) {
  if (!(await allowed(host))) return;
  for (const { id, discarded } of await chrome.tabs.query({ url: patterns(host) })) {
    if (discarded) continue; // it loads afresh, with the script, when next opened
    // Some pages, such as the Web Store, refuse scripts.
    await chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, files: ["themes.js", "content.js", "highlight.js"] }).catch(() => {});
  }
}

async function toggle(tab, keepOn = false) {
  if (!tab.url || !/^https?:/.test(tab.url)) return;
  const host = new URL(tab.url).hostname;
  const next = new Set(await onList());
  next.has(host) && !keepOn ? next.delete(host) : next.add(host);
  await chrome.storage.sync.set({ onSites: [...next] });
  await register();
  if (next.has(host)) await inject(host);
}

chrome.action.onClicked.addListener(tab => {
  if (!tab.url || !/^https?:/.test(tab.url)) return;
  const host = new URL(tab.url).hostname;
  const had = allowed(host); // not awaited: request() must run directly from the click
  chrome.permissions.request({ origins: patterns(host) }).then(async granted => {
    if (!granted) return;
    // A site that is listed (synced from another device) but not yet allowed was off here: leave it on.
    await toggle(tab, !(await had));
  });
});

// Right-clicking the toolbar icon picks the default theme.
async function menu() {
  const { theme = "auto" } = await chrome.storage.sync.get("theme");
  await chrome.contextMenus.removeAll();
  // Chrome allows only a few top-level items on the icon menu, so the themes go in a submenu.
  chrome.contextMenus.create({ id: "themes", title: "Theme", contexts: ["action"] });
  for (const [id, title] of Object.entries(THEME_NAMES))
    chrome.contextMenus.create({ id, title, parentId: "themes", type: "radio", checked: id === (theme in THEME_NAMES ? theme : "auto"), contexts: ["action"] });
}
chrome.contextMenus.onClicked.addListener(({ menuItemId }) => chrome.storage.sync.set({ theme: menuItemId }));
chrome.storage.onChanged.addListener((c, area) => { if (area === "sync" && c.theme) chrome.contextMenus.update(c.theme.newValue, { checked: true }); });
chrome.runtime.onStartup.addListener(menu);

async function restore() {
  await menu();
  await register();
  for (const host of await onList()) await inject(host);
}
chrome.runtime.onInstalled.addListener(restore);
chrome.permissions.onRemoved.addListener(register);
chrome.storage.onChanged.addListener(async (c, area) => {
  if (area !== "sync" || !c.onSites) return;
  await register();
  const before = c.onSites.oldValue || [];
  for (const host of c.onSites.newValue || []) if (!before.includes(host)) await inject(host); // added on the options page
});

// The top page decides the state; its frames follow it.
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!sender.tab) return;
  const tabId = sender.tab.id, key = "tab" + tabId;
  if (msg.type === "query") {
    chrome.storage.session.get(key).then(s => reply(s[key]));
    return true;
  }
  if (msg.type === "state" && sender.frameId === 0) {
    const state = { active: msg.active, auto: msg.auto, host: new URL(sender.url).hostname };
    // Tell the frames only once the state is saved, so a frame that asks later gets the same answer.
    chrome.storage.session.set({ [key]: state }).then(() => chrome.tabs.sendMessage(tabId, { type: "frame", ...state })).catch(() => {});
    chrome.action.setBadgeText({ tabId, text: msg.active ? "ON" : "" });
  }
});
