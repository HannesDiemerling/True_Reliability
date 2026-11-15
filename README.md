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
| 3 | P Hacking und falsch positive Ergebnisse (p hacking and false positives) |
| 4 | Schätzgenauigkeit und tolerierbarer Fehler (precision and tolerable error) |
| 5 | Unsicherheit quantifizieren (quantifying uncertainty) |

## Build locally

The site is a [Quarto](https://quarto.org) website. The apps are written in
Python with Shiny and embedded with the Shinylive extension.

```bash
pip install -r requirements.txt
quarto add quarto-ext/shinylive
quarto preview
```

Every push to `main` publishes the site to GitHub Pages.

## License

MIT
