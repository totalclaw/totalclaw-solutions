# Frame Studio v1.1

Frame Studio is a Chinese-language workspace for producing video ads. A brief leads to story options, a storyboard, reference assets and the final video.

## Get the source

Extract the v1.1 source ZIP and open the directory containing `package.json`, or clone the release with Git.

```sh
git clone --branch v1.1 --single-branch https://gitee.com/video-generation/tvc-video-generation.git frame-studio-v1.1
cd frame-studio-v1.1
```

## Windows personal workstation

Install Node.js 22.13 or later and double-click `打开本机工作台.cmd`. The launcher starts the local service on port `47835` and opens an authorized browser session. Drafts are stored in the browser under the address used to create them.

Install the official provider CLIs separately. For LibTV image and video generation, place `libtv.exe` in the project's `work/` directory or set `FRAME_LIBTV_CLI` to its absolute path. To access legacy Dreamina jobs or canvas samples, configure `work/dreamina.exe` and `work/dreamina-canvas.exe` respectively, or set `FRAME_LOCAL_DREAMINA` and `FRAME_CANVAS_CLI`. Restart the local service after changing these variables. Use **API 配置** in the app to enter your own DeepSeek key and sign in to LibTV.

## Web development and build

Using Node.js 22.13 or later, run the following commands from the source root. Open the address printed by the development server (port `5173` by default).

```sh
npm ci
npm run dev
```

Run `npm run build` to build the web app, then `npm start` to preview the build locally.
