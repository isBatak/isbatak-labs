# @isbatak/zag-video-transcript

## 0.2.0

### Minor Changes

- 3116517: The machines are built on Zag `2.0.0-next.9`. Update your `@zag-js/*` adapter to the same version, so the
  page has one copy of Zag. `@zag-js/preact` now needs Preact 11, which no longer adds `px` to numbers in `style`: write
  `height: "150px"` instead of `height: 150`.

## 0.1.0

### Minor Changes

- f8ed651: Add a video transcript machine and its Panda slot recipe. It highlights the cue at the playback position and
  scrolls it into view, stops following when the reader scrolls and resumes from a follow trigger, and calls `onSeek`
  when a cue is picked. Link it to `@isbatak/zag-video-player` in your framework layer.
