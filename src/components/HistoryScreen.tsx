import type { HandResult } from "../data/types";
import { getTodayHands } from "../hooks/useStore";

interface Props {
  history: HandResult[];
  onClear: () => void;
}

export function HistoryScreen({ history, onClear }: Props) {
  const todayHands = getTodayHands(history);

  return (
    <div className="flex flex-1 flex-col gap-6 px-6 pb-6">
      {/* Header */}
      <div className="flex items-center">
        <h1 className="font-outfit text-[40px] font-[800] leading-[0.95] tracking-[-1px]">
          History
        </h1>
        <div className="flex-1" />
        <button onClick={onClear} className="text-[14px] font-medium text-zinc-400">
          Clear
        </button>
      </div>

      {/* Today label */}
      <span className="font-outfit text-[11px] font-bold tracking-[2px] text-zinc-400">
        TODAY — {todayHands.length} HANDS
      </span>

      {/* History List */}
      <div className="flex flex-1 flex-col overflow-y-auto" style={{ touchAction: "pan-y" }}>
        {todayHands.length === 0 && (
          <div className="flex flex-1 items-center justify-center">
            <span className="text-[14px] text-zinc-400">No hands played today</span>
          </div>
        )}
        {todayHands.map((h) => (
          <div
            key={h.id}
            className="flex items-center gap-3 border-b border-zinc-100 py-4"
          >
            <span className="font-outfit text-[20px] font-[800]">{h.hand}</span>
            <span className="text-[12px] text-zinc-400">{h.position}</span>
            <div className="flex-1" />
            <div className="flex items-center gap-1.5 rounded-2xl bg-zinc-100 px-3 py-1.5">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {h.userAnswer === "strong" ? (
                  <path d="m9 18 6-6-6-6" />
                ) : (
                  <path d="m15 18-6-6 6-6" />
                )}
              </svg>
              <span className="text-[12px] font-medium">
                {h.userAnswer === "strong" ? "Strong" : "Weak"}
              </span>
            </div>
            {h.isCorrect ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
