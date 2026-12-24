# Reino de Aldor

Jogo de sobrevivência em hordas (estilo "survivors"), offline, em pixel art, feito em HTML5 Canvas puro, sem bibliotecas. Tudo fica em um arquivo só: `index.html`.

## O que tem no jogo

- **8 classes**: Guerreiro, Paladino, Sacerdote, Druida, Mago, Arqueiro, Bardo e Bruxo. Cada uma tem 8 magias só dela e 2 evoluções.
- **6 mapas** com dia, noite, clima, água e monstros próprios, com casas, torres, castelos, ruínas e acampamentos para achar.
- **Vila de Aldor**: uma cidade para andar, com moradores que abrem loja, forja, pets, conquistas e álbum. O céu segue o relógio do aparelho.
- **42 chefes**, sendo 6 secretos que só aparecem no portal escondido de cada mapa.
- **131 conquistas** com prêmio: ouro, pó mágico, cartas, ovos de pet.
- **Itens fora da partida**: 8 espaços de equipamento, 8 conjuntos, itens míticos com efeito único, 3 builds por classe, botão "Equipar tudo sozinho", forja (refinar, fundir, desmanchar).
- **31 chapéus** que aparecem no personagem em todas as animações, cada um com um bônus pequeno e um jeito próprio de desbloquear.
- **18 pets** que atacam, curam, protegem ou juntam itens.
- **Álbum** com 82 cartas de monstro e loja com 16 melhorias sem limite de nível.
- Botão AUTO de habilidades e modo Auto Jogo.
- Funciona no celular e no PC. O progresso fica salvo no navegador.

## Jogar

Abra `index.html` no navegador.

## Estrutura

| Pasta/arquivo | O que é |
|---|---|
| `index.html` | O jogo pronto, em um arquivo só |
| `src/data.js` | Tabelas do jogo: classes, magias, monstros, chefes, mapas, itens, pets, conquistas |
| `src/engine.js` | Regras: herói, itens, inimigos, chefes, pets, conquistas, auto jogo |
| `src/skills.js` | Magias, aliados invocados e habilidades dos pets |
| `src/world.js`, `src/fx.js`, `src/hud.js` | Desenho do mundo, dos efeitos e das informações na tela |
| `src/town.js` | A vila: planta, moradores, conversas |
| `src/ui.js`, `src/head.html` | Menus, HTML e CSS |
| `src/core.js` | Tela, jogo salvo, música e sons |
| `src/sprites.js`, `src/mapdata.js`, `src/icondata.js`, `src/hats.js`, `src/npcs.js`, `src/rbsdata.js` | Imagens já embutidas (geradas pelos scripts de `art/`) |
| `art/` | Scripts Python que montam os sprites, mapas, ícones, chapéus, moradores e créditos |
| `build.py` | Junta tudo em `index.html`: rode `python3 build.py` |

## Deploy na Vercel

Site estático, sem build: importe o repositório na Vercel com Framework Preset "Other" e clique em Deploy.

## Créditos e licenças das artes

A lista completa, arquivo por arquivo, com autores, licenças e links, está em [`CREDITS.csv`](CREDITS.csv). Os nomes também aparecem na tela de créditos do jogo.

- **Heróis e monstros**: [Universal LPC Spritesheet Character Generator](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) e Liberated Pixel Cup (CC-BY-SA 3.0, OGA-BY 3.0, GPL 3.0 e compatíveis)
- **Terrenos, árvores e construções**: [LPC Revised](https://github.com/ElizaWy/LPC) (OGA-BY 3.0) e Liberated Pixel Cup (CC-BY-SA 3.0)
- **Ícones, itens e efeitos**: [Dungeon Crawl Stone Soup](https://github.com/crawl/tiles) (CC0)
- **Deserto, adereços e pets**: [RPG Pixel Pack](https://github.com/jaigod/rpg-pixel-pack), de Jaineil Rana (CC0)
- **Chefes, monstros e explosões**: [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs), de Pixel-boy e Sparklin Labs (CC0)

Os desenhos foram recortados, recoloridos e misturados para este jogo. As artes LPC, incluindo as misturas feitas aqui, seguem a licença [CC-BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.pt-br).

Código do jogo: criado para este projeto. Reino de Aldor é um jogo original de fã, sem ligação com nenhuma outra marca.
