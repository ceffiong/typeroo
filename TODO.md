# Typeroo: open items

## Launch setup (on GitHub, DNS and Google)
- [x] Pages source set to GitHub Actions (stops GitHub's Jekyll build overwriting the site)
- [x] Tick **Enforce HTTPS** in Settings → Pages once GitHub has issued the certificate for typeroo.org
- [x] Verify typeroo.org in GitHub account settings → Pages (DNS TXT record), so no one else can claim it
- [x] Add typeroo.org to Google Search Console as a Domain property and submit `https://typeroo.org/sitemap.xml`

## Reviews
- [ ] Read the landing page text in `content/pages/`, especially the keyboard facts and the typing-speed figures
- [ ] Ask native speakers to review the interface translations (`js/data/i18n-strings.js`)
- [x] Check the "needs a physical keyboard" notice on a real phone (done 30 Dec 2026; a tablet is still unchecked)
- [ ] Check by hand that typing and games pause when you switch to another tab or app

## Bugs found in testing
- [x] Smart practice lists number keys as weak but never drills them: number and symbol keys now get drills (numbers, punctuation after words, brackets around words, joined words) on all 14 keyboards
- [x] The weakest-keys list can show keys at 0%: keys missed less than 2% of the time no longer count as weak
- [x] The scroll position carries over when you switch tabs: a new screen starts at the top
- [x] Clicking outside a dialog doesn't close it: it now closes like Esc. Esc no longer restarts a lesson that's in progress
- [x] A lone "-" counts as a word in drills: My text only counts and drills pieces with a letter or digit
- [x] Old sessions keep their old labels: names now follow the interface language. Exception: lesson sessions saved before this fix keep their stored name

## Features and decisions
- [x] Typing tests of 1, 3 and 5 minutes, with an option for punctuation and numbers, and landing pages for the 3- and 5-minute tests
- [x] Shareable results: Share button on typing-test and speed-game results (race, sprint, perfect run) with a result picture, copy text, save image, X/Facebook/WhatsApp/LinkedIn links and the system share sheet. Check "Copy text" and "Other apps…" on a real phone
- [x] Daily goal and streak: 🔥 counter with a progress ring in the header; window with today, streak, best streak, the last 14 days and a goal of 5–30 minutes. Counts finished lessons, practice, tests, My text and games; kept in backups
- [ ] Ads, when there is enough traffic: reword the "no ads" promises (footer, home page questions, games page, privacy page), add a consent banner for the EU/UK, and keep ads away from the typing area and dialog buttons
- [x] Light/dark theme switch: Auto (follows the system), Light, Dark
- [x] Licence: MIT, in `LICENSE` (copyright holder: ceffiong)
- [x] Tests in the repo: `node tests/run.mjs` (10 suites, about 25 seconds) and `node tests/run.mjs all` (adds the sweep)
- [x] Tests run on GitHub before every publish (a failure stops the publish); the full tests with the sweep run every Monday and from the Actions tab
- [x] Blog: first 3 posts (average typing speed, learning the home row, QWERTY vs Dvorak vs Colemak), 30 Dec 2026
- [ ] More blog posts. Ideas: AZERTY vs QWERTY, typing tips for children, typing with good posture, how long it takes to learn touch typing
- [x] Translated landing pages: a home page and a typing-test page in each of the 9 other languages (`/es/`, `/fr/`, `/de/`, `/pt/`, `/it/`, `/ru/`, `/el/`, `/ar/`, `/hi/`), with hreflang links, the app labels translated in the HTML, and a Languages list in the footer. The Russian, Greek, Arabic and Hindi pages open their keyboard
- [ ] Ask native speakers to read the translated pages in `content/pages/<lang>/` (written by Claude)
- [ ] Later: translate more pages (games, keyboards) once the first ones get traffic
- [x] More landing pages: one per game (/typing-games/…/) and the UK, Spanish, Italian, Portuguese and Brazilian ABNT2 keyboards; games column in the footer
- [x] Ask Google Search Console to index the new pages: sitemap resubmitted 30 Dec 2026 (43 pages); indexing requested for the keyboard pages (uk, spanish, italian, portuguese, abnt2) and the ar/hi tests
- [ ] Around 6 Jan 2027, check Search Console → Pages and request any page still "not indexed" (not yet checked: el/it tests, the other game pages)
- [x] Visitor stats with Cloudflare Web Analytics (no cookies), described on the privacy page

## Getting the word out (see docs/launch-kit.md)

- [x] AlternativeTo: listing submitted 30 Dec 2026 (free queue, alternative to keybr, Typing Club, Monkeytype, Typing.com); waiting for review. If ads are added later, untick "Ad-free" there
- [x] Product Hunt: launch scheduled for Wed 6 Jan 2027, 00:01 Pacific (09:01 CET); keep that day free to answer comments
- [ ] Hacker News: comment on a few posts from the new account first, then post Show HN (6 or 7 Jan)
- [ ] Reddit: r/SideProject, then r/typing if its rules allow
- [ ] GitHub: fill in the repo's About box (description, website, topics)
