<div align="center">

<img src=".github/logo.svg" alt="Logo do GitHub Wrapped" width="120" height="120">

# GitHub Wrapped

**Um "Spotify Wrapped" para o seu perfil do GitHub.**<br>
Cole seu usuário e receba um poster com as linguagens do ano, estrelas, repositórios, PRs, issues e o heatmap de contribuições. Pronto para baixar e postar.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/obrenoalvim/github-wrapped?style=flat&logo=github&color=39d353)](https://github.com/obrenoalvim/github-wrapped/stargazers)
[![100% client-side](https://img.shields.io/badge/privacidade-100%25_client--side-34d399)](#sobre)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](#stack)

[English](README.md) · **Português**

[Sobre](#sobre) · [Rodando local](#rodando-local) · [Token opcional](#token-opcional-heatmap-completo) · [Stack](#stack) · [Perguntas frequentes](#perguntas-frequentes)

</div>

---

## Sobre

Um "Spotify Wrapped" pro seu GitHub. Cola seu usuário, recebe um poster com linguagens do ano, estrelas, repositórios, PRs, issues e o seu heatmap de contribuições. Pronto pra baixar e postar.

100% client-side: os dados vêm direto da API pública do GitHub para o seu navegador. Nada passa por um servidor terceiro, nada é salvo em disco.

![preview](./docs/preview.png)

## Rodando local

```bash
git clone https://github.com/obrenoalvim/github-wrapped.git
cd github-wrapped
npm install
npm run dev
```

Abre `http://localhost:5173`, digita um usuário do GitHub e clica em "gerar". Tem um seletor de idioma (EN/PT) no cabeçalho, que troca a interface e o texto do poster e lembra a escolha na próxima visita.

## Token opcional (heatmap completo)

Sem token, o poster sai com estatísticas públicas via API REST (repos, estrelas, PRs, issues). Pra ver o heatmap real de contribuições do último ano (que exige a API GraphQL do GitHub), cola um Personal Access Token no campo avançado. Ele fica só na memória da aba, nunca é salvo em disco, e é repassado por um pequeno proxy do próprio `vite dev` (só existe em desenvolvimento local, não roda no build estático de produção).

Criar um token em [github.com/settings/tokens](https://github.com/settings/tokens): não precisa de nenhum escopo especial, o padrão de leitura já basta. Sem saco de configurar? Deixa pra lá. O poster sai do mesmo jeito, só sem o heatmap.

## Build de produção

```bash
npm run build
npm run preview
```

O build de produção funciona sem servidor (`dist/` é estático), mas sem o recurso de token/heatmap, que depende do proxy do dev server.

## Stack

Vite + JavaScript puro, Canvas2D pra renderizar o poster (retrato e paisagem), sem framework e sem dependências de runtime. Arquitetura inspirada no [spoti-paper](https://github.com/obrenoalvim/spoti-paper).

---

## Perguntas frequentes

**Ele envia meus dados para um servidor?**
Não. Os dados vão da API pública do GitHub direto para o seu navegador. Nada passa por servidor terceiro e nada é salvo em disco.

**Preciso de token?**
Não. Sem token você recebe estatísticas públicas da API REST: repos, estrelas, PRs e issues. O token só adiciona o heatmap de contribuições, e fica na memória da aba.

**Por que não tem heatmap no build de produção?**
O heatmap exige a API GraphQL do GitHub, e o token passa por um pequeno proxy que só existe no `vite dev`. O build estático não tem servidor pra isso.

**Dá pra usar em português?**
Dá. O cabeçalho tem um seletor EN/PT que troca a interface e o texto do poster, e lembra a sua escolha.

## Mais geradores de poster do mesmo autor

- [**spoti-paper**](https://github.com/obrenoalvim/spoti-paper): wallpapers das suas músicas e álbuns favoritos do Spotify.
- [**claude-code-wrapped**](https://github.com/obrenoalvim/claude-code-wrapped): seu histórico do Claude Code como um poster compartilhável.
- [**github-portfolio-generator**](https://github.com/obrenoalvim/github-portfolio-generator): transforme qualquer perfil do GitHub num site de portfólio.

## Contribuindo

Bug ou ideia? Abra uma issue ou um PR. Veja o [CONTRIBUTING.pt-BR.md](CONTRIBUTING.pt-BR.md) e o [changelog](CHANGELOG.md).

## Licença

MIT, veja [LICENSE](LICENSE).

---

<div align="center">

Se o seu poster ficou bom, uma ⭐ ajuda outras pessoas desenvolvedoras a encontrá-lo.

<sub>**Tópicos:** github · github-api · wrapped · year-in-review · poster-generator · github-stats · contribution-graph · canvas · vite · javascript</sub>

</div>
