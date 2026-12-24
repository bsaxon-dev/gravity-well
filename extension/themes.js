// The themes, shared by web pages, the icon menu and the options page.
// Declared with var because this file can be injected into a tab that already has it.
var THEME_NAMES = { auto: "Default (match the site)", black: "Black", slate: "Slate (softer dark)", yellow: "Yellow on black", harbor: "Neon harbor", navy: "Deep navy", nebula: "Nebula (violet)", pine: "Pine shadow", meadow: "Meadow", amber: "Amber on black", green: "Green on black", ember: "Ember (warm charcoal)", deepsea: "Deep sea", graphite: "Graphite", cherry: "Black cherry", cyan: "Cyan on black" };
var THEMES = {
  black: { bg: "#000000", fg: "#ffffff", link: "#ffff00", border: "#ffffff", off: "#a6a6a6", bad: "#ff8080", warn: "#ffb347", ok: "#3dff7a", accent: "#1aebff", focus: "#f38518", info: "#5fd7c0", place: "#f0d36a" },
  slate: { bg: "#2d3236", fg: "#ffffff", link: "#70ebde", border: "#b6b6b6", off: "#a6a6a6", bad: "#ff9b9b", warn: "#ffd27f", ok: "#7ee787", accent: "#8ee3f0", focus: "#f38518", info: "#ffcfa0", place: "#b5e655" },
  yellow: { bg: "#000000", fg: "#ffff00", link: "#00ffff", border: "#ffff00", off: "#a6a600", bad: "#ff8080", warn: "#ff9d2e", ok: "#3dff7a", accent: "#ffffff", focus: "#ff66ff", info: "#7fd0d0", place: "#f0d36a" },
  harbor: { bg: "#16161e", fg: "#e6e9ff", link: "#7dcfff", border: "#a9b1ff", off: "#a3a8c3", bad: "#ff8fa3", warn: "#ffcf70", ok: "#8cf0a0", accent: "#d0a8ff", focus: "#ff9e3d", info: "#40c9a8", place: "#f0d36a" },
  navy: { bg: "#0a1433", fg: "#ffffff", link: "#7fdbff", border: "#9fc3ff", off: "#a8b3cc", bad: "#ff9d9d", warn: "#ffd166", ok: "#6ef09a", accent: "#ffffff", focus: "#ff9f1c", info: "#40c9a8", place: "#f0d36a" },
  nebula: { bg: "#16081f", fg: "#f6eaff", link: "#7ee8fa", border: "#d3a6ff", off: "#b3a1bd", bad: "#ff8fab", warn: "#ffc857", ok: "#7dffa8", accent: "#ffffff", focus: "#ffe14d", info: "#40c9a8", place: "#f0d36a" },
  pine: { bg: "#06231a", fg: "#f0fff4", link: "#ffe66d", border: "#8fd9b6", off: "#9db8ab", bad: "#ffa8a0", warn: "#ffc266", ok: "#8aff8a", accent: "#ffffff", focus: "#ff8ad8", info: "#5fd7c0", place: "#8fe874" },
  meadow: { bg: "#1b2a10", fg: "#f7efd2", link: "#f4c95d", border: "#93c063", off: "#aab092", bad: "#ff9f8a", warn: "#ffab52", ok: "#8fe874", accent: "#a5dcf2", focus: "#d99a62", info: "#7fd0d0", place: "#d9a6ff" },
  amber: { bg: "#000000", fg: "#ffc233", link: "#7fe7ff", border: "#ffc233", off: "#b8902f", bad: "#ff8a80", warn: "#ff8c1a", ok: "#5dff8f", accent: "#ffffff", focus: "#ff66ff", info: "#40c9a8", place: "#ff9ecb" },
  green: { bg: "#000000", fg: "#7dff7d", link: "#ffff66", border: "#7dff7d", off: "#5cab5c", bad: "#ff8a80", warn: "#ffb347", ok: "#00e5c3", accent: "#ffffff", focus: "#ff66ff", info: "#7fd0d0", place: "#ffa64d" },
  ember: { bg: "#1c1210", fg: "#fff1e6", link: "#ffb86b", border: "#d9a58a", off: "#b8a49a", bad: "#ff9d9d", warn: "#ffd75e", ok: "#8ee88a", accent: "#ffffff", focus: "#5ecbff", info: "#7fd0d0", place: "#ff8ad0" },
  deepsea: { bg: "#031a1f", fg: "#e6fbff", link: "#5eead4", border: "#67c7d6", off: "#93b3b8", bad: "#ffa0a0", warn: "#ffcc66", ok: "#8cf58c", accent: "#ffffff", focus: "#ff9ee0", info: "#b8a6ff", place: "#f0d36a" },
  graphite: { bg: "#161616", fg: "#f2f2f2", link: "#9cc2ff", border: "#8c8c8c", off: "#a3a3a3", bad: "#ff9a9a", warn: "#ffc966", ok: "#7fe89a", accent: "#ffffff", focus: "#ff9e3d", info: "#5fd7c0", place: "#f0d36a" },
  cherry: { bg: "#1f0710", fg: "#ffeef3", link: "#ffc2e0", border: "#e58fa8", off: "#bb9aa3", bad: "#ff9a85", warn: "#ffd166", ok: "#8ff0a4", accent: "#ffffff", focus: "#6fd6ff", info: "#7fd0d0", place: "#f0d36a" },
  cyan: { bg: "#000000", fg: "#5ff0ff", link: "#ffff66", border: "#5ff0ff", off: "#4fa9b3", bad: "#ff8a80", warn: "#ffb347", ok: "#6dff8f", accent: "#ffffff", focus: "#ff66ff", info: "#40c9a8", place: "#ffa64d" },
};
