# Typeface credits

The pairing view uses six companion typefaces to compare the lettering under development with text set in other styles. These fonts are used for previews. The editor builds the exported typeface from the project’s own glyph geometry.

## Designers and projects

| Typeface and version | Design credit | Files supplied | License |
| --- | --- | --- | --- |
| [IBM Plex Sans 3.201](https://github.com/IBM/plex) | Mike Abbink, Paul van der Laan and Pieter van Rosmalen, IBM and Bold Monday | Variable upright | [IBM Plex OFL](third-party/fonts/IBM-Plex-OFL.txt) |
| [Source Serif 4 Italic 4.004](https://github.com/adobe-fonts/source-serif) | Frank Grießhammer, Adobe and the Source Serif 4 Project Authors | Variable italic | [Source Serif OFL](third-party/fonts/Source-Serif-4-OFL.txt) |
| [Barlow Semi Condensed 1.408](https://github.com/jpt/barlow) | Jeremy Tribby, Tribby Type and the Barlow Project Authors | Regular, Medium and SemiBold | [Barlow OFL](third-party/fonts/Barlow-Semi-Condensed-OFL.txt) |
| [Source Sans 3 version 3.052](https://github.com/adobe-fonts/source-sans) | Paul D. Hunt, Adobe and the Source Sans contributors | Variable upright | [Source Sans OFL](third-party/fonts/Source-Sans-3-OFL.txt) |
| [Inter 4.001](https://github.com/rsms/inter) | Rasmus Andersson and the Inter Project Authors | Variable upright | [Inter OFL](third-party/fonts/Inter-OFL.txt) |
| [IBM Plex Mono 2.3](https://github.com/IBM/plex) | Mike Abbink, Paul van der Laan and Pieter van Rosmalen, IBM and Bold Monday | Regular, Medium and SemiBold | [IBM Plex OFL](third-party/fonts/IBM-Plex-OFL.txt) |

Google Fonts distributes these ten files. The [font inventory](DEPENDENCIES.md) links to the original project revisions and the matching Google Fonts binaries. The [font notices](third-party/fonts/FONT-NOTICES.txt) preserve the copyright and trademark records from the fonts themselves, including dates that differ from the accompanying license files.

## Reusing the fonts

All six families use the [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/). Keep the copyright notices and license texts with redistributed copies. The fonts may be bundled with software. They may not be sold on their own. Modified versions must retain the OFL and respect reserved font names, including **Plex** and **Source**. These terms apply to the font software and its derivatives. They do not set a license for the editor or for documents created with the fonts.

## Editor code

The browser interface uses HTML, CSS and JavaScript. The application implements its own TrueType table writer for static and variable font exports. The [OpenType specification](https://learn.microsoft.com/en-us/typography/opentype/spec/) documents the format. No separate JavaScript font engine, UI framework or icon package was identified in the editor.

## Mac app and specimen

CERBERA Type Studio supplies the original letterforms, editor and Swift host. The Mac app uses Apple's [AppKit](https://developer.apple.com/documentation/appkit), [WebKit](https://developer.apple.com/documentation/webkit) and [Uniform Type Identifiers](https://developer.apple.com/documentation/uniformtypeidentifiers) frameworks from the macOS SDK. The build uses the Python standard library. The optional smoke test uses Node.js and a local Chrome or Chromium installation. These tools and frameworks are external to this repository.

The default text specimen credits Isaac Asimov for the quotation about science and engineering. It is sample text and is separate from the typeface designs and their licenses.
