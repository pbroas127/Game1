import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loadUserData, saveUserData, getTodayKey, isYesterday } from '../utils/storage';
import {
  getLevelFromXP,
  getCaloriesRank, getRunningRank, getReadingRank, getLiftRank,
  RANKS,
} from '../data/rankingSystem';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData().then(data => {
      setUserData(data);
      setLoading(false);
    });
  }, []);

  const update = useCallback(async (updater) => {
    setUserData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveUserData(next);
      return next;
    });
  }, []);

  // ── Calories ─────────────────────────────────────────
  const logCalories = useCallback(async (calories) => {
    update(prev => {
      const today = getTodayKey();
      const goalMet = calories >= prev.calorieGoal;
      const alreadyLoggedToday = prev.calorieLastLoggedDate === today;

      let newStreak = prev.calorieStreak;
      if (!alreadyLoggedToday && goalMet) {
        // Extend streak if yesterday was logged, otherwise reset to 1
        newStreak = isYesterday(prev.calorieLastLoggedDate)
          ? prev.calorieStreak + 1
          : 1;
      } else if (!alreadyLoggedToday && !goalMet) {
        // Missed the goal – streak resets
        newStreak = 0;
      }

      const xpEarned = goalMet && !alreadyLoggedToday
        ? 50 + Math.floor(newStreak / 10) * 25  // bonus XP per streak tier
        : 0;

      const history = alreadyLoggedToday
        ? prev.calorieHistory.map(h => h.date === today ? { ...h, calories, goalMet } : h)
        : [...prev.calorieHistory, { date: today, calories, goalMet }];

      return {
        ...prev,
        calorieStreak: newStreak,
        calorieLastLoggedDate: today,
        calorieHistory: history,
        totalXP: prev.totalXP + xpEarned,
      };
    });
  }, [update]);

  // ── Lifting ───────────────────────────────────────────
  const logLift = useCallback((exerciseId, weight, sets, reps) => {
    update(prev => {
      const today = getTodayKey();
      const lift = prev.lifts[exerciseId] || { startWeight: weight, currentMax: weight, sessions: [] };
      const isNewMax = weight > lift.currentMax;
      const xpEarned = 30 + (isNewMax ? 100 : 0);

      const updatedLift = {
        ...lift,
        currentMax: Math.max(lift.currentMax, weight),
        sessions: [
          ...lift.sessions,
          { date: today, weight, sets, reps },
        ],
      };

      return {
        ...prev,
        lifts: { ...prev.lifts, [exerciseId]: updatedLift },
        totalXP: prev.totalXP + xpEarned,
      };
    });
  }, [update]);

  const setLiftStartWeight = useCallback((exerciseId, weight) => {
    update(prev => ({
      ...prev,
      lifts: {
        ...prev.lifts,
        [exerciseId]: {
          ...(prev.lifts[exerciseId] || {}),
          startWeight: weight,
          currentMax: Math.max(prev.lifts[exerciseId]?.currentMax ?? weight, weight),
        },
      },
    }));
  }, [update]);

  // ── Running ───────────────────────────────────────────
  const logRun = useCallback((miles, durationMinutes) => {
    update(prev => {
      const today = getTodayKey();
      const pace = durationMinutes > 0 ? (durationMinutes / miles).toFixed(1) : '—';
      const xpEarned = Math.round(miles * 40);

      return {
        ...prev,
        totalMiles: prev.totalMiles + miles,
        runSessions: [
          ...prev.runSessions,
          { date: today, miles, duration: durationMinutes, pace },
        ],
        totalXP: prev.totalXP + xpEarned,
      };
    });
  }, [update]);

  // ── Reading ───────────────────────────────────────────
  const logBook = useCallback((title, type, notes) => {
    update(prev => {
      const today = getTodayKey();
      return {
        ...prev,
        booksRead: prev.booksRead + 1,
        readingLog: [
          ...prev.readingLog,
          { date: today, title, type: type || 'Book', notes: notes || '' },
        ],
        totalXP: prev.totalXP + 200,
      };
    });
  }, [update]);

  const logReadingSession = useCallback((title, pagesRead) => {
    update(prev => {
      const today = getTodayKey();
      const xpEarned = Math.min(pagesRead * 2, 100);
      return {
        ...prev,
        readingLog: [
          ...prev.readingLog,
          { date: today, title, pagesRead, type: 'session' },
        ],
        totalXP: prev.totalXP + xpEarned,
      };
    });
  }, [update]);

  const updateProfile = useCallback((fields) => {
    update(prev => ({ ...prev, ...fields }));
  }, [update]);

  // ── Derived state ─────────────────────────────────────
  const derived = userData ? {
    level: getLevelFromXP(userData.totalXP),
    caloriesRank: getCaloriesRank(userData.calorieStreak),
    runningRank: getRunningRank(userData.totalMiles),
    readingRank: getReadingRank(userData.booksRead),
    liftRanks: Object.fromEntries(
      Object.entries(userData.lifts).map(([id, lift]) => [
        id,
        getLiftRank(lift.currentMax, lift.startWeight),
      ])
    ),
  } : {};

  return (
    <GameContext.Provider value={{
      userData,
      loading,
      ...derived,
      logCalories,
      logLift,
      setLiftStartWeight,
      logRun,
      logBook,
      logReadingSession,
      updateProfile,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
