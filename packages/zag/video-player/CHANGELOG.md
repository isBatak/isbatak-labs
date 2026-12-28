# @isbatak/zag-video-player

## 0.2.0

### Minor Changes

- 3116517: The machines are built on Zag `2.0.0-next.9`. Update your `@zag-js/*` adapter to the same version, so the
  page has one copy of Zag. `@zag-js/preact` now needs Preact 11, which no longer adds `px` to numbers in `style`: write
  `height: "150px"` instead of `height: 150`.

## 0.1.0

### Minor Changes

- ce33b36: Add a video player machine and its Panda slot recipe. It drives the native `<video>` element: play, seek,
  volume, mute, loop, picture in picture and fullscreen, with seek and volume sliders built from track, range, thumb and
  input parts (pointer dragging and keyboard steps), a seek preview with a thumbnail, keyboard shortcuts, and `variant`
  and `size` recipe variants.
