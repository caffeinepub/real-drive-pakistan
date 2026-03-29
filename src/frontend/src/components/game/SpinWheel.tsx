import { useRef, useState } from "react";
import { useGameStore } from "../../store/gameStore";

const prizes = [
  { label: "50 Coins", value: 50, color: "#D7B76A" },
  { label: "100 Coins", value: 100, color: "#39FF88" },
  { label: "200 Coins", value: 200, color: "#4488FF" },
  { label: "25 Coins", value: 25, color: "#FF8844" },
  { label: "500 Coins", value: 500, color: "#FF44AA" },
  { label: "10 Coins", value: 10, color: "#888888" },
  { label: "150 Coins", value: 150, color: "#44FFCC" },
  { label: "75 Coins", value: 75, color: "#FFCC44" },
];

export default function SpinWheel({ onClose }: { onClose: () => void }) {
  const { canSpin, doSpin, addCoins } = useGameStore();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<(typeof prizes)[0] | null>(null);
  const currentRot = useRef(0);

  const spin = () => {
    if (!canSpin() || spinning) return;
    const idx = Math.floor(Math.random() * prizes.length);
    const extraSpins = 5 + Math.random() * 3;
    const targetAngle =
      360 * extraSpins +
      (360 - idx * (360 / prizes.length) - 180 / prizes.length);
    const newRot = currentRot.current + targetAngle;
    currentRot.current = newRot;
    setRotation(newRot);
    setSpinning(true);
    doSpin();
    setTimeout(() => {
      setSpinning(false);
      setResult(prizes[idx]);
      addCoins(prizes[idx].value);
    }, 4000);
  };

  const sliceAngle = 360 / prizes.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.85)" }}
    >
      <div className="glass-card rounded-3xl p-8 max-w-sm w-full mx-4 text-center">
        <h2 className="game-title text-3xl mb-2">Spin & Win!</h2>
        <p className="text-sm mb-6" style={{ color: "#9AA9B5" }}>
          Spin once per day for free coins
        </p>

        {/* Wheel */}
        <div className="relative mx-auto" style={{ width: 240, height: 240 }}>
          {/* Pointer */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10"
            style={{
              width: 0,
              height: 0,
              borderLeft: "10px solid transparent",
              borderRight: "10px solid transparent",
              borderTop: "20px solid #39FF88",
              filter: "drop-shadow(0 0 6px #39FF88)",
            }}
          />
          <svg
            aria-label="game graphic"
            role="img"
            width="240"
            height="240"
            viewBox="-120 -120 240 240"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? "transform 4s cubic-bezier(0.17,0.67,0.12,0.99)"
                : "none",
            }}
          >
            {prizes.map((prize, i) => {
              const start = i * sliceAngle - 90;
              const end = start + sliceAngle;
              const toRad = (d: number) => (d * Math.PI) / 180;
              const x1 = 110 * Math.cos(toRad(start));
              const y1 = 110 * Math.sin(toRad(start));
              const x2 = 110 * Math.cos(toRad(end));
              const y2 = 110 * Math.sin(toRad(end));
              const midAngle = (start + end) / 2;
              const tx = 70 * Math.cos(toRad(midAngle));
              const ty = 70 * Math.sin(toRad(midAngle));
              return (
                <g key={prize.label}>
                  <path
                    d={`M 0 0 L ${x1} ${y1} A 110 110 0 0 1 ${x2} ${y2} Z`}
                    fill={prize.color}
                    stroke="#07131F"
                    strokeWidth="2"
                    opacity="0.85"
                  />
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="Rajdhani"
                    transform={`rotate(${midAngle + 90}, ${tx}, ${ty})`}
                  >
                    {prize.label}
                  </text>
                </g>
              );
            })}
            <circle
              cx="0"
              cy="0"
              r="15"
              fill="#07131F"
              stroke="#39FF88"
              strokeWidth="3"
            />
          </svg>
        </div>

        {result && (
          <div
            className="mt-4 px-4 py-2 rounded-xl"
            style={{
              background: "rgba(57,255,136,0.15)",
              border: "1px solid #39FF88",
            }}
          >
            <span className="game-title text-xl">+{result.value} Coins!</span>
          </div>
        )}

        <button
          type="button"
          onClick={spin}
          disabled={!canSpin() || spinning}
          className="mt-4 w-full py-3 rounded-xl font-bold uppercase tracking-wider"
          style={{
            fontFamily: "Rajdhani",
            fontSize: "1.1rem",
            background:
              canSpin() && !spinning
                ? "rgba(57,255,136,0.15)"
                : "rgba(255,255,255,0.05)",
            color: canSpin() && !spinning ? "#39FF88" : "#666",
            border: `1px solid ${canSpin() && !spinning ? "#39FF88" : "#333"}`,
          }}
        >
          {spinning
            ? "Spinning..."
            : canSpin()
              ? "SPIN!"
              : "Come Back Tomorrow"}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 text-sm"
          style={{ color: "#9AA9B5" }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
