<p align="center">
  <a href="https://badge.nursingcitizendevelopment.com"><img src=".github/hero.png" alt="Make your Nursing Citizen Developer badge. Free, made in your browser, ready for LinkedIn. Two example badges are shown." width="100%"></a>
</p>

<p align="center">
  <a href="https://badge.nursingcitizendevelopment.com"><img alt="Make your badge" src="https://img.shields.io/badge/Make_your_badge-badge.nursingcitizendevelopment.com-01E4CD?style=for-the-badge&labelColor=011B32"></a>
</p>

<p align="center">
  <img alt="No cookies or analytics" src="https://img.shields.io/badge/cookies-none-00796B?style=flat-square&labelColor=011B32">
  <img alt="Runs in your browser, no data sent" src="https://img.shields.io/badge/your_data-stays_in_your_browser-00796B?style=flat-square&labelColor=011B32">
  <img alt="WCAG 2.2 AA" src="https://img.shields.io/badge/accessibility-WCAG_2.2_AA-0068A8?style=flat-square&labelColor=011B32">
  <img alt="Hosted on GitHub Pages" src="https://img.shields.io/badge/hosted_on-GitHub_Pages-0068A8?style=flat-square&labelColor=011B32">
  <img alt="No build step" src="https://img.shields.io/badge/build_step-none-0068A8?style=flat-square&labelColor=011B32">
</p>

> **A nurse citizen developer** understands the technology in their practice well enough to **question it, use it safely and help build it.**

This free tool from [Nursing Citizen Development CIC](https://nursingcitizendevelopment.com) lets nurses, nursing associates, students and support workers make a badge that celebrates that, and share it on LinkedIn.

It started with a thank-you: a mentee told us they now use AI regularly in their work and to build tools that support it. That is what a nursing citizen developer looks like.

## How it works

| 1. Add your details | 2. Pick a size | 3. Share it |
|---|---|---|
| Name and role, plus field of nursing and organisation if you want them | Square post, landscape post or LinkedIn profile banner | Download a PNG or SVG and copy the ready-made LinkedIn post |

<p align="center">
  <img src=".github/site-screenshot.jpg" alt="The badge maker page: a form on the left and a live badge preview on the right." width="88%">
</p>

## Three sizes

<table>
  <tr>
    <td width="40%" valign="top"><img src=".github/example-square.png" alt="Example square badge for Sam Okoro RN, Registered Nurse, Mental Health."><br><sub><b>Square post</b> · 1080 × 1080</sub></td>
    <td width="60%" valign="top"><img src=".github/example-landscape.png" alt="Example landscape badge for Sam Okoro RN."><br><sub><b>Landscape post</b> · 1200 × 627</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src=".github/example-banner.png" alt="Example LinkedIn profile banner for Sam Okoro RN, with the content on the right."><br><sub><b>Profile banner</b> · 1584 × 396. Content sits on the right because LinkedIn's profile photo covers the lower left.</sub></td>
  </tr>
</table>

<sub>Examples use a made-up name and organisation.</sub>

Long names shrink to fit, wrap onto two lines on the square badge, and are shortened only as a last resort. The SVG download embeds the fonts so it prints sharply anywhere.

## Private by design

- **Nothing leaves your device.** The badge and post text are made by JavaScript in your browser. There is no backend, no database and no form submission.
- **No cookies, analytics or tracking**, and no third-party fonts or scripts.
- **Locked down with a Content Security Policy:** scripts, styles, fonts and connections are limited to the site itself, and the form cannot be submitted anywhere (`form-action 'none'`).

## Not a qualification

This is a **self-declared community badge**. Nobody checks or awards it. It is not a qualification, credential, accreditation or evidence of competence, and it is not endorsed by the Nursing and Midwifery Council, the NHS, or any employer or university. Visitors tick a box confirming they understand this before they can download, and the badge itself says "Self-declared community badge".

## Accessibility

Built to WCAG 2.2 AA as far as we know: visible labels on every field, errors announced and linked to their fields, focus moved to the first problem, live-region status messages, descriptive alt text on the preview, colour contrast checked on the page and the badge, full keyboard use, and respect for "reduce motion".

## How it's built

Plain HTML, CSS and JavaScript. No frameworks, no build step.

| Path | What it is |
|---|---|
| `index.html` | The whole site: badge maker, about, privacy and accessibility |
| `assets/badge.js` | Builds the badge as SVG, converts it to PNG with a canvas, writes the post text |
| `assets/badge.css` | Badge-site styles, layered on the main site's `site.css` |
| `assets/site.css` | Copy of the main NCD site's stylesheet (brand colours, header, buttons, footer) |
| `assets/tokens.css` | Shared design tokens (Material Design 3 sizes and spacing). Generated, so don't edit it. When any stylesheet changes, raise the `?v=` number on its link in `index.html` |
| `assets/fonts/` | Self-hosted Schibsted Grotesk for the page and Montserrat for the badge artwork (both SIL Open Font Licence) |
| `assets/ncd-mark.svg` | NCD mark, used in the badge and as the favicon |
| `assets/og-image.png` | Link preview image (1200 × 627) |
| `CNAME` | Custom domain for GitHub Pages |

### Run it locally

The page loads its font and logo files, so use a local web server rather than opening the file directly:

```powershell
python -m http.server 8742 --bind 127.0.0.1
```

Then visit http://127.0.0.1:8742/.

### Changing the wording

- Badge text: `TITLE_A`, `TITLE_B`, `EYEBROW`, `TAGLINE` and `SITE` at the top of `assets/badge.js`.
- Roles: `ROLES` in `assets/badge.js` and the matching `<select id="role">` in `index.html`. Keep both in step.
- LinkedIn post: `buildPost()` in `assets/badge.js`.
- If the badge look changes, regenerate `assets/og-image.png` (a blank landscape badge) and the images in `.github/`.

### Hosting

Served by GitHub Pages from the `main` branch (root folder). DNS is at IONOS: a `CNAME` record for `badge` points to `clinical-quality-artifical-intelligence.github.io`, the same target as `www` and `handbook`.

## Contributions

This repository is maintained by Nursing Citizen Development CIC. Changes to `main` need the owner's approval (see `.github/CODEOWNERS`). To suggest a correction or idea, please use our [feedback form](https://forms.cloud.microsoft/e/yzyL2maEfT) or email info@nursingcitizendevelopment.com instead of opening a pull request. To report a security problem, see [`SECURITY.md`](SECURITY.md).

## Licence and branding

© 2026 Nursing Citizen Development CIC, registered in England and Wales, company no. 17324367. The Nursing Citizen Development name and logo are not licensed for other uses; people may share badges they make here on their own profiles. Montserrat is used under the SIL Open Font Licence. Educational community resource only: not clinical guidance.

<p align="center">
  <b><a href="https://nursingcitizendevelopment.com">nursingcitizendevelopment.com</a></b> · Nurses shaping safe AI
</p>
