import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useGame } from '../context/GameContext';
import RankBadge from '../components/RankBadge';
import { CALORIES_RANKS, getCaloriesNextRank, RANKS } from '../data/rankingSystem';

export default function CaloriesScreen() {
  const { userData, caloriesRank, logCalories } = useGame();
  const [calories, setCalories] = useState('');
  const [goal, setGoal] = useState(userData?.calorieGoal?.toString() || '2000');

  if (!userData) return null;

  const nextRank = getCaloriesNextRank(userData.calorieStreak);
  const rank = RANKS[caloriesRank] || RANKS.UNRANKED;
  const daysToNext = nextRank ? nextRank.streakRequired - userData.calorieStreak : 0;

  const handleLog = () => {
    const cal = parseInt(calories, 10);
    if (isNaN(cal) || cal <= 0) {
      Alert.alert('Invalid input', 'Please enter a valid calorie amount.');
      return;
    }
    logCalories(cal);
    const goalMet = cal >= userData.calorieGoal;
    Alert.alert(
      goalMet ? '🎯 Goal Met!' : '📊 Logged',
      goalMet
        ? `Great job! You earned XP.\nStreak: ${userData.calorieStreak + 1} days!`
        : `${cal} kcal logged. Goal: ${userData.calorieGoal} kcal. Keep pushing!`,
    );
    setCalories('');
  };

  const recentHistory = [...userData.calorieHistory].reverse().slice(0, 7);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Rank Display */}
        <View style={[styles.rankCard, { borderColor: rank.color + '55' }]}>
          <RankBadge rankId={caloriesRank} size="xl" />
          <View style={styles.rankInfo}>
            <Text style={styles.rankLabel}>Calorie Rank</Text>
            <Text style={[styles.rankName, { color: rank.color }]}>{rank.label}</Text>
            <View style={styles.streakRow}>
              <Text style={styles.fireEmoji}>🔥</Text>
              <Text style={styles.streakText}>{userData.calorieStreak} day streak</Text>
            </View>
            {nextRank && (
              <Text style={styles.nextRank}>
                {daysToNext} more days for {RANKS[nextRank.rank].emoji} {RANKS[nextRank.rank].label}
              </Text>
            )}
            {!nextRank && <Text style={[styles.nextRank, { color: '#FF6B6B' }]}>👑 You're Champion!</Text>}
          </View>
        </View>

        {/* Goal + Log */}
        <Text style={styles.sectionTitle}>Daily Calorie Goal</Text>
        <View style={styles.inputCard}>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Your Goal (kcal)</Text>
            <TextInput
              style={styles.input}
              value={goal}
              onChangeText={setGoal}
              keyboardType="numeric"
              placeholderTextColor="#475569"
              placeholder="2000"
            />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Today's Calories</Text>
            <TextInput
              style={styles.input}
              value={calories}
              onChangeText={setCalories}
              keyboardType="numeric"
              placeholderTextColor="#475569"
              placeholder="Enter kcal"
            />
          </View>
          <TouchableOpacity style={styles.logBtn} onPress={handleLog}>
            <Text style={styles.logBtnText}>⚡ Log Calories</Text>
          </TouchableOpacity>
        </View>

        {/* Rank Roadmap */}
        <Text style={styles.sectionTitle}>Rank Roadmap</Text>
        <View style={styles.roadmapCard}>
          {CALORIES_RANKS.map((tier, i) => {
            const r = RANKS[tier.rank];
            const achieved = userData.calorieStreak >= tier.streakRequired;
            const isCurrent = caloriesRank === tier.rank;
            return (
              <View key={tier.rank} style={styles.tierRow}>
                <View style={[styles.tierBullet, { backgroundColor: achieved ? r.color : '#1F2937', borderColor: r.color }]}>
                  {achieved && <Text style={{ fontSize: 12 }}>✓</Text>}
                </View>
                {i < CALORIES_RANKS.length - 1 && (
                  <View style={[styles.tierLine, { backgroundColor: achieved ? r.color : '#1F2937' }]} />
                )}
                <View style={styles.tierInfo}>
                  <Text style={[styles.tierLabel, { color: achieved ? r.color : '#4B5563' }]}>
                    {r.emoji} {r.label}
                  </Text>
                  <Text style={styles.tierSub}>{tier.label}</Text>
                </View>
                {isCurrent && <View style={styles.currentBadge}><Text style={styles.currentText}>YOU</Text></View>}
              </View>
            );
          })}
        </View>

        {/* History */}
        <Text style={styles.sectionTitle}>Last 7 Days</Text>
        <View style={styles.historyCard}>
          {recentHistory.length === 0 && (
            <Text style={styles.emptyText}>No logs yet. Start tracking!</Text>
          )}
          {recentHistory.map((h, i) => (
            <View key={i} style={styles.historyRow}>
              <Text style={styles.historyDate}>{h.date}</Text>
              <Text style={styles.historyCalories}>{h.calories} kcal</Text>
              <Text style={{ fontSize: 18 }}>{h.goalMet ? '✅' : '❌'}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080B14' },
  scroll: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 20 },
  sectionTitle: { color: '#94A3B8', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 16, textTransform: 'uppercase' },

  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  rankInfo: { flex: 1, marginLeft: 20 },
  rankLabel: { color: '#64748B', fontSize: 12 },
  rankName: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  streakRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  fireEmoji: { fontSize: 20, marginRight: 4 },
  streakText: { color: '#F59E0B', fontSize: 16, fontWeight: '700' },
  nextRank: { color: '#64748B', fontSize: 12, marginTop: 6 },

  inputCard: { backgroundColor: '#111827', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  inputRow: { marginBottom: 12 },
  inputLabel: { color: '#94A3B8', fontSize: 12, marginBottom: 6 },
  input: {
    backgroundColor: '#0F172A', borderRadius: 10, padding: 12,
    color: '#F1F5F9', fontSize: 16, borderWidth: 1, borderColor: '#2D3748',
  },
  logBtn: {
    backgroundColor: '#7C3AED', borderRadius: 12, padding: 14,
    alignItems: 'center', marginTop: 4,
  },
  logBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  roadmapCard: { backgroundColor: '#111827', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  tierRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8, position: 'relative' },
  tierBullet: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  tierLine: { position: 'absolute', left: 11, top: 28, width: 2, height: 24 },
  tierInfo: { flex: 1, marginLeft: 12 },
  tierLabel: { fontSize: 14, fontWeight: '700' },
  tierSub: { color: '#64748B', fontSize: 12, marginTop: 2 },
  currentBadge: { backgroundColor: '#7C3AED', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  currentText: { color: '#FFF', fontSize: 11, fontWeight: '700' },

  historyCard: { backgroundColor: '#111827', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  historyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  historyDate: { color: '#64748B', fontSize: 13 },
  historyCalories: { color: '#E2E8F0', fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'center' },
  emptyText: { color: '#4B5563', textAlign: 'center', paddingVertical: 12 },
});
