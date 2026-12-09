# MSP Vocalist

A phone-first web app that helps vocalists in ministry train and practice.

**Open the app:** https://mastersymp.github.io/msp-vocalist/

## What's inside

- **Drone pad** – a sustained pad in all 12 keys (opens first).
- **Intervals** – hear and sing intervals.
- **Find the harmony** – sing a part over a melody and chord progression, including choir parts (S, A, T, Bar, B) in several styles.
- **Find my range** – check your range and see your likely voice type; the result sets your voice everywhere.
- **Voice picker** – choose Soprano, Mezzo-soprano, Alto, Tenor, Baritone or Bass at the top; all exercises use it.
- **Lyrics** – words-only song library, your own songs, set lists with a key per song, and lyric import from PDF or photo.
- **Vocal remover** – makes a clean backing track (and optionally the vocal on its own) with an AI model that runs on the device. Save the result as an MP3.

- **Guide** – a friendly how-to for every tab, in its own tab (new users are offered it on first open).

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app (HTML, CSS and JavaScript in one file). |
| `songs.json` | The built-in lyrics library. Add or edit songs here. Only use songs you have the right to share (public-domain or licensed). |

### Adding a song to `songs.json`

Each song is one entry in the list. Copy an existing entry, change the title and words, and keep the commas between entries.

## Vocal remover engine

The remover reuses the stem splitter from [MSP Musician](https://github.com/mastersymp/msp-musician): HTDemucs v4 (ONNX) in a Web Worker, loaded from `/msp-musician/stems/`. Because both apps are on `mastersymp.github.io`, they share the worker, the one-time ~190 MB download (cache `msp-stems-engine-v1`) and the agreement (`msp-stems-ok`). The model weights are for personal, non-commercial use only, so the app shows an agreement screen before first use. If the splitter files in MSP Musician move or change their API, update the remover here too.

## Install and offline

The app is an installable web app (`manifest.webmanifest`, icons in `icons/`). `sw.js` saves the app, `songs.json` and fonts for offline use; the page and `songs.json` are fetched fresh when online. Bump `VERSION` in `sw.js` when you add new files that should be saved offline. The Guide tab explains how to install on iPhone, Android and computers.

## Hosting

Served with GitHub Pages from the `main` branch (root folder). No build step.
