# End card

Requires Node.js 22.19+, FFmpeg/ffprobe, and HyperFrames' managed browser. Install dependencies with `npm install`.

Run with a page URL and an output name:

```sh
node render.mjs 'https://lab.laatigue.com/echecs.html' lab-echecs
```

This writes `lab-echecs-vertical.mp4` (1080×1920) and `lab-echecs-landscape.mp4` (1280×720) in the current directory. The QR SVG is generated from the supplied URL. After each render, the script extracts a frame from that MP4 at 1080, 720, 480, 390 and 300 px wide and decodes it; it fails unless every frame yields the supplied URL.

## Look (fixed)

Cream card, dark ink, red rule: background `#F3EFE6`, ink `#0F172A`, accent `#DC2626`, QR plate `#FFFFFF`. The signature « le LaboTG » is part of the vertical template; the lower third stays empty because the YouTube Shorts interface covers it.

Per film, three things change, all in `templates/` (the URL given to the script becomes the QR):

- `.title` — the film's title, e.g. `0,999… = 1`.
- `.cta` — the page address without `https://`, e.g. `lab.laatigue.com/sciences/lecons`.
- nothing else moves: the rule, the title, the QR plate and the lines keep their positions.
