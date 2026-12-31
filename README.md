# MSP Vocalist

A free, phone-first web app that helps vocalists in ministry train and practice.

**Open the app:** https://mastersymp.github.io/msp-vocalist/

## What's inside

Tabs, in order:

- **Drone** – a sustained pad in all 12 keys, major or minor (opens first).
- **Pitch** – a live pitch meter: note lines, a dead-on indicator and a trail of the last few seconds.
- **Range** – a two-minute range test that finds your voice type; the result sets your voice everywhere.
- **Lyrics** – words-only song library, your own songs, set lists with a key per song (with a side panel of the whole set while performing), set lists built from pasted text, a text file, PDF or photo, title-only songs for anything not in the app, lyric import from PDF or photo, and song requests.
- **Train** – three exercises:
  - **Intervals**: name intervals by ear or sing them.
  - **Harmony**: sing a part over a melody and chords, by interval or as choir parts (S, A, T, Bar, B) in five styles.
  - **Numbers**: the number system (1 to 7 in any key): tap to hear notes and chords, name them by ear, or sing them.

Pitch, Range and Train can listen through the microphone (pitch detection runs on the device; nothing is recorded or sent). "Can't use my microphone" switches back to self-rating.

- **Audio Tools** – practise with real songs:
  - **Song**: change the key or speed of a song file, loop a section, or remove the vocal to make a backing track (and optionally keep the vocal on its own) with an AI model that runs on the device.
  - **Record**: sing harmony parts over a melody or backing track, one track per part, and save the mix as WAV.
  - **YouTube**: search or paste a link, then slow the video down and loop a section.
- **Guide** – the full manual: a how-to for every tab, what's new, install steps, feedback form and donation links. When a feature changes, update the Guide in `index.html` in the same pull request.

The **voice picker** at the top (Soprano to Bass, or "Not sure? (Range test)") sets the notes in every exercise. The **refresh arrows** get the newest version in one tap. **Report a problem** is at the bottom of every screen. The app carries a **Beta** label next to the logo and on the launch screen.

After an update, a **What's new** note pops up once. To announce a change, add an entry at the top of `CHANGES` in `index.html`.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app (HTML, CSS and JavaScript in one file). |
| `songs.json` | The built-in lyrics library. Only add songs you have the right to share (public domain, or with permission). |
| `sw.js` | Offline cache. Bump `VERSION` when you add files that should work offline. |
| `audio-worklet.js` | Key change and recording for Audio Tools. |
| `report-script.gs` | Google script that emails problem reports to MSP (setup below). |
| `manifest.webmanifest`, `icons/` | Install details, app icons and the share preview image (`icons/share.png`). |
| `brand/` | MSP Vocalist logo files. |

### Adding a song to `songs.json`

Each song is one entry in the list: `id`, `title`, `author`, `key`, `note` and `lyrics` (section names in square brackets, like `[Chorus]`). In the app, "Copy for library" on one of your own songs copies a ready-made entry.

## Shared with MSP Musician

Both apps live on `mastersymp.github.io`, so MSP Vocalist reuses files from [MSP Musician](https://github.com/mastersymp/msp-musician):

- **Vocal remover (Audio Tools → Song):** HTDemucs v4 (ONNX) worker from `/msp-musician/stems/`, sharing the one-time ~190 MB download (cache `msp-stems-engine-v1`). The model weights are for personal, non-commercial use only, so Vocalist shows its own agreement screen before first use and a reminder beside the button. Quality options like Musician: Separation Best/Faster (default Faster on phones, Best on computers) and Save as MP3 320/256/192/128 kbps or WAV (default 192 on phones, 256 on computers), remembered on the device. Output is named `<song file name> - Backing track.mp3`; "Vocal only" is off by default.
- **Lyric import and set list import:** pdf.js and Tesseract from `/msp-musician/lib/` and `/msp-musician/ocr/`.

The set list reader (the "build a set list from text, a file or a photo" block in `index.html`) is the same code in both apps. Change it in both.

If those files in MSP Musician move or change, update Vocalist too.

## Contact and support

Song requests and feedback open an email to MSP. Donation buttons (USD and JMD, via PayPal) are in the Guide tab; nothing in the app is locked behind giving.

## Hosting

Served with GitHub Pages from the `main` branch (root folder). No build step.

## Report a problem: Google script setup

Reports can go straight to MSP's inbox through a small Google Apps Script (`report-script.gs`). The script's web address is `RP_URL` in `index.html`. If that's empty, the app opens the singer's email app instead. To set up a new script:

1. Go to <https://script.google.com>, signed in to your Google account, and click **New project**.
2. Delete what's in the editor, paste in everything from `report-script.gs`, and type your email address between the quotes on the `SEND_TO` line. Click the save icon.
3. In the function menu at the top, pick **sendTestEmail** and click **Run**. Allow the permissions it asks for (if Google says the app isn't verified, click **Advanced**, then **Go to … (unsafe)**: it's your own script). Check your inbox for the test email.
4. Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Click **Deploy** and copy the **Web app URL** (ends in `/exec`).
5. In `index.html`, paste that URL between the quotes in `const RP_URL='';` (or send it to Claude to do it).

If you change the script later, use **Deploy → Manage deployments → Edit → Version: New version** so the URL stays the same.
