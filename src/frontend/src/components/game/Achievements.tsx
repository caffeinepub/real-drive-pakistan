import { useGameStore } from "../../store/gameStore";

export default function Achievements({ onClose }: { onClose: () => void }) {
  const { achievements } = useGameStore();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.85)" }}
    >
      <div className="glass-card rounded-3xl p-8 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="game-title text-3xl">Achievements</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-2xl"
            style={{ color: "#9AA9B5" }}
          >
            ✕
          </button>
        </div>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {achievements.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-4 p-3 rounded-xl"
              style={{
                background: a.unlocked
                  ? "rgba(57,255,136,0.08)"
                  : "rgba(255,255,255,0.03)",
                border: `1px solid ${a.unlocked ? "#39FF8840" : "rgba(255,255,255,0.05)"}`,
              }}
            >
              <div className="text-2xl">{a.unlocked ? "🏆" : "🔒"}</div>
              <div>
                <div
                  className="font-bold text-sm"
                  style={{
                    fontFamily: "Rajdhani",
                    color: a.unlocked ? "#39FF88" : "#666",
                  }}
                >
                  {a.name}
                </div>
                <div className="text-xs" style={{ color: "#9AA9B5" }}>
                  {a.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
