# Miscift QR

[Open Miscift QR](https://qr.miscift.com/) · [All tools](https://qr.miscift.com/tools) · [Guides](https://qr.miscift.com/guides) · [Benchmarks](https://qr.miscift.com/benchmarks) · [Public source](https://github.com/micianaron/qr-miscift-public) · [Release downloads](https://github.com/micianaron/qr-miscift-public/releases)

![Miscift QR](site/assets/banner.jpg)

Generate static QR codes, read codes from images and export individual PNG or SVG files or batches of printable labels.

Make a website code for https://example.org/guide, download it and open the PNG in the image reader. Check the decoded URL before printing.

## 11 tools

- [Website QR code](https://qr.miscift.com/website-qr-code)
- [Text QR code](https://qr.miscift.com/text-qr-code)
- [Contact QR code](https://qr.miscift.com/contact-qr-code)
- [Wi-Fi QR code](https://qr.miscift.com/wi-fi-qr-code)
- [Email QR code](https://qr.miscift.com/email-qr-code)
- [Event QR code](https://qr.miscift.com/event-qr-code)
- [Phone QR code](https://qr.miscift.com/phone-qr-code)
- [SMS QR code](https://qr.miscift.com/sms-qr-code)
- [Location QR code](https://qr.miscift.com/location-qr-code)
- [Batch QR labels](https://qr.miscift.com/batch-qr-labels)
- [QR image reader](https://qr.miscift.com/qr-image-reader)

Scan a printed sample at its intended size. Anyone who scans a Wi-Fi code can recover its connection details.

## Run locally

From the repository root, run `python3 -m http.server 8422 --bind 127.0.0.1 --directory site` and open http://127.0.0.1:8422/. No build step or API key is required.

The public source uses noindex for previews. The release ZIP is a snapshot of v1.0.0. The main branch includes later fixes.

## Verify a change

Keep the local server running. The [browser tests](tests/run.mjs) expect Chromium at `/usr/bin/chromium`. With Node.js 22 or later, run the following in a second terminal.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node tests/run.mjs
node tests/cases.mjs
```

Compare the [recorded examples](benchmarks/examples.json) with the [test notes](benchmarks/README.md). Check the menu on narrow screens, switch languages and repeat the affected task in both themes.

## Code and feedback

- [Tool logic](site/app.js), [navigation](site/navigation.js), [languages](site/language.js) and [styles](site/css/product.css)
- [Team](https://qr.miscift.com/about), [privacy](https://qr.miscift.com/privacy) and [media library](https://qr.miscift.com/media-library)
- [Report a bug](https://github.com/micianaron/qr-miscift-public/issues) with the tool URL, browser, steps, expected outcome and actual result. Use fictional data.
- [Review Miscift QR on Trustpilot](https://www.trustpilot.com/review/qr.miscift.com) · [More Miscift projects](https://miscift.com/)

Application code uses the [GNU GPL version 3](LICENSE). See the [project notices](NOTICE.md) and [third-party credits](site/credits.txt) for separate asset and library terms.
