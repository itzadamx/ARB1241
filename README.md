# اللغة العربية ١٢٤١ · القصص الثلاث (Arabic 1241 Stories)

A small static, fully-Arabic (RTL) mini-site for the three Arabic stories written for Arabic
1241, styled to match [adamdaabaz.netlify.app](https://adamdaabaz.netlify.app/) (dark/light
toggle, accent blue, fade-in sections, card grid).

Plain HTML/CSS/JS — no build step. The pages fetch their content from `data/*.json` at
runtime (same pattern as the portfolio's `fetch('/profile/*.json')`), so it needs a local
server rather than opening the file directly:

```powershell
python -m http.server 5173
```

then visit `http://localhost:5173/`.

## Structure

- `index.html` — home page shell (hero + the three story widgets); content comes from JSON
- `story1.html` / `story2.html` / `story3.html` — one shell per story, each with a sidebar
  (القصة / الملخص / مفردات جديدة / الأفكار والعبر / المراجع); only the `<title>` and
  `window.PAGE.id` differ between these three files — everything else is rendered by `js/main.js`
- `data/site.json` — all shared UI text: nav labels, hero/typewriter copy, section titles,
  sidebar labels, table headers, placeholder notes, footer, and the navbar brand (icon text,
  Arabic label, and your name)
- `data/story1.json` / `story2.json` / `story3.json` — one file per story: number label,
  Arabic title, card blurb + tags, the full story text, summary, vocab list, themes note,
  references list, and which story comes before/after it
- `css/style.css` — shared styles, light/dark theme variables, RTL layout
- `js/main.js` — fetches the JSON, renders every page from it, then wires up the theme
  toggle, mobile nav, fade-in-on-scroll, sidebar scrollspy, and hero typewriter

## Editing content

You never need to touch the HTML/CSS/JS to update what's on the site — just edit the JSON:

- Change any nav/footer/hero wording → `data/site.json`
- Fill in a real story → its `data/story{N}.json`: `storyText`, `summary`, `vocab` (array of
  `{ "ar", "translit", "meaning" }`), `themes`, `references` (array of strings), `title`,
  `blurb`, `tags`
- Reload the page — nothing to rebuild

Everything is still placeholder content right now (titles, story text, summaries, vocab,
references) — marked with a dashed "ملاحظة" (note) box on each story page.
