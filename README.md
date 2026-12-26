# Max Animation Engine

Reusable local production engine for **Max Asks Why**.

## Stack
- Node.js
- Three.js r160
- Playwright + Chromium
- FFmpeg

## Setup
```bash
npm install
npx playwright install chromium
```

## Run the preview server
```bash
npm start
``
Open http://localhost:4173

## Render a short test
```bash
npm run render
``
The test render is saved to `output/max-engine-test.mp4`.

Rendering runs locally on your PC. ChatGPT helps author and revise the source code; GitHub stores version history. No OpenAI API key is required for this workflow.

## Project rules
- Keep reusable character, animation, scene, and audio assets in separate folders.
- Never commit secrets, `node_modules/`, or rendered output.
- Test short scenes before producing a full episode.
