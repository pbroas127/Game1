import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar, TouchableOpacity
} from 'react-native';
import { useGame } from '../context/GameContext';
import XPBar from '../components/XPBar';
import CategoryCard from '../components/CategoryCard';
import RankBadge from '../components/RankBadge';
import { getLevelTitle, RANKS } from '../data/rankingSystem';

export default function HomeScreen({ navigation }) {
  const {
    userData, loading, level, caloriesRank, runningRank, readingRank, liftRanks
  } = useGame();

  if (loading || !userData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your journey...</Text>
      </View>
    );
  }

  const topLiftRank = Object.values(liftRanks || {}).reduce((best, r) => {
    const order = ['UNRANKED','BRONZE','SILVER','GOLD','PLATINUM','DIAMOND','CHAMPION'];
    return order.indexOf(r) > order.indexOf(best) ? r : best;
  }, 'UNRANKED');

  const overallRanks = [caloriesRank, runningRank, readingRank, topLiftRank];
  const rankOrder = ['UNRANKED','BRONZE','SILVER','GOLD','PLATINUM','DIAMOND','CHAMPION'];
  const overallRank = overallRanks.reduce((best, r) => {
    return rankOrder.indexOf(r) > rankOrder.indexOf(best) ? r : best;
  }, 'UNRANKED');

  const todayCalories = userData.calorieHistory.find(
    h => h.date === new Date().toISOString().slice(0, 10)
  );
  const latestRun = userData.runSessions[userData.runSessions.length - 1];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Hero Header */}
        <View style={styles.hero}>
          <View style={styles.heroLeft}>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.playerName}>{userData.playerName} 👊</Text>
            <Text style={styles.levelTitle}>{getLevelTitle(level)}</Text>
          </View>
          <RankBadge rankId={overallRank} size="lg" />
        </View>

        {/* XP Bar */}
        <View style={styles.section}>
          <XPBar xp={userData.totalXP} />
        </View>

        {/* Quick Stats Row */}
        <View style={styles.statsRow}>
          <StatPill label="🔥 Streak" value={`${userData.calorieStreak}d`} color="#FF6B6B" />
          <StatPill label="🏃 Miles" value={userData.totalMiles.toFixed(1)} color="#34D399" />
          <StatPill label="📚 Books" value={userData.booksRead} color="#60A5FA" />
          <StatPill label="⚡ Level" value={level} color="#A78BFA" />
        </View>

        {/* Daily Status */}
        <Text style={styles.sectionTitle}>Today's Progress</Text>
        <View style={styles.dailyCard}>
          <DailyItem
            icon="🍎"
            label="Calories"
            value={todayCalories ? `${todayCalories.calories} / ${userData.calorieGoal} kcal` : 'Not logged'}
            done={todayCalories?.goalMet}
          />
          <DailyItem
            icon="🏃"
            label="Latest Run"
            value={latestRun ? `${latestRun.miles} mi` : 'No run yet'}
            done={!!latestRun}
          />
        </View>

        {/* Category Ranks */}
        <Text style={styles.sectionTitle}>Your Rankings</Text>
        <CategoryCard
          icon="🍽️"
          title="Calorie Goals"
          rankId={caloriesRank}
          subtitle={`${userData.calorieStreak} day streak`}
          stat={caloriesRank === 'UNRANKED' ? 'Keep going!' : RANKS[caloriesRank].label}
          onPress={() => navigation.navigate('Calories')}
        />
        <CategoryCard
          icon="🏋️"
          title="Lifting"
          rankId={topLiftRank}
          subtitle="Bench, Squat, Deadlift & more"
          stat={`Best rank: ${RANKS[topLiftRank].label}`}
          onPress={() => navigation.navigate('Workout')}
        />
        <CategoryCard
          icon="🏃"
          title="Running"
          rankId={runningRank}
          subtitle={`${userData.totalMiles.toFixed(1)} total miles`}
          stat={RANKS[runningRank].label}
          onPress={() => navigation.navigate('Running')}
        />
        <CategoryCard
          icon="📖"
          title="Reading"
          rankId={readingRank}
          subtitle={`${userData.booksRead} books completed`}
          stat={RANKS[readingRank].label}
          onPress={() => navigation.navigate('Reading')}
        />

        {/* Motivational Quote */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>"The pain you feel today will be the strength you feel tomorrow."</Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function StatPill({ label, value, color }) {
  return (
    <View style={[styles.pill, { borderColor: color + '44' }]}>
      <Text style={[styles.pillValue, { color }]}>{value}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

function DailyItem({ icon, label, value, done }) {
  return (
    <View style={styles.dailyItem}>
      <Text style={styles.dailyIcon}>{icon}</Text>
      <View style={styles.dailyInfo}>
        <Text style={styles.dailyLabel}>{label}</Text>
        <Text style={styles.dailyValue}>{value}</Text>
      </View>
      <Text style={{ fontSize: 20 }}>{done ? '✅' : '⭕'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080B14' },
  loadingContainer: { flex: 1, backgroundColor: '#080B14', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#94A3B8', fontSize: 16 },
  scroll: { paddingHorizontal: 16, paddingTop: 60, paddingBottom: 20 },

  hero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  heroLeft: { flex: 1 },
  greeting: { color: '#64748B', fontSize: 14 },
  playerName: { color: '#F1F5F9', fontSize: 28, fontWeight: '800', marginTop: 2 },
  levelTitle: { color: '#7C3AED', fontSize: 13, fontWeight: '600', marginTop: 4 },

  section: { marginBottom: 20 },
  sectionTitle: { color: '#94A3B8', fontSize: 13, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 4, textTransform: 'uppercase' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  pill: {
    flex: 1, marginHorizontal: 3,
    backgroundColor: '#111827',
    borderRadius: 12, padding: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  pillValue: { fontSize: 18, fontWeight: '800' },
  pillLabel: { color: '#64748B', fontSize: 10, marginTop: 2, textAlign: 'center' },

  dailyCard: { backgroundColor: '#111827', borderRadius: 14, padding: 12, marginBottom: 20, borderWidth: 1, borderColor: '#1E293B' },
  dailyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  dailyIcon: { fontSize: 24, marginRight: 12 },
  dailyInfo: { flex: 1 },
  dailyLabel: { color: '#94A3B8', fontSize: 12 },
  dailyValue: { color: '#E2E8F0', fontSize: 15, fontWeight: '600', marginTop: 1 },

  quoteCard: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 16,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#7C3AED',
  },
  quoteText: { color: '#94A3B8', fontSize: 14, fontStyle: 'italic', lineHeight: 22 },
});
