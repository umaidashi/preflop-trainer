export type Suit = "s" | "h" | "d" | "c";
export type Rank = "A" | "K" | "Q" | "J" | "T" | "9" | "8" | "7" | "6" | "5" | "4" | "3" | "2";

export type Position = "UTG" | "HJ" | "CO" | "BTN" | "SB" | "BB";

export interface Card {
  rank: Rank;
  suit: Suit;
}

export interface HandResult {
  id: string;
  hand: string; // e.g. "AKo", "QJs", "55"
  card1: Card;
  card2: Card;
  position: Position;
  suited: boolean;
  userAnswer: "strong" | "weak";
  correctAnswer: "strong" | "weak";
  isCorrect: boolean;
  timestamp: number;
}

export type Tab = "train" | "history" | "stats" | "export";

export type TableSize = "6-max" | "9-max";
