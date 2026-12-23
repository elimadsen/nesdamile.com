# nesdamile.com

Static landing page, hosted on GitHub Pages. Only the `site/` folder is published.

## Turn on a "Coming soon" card

Once the subdomain works, find the card in `site/index.html` and give its link an address:

```html
<h3><a href="https://ski.nesdamile.com/">Ski Scraper</a></h3>
```

The label changes to "Open" by itself.

## Add a card

Copy an `<li>` block in `site/index.html`, then add its host to `ALLOWED_HOSTS` in
`scripts/check-site.mjs`. `data-kind` is the filter it appears under.

## Safety check

`node scripts/check-site.mjs` runs before each deploy. It stops the deploy if the site contains
IP addresses, emails, keys, private service names or links to unapproved hosts.

Admin panels do not belong on this page. Keep them as browser bookmarks.

## First-time setup

1. Settings → Pages → Source: **GitHub Actions**.
2. Verify `nesdamile.com` under your account's Settings → Pages. This stops anyone else claiming it.
3. Push to `main`, then set the custom domain to `nesdamile.com` in the repository's Pages settings.
4. At the DNS host, replace the root `A` record with GitHub's four addresses (185.199.108.153,
   185.199.109.153, 185.199.110.153, 185.199.111.153) and point `www` at `<username>.github.io`
   with a `CNAME`. Leave `MX` and `TXT` records alone.
5. When the certificate is ready, turn on **Enforce HTTPS**.

Never point a wildcard (`*`) record at GitHub Pages.
