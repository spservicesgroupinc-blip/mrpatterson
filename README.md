# The Family Lawyer

A standalone landing page for *Engineered Dissolution*. The visual design uses seven interactive cards and the four stages of the original brief.

## Open the page

Extract the ZIP and open `index.html` in a recent browser. Keep `assets/briefing.mp4` beside it in the assets folder. The site embeds the scene, fonts, static fallback and original JPEG. Only the historical reference links require internet access.

- Choose **Watch video** to start the supplied 6-minute briefing with sound. The video player includes a seek bar, mute, fullscreen and a minimize button so you can keep watching while reading the diagram.
- Use **F** for fullscreen, **K** to play or pause, **M** to mute or unmute and the arrow keys to skip 10 seconds while the player has focus. **Esc** exits fullscreen or closes the player. Phones may use the native fullscreen player and hardware volume controls.

- Move the pointer over a card to lift it. Drag horizontally across the scene to rotate it. The view returns to its starting angle on release.
- Select a card or choose **Play guided tour** to open the reading panel. Use the arrow keys to move between topics, **Layer spacing** to spread the stack and **Esc** to close. The tour runs silently.
- **Ryan’s Blog** opens the illustrated essay in a reading window. Append `#ryans-blog` to the site address to open the full reading page. On phones the reader fills the screen. Use **Sections** to jump to a heading.
- **Original brief** in the footer opens the supplied graphic with zoom and download controls.
- **Explore the flow** opens the flat, keyboard-accessible diagram. The same topics remain available when WebGL is unavailable.
- The pause control stops automatic scene motion. The page respects the operating system’s reduced-motion setting.

## Edit and build

Use a recent Node.js release with npm. Run these commands in the extracted project directory.

```sh
npm ci
npm start
```

Open [the local preview](http://127.0.0.1:4176/) and refresh after an edit. Set the `PORT` environment variable to choose a different local port. Press Ctrl+C to stop the preview.

Run `npm run build` to generate the web version. Publish the contents of `dist/`, including `index.html` and `assets/briefing.mp4`. A host with HTTP byte-range support allows visitors to seek without downloading the entire video. The movie loads only after the visitor selects **Watch video**.

Run `npm run standalone` to also generate `The-Family-Lawyer.html` for offline viewing. This larger portable file includes the original video and needs no companion files.

| File | Purpose |
| --- | --- |
| `src/ryan.md`, `src/blog.js`, `src/blog.css` | Essay, reading window and layout. The two inline illustrations follow the blender and spreadsheet paragraphs. |
| `src/content.js` | Topic text, historical links, figures and connections |
| `src/scene.js` | Three.js geometry, materials, layout, movement and input |
| `src/art.js` | Programmatically drawn card textures, shadows and printed panel details |
| `src/reader.js`, `src/wave.js` | Accessible interactive diagram, water animation and article navigation |
| `src/film.js`, `src/film.css` | Video, fullscreen, compact player and controls |
| `assets/briefing.mp4` | Original H.264 and AAC video, unchanged |
| `src/main.js` | Guided tour, menus, dialogs, static fallback and zoom controls |
| `src/index.html`, `src/site.css` | Page layout, typography and responsive styles |
| `assets/engineered-dissolution.jpg` | Original graphic as supplied |
| `assets/diagram.webp` | Transparent still from the WebGL scene for fallback display |

If you change the 3D layout or labels, update the fallback still and the matching clickable bounds in `usePoster()` in `src/main.js`.

## Deploy to Vercel

The repository includes `vercel.json`, so importing it into Vercel needs no manual build settings:

- **Framework Preset:** Other
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

No environment variables are required. The build copies `assets/briefing.mp4` into `dist/assets/`, and Vercel serves it with HTTP byte-range support so seeking works. `assets/briefing.mp4` must remain a regular Git blob (not Git LFS) for the build to find it.

## Editorial notes

The page attributes the estimates and proposed relationships to the supplied diagram. The reading view summarizes the argument. The **About** panel provides links to court and legislative records for the historical context. The figures do not have independent data verification.

The build embeds the Three.js MIT license and the DM Sans and IBM Plex Mono open font licenses.
