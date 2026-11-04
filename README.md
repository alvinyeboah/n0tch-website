# n0tch website

The static site for [n0tch](https://n0tch.alvinyeboah.com). No build step: `dist/` is served as is.

```bash
python3 -m http.server 4173 --directory dist
```

- `dist/index.html`, `styles.css`, `app.js`: the scroll-driven page. The notch is drawn in the DOM and scaled with CSS transforms, so it stays sharp at any zoom.
- `vercel.json`: security headers. The Content-Security-Policy allows no inline scripts or styles, so everything lives in `styles.css` and `app.js`.
- Downloads live in the releases repository, not here.
