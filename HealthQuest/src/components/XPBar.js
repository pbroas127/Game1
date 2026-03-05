import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getXPProgress, getLevelTitle } from '../data/rankingSystem';

export default function XPBar({ xp = 0, compact = false }) {
  const { level, progress, xpNeeded } = getXPProgress(xp);
  const title = getLevelTitle(level);

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactLevel}>Lv.{level}</Text>
          <Text style={styles.compactXP}>{xp.toLocaleString()} XP</Text>
        </View>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.levelText}>Level {level}</Text>
          <Text style={styles.titleText}>{title}</Text>
        </View>
        <View style={styles.xpInfo}>
          <Text style={styles.xpTotal}>{xp.toLocaleString()} XP</Text>
          <Text style={styles.xpNeeded}>{xpNeeded.toLocaleString()} to next</Text>
        </View>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
      <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A2E',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2D2D4E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  levelText: {
    color: '#A78BFA',
    fontSize: 22,
    fontWeight: '800',
  },
  titleText: {
    color: '#7C3AED',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  xpInfo: { alignItems: 'flex-end' },
  xpTotal: { color: '#E2E8F0', fontSize: 16, fontWeight: '700' },
  xpNeeded: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  barBg: {
    height: 12,
    backgroundColor: '#0F0F1A',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#7C3AED',
    borderRadius: 6,
    // Shimmer effect via gradient would need LinearGradient
  },
  progressText: {
    color: '#64748B',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 4,
  },
  // Compact
  compactContainer: { flex: 1 },
  compactHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  compactLevel: { color: '#A78BFA', fontSize: 13, fontWeight: '700' },
  compactXP: { color: '#94A3B8', fontSize: 12 },
});
