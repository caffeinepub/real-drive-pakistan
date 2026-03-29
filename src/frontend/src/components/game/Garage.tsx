import { CARS, useGameStore } from "../../store/gameStore";

export default function Garage({ onBack }: { onBack: () => void }) {
  const { coins, selectedCar, unlockedCars, unlockCar, selectCar, spendCoins } =
    useGameStore();

  const handleBuy = (id: string, price: number) => {
    if (spendCoins(price)) {
      unlockCar(id);
      selectCar(id);
    } else {
      alert("Not enough coins!");
    }
  };

  return (
    <div
      className="min-h-screen p-6"
      style={{
        background: "linear-gradient(180deg, #07131F 0%, #0B1E2E 100%)",
      }}
    >
      <div className="flex items-center gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-xl"
          style={{
            background: "rgba(57,255,136,0.1)",
            border: "1px solid #39FF8840",
            color: "#39FF88",
          }}
        >
          ← Back
        </button>
        <h1 className="game-title text-3xl">Garage</h1>
        <div
          className="ml-auto flex items-center gap-2 px-3 py-1 rounded-full"
          style={{
            background: "rgba(215,183,106,0.15)",
            border: "1px solid #D7B76A40",
          }}
        >
          <span>🪙</span>
          <span
            className="gold-text font-bold"
            style={{ fontFamily: "Rajdhani" }}
          >
            {coins}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
        {CARS.map((car) => {
          const isUnlocked = unlockedCars.includes(car.id);
          const isSelected = selectedCar === car.id;
          return (
            <div
              key={car.id}
              className="glass-card rounded-2xl p-5"
              style={{
                borderColor: isSelected ? "#39FF88" : undefined,
                boxShadow: isSelected
                  ? "0 0 25px rgba(57,255,136,0.3)"
                  : undefined,
              }}
            >
              {/* Car visual */}
              <div className="relative h-24 mb-4 flex items-center justify-center">
                <CarShape color={car.color} />
                {!isUnlocked && (
                  <div
                    className="absolute inset-0 flex items-center justify-center rounded-xl"
                    style={{ background: "rgba(0,0,0,0.7)" }}
                  >
                    <span className="text-3xl">🔒</span>
                  </div>
                )}
              </div>
              <div
                className="font-bold mb-1"
                style={{
                  fontFamily: "Rajdhani",
                  color: isSelected ? "#39FF88" : "#fff",
                }}
              >
                {car.name}
              </div>
              <div className="grid grid-cols-2 gap-1 mb-3">
                <Stat label="HP" value={car.hp} max={320} />
                <Stat label="Top Speed" value={car.topSpeed} max={220} />
                <Stat label="Torque" value={car.torque} max={650} />
                <Stat label="Weight" value={car.weight} max={2700} />
              </div>
              {isUnlocked ? (
                <button
                  type="button"
                  onClick={() => selectCar(car.id)}
                  className="w-full py-2 rounded-lg text-sm font-bold uppercase"
                  style={{
                    fontFamily: "Rajdhani",
                    background: isSelected
                      ? "rgba(57,255,136,0.2)"
                      : "rgba(255,255,255,0.05)",
                    color: isSelected ? "#39FF88" : "#9AA9B5",
                    border: `1px solid ${isSelected ? "#39FF88" : "rgba(255,255,255,0.1)"}`,
                  }}
                >
                  {isSelected ? "✓ Selected" : "Select"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleBuy(car.id, car.price)}
                  className="w-full py-2 rounded-lg text-sm font-bold uppercase"
                  style={{
                    fontFamily: "Rajdhani",
                    background: "rgba(215,183,106,0.1)",
                    color: "#D7B76A",
                    border: "1px solid #D7B76A40",
                  }}
                >
                  🪙 {car.price} Unlock
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  max,
}: { label: string; value: number; max: number }) {
  return (
    <div>
      <div
        className="flex justify-between text-xs mb-0.5"
        style={{ color: "#9AA9B5" }}
      >
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div
        className="h-1 rounded-full"
        style={{ background: "rgba(255,255,255,0.1)" }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${(value / max) * 100}%`, background: "#39FF88" }}
        />
      </div>
    </div>
  );
}

function CarShape({ color }: { color: string }) {
  return (
    <svg
      aria-label="car diagram"
      role="img"
      viewBox="0 0 120 60"
      width="120"
      height="60"
    >
      <rect x="10" y="28" width="100" height="22" rx="4" fill={color} />
      <rect
        x="25"
        y="14"
        width="70"
        height="20"
        rx="6"
        fill={color}
        opacity="0.9"
      />
      <circle cx="28" cy="52" r="9" fill="#222" />
      <circle cx="28" cy="52" r="5" fill="#555" />
      <circle cx="92" cy="52" r="9" fill="#222" />
      <circle cx="92" cy="52" r="5" fill="#555" />
      <rect
        x="28"
        y="17"
        width="28"
        height="14"
        rx="3"
        fill="rgba(150,220,255,0.5)"
      />
      <rect
        x="64"
        y="17"
        width="28"
        height="14"
        rx="3"
        fill="rgba(150,220,255,0.5)"
      />
      <rect
        x="108"
        y="34"
        width="6"
        height="4"
        rx="1"
        fill="#FFD700"
        opacity="0.8"
      />
      <rect
        x="6"
        y="34"
        width="6"
        height="4"
        rx="1"
        fill="#FF4444"
        opacity="0.8"
      />
    </svg>
  );
}
