import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { GameMode } from "../../App";
import { CARS, useGameStore } from "../../store/gameStore";
import HUD from "./HUD";

interface Props {
  mode: GameMode;
  onExit: () => void;
}

export default function GameScene({ mode, onExit }: Props) {
  const [paused, setPaused] = useState(false);
  const [missionComplete, setMissionComplete] = useState(false);
  const [missionFail, setMissionFail] = useState(false);
  const [timer, setTimer] = useState(
    mode === "career" ? 90 : mode === "drivingSchool" ? 60 : 999,
  );
  const [score, setScore] = useState(0);
  const {
    isDay,
    isRain,
    toggleDay,
    toggleRain,
    addCoins,
    addXP,
    addDistance,
    unlockAchievement,
    setSessionScore,
    selectedCar,
  } = useGameStore();
  const carData = CARS.find((c) => c.id === selectedCar) || CARS[0];

  const carStateRef = useRef({
    speed: 0,
    fuel: 100,
    damage: 0,
    gear: 1,
    drifting: false,
    totalDist: 0,
    driftTime: 0,
  });

  const inputRef = useRef({
    forward: false,
    back: false,
    left: false,
    right: false,
    handbrake: false,
  });

  useEffect(() => {
    unlockAchievement("first_drive");
  }, [unlockAchievement]);

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "w" || e.key === "ArrowUp") inputRef.current.forward = true;
      if (e.key === "s" || e.key === "ArrowDown") inputRef.current.back = true;
      if (e.key === "a" || e.key === "ArrowLeft") inputRef.current.left = true;
      if (e.key === "d" || e.key === "ArrowRight")
        inputRef.current.right = true;
      if (e.key === " ") {
        e.preventDefault();
        inputRef.current.handbrake = true;
      }
      if (e.key === "Escape") setPaused((p) => !p);
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "w" || e.key === "ArrowUp")
        inputRef.current.forward = false;
      if (e.key === "s" || e.key === "ArrowDown") inputRef.current.back = false;
      if (e.key === "a" || e.key === "ArrowLeft") inputRef.current.left = false;
      if (e.key === "d" || e.key === "ArrowRight")
        inputRef.current.right = false;
      if (e.key === " ") inputRef.current.handbrake = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Timer
  useEffect(() => {
    if (mode === "freeDrive" || paused || missionComplete || missionFail)
      return;
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          setMissionFail(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [mode, paused, missionComplete, missionFail]);

  const handleMissionComplete = useCallback(() => {
    const earned = Math.floor(timer * 10 + score);
    addCoins(earned);
    addXP(earned);
    setSessionScore(earned);
    if (mode === "career") unlockAchievement("career1");
    if (mode === "parking") unlockAchievement("parking1");
    setMissionComplete(true);
  }, [timer, score, addCoins, addXP, setSessionScore, unlockAchievement, mode]);

  return (
    <div className="relative w-full h-screen" style={{ background: "#07131F" }}>
      <Canvas
        camera={{ position: [0, 5, 12], fov: 60 }}
        style={{ width: "100%", height: "100%" }}
        gl={{ antialias: true }}
      >
        <Scene
          mode={mode}
          isDay={isDay}
          isRain={isRain}
          paused={paused}
          inputRef={inputRef}
          carStateRef={carStateRef}
          carData={carData}
          onMissionComplete={handleMissionComplete}
          onScoreUpdate={setScore}
          onDistanceUpdate={(km) => {
            addDistance(km);
          }}
        />
      </Canvas>

      <HUD
        carStateRef={carStateRef}
        mode={mode}
        timer={timer}
        score={score}
        isDay={isDay}
        isRain={isRain}
        onToggleDay={toggleDay}
        onToggleRain={toggleRain}
        onPause={() => setPaused((p) => !p)}
        inputRef={inputRef}
      />

      {/* Pause Menu */}
      {paused && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div className="glass-card rounded-3xl p-10 text-center">
            <h2 className="game-title text-4xl mb-6">Paused</h2>
            <button
              type="button"
              className="block w-full py-3 rounded-xl mb-3 neon-border"
              style={{
                fontFamily: "Rajdhani",
                color: "#39FF88",
                background: "rgba(57,255,136,0.1)",
              }}
              onClick={() => setPaused(false)}
            >
              Resume
            </button>
            <button
              type="button"
              className="block w-full py-3 rounded-xl"
              style={{
                fontFamily: "Rajdhani",
                color: "#FF4444",
                background: "rgba(255,68,68,0.1)",
                border: "1px solid rgba(255,68,68,0.3)",
              }}
              onClick={onExit}
            >
              Exit to Menu
            </button>
          </div>
        </div>
      )}

      {/* Mission Complete */}
      {missionComplete && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.8)" }}
        >
          <div className="glass-card rounded-3xl p-10 text-center">
            <div className="text-5xl mb-4">🏆</div>
            <h2 className="game-title text-4xl mb-2">Mission Complete!</h2>
            <p
              className="gold-text text-2xl mb-2"
              style={{ fontFamily: "Rajdhani" }}
            >
              +{Math.floor(timer * 10 + score)} Coins
            </p>
            <button
              type="button"
              className="mt-4 px-8 py-3 rounded-xl neon-border"
              style={{ fontFamily: "Rajdhani", color: "#39FF88" }}
              onClick={onExit}
            >
              Menu
            </button>
          </div>
        </div>
      )}

      {/* Mission Fail */}
      {missionFail && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.8)" }}
        >
          <div className="glass-card rounded-3xl p-10 text-center">
            <div className="text-5xl mb-4">💥</div>
            <h2
              className="game-title text-4xl mb-2"
              style={{ color: "#FF4444", textShadow: "0 0 20px #FF4444" }}
            >
              Time's Up!
            </h2>
            <button
              type="button"
              className="mt-4 px-8 py-3 rounded-xl"
              style={{
                fontFamily: "Rajdhani",
                color: "#FF4444",
                border: "1px solid #FF444440",
                background: "rgba(255,68,68,0.1)",
              }}
              onClick={onExit}
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- 3D Scene ----
interface SceneProps {
  mode: GameMode;
  isDay: boolean;
  isRain: boolean;
  paused: boolean;
  inputRef: React.MutableRefObject<{
    forward: boolean;
    back: boolean;
    left: boolean;
    right: boolean;
    handbrake: boolean;
  }>;
  carStateRef: React.MutableRefObject<{
    speed: number;
    fuel: number;
    damage: number;
    gear: number;
    drifting: boolean;
    totalDist: number;
    driftTime: number;
  }>;
  carData: (typeof CARS)[0];
  onMissionComplete: () => void;
  onScoreUpdate: (n: number) => void;
  onDistanceUpdate: (km: number) => void;
}

function Scene({
  mode,
  isDay,
  isRain,
  paused,
  inputRef,
  carStateRef,
  carData,
  onMissionComplete,
  onScoreUpdate,
  onDistanceUpdate,
}: SceneProps) {
  const carRef = useRef<THREE.Group>(null);
  const carVelRef = useRef(new THREE.Vector3());
  const carRotRef = useRef(0);
  const carPosRef = useRef(new THREE.Vector3(0, 0.5, 0));
  const distAccRef = useRef(0);
  const missionDoneRef = useRef(false);
  const scoreRef = useRef(0);
  const trafficRef = useRef<
    { mesh: THREE.Group; pos: THREE.Vector3; speed: number; lane: number }[]
  >([]);
  const { camera } = useThree();

  const topSpeed = carData.topSpeed / 3.6;
  const acceleration = (carData.hp / carData.weight) * 20;

  const rainParticlesRef = useRef<THREE.Points | null>(null);

  return (
    <>
      {/* Lighting */}
      <ambientLight
        intensity={isDay ? 0.8 : 0.2}
        color={isDay ? "#ffffff" : "#1a2a4a"}
      />
      <directionalLight
        position={[50, 100, 50]}
        intensity={isDay ? 1.5 : 0.1}
        color={isDay ? "#fffaf0" : "#334466"}
        castShadow
      />
      {!isDay && (
        <pointLight
          position={[0, 15, 0]}
          intensity={2}
          color="#ffa040"
          distance={80}
        />
      )}
      <fog attach="fog" args={[isDay ? "#b8d4e8" : "#07131F", 80, 200]} />

      {/* Sky */}
      <mesh position={[0, 0, -100]} rotation={[0, 0, 0]}>
        <sphereGeometry args={[300, 16, 16]} />
        <meshBasicMaterial
          color={isDay ? "#5599cc" : "#070F1A"}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Road */}
      <Road />

      {/* Buildings */}
      <Buildings />

      {/* Mountains */}
      <Mountains />

      {/* Traffic Lights */}
      <TrafficLight position={[5, 0, -40]} />
      <TrafficLight position={[-5, 0, -80]} />
      <TrafficLight position={[5, 0, -120]} />

      {/* Mode-specific targets */}
      {mode === "career" && (
        <DeliveryTarget
          position={[0, 0.1, -150]}
          onReach={() => {
            if (!missionDoneRef.current) {
              missionDoneRef.current = true;
              onMissionComplete();
            }
          }}
          carPosRef={carPosRef}
        />
      )}
      {mode === "parking" && (
        <ParkingZone
          position={[8, 0.1, -50]}
          onParked={() => {
            if (!missionDoneRef.current) {
              missionDoneRef.current = true;
              onMissionComplete();
            }
          }}
          carPosRef={carPosRef}
          carVelRef={carVelRef}
        />
      )}
      {mode === "drivingSchool" && (
        <SchoolInstructions
          carPosRef={carPosRef}
          onComplete={() => {
            if (!missionDoneRef.current) {
              missionDoneRef.current = true;
              onMissionComplete();
            }
          }}
        />
      )}

      {/* Rain */}
      {isRain && <RainParticles rainRef={rainParticlesRef} />}

      {/* AI Traffic */}
      <AITraffic trafficRef={trafficRef} />

      {/* Player Car */}
      <PlayerCar
        carRef={carRef}
        carVelRef={carVelRef}
        carRotRef={carRotRef}
        carPosRef={carPosRef}
        distAccRef={distAccRef}
        inputRef={inputRef}
        carStateRef={carStateRef}
        topSpeed={topSpeed}
        acceleration={acceleration}
        paused={paused}
        isRain={isRain}
        carColor={carData.color}
        camera={camera}
        onDistanceUpdate={onDistanceUpdate}
        onScoreUpdate={(s) => {
          scoreRef.current = s;
          onScoreUpdate(s);
        }}
      />
    </>
  );
}

function Road() {
  const segCount = 40;
  const segLen = 20;
  return (
    <group>
      {/* Main road surface */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, (-segCount * segLen) / 2]}
      >
        <planeGeometry args={[14, segCount * segLen]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      {/* Sidewalks */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-10, 0.02, (-segCount * segLen) / 2]}
      >
        <planeGeometry args={[6, segCount * segLen]} />
        <meshStandardMaterial color="#888" roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[10, 0.02, (-segCount * segLen) / 2]}
      >
        <planeGeometry args={[6, segCount * segLen]} />
        <meshStandardMaterial color="#888" roughness={1} />
      </mesh>
      {/* Lane markings */}
      {Array.from({ length: segCount }).map((_, i) => (
        <mesh
          // biome-ignore lint/suspicious/noArrayIndexKey: stable static array
          key={`lane-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.02, -i * segLen - 5]}
        >
          <planeGeometry args={[0.3, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
      {/* Center line */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, (-segCount * segLen) / 2]}
      >
        <planeGeometry args={[0.15, segCount * segLen]} />
        <meshStandardMaterial color="#ffdd00" />
      </mesh>
      {/* Ground beyond road */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, (-segCount * segLen) / 2]}
      >
        <planeGeometry args={[400, segCount * segLen + 100]} />
        <meshStandardMaterial color="#2d4a1e" roughness={1} />
      </mesh>
    </group>
  );
}

function generateBuildings() {
  const list: {
    x: number;
    z: number;
    w: number;
    h: number;
    d: number;
    color: string;
  }[] = [];
  const colors = [
    "#8B4513",
    "#A0522D",
    "#CD853F",
    "#D2691E",
    "#4a4a6a",
    "#3a5a3a",
    "#5a3a3a",
    "#6a5a2a",
  ];
  for (let z = -10; z > -800; z -= 15) {
    for (const side of [-1, 1]) {
      const w = 4 + Math.random() * 8;
      const h = 4 + Math.random() * 20;
      const d = 4 + Math.random() * 8;
      const x = side * (9 + w / 2 + Math.random() * 4);
      list.push({
        x,
        z: z - Math.random() * 8,
        w,
        h,
        d,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }
  return list;
}
const BUILDINGS = generateBuildings();

function Buildings() {
  const buildings = BUILDINGS;
  return (
    <group>
      {buildings.map((b, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable static array
        <mesh key={`bldg-${i}`} position={[b.x, b.h / 2, b.z]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color={b.color} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Mountains() {
  return (
    <group>
      {[-80, -40, 0, 40, 80].map((x, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable static array
        <mesh key={`mt-${i}`} position={[x * 2, 10, -250]}>
          <coneGeometry
            args={[30 + Math.random() * 20, 40 + Math.random() * 30, 6]}
          />
          <meshStandardMaterial color="#3a4a3a" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function TrafficLight({ position }: { position: [number, number, number] }) {
  const [phase, setPhase] = useState(0); // 0=red 1=yellow 2=green
  useEffect(() => {
    const times = [4000, 1000, 4000];
    let t: ReturnType<typeof setTimeout>;
    const cycle = (p: number) => {
      t = setTimeout(() => {
        const next = (p + 1) % 3;
        setPhase(next);
        cycle(next);
      }, times[p]);
    };
    cycle(0);
    return () => clearTimeout(t);
  }, []);
  const colors = ["#FF0000", "#FFFF00", "#00FF00"];
  return (
    <group position={position}>
      <mesh position={[0, 3, 0]}>
        <boxGeometry args={[0.3, 6, 0.3]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 6.2, 0]}>
        <boxGeometry args={[0.8, 2.2, 0.5]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={`tl-${i}`} position={[0, 7 - i * 0.7, 0.3]}>
          <sphereGeometry args={[0.25, 8, 8]} />
          <meshStandardMaterial
            color={i === phase ? colors[i] : "#333"}
            emissive={i === phase ? colors[i] : "#000"}
            emissiveIntensity={i === phase ? 2 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

interface PlayerCarProps {
  carRef: React.MutableRefObject<THREE.Group | null>;
  carVelRef: React.MutableRefObject<THREE.Vector3>;
  carRotRef: React.MutableRefObject<number>;
  carPosRef: React.MutableRefObject<THREE.Vector3>;
  distAccRef: React.MutableRefObject<number>;
  inputRef: React.MutableRefObject<{
    forward: boolean;
    back: boolean;
    left: boolean;
    right: boolean;
    handbrake: boolean;
  }>;
  carStateRef: React.MutableRefObject<{
    speed: number;
    fuel: number;
    damage: number;
    gear: number;
    drifting: boolean;
    totalDist: number;
    driftTime: number;
  }>;
  topSpeed: number;
  acceleration: number;
  paused: boolean;
  isRain: boolean;
  carColor: string;
  camera: THREE.Camera;
  onDistanceUpdate: (km: number) => void;
  onScoreUpdate: (n: number) => void;
}

function PlayerCar({
  carRef,
  carVelRef,
  carRotRef,
  carPosRef,
  distAccRef,
  inputRef,
  carStateRef,
  topSpeed,
  acceleration,
  paused,
  isRain,
  carColor,
  camera,
  onDistanceUpdate,
  onScoreUpdate,
}: PlayerCarProps) {
  const camTargetRef = useRef(new THREE.Vector3());
  const STEER_SPEED = 2.5;
  const TRACTION_NORMAL = 0.85;
  const TRACTION_DRIFT = 0.98;

  useFrame((_, delta) => {
    if (paused || !carRef.current) return;
    const dt = Math.min(delta, 0.05);
    const input = inputRef.current;
    const state = carStateRef.current;
    const rainPenalty = isRain ? 0.8 : 1;

    // Acceleration
    if (input.forward && state.fuel > 0) {
      const forwardDir = new THREE.Vector3(
        -Math.sin(carRotRef.current),
        0,
        -Math.cos(carRotRef.current),
      );
      carVelRef.current.addScaledVector(
        forwardDir,
        acceleration * dt * rainPenalty,
      );
    }
    if (input.back) {
      const backDir = new THREE.Vector3(
        Math.sin(carRotRef.current),
        0,
        Math.cos(carRotRef.current),
      );
      carVelRef.current.addScaledVector(backDir, acceleration * 0.5 * dt);
    }

    // Speed clamp
    const speed = carVelRef.current.length();
    if (speed > topSpeed) carVelRef.current.setLength(topSpeed);

    // Steering
    const steerFactor = Math.max(0.1, 1 - speed / (topSpeed * 2));
    if (input.left) carRotRef.current += STEER_SPEED * steerFactor * dt;
    if (input.right) carRotRef.current -= STEER_SPEED * steerFactor * dt;

    // Handbrake / drift
    const traction = input.handbrake ? TRACTION_DRIFT : TRACTION_NORMAL;
    state.drifting = input.handbrake && speed > 2;
    if (state.drifting) {
      state.driftTime += dt;
    } else {
      state.driftTime = 0;
    }
    void traction;

    // Velocity-proportional drag: terminal velocity = topSpeed
    const dragK = acceleration / topSpeed;
    const dragFactor = input.handbrake
      ? Math.max(0, 1 - 0.8 * dt) // aggressive brake drag
      : Math.max(0, 1 - dragK * dt); // natural aero drag → reaches topSpeed
    carVelRef.current.multiplyScalar(dragFactor);

    // Update position
    carPosRef.current.add(carVelRef.current.clone().multiplyScalar(dt));
    // Keep on road roughly
    carPosRef.current.y = 0.5;

    // Update mesh
    carRef.current.position.copy(carPosRef.current);
    carRef.current.rotation.y = carRotRef.current;
    if (state.drifting) {
      carRef.current.rotation.y =
        carRotRef.current + Math.sin(Date.now() * 0.01) * 0.1;
    }

    // Fuel consumption
    if (input.forward && state.fuel > 0) {
      state.fuel = Math.max(0, state.fuel - 0.5 * dt);
    }

    // Distance
    const distDelta = (speed * dt) / 1000;
    distAccRef.current += distDelta;
    if (distAccRef.current > 0.01) {
      onDistanceUpdate(distAccRef.current);
      distAccRef.current = 0;
    }

    // Speed km/h
    state.speed = Math.round(speed * 3.6);

    // Gear
    const spd = state.speed;
    if (spd < 30) state.gear = 1;
    else if (spd < 70) state.gear = 2;
    else if (spd < 110) state.gear = 3;
    else if (spd < 160) state.gear = 4;
    else if (spd < 200) state.gear = 5;
    else state.gear = 6;

    // Score
    const newScore = Math.floor(state.speed * 0.1 + state.totalDist * 100);
    onScoreUpdate(newScore);

    // Camera follow — higher & further back for BMW
    const idealCamPos = new THREE.Vector3(
      carPosRef.current.x + Math.sin(carRotRef.current) * 12,
      carPosRef.current.y + 6,
      carPosRef.current.z + Math.cos(carRotRef.current) * 12,
    );
    camTargetRef.current.lerp(idealCamPos, 0.1);
    camera.position.copy(camTargetRef.current);
    camera.lookAt(
      carPosRef.current.x,
      carPosRef.current.y + 1,
      carPosRef.current.z,
    );
  });

  // Darker shade for spoiler
  const spoilerColor = carColor;

  return (
    <group ref={carRef} position={[0, 0.5, 0]}>
      {/* === BMW M3 Body === */}
      {/* Main body */}
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[2.0, 0.55, 4.4]} />
        <meshStandardMaterial
          color={carColor}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Sportback cabin */}
      <mesh position={[0, 0.72, 0.3]} castShadow>
        <boxGeometry args={[1.75, 0.5, 2.0]} />
        <meshStandardMaterial
          color={carColor}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Front hood flat */}
      <mesh position={[0, 0.56, -1.5]}>
        <boxGeometry args={[1.95, 0.12, 1.2]} />
        <meshStandardMaterial
          color={carColor}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* BMW kidney grille surround */}
      <mesh position={[0, 0.4, -2.23]}>
        <boxGeometry args={[0.8, 0.3, 0.06]} />
        <meshStandardMaterial color="#222" roughness={0.6} />
      </mesh>
      {/* Left kidney */}
      <mesh position={[-0.22, 0.4, -2.25]}>
        <boxGeometry args={[0.3, 0.25, 0.05]} />
        <meshStandardMaterial color="#111" roughness={0.5} />
      </mesh>
      {/* Right kidney */}
      <mesh position={[0.22, 0.4, -2.25]}>
        <boxGeometry args={[0.3, 0.25, 0.05]} />
        <meshStandardMaterial color="#111" roughness={0.5} />
      </mesh>

      {/* Wide fenders */}
      <mesh position={[-1.05, 0.42, -1.0]}>
        <boxGeometry args={[0.15, 0.25, 1.2]} />
        <meshStandardMaterial
          color={carColor}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
      <mesh position={[1.05, 0.42, -1.0]}>
        <boxGeometry args={[0.15, 0.25, 1.2]} />
        <meshStandardMaterial
          color={carColor}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Rear spoiler */}
      <mesh position={[0, 0.98, 1.9]}>
        <boxGeometry args={[1.6, 0.08, 0.2]} />
        <meshStandardMaterial
          color={spoilerColor}
          roughness={0.3}
          metalness={0.7}
        />
      </mesh>

      {/* === Headlights (BMW L-shape) === */}
      {/* Left outer */}
      <mesh position={[-0.65, 0.5, -2.23]}>
        <boxGeometry args={[0.5, 0.1, 0.06]} />
        <meshStandardMaterial
          color="#ffffcc"
          emissive="#ffffcc"
          emissiveIntensity={1.5}
        />
      </mesh>
      {/* Left inner */}
      <mesh position={[-0.45, 0.43, -2.23]}>
        <boxGeometry args={[0.1, 0.25, 0.06]} />
        <meshStandardMaterial
          color="#ffffcc"
          emissive="#ffffcc"
          emissiveIntensity={1.5}
        />
      </mesh>
      {/* Right outer */}
      <mesh position={[0.65, 0.5, -2.23]}>
        <boxGeometry args={[0.5, 0.1, 0.06]} />
        <meshStandardMaterial
          color="#ffffcc"
          emissive="#ffffcc"
          emissiveIntensity={1.5}
        />
      </mesh>
      {/* Right inner */}
      <mesh position={[0.45, 0.43, -2.23]}>
        <boxGeometry args={[0.1, 0.25, 0.06]} />
        <meshStandardMaterial
          color="#ffffcc"
          emissive="#ffffcc"
          emissiveIntensity={1.5}
        />
      </mesh>

      {/* === Tail lights === */}
      <mesh position={[-0.7, 0.45, 2.23]}>
        <boxGeometry args={[0.55, 0.2, 0.06]} />
        <meshStandardMaterial
          color="#ff1100"
          emissive="#ff1100"
          emissiveIntensity={1.2}
        />
      </mesh>
      <mesh position={[0.7, 0.45, 2.23]}>
        <boxGeometry args={[0.55, 0.2, 0.06]} />
        <meshStandardMaterial
          color="#ff1100"
          emissive="#ff1100"
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* === Windows === */}
      {/* Front windshield */}
      <mesh position={[0, 0.85, -0.85]}>
        <boxGeometry args={[1.6, 0.45, 0.06]} />
        <meshStandardMaterial color="#88ccff" transparent opacity={0.55} />
      </mesh>
      {/* Rear window */}
      <mesh position={[0, 0.78, 1.35]}>
        <boxGeometry args={[1.5, 0.35, 0.06]} />
        <meshStandardMaterial color="#88ccff" transparent opacity={0.55} />
      </mesh>
      {/* Side windows */}
      <mesh position={[-0.88, 0.82, 0.3]}>
        <boxGeometry args={[0.06, 0.3, 1.6]} />
        <meshStandardMaterial color="#88ccff" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0.88, 0.82, 0.3]}>
        <boxGeometry args={[0.06, 0.3, 1.6]} />
        <meshStandardMaterial color="#88ccff" transparent opacity={0.55} />
      </mesh>

      {/* === Wheels (sportier, bigger) === */}
      {(
        [
          [-1.02, -0.08, -1.4],
          [1.02, -0.08, -1.4],
          [-1.02, -0.08, 1.4],
          [1.02, -0.08, 1.4],
        ] as [number, number, number][]
      ).map((p, i) => (
        <group
          // biome-ignore lint/suspicious/noArrayIndexKey: stable positions
          key={`wheel-${i}`}
          position={p}
          rotation={[0, 0, Math.PI / 2]}
        >
          {/* Tire */}
          <mesh>
            <cylinderGeometry args={[0.38, 0.38, 0.28, 16]} />
            <meshStandardMaterial color="#111" roughness={0.9} />
          </mesh>
          {/* Rim */}
          <mesh>
            <cylinderGeometry args={[0.22, 0.22, 0.3, 10]} />
            <meshStandardMaterial
              color="#aaaaaa"
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        </group>
      ))}

      {/* === Exhaust pipes === */}
      <mesh position={[-0.5, 0.08, 2.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.15, 8]} />
        <meshStandardMaterial color="#444" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.5, 0.08, 2.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.15, 8]} />
        <meshStandardMaterial color="#444" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

function AITraffic(_props: {
  trafficRef: React.MutableRefObject<
    { mesh: THREE.Group; pos: THREE.Vector3; speed: number; lane: number }[]
  >;
}) {
  const meshRefs = useRef<(THREE.Group | null)[]>([]);
  const cars = useRef(
    Array.from({ length: 5 }, (_, i) => ({
      pos: new THREE.Vector3([-3, 3][i % 2], 0.5, -30 - i * 30),
      speed: 0.8 + Math.random() * 0.5,
      lane: i % 2 === 0 ? -3 : 3,
      color: ["#cc4444", "#4444cc", "#44cc44", "#cc8844", "#cccc44"][i],
    })),
  );

  useFrame(() => {
    cars.current.forEach((car, i) => {
      car.pos.z += car.speed * 0.1;
      if (car.pos.z > 20) car.pos.z = -180;
      const mesh = meshRefs.current[i];
      if (mesh) mesh.position.copy(car.pos);
    });
  });

  return (
    <group>
      {cars.current.map((car, i) => (
        <group
          // biome-ignore lint/suspicious/noArrayIndexKey: stable static array
          key={`traffic-${i}`}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[car.lane, 0.5, car.pos.z]}
        >
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[1.8, 0.6, 4]} />
            <meshStandardMaterial color={car.color} />
          </mesh>
          <mesh position={[0, 0.85, 0.2]}>
            <boxGeometry args={[1.5, 0.6, 2]} />
            <meshStandardMaterial color={car.color} />
          </mesh>
          {[
            [-0.95, -0.1, -1.3],
            [0.95, -0.1, -1.3],
            [-0.95, -0.1, 1.3],
            [0.95, -0.1, 1.3],
          ].map((p, j) => (
            <mesh
              // biome-ignore lint/suspicious/noArrayIndexKey: stable static array
              key={`tw-${j}`}
              position={p as [number, number, number]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.35, 0.35, 0.25, 8]} />
              <meshStandardMaterial color="#111" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function DeliveryTarget({
  position,
  onReach,
  carPosRef,
}: {
  position: [number, number, number];
  onReach: () => void;
  carPosRef: React.MutableRefObject<THREE.Vector3>;
}) {
  const reached = useRef(false);
  useFrame(() => {
    if (reached.current) return;
    const dist = carPosRef.current.distanceTo(new THREE.Vector3(...position));
    if (dist < 8) {
      reached.current = true;
      onReach();
    }
  });
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#00FF88" transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1, 3, 1]} />
        <meshStandardMaterial
          color="#00FF88"
          emissive="#00FF88"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0, 3.5, 0]}>
        <sphereGeometry args={[0.5, 8, 8]} />
        <meshStandardMaterial
          color="#00FF88"
          emissive="#00FF88"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
}

function ParkingZone({
  position,
  onParked,
  carPosRef,
  carVelRef,
}: {
  position: [number, number, number];
  onParked: () => void;
  carPosRef: React.MutableRefObject<THREE.Vector3>;
  carVelRef: React.MutableRefObject<THREE.Vector3>;
}) {
  const parked = useRef(false);
  useFrame(() => {
    if (parked.current) return;
    const dist = carPosRef.current.distanceTo(new THREE.Vector3(...position));
    const speed = carVelRef.current.length();
    if (dist < 5 && speed < 0.5) {
      parked.current = true;
      onParked();
    }
  });
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 10]} />
        <meshStandardMaterial color="#FFD700" transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.5, 4, 32]} />
        <meshStandardMaterial
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={0.3}
        />
      </mesh>
    </group>
  );
}

function SchoolInstructions({
  carPosRef,
  onComplete,
}: {
  carPosRef: React.MutableRefObject<THREE.Vector3>;
  onComplete: () => void;
}) {
  const checkpoints = useRef([
    new THREE.Vector3(-4, 0.5, -30),
    new THREE.Vector3(4, 0.5, -60),
    new THREE.Vector3(0, 0.5, -90),
  ]);
  const currentCP = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    const cp = checkpoints.current[currentCP.current];
    if (carPosRef.current.distanceTo(cp) < 8) {
      currentCP.current++;
      if (currentCP.current >= checkpoints.current.length) {
        done.current = true;
        onComplete();
      }
    }
  });
  return (
    <group>
      {checkpoints.current.map((cp, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable static array
        <group key={`cp-${i}`} position={[cp.x, cp.y, cp.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[4, 16]} />
            <meshStandardMaterial
              color={["#FF8800", "#FF8800", "#FF8800"][i]}
              transparent
              opacity={0.5}
            />
          </mesh>
          <mesh position={[0, 1, 0]}>
            <boxGeometry args={[0.3, 3, 0.3]} />
            <meshStandardMaterial color="#FF8800" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function RainParticles({
  rainRef,
}: { rainRef: React.MutableRefObject<THREE.Points | null> }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 2000;
  const positions = useRef(new Float32Array(count * 3));

  useEffect(() => {
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 100;
      positions.current[i * 3 + 1] = Math.random() * 50;
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position
      .array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= 0.5;
      if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 50;
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    if (rainRef) rainRef.current = pointsRef.current;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.current, 3]}
        />
      </bufferGeometry>
      <pointsMaterial color="#aaccff" size={0.08} transparent opacity={0.6} />
    </points>
  );
}
