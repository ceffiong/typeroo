# Typeroo

A free touch typing tutor that runs in the browser: step-by-step lessons, a typing test, practice that targets your weakest keys, and typing games. It supports 14 keyboard layouts and 10 languages. There are no accounts: progress is saved in the browser.

Live at **[typeroo.org](https://typeroo.org)**.

## Working on the app

The app is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to run it.

- `index.html`: the page, and the template for every page of the site
- `css/`: `styles.css` for the app, `site.css` for the text pages and footer
- `js/`: plain scripts loaded in order (not modules), so the app also works from `file://`
- `js/data/`: word lists, sentences and interface translations

## Working on the site

Pages and blog posts are Markdown files with a few settings at the top:

- `content/pages/`: the home page and landing pages. Each one is the app plus its own title, description, heading and text. Settings: `permalink`, `title`, `description`, `h1`, `start` (the screen to open: `lessons`, `practice`, `games` or a game such as `sprint`), `keyboard` (a layout id such as `fr`), and `nav`/`group`/`order` for the footer. `type: doc` makes a plain text page instead.
- Translated pages live in `content/pages/<lang>/` (`es`, `fr`, `de`, `pt`, `it`, `ru`, `el`, `ar`, `hi`) with `lang: es`. They show the app in that language, its labels translated in the HTML from `js/data/i18n-strings.js`. `alt: home` or `alt: test` links a page to its translations (hreflang tags; the English page is the default). Footer and other site text for each language is in `SITE_TEXT` in `tools/build.mjs`.
- `content/blog/`: posts named `YYYY-MM-DD-slug.md`, with `title` and `description`. The blog index and RSS feed appear once there is a post.

Build and preview:

```sh
node tools/build.mjs                       # writes the site to _site/
python3 -m http.server -d _site 8000       # then open http://localhost:8000
```

Pushing to `main` runs the tests, then builds and publishes the site with GitHub Actions (`.github/workflows/pages.yml`). If a test fails, nothing is published and the live site stays as it was. The full tests, with the sweep, run every Monday (`.github/workflows/tests-full.yml`).

## Tests

`node tests/run.mjs` runs the tests in headless Chrome (about 25 seconds); `node tests/run.mjs all` adds the long sweep of every lesson and game on every keyboard. See [tests/README.md](tests/README.md).

## Licence

MIT. See [LICENSE](LICENSE).
