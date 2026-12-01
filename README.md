# True Reliability: Repräsentativität und Stichprobengröße

Interactive, self-paced workshop on representativeness and sample size, in German.
Workshop 02 of the [Beyond p-values](https://hannesdiemerling.github.io/Frequent-Reformation/) series.

**Start the workshop:** https://hannesdiemerling.github.io/True_Reliability/

Every chapter combines a short explanation with an app that runs in the
browser. No installation is needed.

| Chapter | Topic |
|---|---|
| 1 | Von der Stichprobe zur Population (from sample to population) |
| 2 | Verzerrung durch Dropouts und Missings (bias from dropout and missing data) |
| 3 | p-Hacking und falsch-positive Ergebnisse (p hacking and false positives) |
| 4 | Schätzgenauigkeit und tolerierbarer Fehler (precision and tolerable error) |
| 5 | Unsicherheit quantifizieren (quantifying uncertainty) |

## Structure

- `index.qmd`: start page
- `chap1.qmd` to `chap5.qmd`: one chapter each; the app code sits in the
  `shinylive-python` block of the chapter
- `_quarto.yml`: site configuration and sidebar
- `bp-workshop.scss`, `styles.css`, `assets/`: shared design of the three workshops
  (identical in all three repositories except for the accent colour line in
  `bp-workshop.scss`); `assets/` holds the logo, the Inter font and a small script
- `begriffe.qmd`: glossary page
- `.github/workflows/publish.yml`: build and deployment

## Build locally

The site is a [Quarto](https://quarto.org) website. The apps are written in
Python with Shiny and embedded with the Shinylive extension. The workflow
builds with Python 3.11.

```bash
pip install -r requirements.txt
quarto add quarto-ext/shinylive
quarto preview
```

`quarto render` writes the site to `_site/`. `quarto add` installs the
extension into `_extensions/`, which is not part of the repository.

Every push to `main` publishes the site to GitHub Pages.

## License

Code: MIT (see `LICENSE`). Texts and figures: CC BY 4.0 (see `LICENSE-TEXTE.md`).

## Author

Hannes Diemerling ([GitHub](https://github.com/HannesDiemerling), ORCID [0009-0002-6027-9181](https://orcid.org/0009-0002-6027-9181))
