# Gravity Well: Dark Mode Toggle

**[Get Gravity Well from the Chrome Web Store](https://chromewebstore.google.com/detail/cpkmjdffodpgaemjmaflojemboonflpl?utm_source=item-share-cb)**

A Chrome extension for one-click, per-site high contrast on dark themes. It recolors the page directly, with no color inversion and no Chrome flag.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.

Tabs that are already open work straight away, with no reload.

## Use

Click the toolbar icon to turn high contrast on or off for the current site. The badge shows **ON** while it is active. The first time you turn it on for a site, Chrome asks you to allow access to that site, and the site is saved.

- **Themes:** right-click the toolbar icon, or open the extension's **Options** page. **Default** reads the hues and brightness of each page and picks a matching theme. You can also choose one theme for all sites, or one for a single saved site.
- **Options page:** add or remove saved sites, choose themes and find support. Changes apply as you make them.
- **Constellations:** color-codes dates, times, amounts and directions on your saved sites. It is on by default, with a switch on the Options page. It can miss some or color the wrong words, and page text stays on your device.
- Sites are remembered by hostname, in Chrome's synced storage.
- Photos and videos keep their own colors. Red, amber and green status colors stay recognizable.
- Text drawn on a canvas or inside a shadow root may not change.
- It works on `http` and `https` pages only.
- Frames from other sites, such as embedded videos, keep their own colors.

## Tests

The tests need Python 3, Playwright and Pillow.

```bash
pip install playwright pillow
```

```bash
playwright install chromium
```

```bash
python tests/run_tests.py
```
