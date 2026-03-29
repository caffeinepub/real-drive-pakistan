import { useEffect, useRef, useState } from "react";
import type { GameMode } from "../../App";

interface Props {
  carStateRef: React.MutableRefObject<{
    speed: number;
    fuel: number;
    damage: number;
    gear: number;
    drifting: boolean;
    totalDist: number;
    driftTime: number;
  }>;
  mode: GameMode;
  timer: number;
  score: number;
  isDay: boolean;
  isRain: boolean;
  onToggleDay: () => void;
  onToggleRain: () => void;
  onPause: () => void;
  inputRef: React.MutableRefObject<{
    forward: boolean;
    back: boolean;
    left: boolean;
    right: boolean;
    handbrake: boolean;
  }>;
}

export default function HUD({
  carStateRef,
  mode,
  timer,
  score,
  isDay,
  isRain,
  onToggleDay,
  onToggleRain,
  onPause,
  inputRef,
}: Props) {
  const [display, setDisplay] = useState({
    speed: 0,
    fuel: 100,
    damage: 0,
    gear: 1,
    drifting: false,
  });

  useEffect(() => {
    const id = setInterval(() => {
      const s = carStateRef.current;
      setDisplay({
        speed: s.speed,
        fuel: Math.round(s.fuel),
        damage: Math.round(s.damage),
        gear: s.gear,
        drifting: s.drifting,
      });
    }, 50);
    return () => clearInterval(id);
  }, [carStateRef]);

  const modeLabels: Record<GameMode, string> = {
    freeDrive: "FREE DRIVE",
    career: "CAREER",
    drivingSchool: "DRIVING SCHOOL",
    parking: "PARKING",
  };

  return (
    <div
      className="hud-overlay absolute inset-0 pointer-events-none"
      style={{ zIndex: 20 }}
    >
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex justify-between items-start p-3 pointer-events-none">
        {/* Mode badge */}
        <div
          className="px-3 py-1 rounded-lg text-xs font-bold uppercase"
          style={{
            fontFamily: "Rajdhani",
            background: "rgba(57,255,136,0.15)",
            border: "1px solid #39FF8840",
            color: "#39FF88",
          }}
        >
          {modeLabels[mode]}
        </div>
        {/* Controls */}
        <div className="flex gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={onToggleDay}
            className="px-2 py-1 rounded text-xs"
            style={{
              background: "rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.2)",
              color: "#fff",
            }}
          >
            {isDay ? "🌙" : "☀️"}
          </button>
          <button
            type="button"
            onClick={onToggleRain}
            className="px-2 py-1 rounded text-xs"
            style={{
              background: "rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.2)",
              color: "#fff",
            }}
          >
            {isRain ? "🌤️" : "🌧️"}
          </button>
          <button
            type="button"
            onClick={onPause}
            className="px-2 py-1 rounded text-xs"
            style={{
              background: "rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.2)",
              color: "#fff",
            }}
          >
            ⏸️
          </button>
        </div>
      </div>

      {/* Timer (missions) */}
      {mode !== "freeDrive" && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2">
          <div
            className="px-4 py-2 rounded-xl text-center"
            style={{
              background: "rgba(0,0,0,0.6)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <div
              className="text-2xl font-bold"
              style={{
                fontFamily: "Rajdhani",
                color: timer < 15 ? "#FF4444" : "#fff",
              }}
            >
              {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}
            </div>
            <div className="text-xs" style={{ color: "#9AA9B5" }}>
              Score: {score}
            </div>
          </div>
        </div>
      )}

      {/* Speedometer - bottom left */}
      <div className="absolute bottom-24 left-4 md:bottom-4">
        <Speedometer speed={display.speed} />
      </div>

      {/* Gear & Status - bottom center */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 text-center md:bottom-4">
        <div
          className="px-3 py-1 rounded-lg"
          style={{
            background: "rgba(0,0,0,0.6)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div
            className="text-3xl font-bold"
            style={{ fontFamily: "Rajdhani", color: "#39FF88" }}
          >
            {display.gear}
          </div>
          <div className="text-xs" style={{ color: "#9AA9B5" }}>
            GEAR
          </div>
        </div>
        {display.drifting && (
          <div
            className="mt-1 px-2 py-0.5 rounded text-xs font-bold uppercase animate-pulse"
            style={{
              background: "rgba(255,136,0,0.3)",
              color: "#FF8800",
              border: "1px solid #FF880060",
            }}
          >
            DRIFT!
          </div>
        )}
      </div>

      {/* Fuel & Damage - bottom right */}
      <div className="absolute bottom-24 right-4 space-y-2 md:bottom-4">
        <BarIndicator
          label="Fuel"
          value={display.fuel}
          color={display.fuel < 20 ? "#FF4444" : "#39FF88"}
          icon="⛽"
        />
        <BarIndicator
          label="Damage"
          value={100 - display.damage}
          color={display.damage > 50 ? "#FF4444" : "#FF8800"}
          icon="🔧"
        />
      </div>

      {/* Controls tip */}
      <div
        className="absolute top-1/2 right-4 -translate-y-1/2 text-xs hidden md:block"
        style={{ color: "rgba(255,255,255,0.3)" }}
      >
        <div>W/↑ Gas</div>
        <div>S/↓ Brake</div>
        <div>A/← Left</div>
        <div>D/→ Right</div>
        <div>Space HBrake</div>
        <div>Esc Pause</div>
      </div>

      {/* Mobile Touch Controls */}
      <MobileControls inputRef={inputRef} />
    </div>
  );
}

function Speedometer({ speed }: { speed: number }) {
  const maxSpeed = 200;
  const angle = (speed / maxSpeed) * 270 - 135;
  const r = 48;
  const cx = 60;
  const cy = 60;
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
  const needleAngle = angle;
  const needleX = cx + (r - 8) * Math.cos(toRad(needleAngle));
  const needleY = cy + (r - 8) * Math.sin(toRad(needleAngle));
  return (
    <div
      style={{
        background: "rgba(0,0,0,0.7)",
        border: "1px solid rgba(57,255,136,0.3)",
        borderRadius: 16,
        padding: 4,
      }}
    >
      <svg
        aria-label="game graphic"
        role="img"
        width="120"
        height="120"
        viewBox="0 0 120 120"
      >
        <path
          d={arcPath(-135, 135)}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={arcPath(-135, Math.min(angle, 135))}
          fill="none"
          stroke="#2CFF86"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 4px #2CFF86)" }}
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
        <circle cx={cx} cy={cy} r="5" fill="#39FF88" />
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          fill="#fff"
          fontSize="16"
          fontWeight="bold"
          fontFamily="Rajdhani"
        >
          {speed}
        </text>
        <text
          x={cx}
          y={cy + 28}
          textAnchor="middle"
          fill="#9AA9B5"
          fontSize="7"
        >
          KM/H
        </text>
        {[0, 50, 100, 150, 200].map((v) => {
          const a = (v / maxSpeed) * 270 - 135;
          const tx = cx + (r + 8) * Math.cos(toRad(a));
          const ty = cy + (r + 8) * Math.sin(toRad(a));
          return (
            <text
              key={v}
              x={tx}
              y={ty}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#666"
              fontSize="6"
            >
              {v}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function BarIndicator({
  label,
  value,
  color,
  icon,
}: { label: string; value: number; color: string; icon: string }) {
  return (
    <div
      className="flex items-center gap-2"
      style={{
        background: "rgba(0,0,0,0.6)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 8,
        padding: "4px 8px",
        minWidth: 100,
      }}
    >
      <span className="text-sm">{icon}</span>
      <div className="flex-1">
        <div
          className="flex justify-between text-xs mb-0.5"
          style={{ fontFamily: "Rajdhani" }}
        >
          <span style={{ color: "#9AA9B5" }}>{label}</span>
          <span style={{ color }}>{value}%</span>
        </div>
        <div
          className="h-1.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.1)" }}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${value}%`,
              background: color,
              boxShadow: `0 0 4px ${color}`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function MobileControls({
  inputRef,
}: {
  inputRef: React.MutableRefObject<{
    forward: boolean;
    back: boolean;
    left: boolean;
    right: boolean;
    handbrake: boolean;
  }>;
}) {
  const setInput = (key: keyof typeof inputRef.current, val: boolean) => {
    inputRef.current[key] = val;
  };

  const btn = (
    label: string,
    key: keyof typeof inputRef.current,
    style: React.CSSProperties,
  ) => (
    <button
      type="button"
      className="select-none touch-none"
      style={{
        ...style,
        background: "rgba(255,255,255,0.1)",
        border: "2px solid rgba(255,255,255,0.3)",
        borderRadius: 12,
        color: "#fff",
        fontFamily: "Rajdhani",
        fontWeight: 700,
        fontSize: 14,
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        setInput(key, true);
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        setInput(key, false);
      }}
      onPointerLeave={(e) => {
        e.preventDefault();
        setInput(key, false);
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      className="absolute bottom-0 left-0 right-0 flex justify-between items-end p-3 md:hidden pointer-events-auto"
      style={{ height: 120 }}
    >
      {/* Left: steering */}
      <div className="relative" style={{ width: 120, height: 100 }}>
        {btn("◀", "left", {
          position: "absolute",
          left: 0,
          top: 25,
          width: 50,
          height: 50,
        })}
        {btn("▶", "right", {
          position: "absolute",
          right: 0,
          top: 25,
          width: 50,
          height: 50,
        })}
      </div>
      {/* Center: handbrake */}
      <div>{btn("HB", "handbrake", { width: 50, height: 50 })}</div>
      {/* Right: gas/brake */}
      <div className="relative" style={{ width: 120, height: 100 }}>
        {btn("GAS", "forward", {
          position: "absolute",
          right: 0,
          top: 0,
          width: 55,
          height: 45,
          background: "rgba(57,255,136,0.2)",
          borderColor: "#39FF88",
        })}
        {btn("BRK", "back", {
          position: "absolute",
          right: 0,
          bottom: 0,
          width: 55,
          height: 45,
          background: "rgba(255,68,68,0.2)",
          borderColor: "#FF4444",
        })}
      </div>
    </div>
  );
}
