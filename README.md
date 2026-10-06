<div align="center">

<img src=".github/logo.svg" alt="GitHub Wrapped logo" width="120" height="120">

# GitHub Wrapped

**A "Spotify Wrapped" for your GitHub profile.**<br>
Paste a username and get a poster with your year's languages, stars, repositories, PRs, issues and contribution heatmap. Ready to download and post.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/obrenoalvim/github-wrapped?style=flat&logo=github&color=39d353)](https://github.com/obrenoalvim/github-wrapped/stargazers)
[![100% client-side](https://img.shields.io/badge/privacy-100%25_client--side-34d399)](#about)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](#stack)

**English** · [Português](README.pt.md)

[About](#about) · [Run it locally](#run-it-locally) · [Optional token](#optional-token-full-heatmap) · [Stack](#stack) · [FAQ](#faq)

</div>

---

## About

A "Spotify Wrapped" for your GitHub profile. Paste your username, get a poster with your year's languages, stars, repositories, PRs, issues, and contribution heatmap. Ready to download and post.

100% client-side: data comes straight from the public GitHub API to your browser. Nothing passes through a third-party server, nothing is saved to disk.

![preview](./docs/preview.png)

## Run it locally

```bash
git clone https://github.com/obrenoalvim/github-wrapped.git
cd github-wrapped
npm install
npm run dev
```

Open `http://localhost:5173`, type a GitHub username, and click "generate". A language toggle (EN/PT) sits in the header; it switches the UI and the poster text and remembers your choice for next time.

## Optional token (full heatmap)

Without a token, the poster ships with public stats from the REST API (repos, stars, PRs, issues). To see the real contribution heatmap for the last year (which requires the GitHub GraphQL API), paste a Personal Access Token in the advanced field. It stays only in the tab's memory, never saved to disk, and is forwarded through a small proxy in `vite dev` itself (only exists in local development, not in the static production build).

Create a token at [github.com/settings/tokens](https://github.com/settings/tokens): no special scope needed, the default read access is enough. Skip it if you don't want to bother. The poster still works, just without the heatmap.

## Production build

```bash
npm run build
npm run preview
```

The production build works without a server (`dist/` is static), but without the token/heatmap feature, which depends on the dev server's proxy.

## Stack

Vite + plain JavaScript, Canvas2D for rendering the poster (portrait and landscape), no framework, no runtime dependencies. Architecture inspired by [spoti-paper](https://github.com/obrenoalvim/spoti-paper).

---

## FAQ

**Does it send my data to a server?**
No. The data goes from the public GitHub API straight to your browser. Nothing passes through a third-party server and nothing is saved to disk.

**Do I need a token?**
No. Without a token you get public stats from the REST API: repos, stars, PRs and issues. A token only adds the contribution heatmap, and it stays in the tab's memory.

**Why is there no heatmap in the production build?**
The heatmap needs the GitHub GraphQL API, and the token goes through a small proxy that only exists in `vite dev`. The static build has no server for that.

**Can I use it in Portuguese?**
Yes. The header has an EN/PT toggle that switches the interface and the poster text, and it remembers your choice.

## More poster generators by the same author

- [**spoti-paper**](https://github.com/obrenoalvim/spoti-paper): wallpapers from your favorite Spotify tracks and albums.
- [**claude-code-wrapped**](https://github.com/obrenoalvim/claude-code-wrapped): your Claude Code history as a shareable poster.
- [**github-portfolio-generator**](https://github.com/obrenoalvim/github-portfolio-generator): turn any GitHub profile into a portfolio website.

## Contributing

Bug or idea? Open an issue or a PR. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [changelog](CHANGELOG.md).

## License

MIT, see [LICENSE](LICENSE).

---

<div align="center">

If your poster came out well, a ⭐ helps other developers find it.

<sub>**Topics:** github · github-api · wrapped · year-in-review · poster-generator · github-stats · contribution-graph · canvas · vite · javascript</sub>

</div>
