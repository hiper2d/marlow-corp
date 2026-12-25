# Content (spoilers)

Handwritten. The server reads it; only the current picture and the text of its four descriptions
may reach a browser. `node content/check.mjs` checks the files.

- `pictures.json` - id to `alt`: what is honestly in the picture. Used on placeholders and for
  screen readers, so it has to be true even when the "right" description isn't.
- `sets/set01.json` - a set, in playing order. `right` lists what counts as correct. Several are allowed.
  `note` is for us.
- `returns.json` - pictures that come back changed. All four descriptions fit; `expected` is the one
  MARLOW wants. `echo` is keyed by a wrong pick from the first time: its text replaces the
  `expected` one. So the picture needs one edit, and the words still remember what this player said.

## How the words change

- **Set 1.** One right answer, three plainly wrong and a bit funny. Exactly one right answer is false:
  p01 says six and there are five. The easy excuse is that the sixth is holding the camera.
- **Set 2.** Still right answers. Two of them know something a photo can't show (p12, p14). One picture
  has two right answers (p18), so for the first time you choose instead of recognize.
- **Returns.** MARLOW is polite and pleased. It thinks it is doing what you asked. It never
  threatens; it reports. Short sentences, no spooky adjectives. If a line would work on a horror
  poster, cut it.
