# @isbatak/panda-video-transcript

## 0.1.2

### Patch Changes

- e763e6e: Recipes use Panda conditions such as `_hidden`, `_selected` and `_icon` instead of raw selectors, so their
  states also match the other attributes those conditions cover, like `data-hidden`.

## 0.1.1

### Patch Changes

- Updated dependencies [3116517]
  - @isbatak/zag-video-transcript@0.2.0

## 0.1.0

### Minor Changes

- f8ed651: Add a video transcript machine and its Panda slot recipe. It highlights the cue at the playback position and
  scrolls it into view, stops following when the reader scrolls and resumes from a follow trigger, and calls `onSeek`
  when a cue is picked. Link it to `@isbatak/zag-video-player` in your framework layer.

### Patch Changes

- Updated dependencies [f8ed651]
  - @isbatak/zag-video-transcript@0.1.0
