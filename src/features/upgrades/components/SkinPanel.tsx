import { skins } from "../../../data/skins";
import { GameState } from "../../../types/game";

interface SkinPanelProps {
  gameState: GameState;
  onSelectSkin: (skinId: string) => void;
}

export function SkinPanel({ gameState, onSelectSkin }: SkinPanelProps) {
  return (
    <section className="panel-section skin-panel" aria-labelledby="skins-title">
      <h2 id="skins-title">Skins</h2>
      <div className="skin-list">
        {skins.map((skin) => {
          const unlocked = gameState.unlockedSkinIds.includes(skin.id);
          const selected = gameState.selectedSkinId === skin.id;

          return (
            <article className={`skin-card skin-card--${skin.rarity}`} key={skin.id}>
              <div>
                <strong>{skin.name}</strong>
                <span>{skin.rarity}</span>
              </div>
              <p>{skin.description}</p>
              <button type="button" disabled={!unlocked || selected} onClick={() => onSelectSkin(skin.id)}>
                {selected ? "Equipped" : unlocked ? "Equip" : "Locked"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
