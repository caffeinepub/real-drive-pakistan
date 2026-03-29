import { create } from "zustand";

export interface Car {
  id: string;
  name: string;
  hp: number;
  torque: number;
  topSpeed: number;
  weight: number;
  color: string;
  price: number;
  locked: boolean;
}

export const CARS: Car[] = [
  {
    id: "mehran",
    name: "Suzuki Mehran",
    hp: 39,
    torque: 59,
    topSpeed: 120,
    weight: 730,
    color: "#FFFFFF",
    price: 0,
    locked: false,
  },
  {
    id: "bmw_m3",
    name: "BMW M3",
    hp: 510,
    torque: 650,
    topSpeed: 240,
    weight: 1730,
    color: "#1a3a6e",
    price: 8000,
    locked: false,
  },
  {
    id: "alto",
    name: "Suzuki Alto",
    hp: 66,
    torque: 89,
    topSpeed: 140,
    weight: 790,
    color: "#FF4444",
    price: 500,
    locked: true,
  },
  {
    id: "corolla",
    name: "Toyota Corolla",
    hp: 120,
    torque: 154,
    topSpeed: 180,
    weight: 1350,
    color: "#FFD700",
    price: 1200,
    locked: true,
  },
  {
    id: "civic",
    name: "Honda Civic",
    hp: 158,
    torque: 200,
    topSpeed: 200,
    weight: 1300,
    color: "#4488FF",
    price: 2000,
    locked: true,
  },
  {
    id: "city",
    name: "Honda City",
    hp: 88,
    torque: 110,
    topSpeed: 165,
    weight: 1100,
    color: "#44FF88",
    price: 800,
    locked: true,
  },
  {
    id: "landcruiser",
    name: "Toyota Land Cruiser",
    hp: 310,
    torque: 650,
    topSpeed: 220,
    weight: 2700,
    color: "#888888",
    price: 5000,
    locked: true,
  },
];

function loadState() {
  try {
    const raw = localStorage.getItem("rdp_save");
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function saveState(state: Partial<GameState>) {
  try {
    const existing = loadState() || {};
    localStorage.setItem("rdp_save", JSON.stringify({ ...existing, ...state }));
  } catch {}
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  unlocked: boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_drive",
    name: "First Drive",
    desc: "Start your first game",
    unlocked: false,
  },
  {
    id: "km1",
    name: "Road Tripper",
    desc: "Drive 1 km total",
    unlocked: false,
  },
  {
    id: "km10",
    name: "Highway Star",
    desc: "Drive 10 km total",
    unlocked: false,
  },
  {
    id: "career1",
    name: "Pro Driver",
    desc: "Complete a Career mission",
    unlocked: false,
  },
  {
    id: "parking1",
    name: "Park Like a Pro",
    desc: "Complete a Parking challenge",
    unlocked: false,
  },
  {
    id: "drift",
    name: "Drifter",
    desc: "Drift for 3 seconds",
    unlocked: false,
  },
];

interface GameState {
  coins: number;
  xp: number;
  level: number;
  selectedCar: string;
  unlockedCars: string[];
  achievements: Achievement[];
  totalDistance: number;
  lastDailyClaim: number;
  lastSpinDate: string;
  sessionScore: number;
  isDay: boolean;
  isRain: boolean;
  addCoins: (n: number) => void;
  spendCoins: (n: number) => boolean;
  addXP: (n: number) => void;
  unlockCar: (id: string) => void;
  selectCar: (id: string) => void;
  unlockAchievement: (id: string) => void;
  addDistance: (km: number) => void;
  claimDailyReward: () => number;
  canSpin: () => boolean;
  doSpin: () => void;
  setSessionScore: (n: number) => void;
  toggleDay: () => void;
  toggleRain: () => void;
}

const saved = loadState();

export const useGameStore = create<GameState>((set, get) => ({
  coins: saved?.coins ?? 500,
  xp: saved?.xp ?? 0,
  level: saved?.level ?? 1,
  selectedCar: saved?.selectedCar ?? "bmw_m3",
  unlockedCars: saved?.unlockedCars ?? ["mehran", "bmw_m3"],
  achievements: saved?.achievements ?? ACHIEVEMENTS.map((a) => ({ ...a })),
  totalDistance: saved?.totalDistance ?? 0,
  lastDailyClaim: saved?.lastDailyClaim ?? 0,
  lastSpinDate: saved?.lastSpinDate ?? "",
  sessionScore: 0,
  isDay: true,
  isRain: false,

  addCoins: (n) =>
    set((s) => {
      const coins = s.coins + n;
      saveState({ coins });
      return { coins };
    }),

  spendCoins: (n) => {
    const { coins } = get();
    if (coins < n) return false;
    set(() => {
      saveState({ coins: coins - n });
      return { coins: coins - n };
    });
    return true;
  },

  addXP: (n) =>
    set((s) => {
      const xp = s.xp + n;
      const level = Math.floor(xp / 500) + 1;
      saveState({ xp, level });
      return { xp, level };
    }),

  unlockCar: (id) =>
    set((s) => {
      if (s.unlockedCars.includes(id)) return {};
      const unlockedCars = [...s.unlockedCars, id];
      saveState({ unlockedCars });
      return { unlockedCars };
    }),

  selectCar: (id) =>
    set(() => {
      saveState({ selectedCar: id });
      return { selectedCar: id };
    }),

  unlockAchievement: (id) =>
    set((s) => {
      const achievements = s.achievements.map((a) =>
        a.id === id ? { ...a, unlocked: true } : a,
      );
      saveState({ achievements });
      return { achievements };
    }),

  addDistance: (km) =>
    set((s) => {
      const totalDistance = s.totalDistance + km;
      saveState({ totalDistance });
      if (
        totalDistance >= 1 &&
        !s.achievements.find((a) => a.id === "km1")?.unlocked
      ) {
        get().unlockAchievement("km1");
      }
      if (
        totalDistance >= 10 &&
        !s.achievements.find((a) => a.id === "km10")?.unlocked
      ) {
        get().unlockAchievement("km10");
      }
      return { totalDistance };
    }),

  claimDailyReward: () => {
    const now = Date.now();
    const { lastDailyClaim } = get();
    if (now - lastDailyClaim < 86400000) return 0;
    const reward = 100;
    set(() => {
      saveState({ lastDailyClaim: now });
      return { lastDailyClaim: now };
    });
    get().addCoins(reward);
    return reward;
  },

  canSpin: () => {
    const today = new Date().toDateString();
    return get().lastSpinDate !== today;
  },

  doSpin: () =>
    set(() => {
      const today = new Date().toDateString();
      saveState({ lastSpinDate: today });
      return { lastSpinDate: today };
    }),

  setSessionScore: (n) => set({ sessionScore: n }),
  toggleDay: () => set((s) => ({ isDay: !s.isDay })),
  toggleRain: () => set((s) => ({ isRain: !s.isRain })),
}));
