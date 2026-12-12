# Abismo

Jogo web 2D de exploração e sobrevivência subaquática, inspirado em Subnautica, feito para jogar no celular ou no computador — sem instalar nada.

Você começa num recife raso e ensolarado e, conforme explora, o fundo do mar desce: encostas, cavernas, cânions, floresta de kelp, bioma termal vulcânico e o abismo. Colete recursos, escaneie destroços para desbloquear receitas, construa sua base do seu jeito e fique de olho no oxigênio, na comida, na água e nos predadores de cada bioma.

## Como jogar

Acesse a versão publicada no GitHub Pages (depois de ativada, veja abaixo) ou monte o `index.html` juntando as partes em `parts/` e abra no navegador.

- **Celular:** joystick virtual + botões de ação (pegar, dash).
- **Computador:** WASD para nadar, E para interagir, Espaço para dash.

## O que tem no jogo

- 10 biomas conectados, do recife raso ao abismo, com rotas alternativas e destroços exploráveis
- Sobrevivência completa: oxigênio, vida, fome e sede, com limite de profundidade por equipamento
- Construção de base em modo híbrido: peças externas (painel solar, geradores, doca) e salas internas expansíveis com máquinas
- Fabricação com categorias, fila de crafting, refinaria com slots visíveis e inventário organizado
- Fauna por bioma, com predadores territoriais solitários — cada um com seu comportamento
- Energia da base com geração/consumo visíveis: sem energia, as máquinas param

## Estrutura do projeto

- `parts/index.part01.txt` … `parts/index.part12.txt` — o jogo inteiro
  (HTML/CSS/JS com os fundos dos biomas e sprites embutidos) dividido em
  partes de texto, porque o arquivo único passa do limite de upload.
  Juntando as partes na ordem (`cat parts/index.part*.txt > index.html`)
  você recria o `index.html` original, byte a byte.
- `.github/workflows/pages.yml` — a cada push na `main`, junta as partes
  em `index.html` e publica no GitHub Pages.

## Publicar no GitHub Pages (uma vez só)

1. No repositório, abra **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **GitHub Actions**.
3. Pronto: o workflow roda a cada push na `main` e o jogo fica jogável em
   `https://halkinblue.github.io/abismo-/`.

Projeto pessoal em desenvolvimento contínuo. Sugestões e relatos de bugs são bem-vindos nas Issues.
