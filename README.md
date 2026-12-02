# Arman's Gaming Studio

A responsive, single-page gaming studio website built with semantic HTML, CSS, and vanilla JavaScript. It is a plain static website: no Node.js packages, framework, or build step is required.

## Netlify deployment

This repository is prepared for Git-based deployment on Netlify.

1. In Netlify, choose **Add new project → Import an existing project** and connect the GitHub repository `Arman-352/armans-gaming-studio`.
2. Choose the production branch: `main`.
3. Use these build settings (also defined in `netlify.toml`):
   - Base directory: leave empty (repository root)
   - Build command: leave empty
   - Publish directory: `.`
   - Functions directory: leave at the default; this site has no functions
   - Environment variables: none required
4. Deploy the site. Every new push to `main` will trigger a new production deploy.

## Netlify contact form

The contact form uses Netlify Forms markup, so it does not need a third-party form service or custom backend.

1. After connecting the site, open the **Forms** area in the Netlify site dashboard.
2. Enable **form detection**.
3. Trigger a new deploy (a push to `main` is sufficient).
4. After the deploy has been scanned, check the **Forms** area for the `contact` form. Submissions are stored there.
5. Configure an email notification in Netlify if you want new submissions forwarded to an inbox.

The form redirects successful submissions to `/success.html`. It includes a hidden honeypot field for basic spam filtering.

## Project structure

- `index.html` — website homepage
- `assets/css/styles.css` — responsive styling
- `assets/js/main.js` — mobile navigation, project filters, and current-section navigation
- `assets/images/` — brand mark, favicon, and social-preview artwork
- `netlify.toml` — Netlify build/publish configuration
- `_headers` — baseline security response headers
- `success.html` — successful contact-form submission page
- `404.html` — not-found page

## SEO setup after the first Netlify deploy

The final Netlify subdomain or custom domain is not known yet. For that reason, no incorrect GitHub Pages canonical URL, Open Graph URL, or sitemap URL is hard-coded.

Once Netlify gives the site its final public URL (or a custom domain is connected), update these absolute URLs in `index.html`:
- canonical URL
- Open Graph URL and social preview image URL
- Twitter social preview image URL
- Organization structured-data URL and logo URL

Then add a matching `sitemap.xml` and a Sitemap line to `robots.txt`, and submit the sitemap in Google Search Console. Do not submit a sitemap while it still points to an old or placeholder domain.

## Local preview

Open `index.html` in a modern browser, or serve the repository root with any static web server.

## Important content note

The three project cards are clearly labeled as placeholder project categories. Replace them with confirmed game titles, original screenshots, accurate descriptions, and current development status before promoting them as released games.

SEO metadata and clean markup help search engines understand the site, but they do not guarantee rankings. Search visibility also depends on useful original content, performance, indexing, backlinks, and ongoing Search Console improvements.
