# QPrompter site

The promotional website for [QPrompter](https://github.com/theponytailguy/qprompter), an MIT-licensed Chrome extension for queued AI chat workflows.

[Visit the website](https://theponytailguy.github.io/qprompter-site/)

## Develop locally

The site uses plain HTML, CSS, and JavaScript. It needs no build step.

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`. The queue preview uses simulated responses and shortened timing. It demonstrates the workflow without submitting prompts to an AI provider.

## Files

- `index.html` contains the page content and installation links.
- `styles.css` contains the responsive layout and theme.
- `app.js` controls the interactive queue preview, tabs, and copy buttons.
- `assets/qp-logo.png` and `favicon.png` contain the selected QP branding.
- `.nojekyll` keeps GitHub Pages serving the files directly.

## Publish

GitHub Pages serves the `main` branch from the repository root. Changes pushed to that branch trigger a new Pages deployment.

## Contribute

Fork this repository, make a focused change, and submit a pull request. Check the page on desktop and mobile. Keep product claims consistent with QPrompter's [product audit](https://github.com/theponytailguy/qprompter/blob/main/PRODUCT-AUDIT.md), and clearly label simulated demo content.

## License

[MIT](LICENSE). Copyright (c) 2026 Sachin (sachinsplanet).
