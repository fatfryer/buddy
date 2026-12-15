# buddy
Creating Interactive Buddy flash game in 3D


# Getting Started

It's really easy to spin up a local instance and see what's going on.

Just run these typical npm commands first

```
npm install 
npx vite
```

and you should have a spun up instance on a localhost port.

# Deploying to GitHub Pages

The site is built as static files with Vite and deployed to GitHub Pages by
`.github/workflows/deploy.yml` whenever changes are pushed to `main`. The
workflow can also be started manually from the repository's **Actions** tab.

To enable deployment, open **Settings → Pages** on GitHub and select
**GitHub Actions** as the build and deployment source. The workflow publishes
the generated `dist/` directory; it does not run the Express server.

The Vite config uses the repository name as the base path in GitHub Actions so
the site and its models, sounds, and textures work on a project Pages URL.

# TODO buddy-wise
- Make the arms anchor correct
- connect money system to the tweakpane
- connect collision system to the money system
- Add weapons
