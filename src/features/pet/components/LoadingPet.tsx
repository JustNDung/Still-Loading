import { PetMood, PetStage } from "../../../types/game";

interface LoadingPetProps {
  progress: number;
  mood: PetMood;
  stage: PetStage;
  spinStability: number;
  skinClass: string;
  evolutionClass: string;
  feedbackClass?: string;
}

export function LoadingPet({
  progress,
  mood,
  stage,
  spinStability,
  skinClass,
  evolutionClass,
  feedbackClass = "",
}: LoadingPetProps) {
  const displayedProgress = Math.floor(progress);
  const spinDuration = `${Math.max(0.65, 2.1 - spinStability / 75).toFixed(2)}s`;

  return (
    <div
      className={`loading-pet loading-pet--${mood} ${skinClass} ${evolutionClass} ${feedbackClass}`}
      aria-label={`Loading pet is ${mood} at ${displayedProgress}%`}
    >
      <div className="loading-pet__halo" />
      <div className="loading-pet__body">
        <div className="loading-pet__ring" style={{ animationDuration: spinDuration }} />
        <div className="loading-pet__face">
          <span className="loading-pet__eye" />
          <span className="loading-pet__mouth" />
          <span className="loading-pet__eye" />
        </div>
      </div>
      <div className="loading-pet__readout">
        <strong>{displayedProgress}%</strong>
        <span>{stage}</span>
        <em className={`mood-badge mood-badge--${mood}`}>{mood}</em>
      </div>
    </div>
  );
}
