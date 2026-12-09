# MSP Vocalist

A phone-first web app that helps vocalists in ministry train and practice.

**Open the app:** https://mastersymp.github.io/msp-vocalist/

## What's inside

- **Intervals** – hear and sing intervals.
- **Find the harmony** – sing a part over a melody and chord progression, including choir parts (S, A, T, Bar, B) in several styles.
- **Drone pad** – a sustained pad in all 12 keys.
- **Find my range** – check your range and see your likely voice type.
- **Lyrics** – words-only song library, plus your own songs saved on your phone.
- **Vocal remover** – lowers the lead vocal in a track (simple in-browser method for now).

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app (HTML, CSS and JavaScript in one file). |
| `songs.json` | The built-in lyrics library. Add or edit songs here. Only use songs you have the right to share (public-domain or licensed). |

### Adding a song to `songs.json`

Each song is one entry in the list. Copy an existing entry, change the title and words, and keep the commas between entries.

## Next steps

- **Better vocal remover:** reuse the AI stem splitter from [MSP Musician](https://mastersymp.github.io/msp-musician/stems/). Because both apps live on `mastersymp.github.io`, this app can load that worker and share its downloaded model. The model is licensed for non-commercial use only, so the app must show an agreement screen before first use.

## Hosting

Served with GitHub Pages from the `main` branch (root folder). No build step.
