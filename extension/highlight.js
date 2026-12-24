// Constellations: colors dates, times, amounts and directions on themed pages. It can be switched off on the Options page.
// Uses the CSS Custom Highlight API, so the page's own content is never changed. Nothing leaves the device.
if (!window.gwHighlighter) (() => {
  const MONTH = "(?:January|February|March|April|May|June|July|August|September|October|November|December|(?:Jan|Feb|Mar|Apr|Aug|Sept?|Oct|Nov|Dec)\\.?)";
  const PLAIN = "(?:January|February|April|June|July|September|October|November|December|(?:Jan|Feb|Aug|Sept?|Oct|Nov|Dec)\\.?)"; // months that are not also words
  const DAY = "(?:[12]\\d|3[01]|0?[1-9])(?:st|nd|rd|th)?";
  const YEAR = "(?:19|20)\\d\\d";
  const NUM = "(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?";
  const CUR = "(?:US\\$|\\$|€|£)";
  const SCALE = "(?:\\s(?:thousand|million|billion|trillion)|(?:[KMBkm]|bn)(?![A-Za-z]))";
  const END = "(?![\\w-])";
  const WHOLE = "(?![A-Za-z\\d])"; // never color the first half of a number
  // "April 3 questions" and "May 5 years ago" are counts, not dates.
  const NOT_COUNT = "(?!\\s(?!(?:is|was|has|as)\\b)[a-z]+s\\b)";
  // "Black Friday", "Man Friday" and "Sunday Times" are names.
  const WEEKDAY = "(?<!\\b(?!(?:On|By|Next|Every|Last|This|Until|From|Before|After|Each|Since)\\s)[A-Z][a-z]+\\s)\\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\\b(?!\\s(?!(?:January|February|March|April|May|June|July|August|September|October|November|December)\\b)[A-Z][a-z])";
  // An hour alone needs something around it that reads like a time: "at 5 PM", "7pm on".
  const HOUR = "(?:1[0-2]|0?[1-9])\\s?(?:[ap]\\.m\\.|[AP]M\\b|[ap]m\\b)";
  const CUE = "(?:[Aa]t|[Bb]y|[Ff]rom|[Uu]ntil|[Tt]ill|[Bb]efore|[Aa]fter|[Aa]round|[Oo]pens?|[Cc]loses?|or|and|to|[-–])";
  const AFTER = "(?=$|[.,;:!?)]|\\s?[-–]|\\s(?:on|to|and|or|daily|sharp|today|tonight|every|until|till|EST|EDT|CST|CDT|MST|MDT|PST|PDT|UTC|GMT)\\b)";
  // A street must be followed by something other than the thing it is naming, as in "3 Sesame Street characters".
  const STREET_END = "(?![\\w-])(?!\\s+(?!(?:in|at|near|on|and|or|between|from|to|is|for)\\b)[A-Za-z])";
  // A direction is an instruction: at the start, or after "then", "and", a comma and the like.
  const TOLD = "(?<=^\\s*|[.;:!?,]\\s+|\\b(?:then|and|please|you|to)\\s+)";

  // Left out on purpose, because they are often wrong: a bare year, a bare "3:16",
  // "100%", and street words such as Court, Way and Drive.
  const RULES = {
    info: [
      `\\b${PLAIN}\\s${DAY}(?:,?\\s${YEAR})?${END}${NOT_COUNT}`,
      `\\b(?:March|May|August)\\s${DAY}(?:,?\\s${YEAR})?${END}${NOT_COUNT}`,
      `\\b${DAY}\\s${PLAIN}(?:\\s${YEAR})?${END}${NOT_COUNT}`,
      // "3 May" alone could be "chapter 3 May contain", so it needs a year or "on", "by" and so on.
      `\\b${DAY}\\s(?:March|May|August)\\s${YEAR}${END}`,
      `(?<=\\b(?:on|On|by|By|until|Until|from|From|since|Since)\\s)${DAY}\\s(?:March|May|August)${END}`,
      `\\b${MONTH}\\s${YEAR}${END}${NOT_COUNT}`,
      `\\b${YEAR}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])${END}`,
      WEEKDAY,
      `\\b(?:1[0-2]|0?[1-9]):[0-5]\\d\\s?(?:[ap]\\.m\\.|[AP]M\\b|[ap]m\\b)`,
      `(?<=${CUE}\\s?)\\b${HOUR}(?!\\s(?!(?:on|to|and|or|daily|sharp|today|tonight|every|until|till|[A-Z]{3})\\b)[A-Za-z])`,
      `(?<!\\bI\\s(?:am|AM)\\s)(?<![\\w:])${HOUR}${AFTER}`,
      `\\b(?:[01]?\\d|2[0-3]):[0-5]\\d\\s(?:UTC|GMT|EST|EDT|CST|CDT|MST|MDT|PST|PDT|hours)\\b`,
      `(?<![\\w$])(?!\\$\\d(?![\\d.,KMBkm]|bn))${CUR}\\s?${NUM}${SCALE}?(?:\\s?[-–]\\s?${CUR}?${NUM}${SCALE}?)?${WHOLE}`,
      // A lone "$5" is a price unless the text around it is about code.
      `(?<!\\$[A-Za-z_{][\\s\\S]{0,80})(?<!\\b(?:variable|argument|parameter|group|match|use)\\s)(?<![\\w$])\\$\\d(?![\\w]|[.,]\\d)(?:\\s?[-–]\\s?\\$?${NUM})?`,
      `(?<![\\w.,])(?!(?:100|110)\\s?(?:%|percent\\b))[-+−]?(?:${NUM}\\s?[-–]\\s?)?${NUM}\\s?(?:%|percent\\b)`,
      `\\bwithin\\s\\d+\\s(?:minutes|hours|days|weeks|months)\\b`,
    ],
    place: [
      `${TOLD}\\b[Tt]urn\\s(?:left|right)${END}`,
      `${TOLD}\\b(?:[Hh]ead|[Dd]rive|[Ww]alk|[Cc]ontinue)\\s(?:north|south|east|west)(?:east|west)?${END}(?!\\sof\\b)`,
      `${TOLD}\\b[Tt]ake\\s(?:[Ee]xit\\s\\d+[A-Z]?|the\\s(?:first|second|third|next)\\s(?:left|right|exit))${END}`,
      `\\bon\\syour\\s(?:left|right)(?=[.,;]|$)`,
      `(?<=\\b(?:is|are|see|find|located|it's)\\s)on\\sthe\\s(?:left|right)(?=[.,;]|$)`,
      `\\b${NUM}\\s(?:miles?|km|kilometres?|kilometers?|blocks?)\\s(?:north|south|east|west)(?:east|west)?\\sof\\b`,
      `(?<![\\w.-])(?!(?:19|20)\\d\\d\\b)\\d{1,5}\\s(?:[NSEW]\\.\\s)?(?:[A-Z][a-z']+\\s){1,3}(?:Street|St\\.|Avenue|Ave\\.?|Road|Rd\\.?|Boulevard|Blvd\\.?|Lane)${STREET_END}`,
    ],
  };
  const PATTERNS = Object.entries(RULES).map(([name, list]) => [name, new RegExp(list.join("|"), "g")]);
  const BODY = "p, li, td, dd, blockquote";
  const SKIP = "a, button, code, pre, kbd, samp, nav, header, footer, input, textarea, select, label, h1, h2, h3, h4, h5, h6, style, script, noscript, cite, .references, .reflist, [role=doc-bibliography], [role=doc-endnotes], [contenteditable], [role=navigation], [role=menu]";
  const LIMIT = 6; // different things per paragraph; repeats are free

  const marks = { info: new Highlight(), place: new Highlight() };
  let themed = false, enabled = true, running = false, timer = 0;

  function scan() {
    marks.info.clear();
    marks.place.clear();
    if (!document.body) return;
    const seen = new Map(); // paragraph -> the different strings colored in it
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode()); ) {
      const parent = node.parentElement;
      const block = parent.closest(BODY);
      if (!block || parent.closest(SKIP) || node.data.length < 2) continue;
      const found = seen.get(block) || seen.set(block, new Set()).get(block);
      for (const [name, pattern] of PATTERNS) {
        for (const m of node.data.matchAll(pattern)) {
          if (!found.has(m[0]) && found.size >= LIMIT) continue;
          found.add(m[0]);
          const range = new Range();
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          marks[name].add(range);
        }
      }
    }
  }
  const observer = new MutationObserver(() => { timer ||= setTimeout(() => { timer = 0; scan(); }, 500); });

  function update() {
    const want = themed && enabled;
    if (want === running) return;
    running = want;
    if (want) {
      CSS.highlights.set("gw-info", marks.info);
      CSS.highlights.set("gw-place", marks.place);
      scan();
      observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    } else {
      observer.disconnect();
      clearTimeout(timer);
      timer = 0;
      CSS.highlights.delete("gw-info");
      CSS.highlights.delete("gw-place");
    }
  }

  window.gwHighlighter = on => { themed = on; update(); }; // called when the theme turns on or off
  chrome.storage.sync.get({ highlight: true }).then(s => { enabled = s.highlight; update(); });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === "sync" && c.highlight) { enabled = c.highlight.newValue ?? true; update(); }
  });
})();
