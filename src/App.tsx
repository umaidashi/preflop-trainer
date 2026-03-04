import { useStore, getSessionCount } from "./hooks/useStore";
import { TabBar } from "./components/TabBar";
import { TrainScreen } from "./components/TrainScreen";
import { HistoryScreen } from "./components/HistoryScreen";
import { StatsScreen } from "./components/StatsScreen";
import { ExportScreen } from "./components/ExportScreen";

function App() {
  const { tab, setTab, history, addResult, clearHistory, tableSize, setTableSize } = useStore();

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {/* Status bar spacer */}
      <div className="h-[env(safe-area-inset-top,0px)]" />
      <div className="h-[44px]" />

      {/* Screen content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {tab === "train" && (
          <TrainScreen
            sessionCount={getSessionCount(history) || 1}
            onResult={addResult}
          />
        )}
        {tab === "history" && (
          <HistoryScreen history={history} onClear={clearHistory} />
        )}
        {tab === "stats" && <StatsScreen history={history} />}
        {tab === "export" && (
          <ExportScreen
            history={history}
            tableSize={tableSize}
            onTableSizeChange={setTableSize}
            onClear={clearHistory}
          />
        )}
      </div>

      {/* Tab Bar */}
      <TabBar active={tab} onTabChange={setTab} />

      {/* Safe area bottom */}
      <div className="h-[env(safe-area-inset-bottom,0px)]" />
    </div>
  );
}

export default App;
