# Neon Dash 3D

A small, browser-playable 3D endless runner made with HTML, CSS, JavaScript, and Three.js. No build step or install is required.

## Play

After GitHub Pages finishes its first deployment, play at:

**https://bartaulaaarab02.github.io/neon-dash-3d/**

The game is designed for desktop and mobile browsers. Use **← / →** or **A / D** to change lanes, **↑ / W / Space** to jump, and **↓ / S** to slide. On touch screens, use the on-screen controls. Dodge the barriers, jump hurdles, slide under gates, and collect energy orbs. Your best distance is saved in this browser.

## Run locally

Open `index.html` in a modern browser while connected to the internet (Three.js is loaded from jsDelivr), or serve the project with any static file server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish

The included `.github/workflows/pages.yml` deploys the site to GitHub Pages whenever changes are pushed to `main`. In the repository settings, make sure **Pages → Build and deployment → Source** is set to **GitHub Actions** if it is not selected automatically. The first deployment may take a minute or two.
