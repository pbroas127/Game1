import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal
} from 'react-native';
import { useGame } from '../context/GameContext';
import RankBadge from '../components/RankBadge';
import XPBar from '../components/XPBar';
import {
  RANKS, RANK_ORDER, getLevelTitle, getXPProgress,
  CALORIES_RANKS, LIFT_RANK_GAINS, RUNNING_RANKS, READING_RANKS,
  LIFT_EXERCISES,
} from '../data/rankingSystem';

export default function RankingsScreen() {
  const {
    userData, level, caloriesRank, runningRank, readingRank, liftRanks, updateProfile
  } = useGame();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  if (!userData) return null;

  const { progress } = getXPProgress(userData.totalXP);

  // Overall rank = highest ranked category
  const allRanks = [caloriesRank, runningRank, readingRank, ...Object.values(liftRanks || {})];
  const overallRank = allRanks.reduce((best, r) => {
    return RANK_ORDER.indexOf(r) > RANK_ORDER.indexOf(best) ? r : best;
  }, 'UNRANKED');

  const categories = [
    { label: 'Calorie Goals', icon: '🍽️', rankId: caloriesRank, detail: `${userData.calorieStreak} day streak` },
    { label: 'Running',       icon: '🏃', rankId: runningRank,  detail: `${userData.totalMiles.toFixed(1)} total miles` },
    { label: 'Reading',       icon: '📖', rankId: readingRank,  detail: `${userData.booksRead} books` },
    ...LIFT_EXERCISES.map(ex => ({
      label: ex.label,
      icon: ex.icon,
      rankId: liftRanks[ex.id] || 'UNRANKED',
      detail: `${userData.lifts[ex.id]?.currentMax || ex.defaultStart} lbs`,
    })),
  ];

  const handleSaveName = () => {
    if (!nameInput.trim()) return;
    updateProfile({ playerName: nameInput.trim() });
    setEditingName(false);
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Profile Hero */}
        <View style={styles.profileHero}>
          <RankBadge rankId={overallRank} size="xl" />
          <TouchableOpacity onPress={() => { setNameInput(userData.playerName); setEditingName(true); }}>
            <Text style={styles.playerName}>{userData.playerName} ✏️</Text>
          </TouchableOpacity>
          <Text style={styles.levelTitle}>{getLevelTitle(level)} · Level {level}</Text>
          <Text style={styles.overallRankLabel}>
            Overall Rank: <Text style={{ color: RANKS[overallRank].color }}>{RANKS[overallRank].label}</Text>
          </Text>
        </View>

        {/* XP Bar */}
        <View style={styles.xpSection}>
          <XPBar xp={userData.totalXP} />
        </View>

        {/* Stats Summary */}
        <View style={styles.statsGrid}>
          <StatBox icon="🔥" label="Best Streak" value={`${userData.calorieStreak}d`} />
          <StatBox icon="🏃" label="Total Miles" value={userData.totalMiles.toFixed(1)} />
          <StatBox icon="📚" label="Books Read" value={userData.booksRead} />
          <StatBox icon="💪" label="Workouts" value={Object.values(userData.lifts).reduce((sum, l) => sum + l.sessions.length, 0)} />
        </View>

        {/* Category Rankings */}
        <Text style={styles.sectionTitle}>Category Rankings</Text>
        {categories.map((cat, i) => {
          const rank = RANKS[cat.rankId] || RANKS.UNRANKED;
          return (
            <View key={i} style={[styles.catRow, { borderColor: rank.color + '33' }]}>
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <View style={styles.catInfo}>
                <Text style={styles.catLabel}>{cat.label}</Text>
                <Text style={styles.catDetail}>{cat.detail}</Text>
              </View>
              <RankBadge rankId={cat.rankId} size="sm" />
            </View>
          );
        })}

        {/* Full Rank Guide */}
        <Text style={styles.sectionTitle}>Full Rank Reference</Text>
        <View style={styles.guideCard}>
          <Text style={styles.guideTitle}>🍽️ Calorie Goals (consecutive days)</Text>
          {CALORIES_RANKS.slice(1).map(t => (
            <RankRow key={t.rank} rankId={t.rank} label={t.label} />
          ))}

          <View style={styles.guideDivider} />
          <Text style={styles.guideTitle}>🏋️ Lifting (gain from starting weight)</Text>
          {LIFT_RANK_GAINS.slice(1).map(t => (
            <RankRow key={t.rank} rankId={t.rank} label={t.label} />
          ))}

          <View style={styles.guideDivider} />
          <Text style={styles.guideTitle}>🏃 Running (cumulative miles)</Text>
          {RUNNING_RANKS.slice(1).map(t => (
            <RankRow key={t.rank} rankId={t.rank} label={`${t.totalMiles} miles — ${t.milestone}`} />
          ))}

          <View style={styles.guideDivider} />
          <Text style={styles.guideTitle}>📖 Reading (books completed)</Text>
          {READING_RANKS.slice(1).map(t => (
            <RankRow key={t.rank} rankId={t.rank} label={t.label} />
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Edit Name Modal */}
      <Modal visible={editingName} transparent animationType="fade" onRequestClose={() => setEditingName(false)}>
        <View style={styles.nameModalOverlay}>
          <View style={styles.nameModalCard}>
            <Text style={styles.nameModalTitle}>Edit Name</Text>
            <TextInput
              style={styles.nameInput}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Your name"
              placeholderTextColor="#475569"
              autoFocus
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveName}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setEditingName(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function StatBox({ icon, label, value }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function RankRow({ rankId, label }) {
  const rank = RANKS[rankId] || RANKS.UNRANKED;
  return (
    <View style={styles.rankRow}>
      <Text style={{ fontSize: 16 }}>{rank.emoji}</Text>
      <Text style={[styles.rankRowName, { color: rank.color }]}>{rank.label}</Text>
      <Text style={styles.rankRowDetail}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080B14' },
  scroll: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20 },
  sectionTitle: { color: '#94A3B8', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 16, textTransform: 'uppercase' },

  profileHero: { alignItems: 'center', paddingVertical: 20 },
  playerName: { color: '#F1F5F9', fontSize: 26, fontWeight: '800', marginTop: 12 },
  levelTitle: { color: '#7C3AED', fontSize: 14, fontWeight: '600', marginTop: 4 },
  overallRankLabel: { color: '#94A3B8', fontSize: 14, marginTop: 6 },

  xpSection: { marginBottom: 16 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  statBox: {
    width: '47%',
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  statIcon: { fontSize: 24 },
  statValue: { color: '#F1F5F9', fontSize: 22, fontWeight: '800', marginTop: 6 },
  statLabel: { color: '#64748B', fontSize: 12, marginTop: 2 },

  catRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#111827', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1,
  },
  catIcon: { fontSize: 24, marginRight: 12 },
  catInfo: { flex: 1 },
  catLabel: { color: '#F1F5F9', fontSize: 14, fontWeight: '600' },
  catDetail: { color: '#64748B', fontSize: 12, marginTop: 2 },

  guideCard: { backgroundColor: '#111827', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  guideTitle: { color: '#94A3B8', fontSize: 13, fontWeight: '700', marginBottom: 8, marginTop: 4 },
  guideDivider: { height: 1, backgroundColor: '#1E293B', marginVertical: 12 },
  rankRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  rankRowName: { fontSize: 13, fontWeight: '700', width: 70, marginLeft: 8 },
  rankRowDetail: { color: '#64748B', fontSize: 12, flex: 1 },

  // Name edit modal
  nameModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: 32 },
  nameModalCard: { backgroundColor: '#111827', borderRadius: 20, padding: 24, width: '100%' },
  nameModalTitle: { color: '#F1F5F9', fontSize: 18, fontWeight: '800', marginBottom: 16, textAlign: 'center' },
  nameInput: { backgroundColor: '#0F172A', borderRadius: 10, padding: 12, color: '#F1F5F9', fontSize: 16, borderWidth: 1, borderColor: '#2D3748', marginBottom: 16 },
  saveBtn: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 12 },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  cancelText: { color: '#EF4444', textAlign: 'center', fontSize: 14 },
});
