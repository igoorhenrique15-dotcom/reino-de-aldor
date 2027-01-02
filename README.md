# Reino de Yngvar

Jogo de sobrevivência em hordas (estilo "survivors"), offline, em pixel art, feito em HTML5 Canvas puro, sem bibliotecas. Tudo fica em um arquivo só: `index.html`.

## O que tem no jogo

- **9 classes**: Guerreiro, Paladino, Sacerdote, Druida, Mago, Arqueiro, Bardo, Bruxo e Filósofo. Cada uma tem 8 magias só dela, 2 caminhos com 3 evoluções cada (a última dá uma magia final) e os próprios tipos de arma.
- **25 lugares em sequência e 3 especiais**, cada um com terreno, cenário, luz, clima, música, monstros e chefes próprios: Campos de Yngvar, Costa dos Naufrágios, Dunas de Sarum, Vale das Cerejeiras, Cripta Esquecida, Pântano Sombrio, Pico Congelado, Jardins do Castelo, Bosque Rubro, Fortaleza de Engrenagens, Fenda Vulcânica, Templo Celestial, Hospital Abandonado, Shopping à Meia-Noite, Trono de Vorath, Milharal Assombrado, Mata dos Encantados, Colmeia Gigante, Pirâmide do Rei Eterno, Reino Submerso, Castelo da Lua de Sangue, Última Estação, Cidade Neon, Ninho dos Dragões e Abismo Estelar. Especiais: Praia do Pôr do Sol, Apartamento Trancado e A Mente do Filósofo.
- **Uma regra fixa por lugar** (`src/regras.js`, desenhos em `art/build_regras.py`): canteiros que curam, areia movediça, escuridão com tochas, gelo que escorrega, armadilhas, gêiseres, barris, gongos, cogumelos, estátuas, esteiras, obeliscos, luz que falha, manequins que só andam quando você não olha e, no Trono, todas as armadilhas juntas. Nas dez terras (`src/terregras.js`): milho alto que esconde, redemoinhos que arremessam, mel que prende e cura, ampulhetas que param o tempo, fôlego debaixo d'água, luz de vitral que queima monstro, trens, placas elétricas, ovos que chocam e portais gêmeos. Ela não muda durante a partida.
- **As dez terras** (`src/terras.js`): abrem com o 4º chefe do Templo (ou do Trono), uma de cada vez, ou pelo poder do herói. Cada uma tem 9 monstros, 6 chefes, 1 secreto, segunda forma com golpe próprio, música, 1 combo de cartas, 1 pet, 2 relíquias e 1 conjunto.
- **Lugares perigosos** (`src/perigo.js`): valem do Hospital em diante, em qualquer lugar do Tormento 1 em diante e no modo sem fim depois de 25 minutos. Cada golpe tira uma parte mínima da vida, golpe anunciado de chefe não depende de esquiva, o chão ataca cada vez mais, as elites ganham o poder Carrasco e, do Hospital em diante, só dá para renascer 3 vezes. Vencer com folga (sem a vida cair muito) abre até 4 dificuldades de uma vez, e tudo que pede até o poder do herói já vem aberto.
- **Golpe supremo** (`src/supremo.js`): um por classe, com barra que enche matando (cerca de um por minuto) e botão na tela (no PC, Q ou espaço). Limpa os monstros comuns da tela, fere elites e tira no máximo 5% da vida de um chefe. No auto jogo, sai sozinho.
- **Dificuldades** por lugar: Normal, Difícil, Pesadelo, Inferno e Tormento 1, 2, 3... sem fim. Elites ganham poderes, chefes aprendem ataques novos e chegam com guarda-costas, e o prêmio cresce junto.
- **Mapa do Reino**: tela para escolher o lugar e a dificuldade, com o poder recomendado de cada combinação.
- **Vila de Yngvar**: uma cidade para andar, com moradores que abrem loja, forja, pets, conquistas e álbum. O céu segue o relógio do aparelho.
- **211 monstros e 179 chefes**, sendo 25 secretos que só aparecem no portal escondido de cada lugar.
- **289 conquistas** com prêmio: ouro, pó mágico, cartas, ovos de pet.
- **Itens fora da partida**: 8 espaços de equipamento, 27 conjuntos com poder em 4 e 6 peças, itens míticos com efeito único, 12 tipos de item, 10 conjuntos e 10 efeitos que só caem nas dez terras (`src/conjnovo.js`), 3 builds por classe, botão "Equipar tudo sozinho", forja (refinar, fundir, desmanchar).
- **57 chapéus** que aparecem no personagem em todas as animações, cada um com um bônus pequeno e um jeito próprio de desbloquear.
- **48 pets** que atacam, curam, protegem ou juntam itens.
- **Cartas equipadas**: uma por peça, 38 combos, caçada e troca por fragmentos.
- **Renascer**: no nível 45 (depois 50, 55... até 100) a classe volta ao nível 1 e ganha uma estrela para sempre, 5 pontos numa árvore de 12 talentos, pontos de status que não se perdem (15 na primeira vez, 5 a mais a cada uma) e uma **origem** para escolher entre 8 (Fogo, Terra, Trovão, Gelo, Vento, Luz, Sombras e Estrelas). Cada nível de origem multiplica um status, e com 3 e 6 níveis da mesma desperta um poder. Enfeites e títulos em 1, 3, 5, 10, 15, 25 e 40 estrelas (`src/renascer.js`, `src/origens.js`).
- **Torre Sem Topo** (`src/torre.js`): andares curtos sem fim, com 8 objetivos, 17 regras, bênçãos, acampamento a cada 5 andares, recordes e prêmios. Cada andar sai do próprio número: é igual para todos.
- **Segunda forma** (`src/forma2.js`, desenhos em `art/build_forma2.py`): na metade da vida, o último chefe de cada lugar troca de corpo, de música e de golpes. O primeiro golpe da lista (`f_...`) só ele tem, é sempre anunciado, tira uma parte mínima da vida (`F2P`) e não depende de esquiva. Novos perigos em `G.hz`: `line` com dano, `anel` (com ou sem saída) e `salvo` (abrigo).
- **Relíquias** (`src/reliquias.js`, desenhos em `art/build_rel.py`): o último chefe e o chefe secreto de cada lugar guardam um acessório que só eles têm, com um poder próprio. Repetida, ela deixa a sua mais forte. A coleção fica no Álbum.
- **Encantar com trava**: na ficha do item, o cadeado segura os bônus bons e o pó troca só os outros.
- **Entrada dos chefes** (`src/cine.js`): a câmera vai até o chefe e o nome cruza a tela; dá para pular com um toque ou desligar nas opções. As asas das evoluções batem (`src/asas.js`) e cada lugar, a Vila, os Desafios e o Vorath têm a própria música (`SONGS` em `src/core.js`).
- **Ranking da semana** (`src/ranking.js`, `banco/ranking.sql`): cada partida vira pontos.
- **Evento da Semana e Loja da Semana** (`src/semana.js`, `banco/evento.sql`): toda segunda-feira muda o lugar e a regra (8 regras), com ranking próprio e níveis que ajustam a força. As partidas dão Selos, trocados por 6 chapéus e 4 pets que só existem nessa loja.
- **Chefe da Semana** (`src/par.js`, `banco/par.sql`): só em dupla. São 75 segundos para ficar forte e 5 minutos para derrubar o chefe, com provas que pedem os dois (selos, corrente, repulsa e marca), nível ajustável e ranking próprio.
- **Praia do Pôr do Sol** (`src/moca.js`): lugar especial, sempre aberto, com a força do último lugar vencido e a Rainha dos Stories como chefe final (as falas ficam em `MOF`).
- **Força dos monstros**: a cada 5 minutos de partida eles ganham vida, dano e XP (`FPASSO` em `src/engine.js`).
- **Destruir itens em massa** (`src/limpa.js`): por raridade e só os que nenhuma classe usaria.
- **Guia**: 16 builds e 8 de começo, com o que falta e onde cai (`src/guia.js`).
- **Álbum** com 386 cartas de monstro e loja com 16 melhorias sem limite de nível, com botão que gasta o ouro sozinho.
- Botão AUTO de habilidades e modo Auto Jogo.
- Funciona no celular e no PC. O progresso fica salvo no navegador.

## Jogar

No site, <https://reino-de-yngvar.vercel.app>, ou com um servidor simples na pasta do projeto: `python3 -m http.server` e `http://localhost:8000`.

## Estrutura

| Pasta/arquivo | O que é |
|---|---|
| `index.html` | O jogo pronto (só o código; é o que se baixa de novo a cada atualização) |
| `a/` | Os desenhos, um arquivo por imagem com o nome tirado do conteúdo: o navegador guarda e só baixa de novo o que mudou. Gerada pelo `build.py` |
| `src/data.js` | Tabelas do jogo: classes, magias, monstros, chefes, mapas, itens, pets, conquistas |
| `src/engine.js` | Regras: herói, itens, inimigos, chefes, pets, conquistas, auto jogo |
| `src/cartas.js` | Cartas equipadas: tabela de efeitos, combos, escolha automática, fragmentos e telas |
| `src/renascer.js` | Renascimento por classe: estrelas, talentos, telas, enfeites e conquistas (`save.ren`) |
| `src/origens.js` | Origens do renascimento: status multiplicados, poderes com 3 e 6 níveis e pontos de status que ficam (`save.ren[classe].o` e `.st`) |
| `src/skills.js` | Magias, aliados invocados e habilidades dos pets |
| `src/world.js`, `src/fx.js`, `src/hud.js` | Desenho do mundo, dos efeitos e das informações na tela |
| `src/town.js` | A vila: planta, moradores, conversas |
| `src/mapui.js` | Mapa do Reino: escolha de lugar e dificuldade |
| `src/ui.js`, `src/head.html` | Menus, HTML e CSS |
| `src/core.js` | Tela, jogo salvo, música e sons |
| `src/conta.js` | Conta do site: criar, entrar, esqueci a senha, trocar a senha, sair, apagar e o progresso guardado na conta |
| `src/sprites.js`, `src/mapdata.js`, `src/icondata.js`, `src/hats.js`, `src/npcs.js`, `src/rbsdata.js` | Imagens já embutidas (geradas pelos scripts de `art/`) |
| `art/` | Scripts Python que montam os sprites, mapas, ícones, chapéus, moradores e créditos |
| `art/heroes_evo.py`, `art/evolib.py`, `art/fx_evo.py`, `art/build_evo.py` | Heróis da 2ª e 3ª evolução e os efeitos `ev*` das magias finais; `python3 art/build_evo.py` gera `src/sprites2.js` |
| `src/apto.js`, `art/build_apto.py` | Mapa Apartamento Trancado (13): cômodos sem fim, portas com cadeado e móveis; as peças entram no atlas por `art/build_maps.py` seguido de `art/webp.py` |
| `src/lugchao.js`, `src/lugares.js`, `src/lugdata.js`, `art/build_cenas.py`, `art/build_lugares.py` | Hospital, Shopping e Trono: chão e salas, monstros, chefes, cartas, músicas e prêmios. As peças de cenário entram por `art/build_maps.py` seguido de `art/webp.py`; os personagens, por `art/build_lugares.py` |
| `src/regras.js`, `src/regdata.js` | A regra fixa de cada lugar: tabela `RGR`, comportamento em `RGT` |
| `src/terchao.js`, `src/terras.js`, `src/terregras.js`, `src/conjnovo.js`, `src/terdata.js`, `art/build_terras.py`, `art/build_feras.py` | As dez terras: chão e cenário, monstros e chefes, regras, itens e conjuntos. Os desenhos de cada terra vêm em um arquivo só, buscado depois que o jogo abre |
| `src/perigo.js` | O que deixa os últimos lugares difíceis, e como as dificuldades se abrem |
| `src/mentedata.js`, `src/mente.js` | A Mente do Filósofo (lugar secreto, abre com uma vitória do Filósofo): chão, frases, olhos e a sombra que copia as magias do jogador |
| `src/casal.js`, `src/casaldata.js`, `art/build_casal.py` | Chefe Casal do Apartamento: golpes, falas, moedas ao apanhar e a despedida dele pela porta |
| `src/filosofo.js`, `src/filofx.js`, `src/filomac.js`, `src/filodata.js`, `art/build_filosofo.py` | Classe Filósofo: regras das magias, desenhos, camada macabra (mãos de osso, almas, corvos, correntes, raios negros), aura e o personagem tatuado |
| `src/bolsa.js` | Bolsa: setas de melhor ou pior, marcar vários itens (travar, desmanchar) e montagens salvas na tela do mapa |
| `src/par.js` | Chefe da Semana em dupla: provas, tela no grupo, resultado e ranking |
| `src/supremo.js` | Golpe supremo: carga, botão, faixa com o herói e os 9 golpes (`FN.s_<classe>`) |
| `src/pc.js` | Computador: cartão do item e da magia no mouse, botão direito equipa, teclas, tela cheia e acabamento dos painéis (classe `tpc` no html) |
| `src/pcmesa.js` | Computador: cartas da subida de nível, comparação de itens, arrastar com o mouse, bancada da Forja |
| `src/forjauto.js` | Forja: botão "Refinar sem parar" (ritmo, som, resumo ao vivo, quando para e gravação agrupada). A tentativa em si é `refTenta`, em `src/ui.js`, a mesma do clique |
| `src/fora.js` | Partida continua com o jogo fechado: guarda o momento da saída e, na volta, luta os primeiros momentos e calcula o resto por trechos com as recompensas do próprio jogo (até o herói cair), entrando direto na partida. Só solo |
| `src/maestria.js` | Maestria por classe: nível próprio, títulos, auras e cor das magias (troca de cor feita na hora de desenhar) |
| `src/vila.js` | Pedidos dos moradores (4 para cada um) e a Vila que cresce: bandeirinhas, luzes, barracas, estátua e fogos |
| `src/opcoes.js` | Volumes de música e sons, quantidade de efeitos das magias e vibração |
| `src/fumaca.js` | Passo de Fumaça, a magia de proteção do Arqueiro |
| `src/arvore.js`, `src/arvoredata.js`, `art/build_arvore.py` | Forma "Pele de Árvore" do Druida (id `urso`): desenho, raízes e transformação; `python3 art/build_arvore.py` (dentro de `art/`) gera o sprite e `... icone` troca só o ícone |
| `art/webp.py` | Rode depois de qualquer script de `art/`: troca os PNG embutidos por WebP sem perda, para o arquivo ficar menor |
| `build.py` | Monta `index.html` e a pasta `a/`: rode `python3 build.py` |

## Jogar com amigo

No site, com a conta de cada um: um cria a sala e passa o código de 4 números (ou o link), o outro entra, e os dois jogam a mesma partida (`src/net.js`).

- Os aparelhos se ligam direto um ao outro (WebRTC). A Neon só guarda o convite por alguns minutos (tabela `salas`). Por ser direto, cada aparelho conhece o endereço de internet do outro.
- Quem cria a sala comanda os monstros. Cada um controla o próprio herói, as magias, os itens e o ouro.
- **Amigos** (`src/amigos.js`, `banco/amigos.sql`): lista com recorde, quem está no jogo e convite direto.
- **Elo** (`src/dupla.js`): perto um do outro, cada classe dá um bônus ao parceiro e os dois soltam um ataque em dupla.
- Quem cai pode ser revivido. Se um sair, o outro continua a partida.
- Algumas redes de celular bloqueiam a ligação direta; nesse caso o jogo avisa.

## Conta

No site, é preciso criar uma conta com e-mail e senha para jogar. O progresso é o mesmo no celular e no PC. Quem já entrou no aparelho continua jogando se a internet cair. Abrindo o `index.html` fora do site, o jogo roda sem conta.

- O e-mail não precisa ser confirmado. Ele só é usado para recuperar a senha: o link vale por 1 hora e só funciona uma vez.
- O progresso fica no aparelho e é copiado para a conta alguns segundos depois de cada mudança, nunca no meio de uma partida. Sem internet, ele espera e vai depois.
- Se o aparelho e a conta tiverem progressos diferentes, o jogo mostra os dois e a pessoa escolhe.
- "Sair" tira o progresso do aparelho (ele continua na conta). "Apagar conta" remove a conta e o progresso guardado nela.

Como funciona por dentro:

- Login: [Neon Auth](https://neon.com/docs/auth/overview). O jogo não guarda a senha: ela vai direto para o serviço de login.
- Progresso: tabela `public.progresso` no Postgres da Neon, lida pela Data API. A regra de acesso (RLS) só deixa cada conta ver e mudar a própria linha. A cópia do dia anterior fica guardada na mesma linha.
- `/api/auth/*` passa pela função `api/conta.mjs` e `/api/dados/*` é encaminhado pelo `vercel.json`, os dois para a Neon. Assim o navegador só fala com o endereço do jogo e o cookie da sessão funciona também no iPhone. Não há chave nem senha neste repositório.
- O botão "Entrar" só aparece no endereço do site (veja `CONTA_ON` em `src/conta.js`). Se o site mudar de endereço, troque ali e nos domínios confiáveis do painel da Neon (Auth). O endereço antigo, `reino-de-aldor.vercel.app`, continua no ar só para avisar da mudança (`casaAviso`): o progresso vai para a conta antes de a pessoa seguir para o novo.

## Deploy na Vercel

Site estático, sem build: importe o repositório na Vercel com Framework Preset "Other" e clique em Deploy. O `vercel.json` já leva os encaminhamentos da conta.

## Créditos e licenças das artes

A lista completa, arquivo por arquivo, com autores, licenças e links, está em [`CREDITS.csv`](CREDITS.csv). Os nomes também aparecem na tela de créditos do jogo.

- **Heróis e monstros**: [Universal LPC Spritesheet Character Generator](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) e Liberated Pixel Cup (CC-BY-SA 3.0, OGA-BY 3.0, GPL 3.0 e compatíveis)
- **Terrenos, árvores e construções**: [LPC Revised](https://github.com/ElizaWy/LPC) (OGA-BY 3.0) e Liberated Pixel Cup (CC-BY-SA 3.0)
- **Ícones, itens, efeitos e muitos monstros e chefes**: [Dungeon Crawl Stone Soup](https://github.com/crawl/tiles) (CC0)
- **Deserto, adereços e pets**: [RPG Pixel Pack](https://github.com/jaigod/rpg-pixel-pack), de Jaineil Rana (CC0)
- **Chefes, monstros e explosões**: [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs), de Pixel-boy e Sparklin Labs (CC0)

Os desenhos foram recortados, recoloridos e misturados para este jogo. As artes LPC, incluindo as misturas feitas aqui, seguem a licença [CC-BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.pt-br).

Código do jogo: criado para este projeto. Reino de Yngvar é um jogo original de fã, sem ligação com nenhuma outra marca.
