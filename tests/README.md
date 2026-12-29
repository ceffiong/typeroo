# Tests

Run them with Node and Google Chrome (or Chromium). Nothing to install:

```sh
node tests/run.mjs            # every suite except the long sweep (about 25 seconds)
node tests/run.mjs goal share # only these suites
node tests/run.mjs all        # everything, including the sweep (about 8 minutes)
node tests/run.mjs -v         # also list every check
```

If Chrome isn't found, set `CHROME` to its path. The command exits with 1 when a check fails.

## How it works

Each app suite in `suites/` is a script that runs inside a copy of the app (`index.html` opened from disk, with the script added after `js/main.js`). It drives the app through its own functions, simulates key presses, and reports `PASS name` or `FAIL name details` lines in `<body data-results>`, separated by ` | `. The runner loads the page in headless Chrome, with a fresh profile, and reads those lines back.

| Suite | What it checks |
|---|---|
| `typing-test` | 1, 3 and 5-minute tests, punctuation and numbers, bests, labels, backups |
| `share` | the Share panel, its text and links, the result pictures in several languages |
| `goal` | daily goal and streak: counting time, the window, goal changes, backups |
| `bugs` | fixes from testing: weak keys, number and symbol drills, dialogs, scroll position, My text |
| `word-games` | Word Unscramble and Flash Recall, pausing when the window loses focus |
| `pause` | lessons and speed games pause on blur and resume (with a fake clock) |
| `import` | importing a backup, including hostile content, in English, German and Arabic |
| `theme` | the light/dark switch, under a light and a dark system setting, and after a reload |
| `phone` | every screen at 390px and 1100px: nothing may scroll sideways |
| `site` | builds `_site/`, serves it, opens every page (right screen, language and keyboard, one h1, no errors) and checks every internal link |
| `sweep` | every lesson, drill and speed game typed through on every language and keyboard pairing (slow) |

`site-probe.js` is the small script the site suite adds to each built page to report what it opened.

## Writing a check

Copy the top of an existing suite: `ok(name, condition, details)` records a check, and the suite ends by writing the lines to `document.body.dataset.results`. Add new suites to `SUITES` in `run.mjs`.
