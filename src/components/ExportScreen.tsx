import type { HandResult, TableSize } from "../data/types";
import { getTodayHands, getSessionCount } from "../hooks/useStore";

interface Props {
  history: HandResult[];
  tableSize: TableSize;
  onTableSizeChange: (size: TableSize) => void;
  onClear: () => void;
}

function downloadCSV(hands: HandResult[], filename: string) {
  const header = "hand,position,suited,userAnswer,correctAnswer,isCorrect,timestamp\n";
  const rows = hands
    .map(
      (h) =>
        `${h.hand},${h.position},${h.suited},${h.userAnswer},${h.correctAnswer},${h.isCorrect},${new Date(h.timestamp).toISOString()}`
    )
    .join("\n");
  const blob = new Blob([header + rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadJSON(hands: HandResult[], filename: string) {
  const blob = new Blob([JSON.stringify(hands, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportScreen({ history, tableSize, onTableSizeChange, onClear }: Props) {
  const todayHands = getTodayHands(history);
  const sessionCount = getSessionCount(history);

  const exportOptions = [
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          <path d="M10 13H8" />
          <path d="M16 17H8" />
          <path d="M16 13h-2" />
        </svg>
      ),
      title: "All History (CSV)",
      desc: `${history.length} hands · ${sessionCount} sessions`,
      action: () => downloadCSV(history, "preflop-history-all.csv"),
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M3 10h18" />
        </svg>
      ),
      title: "Today Only (CSV)",
      desc: `${todayHands.length} hands · 1 session`,
      action: () => downloadCSV(todayHands, "preflop-history-today.csv"),
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" />
          <path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" />
        </svg>
      ),
      title: "Raw Data (JSON)",
      desc: "Full dataset with metadata",
      action: () => downloadJSON(history, "preflop-data.json"),
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-8 px-6 pb-6">
      {/* Header */}
      <h1 className="font-outfit text-[40px] font-[800] leading-[0.95] tracking-[-1px]">Export</h1>

      {/* Description */}
      <p className="text-[14px] leading-[1.4] text-zinc-500">
        Export your training data as CSV for analysis in spreadsheets or other tools.
      </p>

      {/* Export Options */}
      <div className="flex flex-col gap-3">
        {exportOptions.map((opt) => (
          <button
            key={opt.title}
            onClick={opt.action}
            className="flex items-center gap-4 rounded-2xl bg-zinc-100 p-5 text-left"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-black">
              {opt.icon}
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <span className="font-outfit text-[16px] font-semibold">{opt.title}</span>
              <span className="text-[12px] text-zinc-400">{opt.desc}</span>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A1A1AA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        ))}
      </div>

      {/* Settings */}
      <div className="flex flex-col gap-5">
        <span className="font-outfit text-[11px] font-bold tracking-[2px] text-zinc-400">SETTINGS</span>
        <div className="overflow-hidden rounded-2xl bg-zinc-100">
          <button
            onClick={() => onTableSizeChange(tableSize === "6-max" ? "9-max" : "6-max")}
            className="flex w-full items-center gap-3 border-b border-zinc-200 px-5 py-4"
          >
            <span className="text-[14px] font-medium">Table Size</span>
            <div className="flex-1" />
            <span className="text-[14px] text-zinc-400">{tableSize}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D4D4D8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <div className="flex w-full items-center gap-3 border-b border-zinc-200 px-5 py-4">
            <span className="text-[14px] font-medium">Position Filter</span>
            <div className="flex-1" />
            <span className="text-[14px] text-zinc-400">All</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D4D4D8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
          <button onClick={onClear} className="flex w-full items-center px-5 py-4">
            <span className="text-[14px] font-medium text-red-600">Reset All Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
