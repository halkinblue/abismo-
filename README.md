# 🌊 Abismo

**▶ Jogue agora: https://halkinblue.github.io/abismo-/**

Jogo web 2D de exploração e sobrevivência subaquática, inspirado em
Subnautica, feito para jogar no celular ou no computador — sem instalar nada.

Você começa num recife raso e ensolarado e, conforme explora, o fundo do mar
desce: encostas, cavernas, cânions, floresta de kelp, bioma termal vulcânico
e o abismo. Colete recursos, abra as caixas-pretas dos destroços (luz vermelha de SOS) para desbloquear receitas,
construa sua base do seu jeito e fique de olho no oxigênio, na comida, na
água e nos predadores de cada bioma.

## Como jogar

Abra o link acima no navegador do celular ou do computador.

- **Celular:** joystick virtual + botões de ação (pegar, dash).
- **Computador:** WASD para nadar, E para interagir, Espaço para dash,
  I para o inventário, B para o modo construção.

Para rodar localmente, sirva a pasta com qualquer servidor estático
(ex.: `python3 -m http.server`) e abra `http://localhost:8000`.

## O que tem no jogo

- 10 biomas conectados, do recife raso ao abismo, com rotas alternativas e
  caixas-pretas de SOS nos destroços liberando fragmentos e receitas
- Sobrevivência completa: oxigênio, vida, fome e sede, com limite de
  profundidade por equipamento e ciclo dia/noite
- Construção de base em modo híbrido: peças externas (painel solar,
  geradores, doca) e salas internas expansíveis com máquinas
- Fabricação com categorias, fila de crafting, refinaria com slots visíveis
  e inventário organizado com botão próprio
- Fauna por bioma, com predadores territoriais solitários — cada um com seu
  comportamento e aviso sonoro antes do perigo
- Energia da base com geração/consumo visíveis: sem energia, as máquinas
  pausam avisando, nunca travam
- Sinais que puxam para destroços cada vez mais fundos e beacons que o
  jogador coloca e nomeia
- Save automático no navegador (Continuar/Novo jogo), som ambiente e de
  ações com volume, tutorial contextual e pausa/opções
- Interface limpa: descobertas e registros ficam no catálogo, sem pop-ups
  na tela — só avisos urgentes de sobrevivência

## Estrutura do projeto

```
index.html          tela do jogo (HUD, modais, tela inicial)
css/style.css       estilos (HUD, telas, modais, controles)
js/dados.js         itens, receitas, catálogo, sprites e estado
js/mundo.js         geração do mundo, biomas, objetivos
js/fabricacao.js    fabricador e máquinas
js/construcao.js    modo construção híbrido da base
js/atualizacao.js   loop de atualização (movimento, fauna, sistemas)
js/desenho.js       renderização em canvas (cenário em camadas, efeitos)
js/inventario.js    painel de inventário e máquinas com slots
js/save.js          save/load automático, opções e tutorial
assets/*.webp       fundos dos biomas e sprites (113 imagens)
.github/workflows/  publicação automática no GitHub Pages
```

## Publicação

A cada push na `main`, o workflow em `.github/workflows/pages.yml` publica
`index.html`, `css/`, `js/` e `assets/` no GitHub Pages, e o jogo fica
jogável em https://halkinblue.github.io/abismo-/.

Projeto pessoal em desenvolvimento contínuo. Sugestões e relatos de bugs são
bem-vindos nas Issues.
