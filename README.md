# Gravity Well: Dark Mode Toggle

A Chrome extension for one-click, per-site dark mode. It applies a CSS inversion filter to the page, so no Chrome flag is needed.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.

Tabs that are already open work straight away, with no reload.

## Use

Click the toolbar icon to turn dark mode on or off for the current site. The badge shows **ON** while it is active. The first time you turn it on for a site, Chrome asks you to allow access to that site.

- The choice is remembered per hostname, in Chrome's synced storage.
- Images, videos and CSS background images are inverted back, so they are not shown as negatives.
- Pages that already have a dark background are left alone.
- It works on `http` and `https` pages only.
- Frames from other sites, such as embedded videos, keep their own colors.

## Known issue

Vivid image colors look muted while dark mode is on, and 2 of the 19 tests fail because of it:

| Test color | Expected | Rendered |
| --- | --- | --- |
| red | (230, 20, 20) | (172, 63, 63) |
| yellow | (250, 210, 20) | (231, 191, 136) |

Gray, skin and sky tones pass.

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

The script exits with status 1 while the known issue remains.
