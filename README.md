# github-wrapped

🇧🇷 [Leia em português abaixo](#-português)

## About

A "Spotify Wrapped" for your GitHub profile. Paste your username, get a poster with your year's languages, stars, repositories, PRs, issues, and contribution heatmap. Ready to download and post.

100% client-side: data comes straight from the public GitHub API to your browser. Nothing passes through a third-party server, nothing is saved to disk.

![preview](./docs/preview.png)

## Run it locally

```bash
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

## License

MIT, see [LICENSE](LICENSE).

---

## 🇧🇷 Português

### Sobre

Um "Spotify Wrapped" pro seu GitHub. Cola seu usuário, recebe um poster com linguagens do ano, estrelas, repositórios, PRs, issues e o seu heatmap de contribuições. Pronto pra baixar e postar.

100% client-side: os dados vêm direto da API pública do GitHub para o seu navegador. Nada passa por um servidor terceiro, nada é salvo em disco.

### Rodando local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`, digita um usuário do GitHub e clica em "gerar". Tem um seletor de idioma (EN/PT) no cabeçalho, que troca a interface e o texto do poster e lembra a escolha na próxima visita.

### Token opcional (heatmap completo)

Sem token, o poster sai com estatísticas públicas via API REST (repos, estrelas, PRs, issues). Pra ver o heatmap real de contribuições do último ano (que exige a API GraphQL do GitHub), cola um Personal Access Token no campo avançado. Ele fica só na memória da aba, nunca é salvo em disco, e é repassado por um pequeno proxy do próprio `vite dev` (só existe em desenvolvimento local, não roda no build estático de produção).

Criar um token em [github.com/settings/tokens](https://github.com/settings/tokens): não precisa de nenhum escopo especial, o padrão de leitura já basta. Sem saco de configurar? Deixa pra lá. O poster sai do mesmo jeito, só sem o heatmap.

### Build de produção

```bash
npm run build
npm run preview
```

O build de produção funciona sem servidor (`dist/` é estático), mas sem o recurso de token/heatmap, que depende do proxy do dev server.

### Stack

Vite + JavaScript puro, Canvas2D pra renderizar o poster (retrato e paisagem), sem framework e sem dependências de runtime. Arquitetura inspirada no [spoti-paper](https://github.com/obrenoalvim/spoti-paper).

### Licença

MIT, veja [LICENSE](LICENSE).
