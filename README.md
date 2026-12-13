# CERBERA Type Studio

**Version 1.5.2 · macOS 12.4 or later · Apple silicon and Intel**

CERBERA is an offline type design studio. Shape a family with weight, width and height controls, then unlock a single glyph to edit its outline. See the changes in a live specimen, compare six companion typefaces and tune the spacing between letters.

Save your work in a `.cerbera` project. Export a static TrueType font, a variable font with weight, width and height axes, or an SVG or PNG of your specimen.

## Try the editor

With Python 3 installed, run this from the repository root.

```sh
python3 Scripts/pack_editor.py
```

Open `dist/index.html` in a browser. The file contains the editor and all ten companion font files. It works offline and needs no account, API key or package download. The browser uses local storage for drafts when available. Save a project file to keep an editable copy.

## Build the Mac app

Use a Mac with Xcode or Apple Command Line Tools, the macOS SDK and Python 3. From the repository root, run

```sh
bash "Build CERBERA.command" --no-open
open "dist/CERBERA Type Studio.app"
```

The build packages the editor, compiles the Swift host for both architectures and signs the app locally with an ad hoc signature. It verifies the app and a ZIP under `dist/`. The build has no Developer ID signing or notarization step.

This source edition uses a separate bundle identifier and draft folder. It leaves the installed edition's recovery files alone. Use **File → Open** to bring an existing project into the source build.

## Find the code

| File | What it does |
| --- | --- |
| [Editor/studio.js](Editor/studio.js) | Glyph geometry, spacing, project state, font pairings, TrueType writer and artwork exports |
| [Editor/index.html](Editor/index.html) and [Editor/studio.css](Editor/studio.css) | Studio controls, specimen, help and layout |
| [Sources/main.swift](Sources/main.swift) | AppKit windows, menus, WebKit bridge, local recovery and native file dialogs |
| [Scripts/pack_editor.py](Scripts/pack_editor.py) | Inlines the CSS, JavaScript and fonts into one offline document |
| [Build CERBERA.command](Build%20CERBERA.command) | Builds and verifies the universal Mac app |

The source edition separates the bundled editor into readable files. It omits personal contact details, signature graphics and a former sample containing the designer's name. Newly exported fonts use CERBERA Type Studio as the designer credit.

## Run the editor tests

Use Node.js 20 or later and Chrome or Chromium. Set `CHROME_BIN` to the browser executable if Chrome is outside its usual macOS location.

```sh
python3 Scripts/pack_editor.py
node Tests/smoke.mjs
```

The test uses an isolated browser profile and a simulated Mac bridge. It checks project saves and restores, font pairings, static and variable font exports, checksums and font metadata. Native file dialogs require a separate check on macOS.

## Credits and rights

See [credits](CREDITS.md) for the designers and their projects, [font inventory](DEPENDENCIES.md) for exact revisions and checksums, and [license notices](third-party/fonts) for the bundled font software.

© 2026 CERBERA Type Studio. No general reuse license has been assigned to the application source. The companion fonts retain their own licenses.
