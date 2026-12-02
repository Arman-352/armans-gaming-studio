# Arman's Gaming Studio

A responsive, static gaming-studio website built with semantic HTML, CSS and vanilla JavaScript.

## Netlify deployment

This repository is configured for automatic deployment on Netlify.

- Repository: \`Arman-352/armans-gaming-studio\`
- Production branch: \`main\`
- Base directory: repository root (leave empty)
- Build command: leave empty
- Publish directory: \`.\`
- Functions directory: none
- Environment variables: none required

The \`netlify.toml\` file includes the publish directory. New commits pushed to \`main\` trigger a deploy.

## Netlify contact form

The homepage contact form uses Netlify Forms markup and posts to \`/success.html\`.

After connecting the repository:
1. Open the site dashboard in Netlify.
2. Go to Forms and enable form detection.
3. Trigger a fresh deploy if needed.
4. Confirm that the \`contact\` form appears in the Forms area.
5. Configure an email notification in Netlify if submissions should also arrive in an inbox.

## Files

- \`index.html\` — homepage and page metadata
- \`assets/css/styles.css\` — desktop, tablet and mobile layouts
- \`assets/js/main.js\` — mobile navigation and active section state
- \`assets/images/brand-mark.svg\` — studio brand mark
- \`assets/images/favicon.svg\` — browser icon
- \`assets/images/social-preview.svg\` — social sharing preview
- \`netlify.toml\` — Netlify configuration
- \`_headers\` — baseline security headers
- \`robots.txt\` and \`sitemap.xml\` — crawl guidance
- \`success.html\` and \`404.html\` — system pages

## Content notes

The projects section currently presents Hill Hunters and Velocity Racing as works in progress. Update their descriptions and project status as development changes. The artwork is original SVG illustration embedded in the site, so it does not depend on third-party image services.

SEO metadata helps search engines understand the website but does not guarantee rankings. Keep project information accurate and add real screenshots, updates and dedicated game pages as projects mature.
