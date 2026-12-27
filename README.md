# Yanelle Cosmetics

A concept skincare project in two versions. The products aren't real and nothing is for sale.

- **Website with the shop:** https://yanellegit.github.io/yanelle-cosmetics/
- **Phone app, guide only:** https://yanellegit.github.io/yanelle-cosmetics/app/ (can be added to a phone's Home Screen and works offline)

The skincare tips are general, not a doctor's advice. Sources are listed under About in both versions.

## Files

The website is in the main folder:

- `data.js`: products, prices, instructions, and which treatment each skin type gets
- `app.js`: opening light scene, skin picker, quiz, routine
- `shop.js`: product list and bag. Remove its script tag from `index.html` to get the guide on its own
- `style.css`: colours are at the top; `.night` holds the night colours

The app is in `app/` and has its own copy of everything:

- `app/data.js`, `app/app.js`, `app/app.css`: content, screens, look
- `app/manifest.webmanifest`, `app/sw.js`: make it installable and usable offline. Raise the number in `sw.js` whenever a file in `app/` changes

If you change a skincare tip, change it in both `data.js` files.

## Credits

Photos: made with Google Gemini through Figma, then edited. Fonts (Newsreader, Instrument Sans): SIL Open Font License 1.1.
