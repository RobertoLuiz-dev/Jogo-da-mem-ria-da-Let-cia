import { useCallback, useEffect, useMemo, useState } from 'react';
import { CHANNEL_LOGO, THEME_IMAGES } from '../utils/imageCatalog';
import './MemoryGame.css';

const REQUIRED_PAIRS = 12;
const LANDSCAPE_COLUMNS = 8;
const LANDSCAPE_ROWS = 3;
const PORTRAIT_COLUMNS = 4;
const PORTRAIT_ROWS = 6;

const PAGE_PADDING = 12;
const DEFAULT_GAP = 7;
const COMPACT_GAP = 4;
const DEFAULT_HEADER = 56;
const DEFAULT_FOOTER = 72;
const COMPACT_HEADER = 40;
const COMPACT_FOOTER = 50;
const COMPACT_THRESHOLD = 72;
const BOARD_SIZE_SCALE = 1;
const FLIP_DELAY_MS = 850;

function shuffle(array) {
  return [...array]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

function computeLayout() {
  if (typeof window === 'undefined') {
    return {
      columns: LANDSCAPE_COLUMNS,
      rows: LANDSCAPE_ROWS,
      cardSize: 94,
      gap: DEFAULT_GAP,
      cardCount: REQUIRED_PAIRS * 2,
      pairCount: REQUIRED_PAIRS,
      compact: false,
    };
  }

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const portrait = viewportHeight > viewportWidth;
  const columns = portrait ? PORTRAIT_COLUMNS : LANDSCAPE_COLUMNS;
  const rows = portrait ? PORTRAIT_ROWS : LANDSCAPE_ROWS;

  function fitCardSize(headerSpace, footerSpace, gapSize) {
    const boardWidth = Math.max(280, viewportWidth - PAGE_PADDING * 2);
    const boardHeight = Math.max(220, viewportHeight - headerSpace - footerSpace - PAGE_PADDING * 2);
    const byWidth = (boardWidth - gapSize * (columns - 1)) / columns;
    const byHeight = (boardHeight - gapSize * (rows - 1)) / rows;
    return Math.floor(Math.min(byWidth, byHeight));
  }

  const defaultCardSize = fitCardSize(DEFAULT_HEADER, DEFAULT_FOOTER, DEFAULT_GAP);
  const compact = defaultCardSize < COMPACT_THRESHOLD;
  const gap = compact ? COMPACT_GAP : DEFAULT_GAP;
  const headerSpace = compact ? COMPACT_HEADER : DEFAULT_HEADER;
  const footerSpace = compact ? COMPACT_FOOTER : DEFAULT_FOOTER;
  const fittedCardSize = Math.max(40, fitCardSize(headerSpace, footerSpace, gap));
  const cardSize = Math.max(40, Math.floor(fittedCardSize * BOARD_SIZE_SCALE));

  return {
    columns,
    rows,
    cardSize,
    gap,
    cardCount: REQUIRED_PAIRS * 2,
    pairCount: REQUIRED_PAIRS,
    compact,
  };
}

function buildDeck() {
  const logoPair = [CHANNEL_LOGO];
  const themedPairs = THEME_IMAGES.slice(0, Math.max(0, REQUIRED_PAIRS - 1));
  const selectedPairs = [...logoPair, ...themedPairs].slice(0, REQUIRED_PAIRS);

  const duplicated = selectedPairs.flatMap((pair) => [
    {
      pairId: pair.id,
      title: pair.title,
      image: pair.image,
      flipped: false,
      matched: false,
    },
    {
      pairId: pair.id,
      title: pair.title,
      image: pair.image,
      flipped: false,
      matched: false,
    },
  ]);

  return shuffle(duplicated).map((card, index) => ({
    ...card,
    id: `${card.pairId}-${index}`,
  }));
}

export default function MemoryGame() {
  const [layout, setLayout] = useState(() => computeLayout());
  const [cards, setCards] = useState(() => buildDeck());
  const [flippedIndexes, setFlippedIndexes] = useState([]);
  const [isChecking, setIsChecking] = useState(false);
  const [moves, setMoves] = useState(0);

  const allMatched = useMemo(
    () => cards.length > 0 && cards.every((card) => card.matched),
    [cards]
  );

  const rebuildByLayout = useCallback((nextLayout) => {
    setLayout(nextLayout);
    setCards(buildDeck());
    setFlippedIndexes([]);
    setIsChecking(false);
    setMoves(0);
  }, []);

  useEffect(() => {
    function handleResize() {
      const nextLayout = computeLayout();
      setLayout((current) => {
        const changed =
          current.columns !== nextLayout.columns ||
          current.rows !== nextLayout.rows ||
          current.cardSize !== nextLayout.cardSize ||
          current.gap !== nextLayout.gap ||
          current.compact !== nextLayout.compact;

        if (changed) {
          setCards(buildDeck());
          setFlippedIndexes([]);
          setIsChecking(false);
          setMoves(0);
          return nextLayout;
        }

        return current;
      });
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const handleCardClick = useCallback(
    (index) => {
      if (isChecking || allMatched) return;

      const target = cards[index];
      if (!target || target.flipped || target.matched) return;

      const nextCards = [...cards];
      nextCards[index] = { ...nextCards[index], flipped: true };
      setCards(nextCards);

      if (flippedIndexes.length === 0) {
        setFlippedIndexes([index]);
        return;
      }

      if (flippedIndexes.length === 1) {
        const firstIndex = flippedIndexes[0];
        const secondIndex = index;

        setFlippedIndexes([firstIndex, secondIndex]);
        setIsChecking(true);
        setMoves((current) => current + 1);

        window.setTimeout(() => {
          setCards((currentCards) => {
            const firstCard = currentCards[firstIndex];
            const secondCard = currentCards[secondIndex];

            if (!firstCard || !secondCard) {
              return currentCards;
            }

            const cardsUpdated = [...currentCards];
            const isMatch = firstCard.pairId === secondCard.pairId;

            if (isMatch) {
              cardsUpdated[firstIndex] = { ...firstCard, matched: true };
              cardsUpdated[secondIndex] = { ...secondCard, matched: true };
            } else {
              cardsUpdated[firstIndex] = { ...firstCard, flipped: false };
              cardsUpdated[secondIndex] = { ...secondCard, flipped: false };
            }

            return cardsUpdated;
          });

          setFlippedIndexes([]);
          setIsChecking(false);
        }, FLIP_DELAY_MS);
      }
    },
    [allMatched, cards, flippedIndexes, isChecking]
  );

  return (
    <main className={`memory-page${layout.compact ? ' compact' : ''}`}>
      <header className="memory-header">
        <h1>Jogo da Memória da Letícia</h1>
        <p>
          Todas as cartas começam viradas para baixo. Clique para revelar e encontrar os pares.
        </p>
      </header>

      <section
        className="memory-board"
        style={{
          '--columns': layout.columns,
          '--card-size': `${layout.cardSize}px`,
          '--gap': `${layout.gap}px`,
        }}
      >
        {cards.map((card, index) => {
          const revealed = card.flipped || card.matched;
          return (
            <button
              key={card.id}
              type="button"
              className={`memory-card ${revealed ? 'is-revealed' : ''}`}
              onClick={() => handleCardClick(index)}
              disabled={isChecking || card.matched}
              aria-label={revealed ? `Carta ${card.title} revelada` : 'Carta fechada'}
            >
              <span className="memory-card-inner">
                <span className="memory-card-face memory-card-back">
                  <span className="memory-card-symbol">★</span>
                </span>
                <span className="memory-card-face memory-card-front">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className={card.pairId === 'logo-canal' ? 'logo-image' : ''}
                  />
                </span>
              </span>
            </button>
          );
        })}
      </section>

      <footer className="memory-footer site-footer">
        <div className="memory-footer-top">
          <span>Movimentos: {moves}</span>
          <span>Pares na tela: {layout.pairCount}</span>
          {allMatched ? <span className="memory-win">Parabéns! Você venceu! 🎉</span> : null}
          <button type="button" className="memory-reset" onClick={() => rebuildByLayout(computeLayout())}>
            Novo jogo
          </button>
        </div>

        <div className="container footer-inner">
          <p className="footer-credit">
            developed by{' '}
            <a
              className="author-link footer-author"
              href="https://landing-page-roberto-luiz.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Roberto Luiz
            </a>{' '}
            - 2026
          </p>
        </div>
      </footer>
    </main>
  );
}
