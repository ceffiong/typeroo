# Typeroo: open items

## Launch setup (on GitHub, DNS and Google)
- [ ] Tick **Enforce HTTPS** in Settings → Pages once GitHub has issued the certificate for typeroo.org
- [ ] Verify typeroo.org in GitHub account settings → Pages (DNS TXT record), so no one else can claim it
- [ ] Add typeroo.org to Google Search Console as a Domain property and submit `https://typeroo.org/sitemap.xml`

## Reviews
- [ ] Read the landing page text in `content/pages/`, especially the keyboard facts and the typing-speed figures
- [ ] Ask native speakers to review the interface translations (`js/data/i18n-strings.js`)
- [ ] Check the "needs a physical keyboard" notice on a real phone and tablet
- [ ] Check by hand that typing and games pause when you switch to another tab or app

## Bugs found in testing
- [ ] Smart practice lists number keys as weak but never drills them
- [ ] The weakest-keys list can show keys at 0%
- [ ] The scroll position carries over when you switch tabs
- [ ] Clicking outside a dialog doesn't close it
- [ ] A lone "-" counts as a word in drills
- [ ] Sessions recorded before the translations keep their old labels in the Progress table (minor)

## Features and decisions
- [ ] Light/dark theme switch (today the site follows the system setting)
- [ ] Choose a licence (MIT suggested) and add `LICENSE`
- [ ] Move the test scripts from the scratchpad into a `tests/` folder in the repo
- [ ] Blog, on hold: decide who writes the posts. Topic ideas: average typing speed, learning the home row, AZERTY vs QWERTY, Dvorak vs Colemak
- [ ] Translated landing pages (`/de/`, `/fr/`, …) so Google can rank the site in other languages, including pages for the Russian, Greek, Arabic and Hindi keyboards
- [ ] More landing pages: one per game, and the other keyboards (Spanish, Italian, Portuguese, UK)
- [ ] Optional: privacy-friendly visitor stats (the privacy page would need updating)
