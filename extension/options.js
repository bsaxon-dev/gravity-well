const $ = id => document.getElementById(id);
const say = text => { $("status").textContent = text; };
const patterns = host => [`http://${host}/*`, `https://${host}/*`];
const read = () => chrome.storage.sync.get({ onSites: [], siteThemes: {}, theme: "auto", highlight: true });
// The picture beside the title follows the settings; each one plays a short animation when shown.
const show = name => { $("art").src = `art/${name}.svg?t=${Date.now()}`; }; // a fresh address replays it
async function welcome() {
  const { onSites } = await read();
  const { opened } = await chrome.storage.local.get("opened");
  show(onSites.length > 3 ? "nebula" : opened ? "eclipse" : "ring");
  await chrome.storage.local.set({ opened: true });
}
// Every choice applies as soon as it is made.
async function store(values) {
  await chrome.storage.sync.set(values);
  show("halo");
  say("Saved");
}

function picker(select, value, first) {
  select.replaceChildren(...(first ? [new Option(first, "")] : []), ...Object.entries(THEME_NAMES).filter(([id]) => !first || id !== "auto").map(([id, name]) => new Option(name, id)));
  select.value = value in THEME_NAMES ? value : first ? "" : "auto";
}

async function render() {
  const { onSites, siteThemes, theme, highlight } = await read();
  const colors = THEMES[theme] || THEMES.black; // the page follows the saved default theme
  for (const name of ["bg", "fg", "link", "border", "focus"]) document.documentElement.style.setProperty(`--${name}`, colors[name]);
  document.documentElement.style.colorScheme = colors.light ? "light" : "dark";
  picker($("default"), theme);
  $("highlight").checked = highlight;
  const focused = document.activeElement?.getAttribute("aria-label"); // the rows are rebuilt below
  $("none").hidden = onSites.length > 0;
  $("sites").replaceChildren(...[...onSites].sort().map(host => {
    const row = document.createElement("tr");
    const select = document.createElement("select");
    const button = document.createElement("button");
    select.setAttribute("aria-label", `Theme for ${host}`);
    picker(select, siteThemes[host], "Same as above");
    select.onchange = async () => {
      const { siteThemes } = await read();
      if (select.value) siteThemes[host] = select.value;
      else delete siteThemes[host];
      await store({ siteThemes });
    };
    button.type = "button";
    button.textContent = "Remove";
    button.setAttribute("aria-label", `Remove ${host}`);
    button.onclick = () => remove(host);
    row.dataset.host = host;
    for (const content of [host, select, button]) row.insertCell().append(content);
    return row;
  }));
  if (focused) document.querySelector(`#sites [aria-label="${focused}"]`)?.focus();
}

async function remove(host) {
  const { onSites, siteThemes } = await read();
  delete siteThemes[host];
  await chrome.storage.sync.set({ onSites: onSites.filter(h => h !== host), siteThemes });
  await chrome.permissions.remove({ origins: patterns(host) }).catch(() => {}); // give the access back
  show("halo");
  say(`Removed ${host}`);
}

$("add").onsubmit = event => {
  event.preventDefault();
  const typed = $("site").value.trim();
  let host = "";
  try { host = new URL(/^https?:/i.test(typed) ? typed : `https://${typed}`).hostname; } catch {}
  if (!/^([a-z0-9-]+\.)+[a-z0-9-]+$|^localhost$/.test(host)) return say("Enter a site such as example.com");
  // Chrome only allows the permission prompt directly from a click, so ask before anything else.
  chrome.permissions.request({ origins: patterns(host) }).then(async granted => {
    if (!granted) return say(`Access to ${host} was not allowed`);
    const { onSites } = await read();
    const sites = [...new Set([...onSites, host])];
    await chrome.storage.sync.set({ onSites: sites });
    show(sites.length > 3 ? "nebula" : "halo");
    $("site").value = "";
    say(`Added ${host}`);
  });
};

$("default").onchange = () => store({ theme: $("default").value });
$("highlight").onchange = () => store({ highlight: $("highlight").checked });

chrome.storage.onChanged.addListener((c, area) => { if (area === "sync") render(); });
render();
welcome();
