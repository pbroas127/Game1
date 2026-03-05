// ============================================================
// RANKING SYSTEM DATA
// Defines all rank tiers, thresholds, colors, and XP rewards
// ============================================================

export const RANKS = {
  UNRANKED: {
    id: 'unranked',
    label: 'Unranked',
    color: '#6B7280',
    bgColor: '#1F2937',
    emoji: '⚪',
    xpReward: 0,
  },
  BRONZE: {
    id: 'bronze',
    label: 'Bronze',
    color: '#CD7F32',
    bgColor: '#2D1A0E',
    emoji: '🥉',
    xpReward: 500,
  },
  SILVER: {
    id: 'silver',
    label: 'Silver',
    color: '#C0C0C0',
    bgColor: '#1A1A1A',
    emoji: '🥈',
    xpReward: 1000,
  },
  GOLD: {
    id: 'gold',
    label: 'Gold',
    color: '#FFD700',
    bgColor: '#1A1500',
    emoji: '🥇',
    xpReward: 2000,
  },
  PLATINUM: {
    id: 'platinum',
    label: 'Platinum',
    color: '#E5E4E2',
    bgColor: '#0D1117',
    emoji: '💎',
    xpReward: 4000,
  },
  DIAMOND: {
    id: 'diamond',
    label: 'Diamond',
    color: '#B9F2FF',
    bgColor: '#001A1F',
    emoji: '💠',
    xpReward: 8000,
  },
  CHAMPION: {
    id: 'champion',
    label: 'Champion',
    color: '#FF6B6B',
    bgColor: '#1A0000',
    emoji: '👑',
    xpReward: 15000,
  },
};

export const RANK_ORDER = [
  'UNRANKED', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'CHAMPION'
];

// ──────────────────────────────────────────────
// CALORIES – streak of consecutive days hitting goal
// ──────────────────────────────────────────────
export const CALORIES_RANKS = [
  { rank: 'UNRANKED', streakRequired: 0, label: 'No streak yet' },
  { rank: 'BRONZE',   streakRequired: 10,  label: '10 days in a row' },
  { rank: 'SILVER',   streakRequired: 25,  label: '25 days in a row' },
  { rank: 'GOLD',     streakRequired: 50,  label: '50 days in a row' },
  { rank: 'PLATINUM', streakRequired: 100, label: '100 days in a row' },
  { rank: 'DIAMOND',  streakRequired: 200, label: '200 days in a row' },
  { rank: 'CHAMPION', streakRequired: 365, label: '365 days in a row' },
];

export function getCaloriesRank(streak) {
  let rank = 'UNRANKED';
  for (const tier of CALORIES_RANKS) {
    if (streak >= tier.streakRequired) rank = tier.rank;
  }
  return rank;
}

export function getCaloriesNextRank(streak) {
  for (let i = CALORIES_RANKS.length - 1; i >= 0; i--) {
    if (streak < CALORIES_RANKS[i].streakRequired) {
      return CALORIES_RANKS[i];
    }
  }
  return null; // already champion
}

// ──────────────────────────────────────────────
// LIFTING – based on weight lifted vs starting weight
// ──────────────────────────────────────────────
export const LIFT_EXERCISES = [
  { id: 'bench',    label: 'Bench Press',  icon: '🏋️', defaultStart: 135 },
  { id: 'squat',    label: 'Squat',        icon: '🦵', defaultStart: 135 },
  { id: 'deadlift', label: 'Deadlift',     icon: '⚓', defaultStart: 135 },
  { id: 'ohpress',  label: 'Overhead Press', icon: '💪', defaultStart: 95 },
  { id: 'pullup',   label: 'Pull-ups (reps)', icon: '🔝', defaultStart: 5, isReps: true },
];

// Gains in lbs above starting weight (or reps for pull-ups)
export const LIFT_RANK_GAINS = [
  { rank: 'UNRANKED', gain: 0,   label: 'Starting weight' },
  { rank: 'BRONZE',   gain: 10,  label: '+10 lbs' },
  { rank: 'SILVER',   gain: 25,  label: '+25 lbs' },
  { rank: 'GOLD',     gain: 40,  label: '+40 lbs' },
  { rank: 'PLATINUM', gain: 60,  label: '+60 lbs' },
  { rank: 'DIAMOND',  gain: 80,  label: '+80 lbs' },
  { rank: 'CHAMPION', gain: 100, label: '+100 lbs' },
];

export function getLiftRank(currentWeight, startWeight) {
  const gain = currentWeight - startWeight;
  let rank = 'UNRANKED';
  for (const tier of LIFT_RANK_GAINS) {
    if (gain >= tier.gain) rank = tier.rank;
  }
  return rank;
}

export function getLiftNextRank(currentWeight, startWeight) {
  const gain = currentWeight - startWeight;
  for (let i = LIFT_RANK_GAINS.length - 1; i >= 0; i--) {
    if (gain < LIFT_RANK_GAINS[i].gain) return { ...LIFT_RANK_GAINS[i], targetWeight: startWeight + LIFT_RANK_GAINS[i].gain };
  }
  return null;
}

// ──────────────────────────────────────────────
// RUNNING – milestone-based (distance in miles)
// ──────────────────────────────────────────────
export const RUNNING_RANKS = [
  { rank: 'UNRANKED', totalMiles: 0,   milestone: 'Just getting started',   label: '0 miles' },
  { rank: 'BRONZE',   totalMiles: 10,  milestone: 'Run 10 total miles',      label: '10 miles' },
  { rank: 'SILVER',   totalMiles: 31,  milestone: 'Complete a 5K (3.1 mi)',  label: '31 miles total' },
  { rank: 'GOLD',     totalMiles: 75,  milestone: 'Complete a 10K (6.2 mi)', label: '75 miles total' },
  { rank: 'PLATINUM', totalMiles: 150, milestone: 'Half Marathon ready',     label: '150 miles total' },
  { rank: 'DIAMOND',  totalMiles: 300, milestone: 'Marathon ready',          label: '300 miles total' },
  { rank: 'CHAMPION', totalMiles: 500, milestone: 'Ultra runner',            label: '500 miles total' },
];

export function getRunningRank(totalMiles) {
  let rank = 'UNRANKED';
  for (const tier of RUNNING_RANKS) {
    if (totalMiles >= tier.totalMiles) rank = tier.rank;
  }
  return rank;
}

export function getRunningNextRank(totalMiles) {
  for (let i = RUNNING_RANKS.length - 1; i >= 0; i--) {
    if (totalMiles < RUNNING_RANKS[i].totalMiles) return RUNNING_RANKS[i];
  }
  return null;
}

// ──────────────────────────────────────────────
// READING – books/chapters completed
// ──────────────────────────────────────────────
export const READING_RANKS = [
  { rank: 'UNRANKED', books: 0,  label: 'Just starting' },
  { rank: 'BRONZE',   books: 3,  label: '3 books' },
  { rank: 'SILVER',   books: 8,  label: '8 books' },
  { rank: 'GOLD',     books: 15, label: '15 books' },
  { rank: 'PLATINUM', books: 25, label: '25 books' },
  { rank: 'DIAMOND',  books: 40, label: '40 books' },
  { rank: 'CHAMPION', books: 60, label: '60 books' },
];

export function getReadingRank(booksRead) {
  let rank = 'UNRANKED';
  for (const tier of READING_RANKS) {
    if (booksRead >= tier.books) rank = tier.rank;
  }
  return rank;
}

export function getReadingNextRank(booksRead) {
  for (let i = READING_RANKS.length - 1; i >= 0; i--) {
    if (booksRead < READING_RANKS[i].books) return READING_RANKS[i];
  }
  return null;
}

// ──────────────────────────────────────────────
// XP LEVEL SYSTEM
// ──────────────────────────────────────────────
export function getLevelFromXP(xp) {
  // Level = 1 + floor(sqrt(xp / 100))
  return Math.max(1, 1 + Math.floor(Math.sqrt(xp / 100)));
}

export function getXPForLevel(level) {
  return Math.pow(level - 1, 2) * 100;
}

export function getXPProgress(xp) {
  const level = getLevelFromXP(xp);
  const currentLevelXP = getXPForLevel(level);
  const nextLevelXP = getXPForLevel(level + 1);
  const progress = (xp - currentLevelXP) / (nextLevelXP - currentLevelXP);
  return { level, progress: Math.min(progress, 1), currentLevelXP, nextLevelXP, xpNeeded: nextLevelXP - xp };
}

export const LEVEL_TITLES = [
  { minLevel: 1,  title: 'Newcomer' },
  { minLevel: 5,  title: 'Beginner' },
  { minLevel: 10, title: 'Apprentice' },
  { minLevel: 20, title: 'Warrior' },
  { minLevel: 35, title: 'Veteran' },
  { minLevel: 50, title: 'Elite' },
  { minLevel: 75, title: 'Legend' },
  { minLevel: 100, title: 'Mythic' },
];

export function getLevelTitle(level) {
  let title = LEVEL_TITLES[0].title;
  for (const t of LEVEL_TITLES) {
    if (level >= t.minLevel) title = t.title;
  }
  return title;
}
