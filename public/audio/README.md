# Custom Audio Tracks

Place your own `.mp3` files in this folder (git-ignored by default so copyrighted songs are not accidentally pushed to public repositories), then register them in `src/config.js`:

```js
customAudioTracks: [
  {
    id: 'my-song',
    title: 'Song Title',
    subtitle: 'Artist',
    type: 'audio',
    src: './audio/my-song.mp3',
  },
],
```

Without any custom MP3 files, the app gracefully runs on its 5 built-in zero-dependency Web Audio crystal music boxes.
