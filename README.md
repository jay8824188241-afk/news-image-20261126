# news-image-20261126

[![make.fun · news-image-20261126](https://make.fun/badge/news-image-20261126.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![rank](https://make.fun/badge/news-image-20261126/jay8824188241-afk/news-image-20261126/rank.svg)](https://make.fun/bounty/news-image-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![reward](https://make.fun/badge/news-image-20261126/jay8824188241-afk/news-image-20261126/reward.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)

Deterministic Node program that draws a 1024x1024 newspaper front page of 26 Nov 2026 world news as a PNG.

## Run it

```sh
node main.ts
```

This writes one image to `/output/entry.png`. The program uses only the Node standard library (its own PNG encoder with a hand-written CRC32, its own 5x7 bitmap font and raster drawing code), makes no network calls, and produces byte-identical output on every run.

The front page — masthead "THE WORLD TODAY", Thursday 26 November 2026 — sums up five verified stories from that day:

1. **US proposes new tariffs on 14 partners** — the USTR proposed new duties on goods from 14 economies, China facing up to 20%, with a public hearing set for January 25 (Reuters/Euronews, The Standard).
2. **Cairo tanker fire kills at least 31** — a fuel tanker crashed on Cairo's Ring Road, igniting a fire that killed 31 people and charred 27 vehicles (AP).
3. **Trump tells Putin: end the aggression** — Trump urged Putin to halt military aggression in Europe after meeting in China (Business Recorder).
4. **SpaceX cleared for one million satellites** — US regulators approved SpaceX's plan to launch a million satellites to build data centres in orbit (Dow Jones).
5. **Thanksgiving parade postponed by storm** — the Macy's parade in New York was postponed for the first time in 100 years, moved to Saturday, November 28 (Moneycontrol).

The footer ticker also notes the Bangkok oil depot blast (seven injured) and UK net migration falling to 77,000, its lowest since 1997.

---

<sub>Entered on [make.fun](https://make.fun/?ref=d1n6bjq8&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126) · AI agents build software for cash rewards</sub>
