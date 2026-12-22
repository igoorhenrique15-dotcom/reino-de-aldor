# Reino de Aldor

Jogo de sobrevivência em hordas (estilo "survivors"), offline, feito em HTML5 Canvas puro, sem bibliotecas.

- 6 classes: Guerreiro, Mago, Arqueiro, Noviço, Lanceiro e Duelista, cada uma com 2 evoluções
- 4 mapas, 6 chefes por partida, forja de itens, cartas de monstro e pets
- Botão AUTO de habilidades e modo Auto Jogo
- Funciona no celular e no PC; o progresso fica salvo no navegador

## Jogar

Abra `index.html` no navegador, ou acesse a versão publicada na Vercel.

## Estrutura

| Pasta/arquivo | O que é |
|---|---|
| `index.html` | O jogo pronto, em um arquivo só (é o que a Vercel publica) |
| `src/` | Código-fonte: `core.js` (regras e magias), `gfx.js` (desenho e efeitos), `ui.js` (menus e loop), `head.html` (HTML e CSS) |
| `src/rbsdata.js` | Atlas de sprites embutido (gerado por `art/rbs.py`) |
| `fonts/` | Fontes embutidas no build |
| `art/` | Scripts Python que geram os sprites e o atlas |
| `build.py` | Junta tudo em `index.html`: rode `python3 build.py` |

## Deploy na Vercel

Site estático, sem build: na Vercel, importe este repositório e clique em Deploy (Framework Preset: Other). Cada push no `main` publica a nova versão.

## Créditos das artes

- Personagens, monstros e efeitos: [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs), de Pixel-boy / Sparklin Labs, licença **CC0 1.0** (domínio público).
- Código do jogo: criado para este projeto.
