import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useGame } from '../context/GameContext';
import RankBadge from '../components/RankBadge';
import { RUNNING_RANKS, getRunningNextRank, RANKS } from '../data/rankingSystem';

export default function RunningScreen() {
  const { userData, runningRank, logRun } = useGame();
  const [miles, setMiles] = useState('');
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');

  if (!userData) return null;

  const nextRank = getRunningNextRank(userData.totalMiles);
  const rank = RANKS[runningRank] || RANKS.UNRANKED;
  const milesLeft = nextRank ? (nextRank.totalMiles - userData.totalMiles).toFixed(1) : 0;
  const progressPercent = nextRank
    ? Math.min(100, (userData.totalMiles / nextRank.totalMiles) * 100)
    : 100;

  const handleLog = () => {
    const m = parseFloat(miles);
    const totalMinutes = (parseInt(hours, 10) || 0) * 60 + (parseInt(minutes, 10) || 0);
    if (isNaN(m) || m <= 0) { Alert.alert('Invalid', 'Enter a valid distance'); return; }
    logRun(m, totalMinutes);
    const xp = Math.round(m * 40);
    Alert.alert('🏃 Run Logged!', `${m} miles added!\n+${xp} XP earned!\nTotal: ${(userData.totalMiles + m).toFixed(1)} miles`);
    setMiles(''); setHours(''); setMinutes('');
  };

  const recentRuns = [...userData.runSessions].reverse().slice(0, 5);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Rank Banner */}
        <View style={[styles.rankBanner, { borderColor: rank.color + '44' }]}>
          <RankBadge rankId={runningRank} size="lg" />
          <View style={styles.rankDetails}>
            <Text style={styles.rankLabel}>Running Rank</Text>
            <Text style={[styles.rankName, { color: rank.color }]}>{rank.label}</Text>
            <Text style={styles.totalMiles}>🏃 {userData.totalMiles.toFixed(2)} total miles</Text>
            {nextRank && (
              <Text style={styles.nextText}>{milesLeft} mi to {RANKS[nextRank.rank].emoji} {RANKS[nextRank.rank].label}</Text>
            )}
            {!nextRank && <Text style={[styles.nextText, { color: '#FF6B6B' }]}>👑 Ultra Runner Champion!</Text>}
          </View>
        </View>

        {/* Progress to next rank */}
        {nextRank && (
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progress to {RANKS[nextRank.rank].label}</Text>
              <Text style={styles.progressPct}>{Math.round(progressPercent)}%</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${progressPercent}%`, backgroundColor: rank.color }]} />
            </View>
            <Text style={styles.progressSub}>{userData.totalMiles.toFixed(1)} / {nextRank.totalMiles} miles</Text>
          </View>
        )}

        {/* Log Run */}
        <Text style={styles.sectionTitle}>Log a Run</Text>
        <View style={styles.logCard}>
          <Text style={styles.inputLabel}>Distance (miles)</Text>
          <TextInput
            style={styles.input} value={miles} onChangeText={setMiles}
            keyboardType="decimal-pad" placeholder="e.g. 3.1" placeholderTextColor="#475569"
          />
          <Text style={styles.inputLabel}>Duration (optional)</Text>
          <View style={styles.timeRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <TextInput style={styles.input} value={hours} onChangeText={setHours}
                keyboardType="numeric" placeholder="Hours" placeholderTextColor="#475569" />
            </View>
            <View style={{ flex: 1 }}>
              <TextInput style={styles.input} value={minutes} onChangeText={setMinutes}
                keyboardType="numeric" placeholder="Minutes" placeholderTextColor="#475569" />
            </View>
          </View>
          <TouchableOpacity style={styles.logBtn} onPress={handleLog}>
            <Text style={styles.logBtnText}>🏃 Log Run</Text>
          </TouchableOpacity>
        </View>

        {/* Rank Milestones */}
        <Text style={styles.sectionTitle}>Rank Milestones</Text>
        <View style={styles.milestonesCard}>
          {RUNNING_RANKS.map(tier => {
            const r = RANKS[tier.rank];
            const achieved = userData.totalMiles >= tier.totalMiles;
            const isCurrent = runningRank === tier.rank;
            return (
              <View key={tier.rank} style={[styles.milestoneRow, isCurrent && styles.milestoneRowActive]}>
                <Text style={styles.milestoneEmoji}>{r.emoji}</Text>
                <View style={styles.milestoneInfo}>
                  <Text style={[styles.milestoneName, { color: achieved ? r.color : '#4B5563' }]}>{r.label}</Text>
                  <Text style={styles.milestoneSub}>{tier.milestone}</Text>
                </View>
                <Text style={[styles.milestoneMiles, { color: achieved ? r.color : '#374151' }]}>
                  {tier.totalMiles} mi
                </Text>
                {achieved && <Text style={styles.checkmark}>✓</Text>}
              </View>
            );
          })}
        </View>

        {/* Recent Runs */}
        <Text style={styles.sectionTitle}>Recent Runs</Text>
        <View style={styles.runsCard}>
          {recentRuns.length === 0 && (
            <Text style={styles.emptyText}>No runs yet. Lace up and go!</Text>
          )}
          {recentRuns.map((run, i) => {
            const pace = run.duration > 0 ? `${(run.duration / run.miles).toFixed(1)} min/mi` : '—';
            return (
              <View key={i} style={styles.runRow}>
                <Text style={styles.runDate}>{run.date}</Text>
                <Text style={styles.runMiles}>{run.miles} mi</Text>
                <Text style={styles.runPace}>{pace}</Text>
              </View>
            );
          })}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080B14' },
  scroll: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20 },
  sectionTitle: { color: '#94A3B8', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 16, textTransform: 'uppercase' },

  rankBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#111827', borderRadius: 20, padding: 20, borderWidth: 1, marginBottom: 14,
  },
  rankDetails: { flex: 1, marginLeft: 16 },
  rankLabel: { color: '#64748B', fontSize: 12 },
  rankName: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  totalMiles: { color: '#34D399', fontSize: 14, fontWeight: '600', marginTop: 4 },
  nextText: { color: '#64748B', fontSize: 12, marginTop: 4 },

  progressCard: { backgroundColor: '#111827', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#1E293B', marginBottom: 8 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { color: '#94A3B8', fontSize: 13 },
  progressPct: { color: '#F1F5F9', fontSize: 13, fontWeight: '700' },
  progressBg: { height: 8, backgroundColor: '#0F172A', borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  progressFill: { height: '100%', borderRadius: 4 },
  progressSub: { color: '#4B5563', fontSize: 11, textAlign: 'right' },

  logCard: { backgroundColor: '#111827', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  inputLabel: { color: '#94A3B8', fontSize: 12, marginBottom: 6 },
  input: { backgroundColor: '#0F172A', borderRadius: 10, padding: 12, color: '#F1F5F9', fontSize: 16, borderWidth: 1, borderColor: '#2D3748', marginBottom: 12 },
  timeRow: { flexDirection: 'row' },
  logBtn: { backgroundColor: '#059669', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
  logBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  milestonesCard: { backgroundColor: '#111827', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#1E293B' },
  milestoneRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1F2937' },
  milestoneRowActive: { backgroundColor: '#0F172A', borderRadius: 8, paddingHorizontal: 8, marginHorizontal: -8 },
  milestoneEmoji: { fontSize: 20, width: 30 },
  milestoneInfo: { flex: 1, marginLeft: 8 },
  milestoneName: { fontSize: 14, fontWeight: '700' },
  milestoneSub: { color: '#4B5563', fontSize: 12, marginTop: 2 },
  milestoneMiles: { fontSize: 13, fontWeight: '600', marginRight: 8 },
  checkmark: { color: '#34D399', fontSize: 16, fontWeight: '700' },

  runsCard: { backgroundColor: '#111827', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  runRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  runDate: { color: '#64748B', fontSize: 13, flex: 1 },
  runMiles: { color: '#34D399', fontSize: 14, fontWeight: '700', flex: 1, textAlign: 'center' },
  runPace: { color: '#94A3B8', fontSize: 13, flex: 1, textAlign: 'right' },
  emptyText: { color: '#4B5563', textAlign: 'center', paddingVertical: 12 },
});
