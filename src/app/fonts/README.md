# Bundled fonts

These assets retain the site's existing typefaces without reaching Google Fonts
at build time. Only the two WOFF2 files load in the browser.

| File | Source | License |
| --- | --- | --- |
| `instrument-sans-latin.woff2` | [Google Fonts Instrument Sans v4, Latin 400-700](https://fonts.gstatic.com/s/instrumentsans/v4/pxiTypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr0SZe1ZuWi3g.woff2) | [OFL](instrument-sans-OFL.txt) |
| `newsreader-latin.woff2` | [Google Fonts Newsreader v26, Latin 200-800](https://fonts.gstatic.com/s/newsreader/v26/cY9VfjOCX1hbuyalUrK49dLac06G1ZGsZBtoBAbNJYQ5ayZC.woff2) | [OFL](newsreader-OFL.txt) |
| `instrument-sans-social.ttf` | Local Instrument Sans Latin above, static weight 500 | [OFL](instrument-sans-OFL.txt) |
| `newsreader-social.ttf` | Local Newsreader Latin above, static weight 400 | [OFL](newsreader-OFL.txt) |
| `noto-sans-sc-social.ttf` | [Google Fonts Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC), v41 regular, text subset | [OFL](noto-sans-sc-OFL.txt) |
| `noto-sans-sc-letter.ttf` | [Google Fonts Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC), v41 regular, founder-letter cover text subset | [OFL](noto-sans-sc-OFL.txt) |

The build uses the TTF files to draw the share images. To refresh the Latin
subsets, use FontTools with Brotli to instantiate each variable WOFF2 at the
weight above, set the font flavor to None, and subset to both cases of A–Z,
digits, spaces and punctuation `-:,./+’`.

Chinese web text uses the system font stacks. For each Noto Sans SC subset,
pass the corresponding cover copy to the Google Fonts CSS API using the
`text` parameter and save the TrueType file alongside the existing OFL notice.
Rebuild and inspect the affected share images before publishing.
