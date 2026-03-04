import type { Card, Position, Rank, Suit } from "./types";
import { POSITIONS_6MAX, RANKS, SUITS } from "./ranges";

function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateHand(): {
  card1: Card;
  card2: Card;
  handName: string;
  suited: boolean;
  position: Position;
} {
  const position = randomItem(POSITIONS_6MAX);

  // Generate two different cards
  let rank1: Rank, rank2: Rank, suit1: Suit, suit2: Suit;

  do {
    rank1 = randomItem(RANKS);
    rank2 = randomItem(RANKS);
    suit1 = randomItem(SUITS);
    suit2 = randomItem(SUITS);
  } while (rank1 === rank2 && suit1 === suit2); // Can't have exact same card

  const card1: Card = { rank: rank1, suit: suit1 };
  const card2: Card = { rank: rank2, suit: suit2 };

  // Determine hand name
  const r1Index = RANKS.indexOf(rank1);
  const r2Index = RANKS.indexOf(rank2);

  let handName: string;
  let suited = false;

  if (rank1 === rank2) {
    // Pair
    handName = `${rank1}${rank2}`;
  } else {
    // Order by rank (higher first)
    const high = r1Index < r2Index ? rank1 : rank2;
    const low = r1Index < r2Index ? rank2 : rank1;
    suited = suit1 === suit2;
    handName = `${high}${low}${suited ? "s" : "o"}`;
  }

  return { card1, card2, handName, suited, position };
}
