# New Year Surprise Website

Interactive 8-screen New Year countdown, love letter, photo memories, wishes, and persistent music player — built for both PC and phone.

## Quick Customization (2 Steps)

1. **Edit texts & target date**: Open `config.js` and edit `countdown`, `letter`, `moments`, `moreMemories`, `wishes`, `song`, and `music`.
2. **Add your photos**: Upload your 12 photos into `photos/` (see `photos/README.md`) and update the `.svg` paths in `config.js` to `.jpg` or `.png`.

## Music

- Plays **Coming Up Roses — Harry Styles** starting at `2:22` (`startSeconds: 142`, leading into the YouTube Most Replayed #1 peak) across all 8 screens without interruption.
- To change the start time, song, or switch to a local MP3 (`audio/song.mp3`), edit `music` in `config.js`.
