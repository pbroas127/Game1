import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, Modal, KeyboardAvoidingView, Platform
} from 'react-native';
import { useGame } from '../context/GameContext';
import RankBadge from '../components/RankBadge';
import {
  LIFT_EXERCISES, LIFT_RANK_GAINS, getLiftNextRank, RANKS
} from '../data/rankingSystem';

export default function WorkoutScreen() {
  const { userData, liftRanks, logLift, setLiftStartWeight } = useGame();
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [weight, setWeight] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('5');
  const [settingStart, setSettingStart] = useState(false);
  const [startWeightInput, setStartWeightInput] = useState('');

  if (!userData) return null;

  const openLog = (exercise) => {
    setSelectedExercise(exercise);
    setWeight(userData.lifts[exercise.id]?.currentMax?.toString() || exercise.defaultStart.toString());
    setSettingStart(false);
  };

  const handleLog = () => {
    const w = parseFloat(weight);
    const s = parseInt(sets, 10);
    const r = parseInt(reps, 10);
    if (isNaN(w) || w <= 0) { Alert.alert('Invalid', 'Enter a valid weight'); return; }
    logLift(selectedExercise.id, w, s || 3, r || 5);
    const lift = userData.lifts[selectedExercise.id];
    const isNewMax = w > (lift?.currentMax || 0);
    Alert.alert(
      isNewMax ? '🎉 New PR!' : '💪 Logged!',
      isNewMax
        ? `New personal record: ${w} lbs! +100 bonus XP!`
        : `Logged ${w} lbs × ${s} sets × ${r} reps. Keep grinding!`
    );
    setSelectedExercise(null);
  };

  const handleSetStart = () => {
    const w = parseFloat(startWeightInput);
    if (isNaN(w) || w <= 0) { Alert.alert('Invalid', 'Enter a valid weight'); return; }
    setLiftStartWeight(selectedExercise.id, w);
    Alert.alert('✅ Set!', `Starting weight for ${selectedExercise.label} set to ${w} lbs.`);
    setSettingStart(false);
    setSelectedExercise(null);
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.hero}>🏋️ Lifting</Text>
        <Text style={styles.subHero}>Track PRs. Earn ranks. Get stronger.</Text>

        {LIFT_EXERCISES.map(ex => {
          const lift = userData.lifts[ex.id] || { startWeight: ex.defaultStart, currentMax: ex.defaultStart, sessions: [] };
          const rankId = liftRanks[ex.id] || 'UNRANKED';
          const rank = RANKS[rankId];
          const nextRank = getLiftNextRank(lift.currentMax, lift.startWeight);
          const gain = lift.currentMax - lift.startWeight;

          return (
            <TouchableOpacity key={ex.id} style={[styles.exerciseCard, { borderColor: rank.color + '55' }]} onPress={() => openLog(ex)} activeOpacity={0.8}>
              <View style={styles.exHeader}>
                <Text style={styles.exIcon}>{ex.icon}</Text>
                <View style={styles.exInfo}>
                  <Text style={styles.exName}>{ex.label}</Text>
                  <Text style={styles.exStats}>
                    Start: {lift.startWeight} {ex.isReps ? 'reps' : 'lbs'} → Max: {lift.currentMax} {ex.isReps ? 'reps' : 'lbs'}
                  </Text>
                  <Text style={[styles.exGain, { color: gain > 0 ? '#34D399' : '#64748B' }]}>
                    {gain > 0 ? `+${gain} ${ex.isReps ? 'reps' : 'lbs'} gained` : 'Log first session to start'}
                  </Text>
                </View>
                <RankBadge rankId={rankId} size="sm" />
              </View>

              {/* Mini progress bar */}
              <View style={styles.progressContainer}>
                {LIFT_RANK_GAINS.slice(1).map((tier, i) => {
                  const tierGain = tier.gain;
                  const achieved = gain >= tierGain;
                  const tierRank = RANKS[tier.rank];
                  return (
                    <View key={tier.rank} style={styles.progressStep}>
                      <View style={[styles.progressDot, { backgroundColor: achieved ? tierRank.color : '#1F2937', borderColor: tierRank.color }]} />
                      <Text style={[styles.progressDotLabel, { color: achieved ? tierRank.color : '#374151' }]}>
                        {tierRank.emoji}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {nextRank && (
                <Text style={styles.nextRankText}>
                  Next: {RANKS[nextRank.rank].emoji} {RANKS[nextRank.rank].label} — need {nextRank.targetWeight} {ex.isReps ? 'reps' : 'lbs'}
                </Text>
              )}
              {!nextRank && <Text style={[styles.nextRankText, { color: '#FF6B6B' }]}>👑 Champion!</Text>}

              <Text style={styles.sessionCount}>{lift.sessions.length} sessions logged</Text>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Log Modal */}
      <Modal visible={!!selectedExercise} transparent animationType="slide" onRequestClose={() => setSelectedExercise(null)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            {selectedExercise && (
              <>
                <Text style={styles.modalTitle}>{selectedExercise.emoji} {selectedExercise.label}</Text>

                {!settingStart ? (
                  <>
                    <Text style={styles.modalLabel}>Weight ({selectedExercise?.isReps ? 'reps' : 'lbs'})</Text>
                    <TextInput style={styles.modalInput} value={weight} onChangeText={setWeight} keyboardType="numeric" placeholder="lbs" placeholderTextColor="#475569" />

                    <View style={styles.setsRepsRow}>
                      <View style={{ flex: 1, marginRight: 8 }}>
                        <Text style={styles.modalLabel}>Sets</Text>
                        <TextInput style={styles.modalInput} value={sets} onChangeText={setSets} keyboardType="numeric" placeholder="3" placeholderTextColor="#475569" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.modalLabel}>Reps</Text>
                        <TextInput style={styles.modalInput} value={reps} onChangeText={setReps} keyboardType="numeric" placeholder="5" placeholderTextColor="#475569" />
                      </View>
                    </View>

                    <TouchableOpacity style={styles.logBtn} onPress={handleLog}>
                      <Text style={styles.logBtnText}>⚡ Log Set</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.secondaryBtn} onPress={() => { setSettingStart(true); setStartWeightInput(''); }}>
                      <Text style={styles.secondaryBtnText}>🎯 Change Starting Weight</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <Text style={styles.modalLabel}>Your Starting Weight (for rank baseline)</Text>
                    <TextInput style={styles.modalInput} value={startWeightInput} onChangeText={setStartWeightInput} keyboardType="numeric" placeholder="e.g. 185" placeholderTextColor="#475569" />
                    <TouchableOpacity style={styles.logBtn} onPress={handleSetStart}>
                      <Text style={styles.logBtnText}>✅ Set Starting Weight</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.secondaryBtn} onPress={() => setSettingStart(false)}>
                      <Text style={styles.secondaryBtnText}>← Back</Text>
                    </TouchableOpacity>
                  </>
                )}

                <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedExercise(null)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080B14' },
  scroll: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20 },
  hero: { color: '#F1F5F9', fontSize: 28, fontWeight: '800', marginBottom: 4 },
  subHero: { color: '#64748B', fontSize: 14, marginBottom: 20 },

  exerciseCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
  },
  exHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  exIcon: { fontSize: 30, marginRight: 12 },
  exInfo: { flex: 1 },
  exName: { color: '#F1F5F9', fontSize: 17, fontWeight: '700' },
  exStats: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  exGain: { fontSize: 13, fontWeight: '600', marginTop: 2 },

  progressContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressStep: { alignItems: 'center' },
  progressDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  progressDotLabel: { fontSize: 10, marginTop: 2 },

  nextRankText: { color: '#64748B', fontSize: 12, marginTop: 4 },
  sessionCount: { color: '#374151', fontSize: 11, marginTop: 6, textAlign: 'right' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#111827', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { color: '#F1F5F9', fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' },
  modalLabel: { color: '#94A3B8', fontSize: 12, marginBottom: 6 },
  modalInput: { backgroundColor: '#0F172A', borderRadius: 10, padding: 12, color: '#F1F5F9', fontSize: 16, borderWidth: 1, borderColor: '#2D3748', marginBottom: 12 },
  setsRepsRow: { flexDirection: 'row', marginBottom: 4 },
  logBtn: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  logBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { backgroundColor: '#1E293B', borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 8 },
  secondaryBtnText: { color: '#94A3B8', fontSize: 14, fontWeight: '600' },
  cancelBtn: { alignItems: 'center', paddingTop: 12 },
  cancelText: { color: '#EF4444', fontSize: 14 },
});
