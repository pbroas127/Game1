import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RANKS } from '../data/rankingSystem';

export default function RankBadge({ rankId = 'UNRANKED', size = 'md', showLabel = true }) {
  const rank = RANKS[rankId] || RANKS.UNRANKED;

  const sizeStyles = {
    sm: { badge: 32, emoji: 16, font: 10 },
    md: { badge: 48, emoji: 24, font: 13 },
    lg: { badge: 72, emoji: 36, font: 16 },
    xl: { badge: 96, emoji: 48, font: 20 },
  }[size] || { badge: 48, emoji: 24, font: 13 };

  return (
    <View style={styles.container}>
      <View style={[
        styles.badge,
        {
          width: sizeStyles.badge,
          height: sizeStyles.badge,
          borderRadius: sizeStyles.badge / 2,
          backgroundColor: rank.bgColor,
          borderColor: rank.color,
          borderWidth: 2,
        }
      ]}>
        <Text style={{ fontSize: sizeStyles.emoji }}>{rank.emoji}</Text>
      </View>
      {showLabel && (
        <Text style={[styles.label, { color: rank.color, fontSize: sizeStyles.font }]}>
          {rank.label}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
  label: {
    marginTop: 4,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
