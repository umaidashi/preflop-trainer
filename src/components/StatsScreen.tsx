import type { HandResult } from "../data/types";
import { getAccuracy, getPositionAccuracy, getMostMissed } from "../hooks/useStore";

interface Props {
  history: HandResult[];
}

const POSITIONS = ["BTN", "CO", "HJ", "UTG"] as const;

export function StatsScreen({ history }: Props) {
  const accuracy = getAccuracy(history);
  const mostMissed = getMostMissed(history);

  return (
    <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-6 pb-6" style={{ touchAction: "pan-y" }}>
      {/* Header */}
      <h1 className="font-outfit text-[40px] font-[800] leading-[0.95] tracking-[-1px]">Stats</h1>

      {/* Hero Metrics */}
      <div className="flex items-end">
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="font-outfit text-[96px] font-[900] leading-[0.85] tracking-[-4px]">
            {accuracy}%
          </span>
          <span className="text-[13px] font-medium text-zinc-400">Accuracy</span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="font-outfit text-[48px] font-light leading-[0.9] tracking-[-1px]">
            {history.length}
          </span>
          <span className="text-[13px] font-medium text-zinc-400">Total Hands</span>
        </div>
      </div>

      {/* Position Breakdown */}
      <div className="flex flex-col gap-5">
        <span className="font-outfit text-[11px] font-bold tracking-[2px] text-zinc-400">
          BY POSITION
        </span>
        <div className="flex gap-3">
          {POSITIONS.map((pos) => (
            <div key={pos} className="flex flex-1 flex-col gap-1.5 rounded-2xl bg-zinc-100 p-4">
              <span className="font-outfit text-[24px] font-[800] tracking-[-0.5px]">
                {getPositionAccuracy(history, pos)}%
              </span>
              <span className="text-[12px] text-zinc-500">{pos}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Most Missed */}
      <div className="flex flex-col gap-5">
        <span className="font-outfit text-[11px] font-bold tracking-[2px] text-zinc-400">
          MOST MISSED
        </span>
        {mostMissed.length === 0 ? (
          <div className="rounded-2xl bg-zinc-100 p-4 text-center text-[13px] text-zinc-400">
            Play more hands to see stats
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-black">
            {mostMissed.map((m, i) => (
              <div
                key={m.hand}
                className={`flex items-center gap-3 p-4 ${
                  i < mostMissed.length - 1 ? "border-b border-zinc-800" : ""
                }`}
              >
                <span className="font-outfit text-[20px] font-[800] text-white">{m.hand}</span>
                <span className="text-[12px] text-zinc-400">Misjudged {m.missed} times</span>
                <div className="flex-1" />
                <span className="font-outfit text-[16px] font-semibold text-white">{m.accuracy}%</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
