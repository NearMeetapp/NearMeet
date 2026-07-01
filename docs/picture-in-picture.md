# Picture-in-Picture

## Hook

`usePictureInPicture(videoRef?)` — enter, exit, toggle PiP on a `<video>` element.

Falls back to `document.querySelector("video")` if no ref provided.

## Store

`pip.store.ts` — `isActive`, `isSupported`, `error`.

## UI

- `PictureInPictureButton` in meeting footer
- Tooltip when unsupported

## Browser support

- `isPictureInPictureSupported()` checks `document.pictureInPictureEnabled`
- Safari: limited support (warning in `BrowserSupportWarning`)
- Listens to `leavepictureinpicture` to sync state

## Notifications

Toast on enter via `notify.info`. Errors use `notify.error` / warning when API unavailable.

## Fullscreen

Related: `useFullscreen()` + `FullscreenButton` — F key, `fullscreenchange` listener, synced to `meeting-room.store.fullscreen`.
