# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Gym Trainer** (`gym-trainer`, one of the independent repos of the `kopi/` workspace, see `../CLAUDE.md`): a gym
drawn as four zones (bodyweight, bands, dumbbells, machines). Without an account it is an **exercise encyclopedia**;
with the Kopi account it builds a **personalised training programme** and logs sessions. Static site on **GitHub
Pages** from `main` / root at `https://arquitechthor.github.io/gym-trainer/` (no workflow, `.nojekyll`; commit
straight to `main`). Plain HTML/CSS/JS, no build. Spanish UI. Created 2026-12-20 (plan in
`../kopi-docs/mejoras/plan-gym-ai-personal-trainer.md`).

- `data/ejercicios.json` is **GENERATED** by `scripts/ejercicios.py` (edit the script, run it; `--revisar` only
  validates): `equipos`, `patrones`, `musculos` and `ejercicios` (id, nombre, equipo `sin|ligas|mancuernas|maquina`,
  patron, musculos (first = main), nivel 1–3, frase 40–110 chars, 3–5 pasos, ≥2 errores, variante, optional
  seguridad). Every equipment needs at least one sentadilla, bisagra, empuje-h and core exercise (the validator
  checks it). Original texts only.
- `assets/gym.js` (window.Gym): loader, account helpers and `figura(ej)`, an own SVG stick figure per movement
  pattern, coloured by equipment (no photos, no third-party images).
- `index.html` + `assets/enciclopedia.js`: zones and the filtered list (`?q=&equipo=&musculo=&nivel=`).
  `ejercicio.html?id=` + `assets/ejercicio.js`: the exercise page.
- **Third-party images/videos only on the exercise page, never on the cards** (user's decision 2026-12-20: cards keep
  the own SVG figures so the catalogue looks uniform; on the ficha what matters is showing how the exercise is done, so
  mixed styles are fine). `data/medios.json` (hand-curated, checked by `scripts/ejercicios.py --revisar`) maps exercise
  id → list of `{tipo: imagen|video, src, alt, autor ("" if the source gives none), licencia, fuente, fuenteUrl, ia?,
  nota?}`; `licencias` and `fuentes` hold names and URLs. `ejercicio.js` draws them under the header with the credit
  (author, source, licence, "generada con IA") and `nota` (e.g. "Con barra en lugar de mancuernas"). Files are copied
  into `assets/medios/` (no hotlinking), resized to ≤ 900 px, otherwise unchanged; `aviso-legal.html#imagenes` covers
  them. **License rule**: only free licences you can trust: Everkinetic drawings (Wikimedia Commons category "Weight
  training diagrams", 900+ exercises, CC BY-SA 3.0, the first place to look), other Commons files with their licence
  checked on the file page, and wger images marked as AI-generated or clearly the uploader's own. **Never** wger's
  3D muscle renders, stock photos or app screenshots (uploaded with a CC tag but plainly not the uploader's), nor
  free-exercise-db's photos (its README says they aren't public domain). In 2026-12-20: 34 of 48 exercises have
  images; the rest keep only the figure.
- `programa.html` + `assets/programa.js`: the generator (account only). Stored config `gym-trainer.programa`
  (`objetivo`, `dias` 2–5, `equipos`, `nivel`, `creado`); the programme is regenerated from it on every visit
  (splits and dosage documented at the top of the file; 4-week cycle, week 4 deload; bodyweight is always the
  fallback). Sessions `gym-trainer.sesiones` = `{ "AAAA-MM-DD": { dia, semana, cargas } }`: **Personal Trainer
  reads this key** (site `gym-trainer`, API name `sesiones`) to tick its gym tasks — keep its shape.
- `calentamiento.html` + `assets/calentamiento.js`: the warm-up page, first row of every session table in
  `programa.js`. Videos come from the hand-curated `data/calentamiento.json` (`youtubeId`, `titulo`, `autor`, optional
  `nota`; checked by `scripts/ejercicios.py --revisar`); the owner supplies them. The YouTube player
  (`youtube-nocookie.com`) loads **only after a click**: no thumbnails or iframes from YouTube before that
  (`aviso-legal.html#youtube`). It also shows the user's Kopi Tools links in "Gym Trainer" › "Calentamiento" once
  `KopiCuenta.enlaces()` exists: pending the API route, see `../kopi-docs/mejoras/gym-trainer-enlaces-kopi.md`.
- Health disclaimer in `aviso-legal.html` and at the end of each exercise and the programme: keep it.

## Kopi account (shared `assets/cuenta.js`)

Same rules as every study site (policy "Progreso solo con cuenta Kopi" in `../kopi-docs/politicas.md`):
`assets/cuenta.js` and `assets/pagina-cuenta.js` are **identical in every study site**, never edit them here only.
`assets/config.js` declares `KOPI_SITIO` (site `gym-trainer`). Needs `gym-trainer` in `STUDY_SITES` of the three
`kopi-study` Lambdas and its `cuenta.html` in the Cognito App Client `kopi-study-client` callback/logout URLs
(`../kopi-media-admin/documentation/scripts/bootstrap-study-progress.ps1`).

Styles: `styles.css` = the base of English/Italian Trainer (up to the "Tema" block, copied) + its own dark theme.
Same nav pattern and closing `.footer-sitios` line as the other sites (policy "Mismo menú y pie").
"Trainers" dropdown (`.nav-menu`, opened by `assets/nav.js`) just before "Arquitechthor" on every page, with
links to the other six trainers in footer order; when a trainer is added or renamed, update it in all seven
repos.

## Checking changes

`python scripts/ejercicios.py`, then serve the parent folder (`python -m http.server 8765` in `kopi/`) and open
`/gym-trainer/`; check at ~375px width (no horizontal page scroll).
