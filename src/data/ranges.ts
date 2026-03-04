import type { Position } from "./types";

// 6-max open-raise ranges (RFI) by position
// Each set contains hands that should be opened (raised) from that position
// Format: "AA", "AKs", "AKo", "55", etc.
const ranges6Max: Record<Position, Set<string>> = {
  UTG: new Set([
    "AA", "KK", "QQ", "JJ", "TT", "99", "88", "77",
    "AKs", "AQs", "AJs", "ATs", "A5s", "A4s",
    "KQs", "KJs", "KTs",
    "QJs", "QTs",
    "JTs",
    "T9s",
    "98s",
    "87s",
    "AKo", "AQo", "AJo",
    "KQo",
  ]),
  HJ: new Set([
    "AA", "KK", "QQ", "JJ", "TT", "99", "88", "77", "66",
    "AKs", "AQs", "AJs", "ATs", "A9s", "A5s", "A4s", "A3s",
    "KQs", "KJs", "KTs", "K9s",
    "QJs", "QTs", "Q9s",
    "JTs", "J9s",
    "T9s", "T8s",
    "98s",
    "87s",
    "76s",
    "AKo", "AQo", "AJo", "ATo",
    "KQo", "KJo",
    "QJo",
  ]),
  CO: new Set([
    "AA", "KK", "QQ", "JJ", "TT", "99", "88", "77", "66", "55",
    "AKs", "AQs", "AJs", "ATs", "A9s", "A8s", "A7s", "A6s", "A5s", "A4s", "A3s", "A2s",
    "KQs", "KJs", "KTs", "K9s", "K8s",
    "QJs", "QTs", "Q9s", "Q8s",
    "JTs", "J9s", "J8s",
    "T9s", "T8s",
    "98s", "97s",
    "87s", "86s",
    "76s", "75s",
    "65s",
    "54s",
    "AKo", "AQo", "AJo", "ATo", "A9o",
    "KQo", "KJo", "KTo",
    "QJo", "QTo",
    "JTo",
  ]),
  BTN: new Set([
    "AA", "KK", "QQ", "JJ", "TT", "99", "88", "77", "66", "55", "44", "33", "22",
    "AKs", "AQs", "AJs", "ATs", "A9s", "A8s", "A7s", "A6s", "A5s", "A4s", "A3s", "A2s",
    "KQs", "KJs", "KTs", "K9s", "K8s", "K7s", "K6s", "K5s",
    "QJs", "QTs", "Q9s", "Q8s", "Q7s",
    "JTs", "J9s", "J8s", "J7s",
    "T9s", "T8s", "T7s",
    "98s", "97s", "96s",
    "87s", "86s", "85s",
    "76s", "75s",
    "65s", "64s",
    "54s", "53s",
    "43s",
    "AKo", "AQo", "AJo", "ATo", "A9o", "A8o", "A7o", "A6o", "A5o",
    "KQo", "KJo", "KTo", "K9o",
    "QJo", "QTo", "Q9o",
    "JTo", "J9o",
    "T9o",
    "98o",
  ]),
  SB: new Set([
    "AA", "KK", "QQ", "JJ", "TT", "99", "88", "77", "66", "55", "44",
    "AKs", "AQs", "AJs", "ATs", "A9s", "A8s", "A7s", "A6s", "A5s", "A4s", "A3s", "A2s",
    "KQs", "KJs", "KTs", "K9s", "K8s", "K7s",
    "QJs", "QTs", "Q9s", "Q8s",
    "JTs", "J9s", "J8s",
    "T9s", "T8s",
    "98s", "97s",
    "87s", "86s",
    "76s", "75s",
    "65s",
    "54s",
    "AKo", "AQo", "AJo", "ATo", "A9o", "A8o",
    "KQo", "KJo", "KTo",
    "QJo", "QTo",
    "JTo",
  ]),
  BB: new Set([
    // BB is defending, so we use a wide range for "strong" (worth defending)
    "AA", "KK", "QQ", "JJ", "TT", "99", "88", "77", "66", "55", "44", "33", "22",
    "AKs", "AQs", "AJs", "ATs", "A9s", "A8s", "A7s", "A6s", "A5s", "A4s", "A3s", "A2s",
    "KQs", "KJs", "KTs", "K9s", "K8s", "K7s", "K6s", "K5s", "K4s",
    "QJs", "QTs", "Q9s", "Q8s", "Q7s", "Q6s",
    "JTs", "J9s", "J8s", "J7s",
    "T9s", "T8s", "T7s",
    "98s", "97s", "96s",
    "87s", "86s", "85s",
    "76s", "75s", "74s",
    "65s", "64s",
    "54s", "53s",
    "43s",
    "AKo", "AQo", "AJo", "ATo", "A9o", "A8o", "A7o", "A6o", "A5o", "A4o",
    "KQo", "KJo", "KTo", "K9o", "K8o",
    "QJo", "QTo", "Q9o",
    "JTo", "J9o",
    "T9o", "T8o",
    "98o", "97o",
    "87o",
  ]),
};

export function isStrongHand(hand: string, position: Position): boolean {
  return ranges6Max[position].has(hand);
}

export const POSITIONS_6MAX: Position[] = ["UTG", "HJ", "CO", "BTN", "SB", "BB"];

export const RANKS = ["A", "K", "Q", "J", "T", "9", "8", "7", "6", "5", "4", "3", "2"] as const;
export const SUITS = ["s", "h", "d", "c"] as const;

export const SUIT_SYMBOLS: Record<string, string> = {
  s: "\u2660",
  h: "\u2665",
  d: "\u2666",
  c: "\u2663",
};

export const SUIT_COLORS: Record<string, string> = {
  s: "#000000",  // spades: black
  h: "#DC2626",  // hearts: red
  d: "#2563EB",  // diamonds: blue
  c: "#16A34A",  // clubs: green
};
