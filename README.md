# WarhammerTV: Best Quality

A small extension for Brave (and other Chromium browsers) that keeps videos on
warhammertv.com at the highest resolution available.

## Why?

The site's player drops to the lowest quality after a single slow video segment,
even on a fast connection.

## What it does

- disables every quality level below the best available resolution
- buffers up to 5 minutes ahead instead of 30–60 seconds, capped at about 110 MB
- prevents a player bug that can throw away the whole buffer at section
  transitions, often near the end of a video

If the server stalls for longer than the buffer lasts, the video pauses briefly
instead of continuing in low quality.

## Installation

1. Download this repository (Code → Download ZIP) and extract it
2. Open `brave://extensions` and enable developer mode
3. Click "Load unpacked" and select the extracted folder
4. Reload WarhammerTV with F5

The console (F12) then shows, for example,
`[WarhammerTV Quality] locked to 1080p`.

The cause of the buffer bug was first described by
[Foundry Computing](https://foundrylog.blogspot.com/2026/12/warhammer-tv-for-windows-and-case-of.html).

Unofficial project, not affiliated with Games Workshop.
