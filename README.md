<img width="1919" height="876" alt="image" src="https://github.com/user-attachments/assets/adb45b00-1f1f-40c8-a196-6d89afe79bff" />

<img width="1917" height="875" alt="image" src="https://github.com/user-attachments/assets/463d4003-5b3a-4b0a-8d08-355f9487ad8d" />





# Programa da Letícia — Jogo da Memória

Projeto React + Vite com jogo da memória full-screen, sem scroll, pensado para vídeos do canal.

## Regras atuais

- Todas as cartas começam viradas para baixo.
- A carta só revela a imagem ao clicar (flip com rotação).
- O par do logotipo do canal da Letícia no youtube (Letícia descobre) é obrigatório em toda partida.
- O jogo sempre mostra 12 pares (24 cartas): 11 temas + 1 logo.
- A grade é simétrica e fixa por orientação (6x4 no landscape, 4x6 no portrait).
- Em telas pequenas, ativa modo compacto extremo para manter 24 cartas sem scroll.

## Imagens em uso

- Logo fixo: `public/loco-canal.jpeg`
- Temáticas Twemoji: 11 itens definidos em `src/utils/imageCatalog.js` (item Esmalte removido)

## Estrutura principal

- `src/components/MemoryGame.jsx`: lógica do jogo, montagem do baralho e cálculo de grade responsiva.
- `src/components/MemoryGame.css`: visual, flip 3D e layout full-screen.
- `src/utils/imageCatalog.js`: catálogo do logo + imagens temáticas.

## Executar localmente

1. Instalar dependências: `npm install`
2. Rodar em desenvolvimento: `npm run dev`
3. Build de produção: `npm run build`
4. Lint: `npm run lint`
