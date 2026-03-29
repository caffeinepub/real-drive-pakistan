export default function DailyReward({
  coins,
  onClose,
}: { coins: number; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.85)" }}
    >
      <div className="glass-card rounded-3xl p-10 max-w-xs w-full mx-4 text-center">
        <div className="text-5xl mb-4">🎁</div>
        <h2 className="game-title text-3xl mb-2">Daily Reward!</h2>
        <p className="mb-2" style={{ color: "#9AA9B5" }}>
          Welcome back, Driver!
        </p>
        <div
          className="py-4 rounded-xl my-4"
          style={{
            background: "rgba(215,183,106,0.15)",
            border: "1px solid #D7B76A40",
          }}
        >
          <span
            className="text-4xl font-bold gold-text"
            style={{ fontFamily: "Rajdhani" }}
          >
            +{coins}
          </span>
          <div className="text-sm mt-1 gold-text">Coins Earned</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl font-bold uppercase tracking-wider neon-border"
          style={{
            fontFamily: "Rajdhani",
            color: "#39FF88",
            background: "rgba(57,255,136,0.1)",
            fontSize: "1.1rem",
          }}
        >
          Claim!
        </button>
      </div>
    </div>
  );
}
