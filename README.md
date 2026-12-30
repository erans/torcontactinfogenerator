# Tor ContactInfo Generator

Tor ContactInfo Generator creates ContactInfo strings according to this specification:

https://nusenu.github.io/ContactInfo-Information-Sharing-Specification/

The generator is available at: https://torcontactinfogenerator.pages.dev

## Features

- Form for the ContactInfo specification fields, with dropdowns for fixed-value fields (DNS resolver location, virtualization, TLS library, configuration management, and OS suggestions)
- Whitespace in field values is automatically replaced with `_`
- Light/dark mode with automatic detection via `prefers-color-scheme`, a manual toggle, and the choice stored in `localStorage`
- Generates a single ContactInfo line ready to paste into a Tor relay's `torrc`

## Running locally

Open `index.html` in a browser. No build step is required.

## Deployment

The site is deployed to Cloudflare Pages:

```
npx wrangler pages deploy . --project-name torcontactinfogenerator --branch master
```

## License

See [LICENSE](LICENSE).
