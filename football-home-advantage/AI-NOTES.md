# AI notes

AI tool: Claude (Anthropic), in a Claude chat.

## What Yiqing (Elaine) did or decided
- Chose the question: do football teams win more often at home when fans are in the stadium? (16 Dec 2026)
- First chose a two-page PDF writeup; later the same day switched the third deliverable to a small React website.
- Chose the model: Bernoulli/binomial, home win probability θ1 with fans and θ2 in empty stadiums.
- Wrote her guess before any data was downloaded: "我有 70% 的把握，有球迷时主场胜率比空场时高，大约高 20 个百分点" (70% sure the home win rate is higher with fans, by about 20 percentage points).
- Chose to lock away one whole league as the test set, and told Claude when to open it ("打开吧", opened once at 19:42 UTC, 16 Dec 2026).
- For the website: chose a single scrolling page with a league selector, plus three interactive parts (visitor guesses first, a label-shuffle button, the test-set score comparison).
- Chose to sign the site "Yiqing Qu".
- Chose her own confidence for "How sure am I?": 70% sure that fans really raise the home win rate.
- Recorded the video in her own voice.

## What Claude did
- Read the starter bundle and AGENTS.md, and offered options for each big decision.
- Picked France (Ligue 1) as the locked league, and the date cutoffs: with fans = on or before 22 Feb 2020; empty = on or after 1 May 2020; matches in between dropped.
- Downloaded the openfootball data; recorded SHA-256 hashes of the locked French files before opening them.
- Wrote the Python analysis, including the test script, which was written before the test set was opened.
- Estimated θ1, θ2, 95% intervals, the shuffle simulation, and the test-set scores.
- Drew the figure and the thumbnail, drafted the writeup PDF and the video script, built the slides, and edited the recording.
- For the website (16 Dec 2026): downloaded the same data again and re-ran the analysis to write `app/football-results.json` (every number matched the writeup; the test set was not refitted or reopened, its stored result is only displayed). Wrote `app/App.tsx` and `app/football.css`, ran `node tools/check.mjs` (passes), and checked the page in a desktop and a phone-sized browser.
