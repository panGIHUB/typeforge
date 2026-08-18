export const STORAGE_KEY = 'TYPE_RUSH_V2_DATA';

export const THRESHOLDS = {
  WEAK_KEY_ACCURACY: 85,
  WEAK_KEY_MIN_SAMPLES: 3,
  WEAK_BIGRAM_ACCURACY: 85,
  WEAK_BIGRAM_MIN_SAMPLES: 2,
  SLOW_TRANSITION_MS: 220,
  SLOW_TRANSITION_MIN_COUNT: 2,
  MAX_FLIGHT_TIME_OUTLIER: 1500
};

export const RANKS = [
  { minXP: 0, title: "Beginner Typist", icon: "🌱" },
  { minXP: 300, title: "Novice Scripter", icon: "⚡" },
  { minXP: 800, title: "Steady Keyer", icon: "⚔️" },
  { minXP: 1600, title: "Speedster", icon: "🏎️" },
  { minXP: 2600, title: "Keyboard Ninja", icon: "🥷" },
  { minXP: 4000, title: "Elite Velocity", icon: "🔥" },
  { minXP: 6000, title: "100 WPM Grandmaster", icon: "👑" }
];
