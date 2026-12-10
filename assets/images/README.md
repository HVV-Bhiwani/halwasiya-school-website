# School photographs

The website currently loads its school photographs from the school's existing
public image URLs. This keeps the package lightweight, but an internet
connection is required for those photographs to appear.

To make the website fully self-contained:
1. Add approved school photographs to this folder.
2. Update the matching `src` and CSS `url(...)` references in `index.html`
   and `assets/css/style.css` to local paths such as
   `assets/images/campus-main.jpg`.
3. Use only photographs the school has permission to publish.

Suggested filenames:
- `campus-main.jpg` — main school building / campus
- `campus-aerial.jpg` — aerial campus view
- `administrator.jpg` — administrator portrait
- `principal-deepak-vasisth.jpg` — approved current principal portrait
- `event-awards.jpg` — school event / awards
- `event-quiz.jpg` — academic event
