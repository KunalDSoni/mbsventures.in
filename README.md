# MBS Ventures website

Static Next.js site for MBS Ventures, deployed to GitHub Pages by `.github/workflows/deploy.yml` on pushes to `main`.

## Develop

```bash
npm install
npm run dev
```

## Check

```bash
npm run lint
npm run build
npx playwright test
```

## Configuration (build-time environment / GitHub repository variables)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CONTACT_EMAIL` (`vars.CONTACT_EMAIL`) | Email shown on the contact page and footer (form enquiries go to `site.contact.inbox` in `src/lib/site.ts`) |
| `NEXT_PUBLIC_CONTACT_PHONE` (`vars.CONTACT_PHONE`) | Phone number shown on the contact page and footer |
| `NEXT_PUBLIC_CONTACT_ADDRESS` (`vars.CONTACT_ADDRESS`) | Postal address shown on the contact page and footer |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Optional. Overrides the Web3Forms access key in `src/lib/site.ts`. The contact form posts to Web3Forms (`api.web3forms.com/submit`), which emails each enquiry to hemendra@mbsindia.net, the inbox the key is registered to. With no key, or if sending fails or takes over 15 seconds, the form offers an "Email us instead" link. |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL |
| `NEXT_PUBLIC_BASE_PATH` | Path prefix when served from a sub-path |

Content lives in `src/lib/data.ts` (companies and figures), `src/lib/founders.ts` and `src/lib/site.ts`.

## O Ring India proposal

A standalone, unlinked page at `/oring-india-proposal/`. The published files (page, images, proposal and LOI PDFs) live in `public/oring-india-proposal/`; edit them there. The tools that build its PDFs live in `tools/oring-india-proposal/` (not served). From this folder, with Google Chrome installed:

```bash
npm i --no-save puppeteer-core
node tools/oring-india-proposal/build-design-pdf.mjs   # proposal PDFs (EN + TH)
```
