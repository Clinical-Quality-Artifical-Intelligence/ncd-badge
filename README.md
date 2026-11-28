# Nursing Citizen Developer badge

A small static site for **badge.nursingcitizendevelopment.com**. Visitors enter their name, role, optional field of nursing and optional organisation, and the page makes a Nursing Citizen Developer badge they can download and share on LinkedIn, plus ready-to-edit LinkedIn post text.

Everything runs in the visitor's browser. There is no backend, no form submission, no cookies and no analytics. Nothing a visitor types is stored or sent anywhere. The only network requests are for the site's own CSS, JavaScript, fonts and logo. A Content Security Policy in `index.html` enforces this: scripts, styles, fonts and connections are limited to the site's own origin, and the form cannot be submitted anywhere (`form-action 'none'`).

The badge is a **self-declared community badge**. The page says clearly that it is not a qualification, accreditation or evidence of competence, and that it is not endorsed by the NMC, the NHS, or any employer or university. Visitors must tick a box confirming they understand this before they can download.

## What's in the folder

| Path | What it is |
|---|---|
| `index.html` | The whole site: badge maker, about, privacy and accessibility |
| `assets/badge.js` | Builds the badge as SVG, converts it to PNG with a canvas, writes the post text |
| `assets/badge.css` | Badge-site styles, layered on the main site's `site.css` |
| `assets/site.css` | Copy of the main site's stylesheet (brand colours, header, buttons, footer) |
| `assets/fonts/` | Self-hosted Montserrat (SIL Open Font Licence, `OFL.txt`) |
| `assets/ncd-mark.svg` | NCD mark from the brand kit, used in the badge and as the favicon |
| `assets/ncd-logo-reversed.png` | Header and footer logo |
| `assets/og-image.png` | Link preview image for social sharing (1200 × 627) |
| `CNAME` | Tells GitHub Pages to serve the site at badge.nursingcitizendevelopment.com |
| `robots.txt` | Allows search engines |

## Badge sizes

| Size | Pixels | Best for |
|---|---|---|
| Square post | 1080 × 1080 | LinkedIn and other feed posts |
| Landscape post | 1200 × 627 | LinkedIn link-style posts |
| Profile banner | 1584 × 396 | LinkedIn profile background. Content sits on the right because LinkedIn's profile photo covers the lower left. |

Each size downloads as PNG (for LinkedIn) or SVG (sharp vector copy with the fonts embedded, for print). Long names shrink to fit, wrap onto two lines on the square badge, and are shortened with an ellipsis only as a last resort.

## Run it locally

The badge needs to load its font and logo files, so open it through a local web server rather than double-clicking the file:

```powershell
python -m http.server 8742 --bind 127.0.0.1 --directory "$env:USERPROFILE\Downloads\NCD_Badge_Site"
```

Then visit http://127.0.0.1:8742/.

## Deploy to GitHub Pages

Do these steps only when the owner has agreed to publish.

1. **Create a repository** under the `Clinical-Quality-Artifical-Intelligence` organisation, for example `ncd-badge`. Public is needed for GitHub Pages on a free plan.
2. **Push this folder** to the `main` branch:
   ```powershell
   cd "$env:USERPROFILE\Downloads\NCD_Badge_Site"
   git init -b main
   git add .
   git commit -m "Nursing Citizen Developer badge site"
   git remote add origin https://github.com/Clinical-Quality-Artifical-Intelligence/ncd-badge.git
   git push -u origin main
   ```
3. **Turn on Pages:** in the repository, go to **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. **Custom domain:** on the same page, the custom domain should already read `badge.nursingcitizendevelopment.com` because of the `CNAME` file. If not, type it in and save.
5. **Add the DNS record at IONOS** (see below), wait for GitHub's DNS check to pass, then tick **Enforce HTTPS**. The certificate can take up to an hour to be issued.

### IONOS DNS record

In IONOS, go to **Domains & SSL**, choose `nursingcitizendevelopment.com`, open **DNS**, and add:

| Type | Host name | Points to | TTL |
|---|---|---|---|
| CNAME | `badge` | `clinical-quality-artifical-intelligence.github.io` | 1 hour (default) |

Notes:
- The target is the GitHub organisation's Pages host name, the same one the main site's records use. Leave off the repository name and any trailing path.
- Do not change the existing records for the main site (the apex `A` records and `www`).
- If IONOS refuses because a record for `badge` already exists (for example a default `A` or `AAAA` record), delete that one first.
- Check it has worked with `nslookup badge.nursingcitizendevelopment.com`: it should return the `github.io` name.
- Optional but recommended: in the GitHub organisation's **Settings > Pages**, verify the domain `nursingcitizendevelopment.com` so nobody else can claim its subdomains on GitHub Pages.

## Changing the wording

- Badge text (title, tagline, footer line) is at the top of `assets/badge.js` (`TITLE_A`, `TITLE_B`, `EYEBROW`, `TAGLINE`, `SITE`).
- The role list is `ROLES` in `assets/badge.js` and the matching `<select id="role">` in `index.html`. Keep both in step.
- LinkedIn post text is `buildPost()` in `assets/badge.js`.
- After changing the badge look, regenerate `assets/og-image.png` (a blank landscape badge) so link previews match.

## Accessibility

Built to WCAG 2.2 AA as far as we know: every field has a visible label, errors are announced and linked to their fields, focus moves to the first problem, status messages use a live region, the badge preview has descriptive alt text, and colours meet contrast ratios on both the page and the badge. The page respects "reduce motion".

## Contributions

This repository is maintained by Nursing Citizen Development CIC. Changes to `main` need the owner's approval (see `.github/CODEOWNERS`). To suggest a correction or idea, please use our [feedback form](https://forms.cloud.microsoft/e/yzyL2maEfT) or email info@nursingcitizendevelopment.com instead of opening a pull request. To report a security problem, see `SECURITY.md`.

## Licence and branding

© 2026 Nursing Citizen Development CIC, company no. 17324367. The Nursing Citizen Development name and logo are not licensed for other uses; people may share badges they make here on their own profiles. Montserrat is used under the SIL Open Font Licence.
