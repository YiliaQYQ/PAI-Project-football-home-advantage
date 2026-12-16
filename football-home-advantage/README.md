# Do home teams win more often with fans in the stadium?

A small React website by Yiqing Qu, made for a course project.

Using 7,100 matches from five European leagues (2017-18 to 2020-21), it compares the home win rate before COVID-19 (with fans) and after (empty stadiums). Ligue 1 was locked away as a test set; the other four leagues are the training set.

- Training set, with fans: 44.8% home wins. Empty stadiums: 40.8%. Difference: +4.0 percentage points.
- A label-shuffle test gives p ≈ 0.002.
- On the held-out league (Ligue 1), the two-rate model scores −413.5 against −414.6 for the one-rate model.

## Files

- `app/App.tsx`, `app/football.css`, `app/football-results.json`: the website.
- `analyze.py`: the analysis that produces `football-results.json`.
- `SOURCES.md`: where the data comes from (openfootball, CC0).
- `AI-NOTES.md`: what I did and what the AI tool (Claude) did.
- `writeup/`: the earlier two-page PDF writeup and its figure.
- `slides/`: the presentation slides.
