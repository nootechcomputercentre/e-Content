# English Computer Learning — HTML5 edition

A static, responsive learning site generated from the supplied English course XML files.

## Run locally

Open `index.html` in a modern browser. If your browser restricts local JSON loading, run a local static server (for example, VS Code Live Server).

## Publish on GitHub Pages

1. Upload the complete contents of this folder to the repository root (keep `index.html`, `assets/`, and `data/` together).
2. In GitHub, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
4. Open the published URL.

## Scope and limitations

- Chapter text and quiz questions are generated from the supplied XML files.
- Existing non-Flash images are retained under `legacy-assets/`.
- Legacy SWF activities are identified in lessons but are not playable or converted. Recreating their interactivity requires reviewing each activity and implementing it in HTML5.
- This is a static website; no backend or student account is required.

## Test checklist

- Open all 8 chapters.
- Submit each chapter quiz and verify score feedback.
- Check the site on mobile and desktop.
- Confirm GitHub Pages paths are case-sensitive and the full folder structure was uploaded.
