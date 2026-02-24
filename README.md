# Golden Hive Prints (Pvt) Ltd — Website

Static site (HTML/CSS/JS) ready for GitHub Pages.

## Quick start (local)
Open `index.html` in a browser.

## Configure contact (optional)
Edit `js/config.js`:

- `whatsappNumber`: digits only, e.g. `263771234567`
- `phone`: recommended E.164, e.g. `+263771234567`
- `email`: e.g. `hello@example.com`

If you leave them empty, buttons stay disabled (no broken links).

## Deploy to GitHub Pages (automatic)
1. Create a GitHub repo.
2. Push these files to the `main` branch.
3. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. The workflow `.github/workflows/deploy.yml` deploys on every push.

## Replace gallery images
The gallery uses public Unsplash images. Swap them with your own in `index.html` for better local trust.
