# Snowflower — VS Code Extension Design Document

## 1. Overview
**Snowflower** is a cozy, winter VS Code extension built in pure JavaScript (zero external npm dependencies) that brings falling custom SVG snowflakes across the VS Code editor alongside an interactive, cute pixel-art companion (Olaf-inspired Snowman or White Polar Bear) that roams randomly along the bottom of the screen.

## 2. Core Features
1. **Custom SVG Snowflakes Overlay**:
   - Injects a non-blocking (`pointer-events: none`, `z-index: 99999`) HTML/CSS/JS layer into VS Code's workbench (`workbench.html`) so snow falls continuously across the editor, sidebar, and terminal without interrupting typing or clicking.
   - Uses 3 distinct custom inline SVG snowflake designs (crisp geometric crystal, 6-pointed fern snowflake, and tiny sparkle star) rendered in crisp white and icy cyan (`#ffffff`, `#bae6fd`, `#e0f2fe`) with gentle horizontal sway and rotation.
2. **Roaming Pixel-Art Companions**:
   - Crisp pixel-art sprites rendered using CSS `box-shadow` pixel grids or crisp `image-rendering: pixelated` inline SVGs so no external image assets are required.
   - **Character 1: Cute Snowman ("Olaf" vibe)** — 3-tiered white pixel snowman with twig arms, coal buttons, carrot orange nose, and happy smile.
   - **Character 2: Cute White Polar Bear** — Round chubby white pixel bear with tiny ears, black button nose, rosy cheeks, and little stubby legs.
   - **Behavior**: Walks back and forth along the bottom edge of the VS Code window (above the status bar), flips horizontally when changing direction, occasionally pauses to look up at the falling snow or do a tiny happy hop, and lets snowflakes gently fall around/on them.
3. **Interactive Companion & Snow Picker (QuickPick Menu)**:
   - Command: `Snowflower: Choose Companion & Snow` (`snowflower.configure`)
   - Opens a VS Code QuickPick menu allowing the user to select:
     - Companion: `⛄ Snowman (Olaf)`, `🐻‍❄️ Polar Bear`, or `❄️ Snow Only (No Companion)`
     - Snow Intensity: `Gentle Flurries`, `Cozy Snowfall`, or `Winter Blizzard`
   - Saves preferences to `vscode.workspace.getConfiguration('snowflower')` and updates the injected script cleanly.
4. **Clean Enable / Disable Commands**:
   - `Snowflower: Start Snow & Companion` (`snowflower.start`) — Injects the Snowflower script safely between `<!-- SNOWFLOWER-START -->` and `<!-- SNOWFLOWER-END -->` markers in VS Code's `workbench.html` and prompts the user to reload/restart VS Code.
   - `Snowflower: Stop & Remove` (`snowflower.stop`) — Cleanly strips the markers and code from `workbench.html`.
   - Status Bar Item: A small `❄️ Snowflower` button in the bottom-right status bar for 1-click access to the QuickPick menu.

## 3. Technical Architecture & File Structure
```text
snowflower/
├── package.json        # Extension manifest, commands, settings schema, activationEvents
├── extension.js        # Core VS Code extension logic, workbench.html injector, QuickPick UI, StatusBar
├── renderer.js         # Self-contained browser-side JS/CSS/SVG template string injected into workbench.html
├── DESIGN.md           # This design document
└── README.md           # Marketplace-ready documentation with setup instructions
```

## 4. Technical Constraints & Edge Cases
- **Workbench Path Resolution**: Dynamically locate `workbench.html` relative to `path.dirname(require.main.filename)` checking both `vs/code/electron-sandbox/workbench/workbench.html` and `vs/code/electron-browser/workbench/workbench.html` so it works across all VS Code versions.
- **Permission Handling**: Wrap `fs.writeFileSync` in `try/catch` and show a clear message instructing the user to run VS Code as Administrator (`sudo` on macOS/Linux) once if `EACCES`/`EPERM` occurs.
- **Zero Dependencies**: Use only built-in Node.js modules (`fs`, `path`) and the `vscode` API so `vsce package` bundles instantly without `node_modules` bloat.
- **Marketplace Readiness**: Include a clean `README.md` (no default Yo boilerplate), proper `publisher` placeholder, `MIT` license, `categories: ["Other"]`, and `engines.vscode: "^1.80.0"`.
