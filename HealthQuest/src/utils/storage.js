import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@HealthQuest:userData';

export const DEFAULT_STATE = {
  // Profile
  playerName: 'Hero',
  totalXP: 0,
  createdAt: null,

  // Calories
  calorieGoal: 2000,
  calorieStreak: 0,
  calorieLastLoggedDate: null,
  calorieHistory: [], // [{ date, calories, goalMet }]

  // Lifting – per exercise: { startWeight, currentMax, sessions: [] }
  lifts: {
    bench:    { startWeight: 135, currentMax: 135, sessions: [] },
    squat:    { startWeight: 135, currentMax: 135, sessions: [] },
    deadlift: { startWeight: 135, currentMax: 135, sessions: [] },
    ohpress:  { startWeight: 95,  currentMax: 95,  sessions: [] },
    pullup:   { startWeight: 5,   currentMax: 5,   sessions: [] },
  },

  // Running
  totalMiles: 0,
  runSessions: [], // [{ date, miles, duration, pace }]

  // Reading
  booksRead: 0,
  currentBook: '',
  readingLog: [], // [{ date, title, type, notes }]

  // Achievements unlocked
  achievements: [],

  // Daily quest completions for XP bonus
  dailyQuests: [],
};

export async function loadUserData() {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (!json) return { ...DEFAULT_STATE, createdAt: new Date().toISOString() };
    const stored = JSON.parse(json);
    // Merge with defaults so new fields are picked up on updates
    return { ...DEFAULT_STATE, ...stored };
  } catch (e) {
    console.error('loadUserData error:', e);
    return { ...DEFAULT_STATE, createdAt: new Date().toISOString() };
  }
}

export async function saveUserData(data) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('saveUserData error:', e);
  }
}

export function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function isYesterday(dateStr) {
  if (!dateStr) return false;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const key = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  return dateStr === key;
}
