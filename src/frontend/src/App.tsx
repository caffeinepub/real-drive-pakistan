import { useState } from "react";
import GameScene from "./components/game/GameScene";
import Garage from "./components/game/Garage";
import MainMenu from "./components/game/MainMenu";
import { useGameStore } from "./store/gameStore";

export type Screen = "menu" | "garage" | "game" | "results";
export type GameMode = "freeDrive" | "career" | "drivingSchool" | "parking";

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [gameMode, setGameMode] = useState<GameMode>("freeDrive");
  const { sessionScore } = useGameStore();

  const startGame = (mode: GameMode) => {
    setGameMode(mode);
    setScreen("game");
  };

  const goToMenu = () => setScreen("menu");
  const goToGarage = () => setScreen("garage");

  if (screen === "game") {
    return <GameScene mode={gameMode} onExit={goToMenu} />;
  }

  if (screen === "garage") {
    return <Garage onBack={goToMenu} />;
  }

  if (screen === "results") {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#07131F" }}
      >
        <div className="glass-card p-10 rounded-2xl text-center">
          <h2 className="game-title text-4xl mb-4">Mission Complete</h2>
          <p className="gold-text text-2xl mb-2">Score: {sessionScore}</p>
          <button
            type="button"
            className="mt-6 px-8 py-3 rounded-lg neon-border game-title text-lg"
            onClick={goToMenu}
          >
            Main Menu
          </button>
        </div>
      </div>
    );
  }

  return <MainMenu onStart={startGame} onGarage={goToGarage} />;
}
