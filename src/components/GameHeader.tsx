export function GameHeader() {
  return (
    <header className="game-header">
      <div>
        <p className="game-header__eyebrow">Idle pet prototype</p>
        <h1>Still Loading</h1>
      </div>
      <div className="game-header__status" aria-label="Current build status">
        v0.1 foundation
      </div>
    </header>
  );
}
