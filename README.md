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
| `NEXT_PUBLIC_CONTACT_EMAIL` (`vars.CONTACT_EMAIL`) | Email shown on the contact page and footer; the form opens the visitor's email app to it when no endpoint is set |
| `NEXT_PUBLIC_CONTACT_PHONE` (`vars.CONTACT_PHONE`) | Phone number shown on the contact page and footer |
| `NEXT_PUBLIC_CONTACT_ADDRESS` (`vars.CONTACT_ADDRESS`) | Postal address shown on the contact page and footer |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` (`vars.CONTACT_ENDPOINT`) | Form service URL (e.g. Formspree) the contact form posts to |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL |
| `NEXT_PUBLIC_BASE_PATH` | Path prefix when served from a sub-path |

Content lives in `src/lib/data.ts` (companies and figures), `src/lib/founders.ts` and `src/lib/site.ts`.
