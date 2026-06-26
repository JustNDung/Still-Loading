import { ReactNode } from "react";
import { GameHeader } from "./GameHeader";

interface GameLayoutProps {
  petArea: ReactNode;
  statsPanel: ReactNode;
  actions: ReactNode;
  dialogue: ReactNode;
  miniGames?: ReactNode;
  upgradePanel?: ReactNode;
}

export function GameLayout({
  petArea,
  statsPanel,
  actions,
  dialogue,
  miniGames,
  upgradePanel,
}: GameLayoutProps) {
  return (
    <div className="app-shell">
      <GameHeader />
      <main className="game-layout">
        <section className="pet-stage" aria-label="Loading pet habitat">
          {petArea}
          {dialogue}
        </section>
        <aside className="side-panel" aria-label="Pet controls and status">
          {statsPanel}
          {actions}
          {miniGames}
          {upgradePanel}
        </aside>
      </main>
    </div>
  );
}
