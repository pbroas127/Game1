import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { RANKS } from '../data/rankingSystem';
import RankBadge from './RankBadge';

export default function CategoryCard({ icon, title, rankId, subtitle, stat, onPress }) {
  const rank = RANKS[rankId] || RANKS.UNRANKED;

  return (
    <TouchableOpacity style={[styles.card, { borderColor: rank.color + '44' }]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.left}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.info}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {stat ? <Text style={[styles.stat, { color: rank.color }]}>{stat}</Text> : null}
        </View>
      </View>
      <RankBadge rankId={rankId} size="sm" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  icon: { fontSize: 28, marginRight: 12 },
  info: { flex: 1 },
  title: { color: '#F1F5F9', fontSize: 15, fontWeight: '700' },
  subtitle: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  stat: { fontSize: 13, fontWeight: '600', marginTop: 2 },
});
