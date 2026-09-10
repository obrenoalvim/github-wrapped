# github-wrapped

Um "Spotify Wrapped" pro seu GitHub. Cola seu usuário, recebe um poster com
linguagens do ano, estrelas, repositórios, PRs, issues e o seu heatmap de
contribuições — pronto pra baixar e postar.

100% client-side: os dados vêm direto da API pública do GitHub para o seu
navegador. Nada passa por um servidor terceiro, nada é salvo em disco.

![preview](./docs/preview.png)

## Rodando local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`, digita um usuário do GitHub e clica em "gerar".

## Token opcional (heatmap completo)

Sem token, o poster sai com estatísticas públicas via API REST (repos,
estrelas, PRs, issues). Pra ver o heatmap real de contribuições do último ano
(que exige a API GraphQL do GitHub), cola um Personal Access Token no campo
avançado — ele fica só na memória da aba, nunca é salvo em disco, e é
repassado por um pequeno proxy do próprio `vite dev` (só existe em
desenvolvimento local — não roda no build estático de produção).

Criar um token: [github.com/settings/tokens](https://github.com/settings/tokens) —
não precisa de nenhum escopo especial, o padrão de leitura já basta.

## Build de produção

```bash
npm run build
npm run preview
```

O build de produção funciona sem servidor (`dist/` é estático), mas sem o
recurso de token/heatmap — que depende do proxy do dev server.

## Stack

Vite + JavaScript puro, Canvas2D pra renderizar o poster (retrato e
paisagem), sem framework e sem dependências de runtime. Arquitetura
inspirada no [spoti-paper](https://github.com/obrenoalvim/spoti-paper).

## Licença

MIT
