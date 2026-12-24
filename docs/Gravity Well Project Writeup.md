# Gravity Well

*Pull the glare into the void.*

Gravity Well is a Chrome extension that gives the sites you choose a high-contrast dark theme with one click. It is built for long sessions at the PC.

[Get it from the Chrome Web Store](https://chromewebstore.google.com/detail/cpkmjdffodpgaemjmaflojemboonflpl) · [Source code](https://github.com/bsaxon-dev/gravity-well) · [Latest release](https://github.com/bsaxon-dev/gravity-well/releases/latest) · [Support](https://github.com/bsaxon-dev/gravity-well/blob/main/SUPPORT.md): support@hyperpotion.xyz

## On the Chrome Web Store

![The Gravity Well listing on the Chrome Web Store](images/web-store.png)

## How to use it

1. Click the Gravity Well toolbar icon on a site.
2. The first time, allow access to that site when Chrome asks.
3. The badge shows **ON**. The site is saved, and later visits are themed with no click.

Click the icon again to turn the site off. Right-click the icon to choose a theme.

## Features

- **Recolors, never inverts.** Backgrounds, text, links and borders are repainted from a theme. Photos and videos keep their own colors.
- **Readable by design.** In every theme, text and links have a contrast ratio of at least 7:1 against the background.
- **Status colors survive.** Red, amber and green still read as different states. Disabled controls are drawn dashed, and selected and focused items are outlined.
- **A Default that adapts.** It reads the hues and brightness of each page, picks a matching theme and updates as the page changes. Where a theme would show yellow links, Default makes links within text blue and underlined, and keeps headlines and menus muted white.
- **Icons, logos and charts stay visible.** Cut-out icons take the text color, dark line art on see-through images is lightened, and charts keep a softened light backing.
- **Constellations.** Dates, times, amounts and directions are color-coded so they are easier to spot. Each theme has its own highlight colors. It is on by default and can be switched off on the Options page.
- **Per-site choices.** Use one theme everywhere, or a different one on a single site.

## The themes

The same article with no extension, then with Default and each of the 15 themes.

![The Wikipedia article on Saturn shown in every theme](images/themes-grid.png)

*Demo page: [Saturn on Wikipedia](https://en.wikipedia.org/wiki/Saturn). Text by Wikipedia contributors, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Colors changed by Gravity Well.*

## The Options page

Manage saved sites, choose themes, switch Constellations on or off and reach support. Changes apply as you make them. A small animated picture beside the title changes with what you are doing.

![The Gravity Well options page with three saved sites](images/options.png)

## Privacy and permissions

Gravity Well sends no data to its developer or to anyone else. It has no accounts, analytics or ads. Constellations reads the text of pages on your saved sites, on your device only. Read the [privacy policy](https://github.com/bsaxon-dev/gravity-well/blob/main/PRIVACY.md).

| Permission | Why |
| --- | --- |
| Access to a site, one at a time | Theme the sites you choose |
| `activeTab` | Act on the current tab when you click the icon |
| `scripting` | Add the theme to allowed sites, including open tabs |
| `storage` | Save your sites, theme and highlighting choices |
| `contextMenus` | Show the theme menu on the toolbar icon |

Installing it grants no access to any site.

## How it got here

- **Earlier versions** darkened pages by inverting their colors, which left some areas too bright.
- **1.2** replaced broad site access with access requested one site at a time.
- **1.3** replaced inversion with high-contrast themes and added the Options page.
- **1.4** added the Meadow theme, kept icons, logos and charts visible, and calmed Default's link colors.
- **1.5** added Constellations highlighting and removed the Save button from the Options page.

## Under the hood

A Manifest V3 extension in plain JavaScript, with no build step. A content script marks up the page and repaints it from the chosen theme. A second one finds words to highlight with pattern rules. A service worker handles the toolbar icon, the menu and site access. Automated tests use Python, Playwright and Pillow:

```
pip install playwright pillow
playwright install chromium
python tests/run_tests.py
```

## Known limitations

- Dark line art hosted on a site that does not share its images cannot be checked, so it may stay dark.
- Constellations reads English only. It can color the wrong words, and it misses some forms, such as dates written like 12/24/2026.
- Text drawn on a canvas or inside a shadow root may not change.
- Frames from other sites keep their own colors.
- It works on `http` and `https` pages only.
