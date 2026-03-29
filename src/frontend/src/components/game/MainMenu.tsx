import { useEffect, useState } from "react";
import type { GameMode } from "../../App";
import { useGameStore } from "../../store/gameStore";
import Achievements from "./Achievements";
import DailyReward from "./DailyReward";
import SpinWheel from "./SpinWheel";

interface Props {
  onStart: (mode: GameMode) => void;
  onGarage: () => void;
}

const modes: { id: GameMode; label: string; icon: string; desc: string }[] = [
  {
    id: "freeDrive",
    label: "Free Drive",
    icon: "🛣️",
    desc: "Explore Pakistan freely",
  },
  {
    id: "career",
    label: "Career",
    icon: "🗺️",
    desc: "Taxi & delivery missions",
  },
  {
    id: "drivingSchool",
    label: "Driving School",
    icon: "📋",
    desc: "Learn & earn coins",
  },
  {
    id: "parking",
    label: "Parking Challenge",
    icon: "🅿️",
    desc: "Park with precision",
  },
];

export default function MainMenu({ onStart, onGarage }: Props) {
  const { coins, xp, level, achievements, claimDailyReward, canSpin } =
    useGameStore();
  const [showSpin, setShowSpin] = useState(false);
  const [showDaily, setShowDaily] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [dailyReward, setDailyReward] = useState(0);

  useEffect(() => {
    const reward = claimDailyReward();
    if (reward > 0) {
      setDailyReward(reward);
      setShowDaily(true);
    }
  }, [claimDailyReward]);

  const xpToNext = 500 - (xp % 500);
  const xpProgress = ((xp % 500) / 500) * 100;
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #07131F 0%, #0B1E2E 50%, #071015 100%)",
      }}
    >
      {/* Animated background dots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: stable decorative array
            key={`star-${i}`}
            className="absolute rounded-full"
            style={{
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              background: "#39FF88",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.1,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 relative z-10">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
            style={{
              background: "rgba(57,255,136,0.15)",
              border: "1px solid #39FF8840",
            }}
          >
            🚗
          </div>
          <div>
            <div className="text-xs" style={{ color: "#9AA9B5" }}>
              DRIVER
            </div>
            <div
              className="font-bold text-sm"
              style={{ fontFamily: "Rajdhani" }}
            >
              Ali Khan
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div
            className="flex items-center gap-2 px-3 py-1 rounded-full"
            style={{
              background: "rgba(215,183,106,0.15)",
              border: "1px solid #D7B76A40",
            }}
          >
            <span>🪙</span>
            <span
              className="gold-text font-bold text-sm"
              style={{ fontFamily: "Rajdhani" }}
            >
              {coins.toLocaleString()}
            </span>
          </div>
          <div
            className="flex items-center gap-1 px-3 py-1 rounded-full text-xs"
            style={{
              background: "rgba(57,255,136,0.15)",
              border: "1px solid #39FF8840",
            }}
          >
            <span style={{ color: "#39FF88" }}>LVL {level}</span>
            <span style={{ color: "#9AA9B5" }}>ACTIVE</span>
          </div>
        </div>
      </div>

      {/* XP Bar */}
      <div className="px-6 mb-2 relative z-10">
        <div
          className="flex justify-between text-xs mb-1"
          style={{ color: "#9AA9B5" }}
        >
          <span>XP: {xp}</span>
          <span>{xpToNext} to next level</span>
        </div>
        <div
          className="h-1 rounded-full"
          style={{ background: "rgba(255,255,255,0.1)" }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${xpProgress}%`,
              background: "linear-gradient(90deg, #39FF88, #00E6B8)",
              boxShadow: "0 0 8px #39FF88",
            }}
          />
        </div>
      </div>

      {/* Title */}
      <div className="text-center py-8 relative z-10">
        <div className="speed-line">
          <h1
            className="game-title"
            style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)", lineHeight: 1 }}
          >
            REAL DRIVE
          </h1>
          <div
            className="game-title"
            style={{
              fontSize: "clamp(1.5rem, 5vw, 2.5rem)",
              color: "#D7B76A",
              textShadow: "0 0 15px #D7B76A80",
            }}
          >
            PAKISTAN
          </div>
        </div>
        <p
          className="mt-2 text-sm tracking-widest uppercase"
          style={{ color: "#9AA9B5" }}
        >
          Welcome, Driver! Choose Your Adventure
        </p>
      </div>

      {/* Mode Cards */}
      <div className="px-6 grid grid-cols-2 gap-4 max-w-2xl mx-auto relative z-10">
        {modes.map((mode) => (
          <button
            type="button"
            key={mode.id}
            className="mode-card rounded-2xl p-5 text-left"
            onClick={() => onStart(mode.id)}
          >
            <div className="text-3xl mb-2">{mode.icon}</div>
            <div
              className="font-bold uppercase tracking-wide gold-text text-sm mb-1"
              style={{ fontFamily: "Rajdhani" }}
            >
              {mode.label}
            </div>
            <div className="text-xs" style={{ color: "#9AA9B5" }}>
              {mode.desc}
            </div>
          </button>
        ))}
      </div>

      {/* Bottom Buttons */}
      <div className="px-6 mt-6 flex flex-wrap justify-center gap-3 relative z-10">
        <button
          type="button"
          className="px-5 py-2 rounded-xl text-sm font-semibold neon-border"
          style={{
            fontFamily: "Rajdhani",
            color: "#39FF88",
            background: "rgba(57,255,136,0.08)",
          }}
          onClick={onGarage}
        >
          🚘 Garage
        </button>
        <button
          type="button"
          className="px-5 py-2 rounded-xl text-sm font-semibold"
          style={{
            fontFamily: "Rajdhani",
            color: "#D7B76A",
            background: "rgba(215,183,106,0.1)",
            border: "1px solid #D7B76A40",
          }}
          onClick={() => setShowSpin(true)}
        >
          🎰 Spin {canSpin() ? "(Available)" : "(Used)"}
        </button>
        <button
          type="button"
          className="px-5 py-2 rounded-xl text-sm font-semibold"
          style={{
            fontFamily: "Rajdhani",
            color: "#9AA9B5",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
          onClick={() => setShowAchievements(true)}
        >
          🏆 Achievements ({unlockedCount}/{achievements.length})
        </button>
      </div>

      {/* Speedometer Decoration */}
      <div className="absolute bottom-6 left-6 z-10 hidden md:block">
        <SpeedometerDecor speed={0} />
      </div>

      {showSpin && <SpinWheel onClose={() => setShowSpin(false)} />}
      {showDaily && (
        <DailyReward coins={dailyReward} onClose={() => setShowDaily(false)} />
      )}
      {showAchievements && (
        <Achievements onClose={() => setShowAchievements(false)} />
      )}
    </div>
  );
}

function SpeedometerDecor({ speed }: { speed: number }) {
  const maxSpeed = 200;
  const angle = (speed / maxSpeed) * 270 - 135;
  const r = 50;
  const cx = 70;
  const cy = 70;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const arcPath = (startAngle: number, endAngle: number) => {
    const s = {
      x: cx + r * Math.cos(toRad(startAngle)),
      y: cy + r * Math.sin(toRad(startAngle)),
    };
    const e = {
      x: cx + r * Math.cos(toRad(endAngle)),
      y: cy + r * Math.sin(toRad(endAngle)),
    };
    const largeArc = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  };
  const needleX = cx + (r - 10) * Math.cos(toRad(angle));
  const needleY = cy + (r - 10) * Math.sin(toRad(angle));
  return (
    <div
      className="glass-card rounded-2xl p-3 text-center"
      style={{ width: 140 }}
    >
      <svg
        aria-label="game graphic"
        role="img"
        width="140"
        height="140"
        viewBox="0 0 140 140"
      >
        <path
          d={arcPath(-135, 135)}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={arcPath(-135, angle)}
          fill="none"
          stroke="#2CFF86"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 6px #2CFF86)" }}
        />
        <line
          x1={cx}
          y1={cy}
          x2={needleX}
          y2={needleY}
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="4" fill="#39FF88" />
        <text
          x={cx}
          y={cy + 20}
          textAnchor="middle"
          fill="#fff"
          fontSize="14"
          fontWeight="bold"
          fontFamily="Rajdhani"
        >
          {speed}
        </text>
        <text
          x={cx}
          y={cy + 32}
          textAnchor="middle"
          fill="#9AA9B5"
          fontSize="8"
        >
          KM/H
        </text>
      </svg>
      <div
        className="text-xs mt-1"
        style={{ color: "#9AA9B5", fontFamily: "Rajdhani" }}
      >
        PAKISTAN TRAFFIC
      </div>
      <div
        className="text-xs px-2 py-0.5 rounded-full mt-1"
        style={{ background: "rgba(57,255,136,0.15)", color: "#39FF88" }}
      >
        ACTIVE
      </div>
    </div>
  );
}
