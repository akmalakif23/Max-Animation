# Max Animation Engine

A reusable **2.5D animation and video-rendering project** created for the *Max Asks Why* content workflow.

The project combines a Three.js scene with a local Node.js preview server. Playwright automates Chromium to capture animation frames, and FFmpeg combines those frames into an MP4 video.

## Project Overview

The engine is designed to help build and render short, stylized animated scenes locally.

The current sample scene demonstrates:
- A stylized 3D airplane cabin environment.
- A custom cartoon character, Max, with layered facial and clothing details.
- Supporting passenger characters and scene props.
- Basic character movement, subtle idle motion, and camera movement.
- Frame-by-frame rendering for video export.

## Tech Stack

| Technology | Purpose |
| --- | --- |
| Node.js | Runs the local server and rendering scripts |
| Three.js (r160) | Creates and renders the 3D scene |
| Playwright | Automates Chromium and captures animation frames |
| Chromium | Runs the scene during automated rendering |
| FFmpeg | Encodes captured frames into MP4 video |

## Project Structure

```text
Max-Animation/
├── scripts/
│   ├── server.js
│   ├── render.js
│   └── render-cabin.js
├── src/
│   ├── index.html
│   ├── main.js
│   └── cabin-window-seat.html
├── package.json
├── package-lock.json
└── README.md
```

## Requirements

Install the following before running the project:

- Node.js and npm
- FFmpeg
- Chromium browser dependencies required by Playwright

## Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/akmalakif23/Max-Animation.git
cd Max-Animation
npm install
npx playwright install chromium
```

Make sure FFmpeg is installed and available from your terminal by running:

```bash
ffmpeg -version
```

## Run the Preview

Start the local preview server:

```bash
npm start
```

Then open:

```text
http://localhost:4173
```

Stop the server with `Ctrl + C`.

## Render a Video

Render the main sample scene:

```bash
npm run render
```

Render the cabin-window-seat scene:

```bash
npm run render:cabin
```

The scripts capture frames at 24 frames per second and use FFmpeg to create MP4 output. Generated videos and frame folders are saved in the `output/` directory.

## Run the Script Checks

```bash
npm test
```

This command checks the JavaScript syntax of the server and rendering scripts.

## Development Notes

- The rendering workflow runs locally on the development PC.
- GitHub is used to store the source code and track changes.
- Keep reusable scene, character, animation, and audio assets organized separately as the project grows.
- Do not commit secrets, `node_modules/`, generated video files, or temporary render frames.

---

**Project:** Max Animation Engine  
**Created for:** Max Asks Why  
**Developer:** [Akmal Akif](https://github.com/akmalakif23)
