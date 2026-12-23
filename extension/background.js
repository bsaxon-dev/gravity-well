async function toggle(tab) {
  if (!tab.url || !/^https?:/.test(tab.url)) return;
  const host = new URL(tab.url).hostname;
  const { onSites = [] } = await chrome.storage.sync.get("onSites");
  const next = new Set(onSites);
  next.has(host) ? next.delete(host) : next.add(host);
  await chrome.storage.sync.set({ onSites: [...next] });
}
chrome.action.onClicked.addListener(toggle);

// The top page decides the state; its frames follow it.
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!sender.tab) return;
  const tabId = sender.tab.id, key = "tab" + tabId;
  if (msg.type === "query") {
    chrome.storage.session.get(key).then(s => reply(s[key] === true));
    return true;
  }
  if (msg.type === "state" && sender.frameId === 0) {
    chrome.storage.session.set({ [key]: msg.active });
    chrome.action.setBadgeText({ tabId, text: msg.active ? "ON" : "" });
    chrome.tabs.sendMessage(tabId, { type: "frame", active: msg.active }).catch(() => {});
  }
});
