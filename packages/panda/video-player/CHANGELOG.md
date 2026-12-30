# @isbatak/panda-video-player

## 0.1.2

### Patch Changes

- e763e6e: Recipes use Panda conditions such as `_hidden`, `_selected` and `_icon` instead of raw selectors, so their
  states also match the other attributes those conditions cover, like `data-hidden`.

## 0.1.1

### Patch Changes

- Updated dependencies [3116517]
  - @isbatak/zag-video-player@0.2.0

## 0.1.0

### Minor Changes

- ce33b36: Add a video player machine and its Panda slot recipe. It drives the native `<video>` element: play, seek,
  volume, mute, loop, picture in picture and fullscreen, with seek and volume sliders built from track, range, thumb and
  input parts (pointer dragging and keyboard steps), a seek preview with a thumbnail, keyboard shortcuts, and `variant`
  and `size` recipe variants.

### Patch Changes

- Updated dependencies [ce33b36]
  - @isbatak/zag-video-player@0.1.0
