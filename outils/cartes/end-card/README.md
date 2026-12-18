# End card

Requires Node.js 22.19+, FFmpeg/ffprobe, and HyperFrames' managed browser. Install dependencies with `npm install`.

Run with a page URL and an output name:

```sh
node render.mjs 'https://lab.laatigue.com/echecs.html' lab-echecs
```

This writes `lab-echecs-vertical.mp4` (1080×1920) and `lab-echecs-landscape.mp4` (1280×720) in the current directory. The QR SVG is generated from the supplied URL. After each render, the script extracts a frame from that MP4 at 1080, 720, 480, 390 and 300 px wide and decodes it; it fails unless every frame yields the supplied URL.
