import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, Modal, KeyboardAvoidingView, Platform
} from 'react-native';
import { useGame } from '../context/GameContext';
import RankBadge from '../components/RankBadge';
import { READING_RANKS, getReadingNextRank, RANKS } from '../data/rankingSystem';

const BOOK_TYPES = ['Book', 'Bible', 'Self-Help', 'Fiction', 'Science', 'Biography', 'Other'];

export default function ReadingScreen() {
  const { userData, readingRank, logBook, logReadingSession } = useGame();
  const [modalMode, setModalMode] = useState(null); // 'book' | 'session' | null
  const [title, setTitle] = useState('');
  const [bookType, setBookType] = useState('Book');
  const [notes, setNotes] = useState('');
  const [pages, setPages] = useState('');

  if (!userData) return null;

  const nextRank = getReadingNextRank(userData.booksRead);
  const rank = RANKS[readingRank] || RANKS.UNRANKED;
  const booksLeft = nextRank ? nextRank.books - userData.booksRead : 0;
  const progressPercent = nextRank
    ? Math.min(100, (userData.booksRead / nextRank.books) * 100)
    : 100;

  const handleLogBook = () => {
    if (!title.trim()) { Alert.alert('Missing title', 'Enter the book title.'); return; }
    logBook(title.trim(), bookType, notes.trim());
    Alert.alert('📚 Book Completed!', `"${title}" logged!\n+200 XP earned!`);
    setTitle(''); setNotes(''); setBookType('Book'); setModalMode(null);
  };

  const handleLogSession = () => {
    if (!title.trim()) { Alert.alert('Missing title', 'Enter what you read.'); return; }
    const p = parseInt(pages, 10);
    logReadingSession(title.trim(), isNaN(p) ? 0 : p);
    Alert.alert('📖 Session Logged!', `Reading session logged!\n+${Math.min((isNaN(p) ? 0 : p) * 2, 100)} XP`);
    setTitle(''); setPages(''); setModalMode(null);
  };

  const recentReads = [...userData.readingLog].reverse().slice(0, 6);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Rank Banner */}
        <View style={[styles.rankBanner, { borderColor: rank.color + '44' }]}>
          <RankBadge rankId={readingRank} size="lg" />
          <View style={styles.rankDetails}>
            <Text style={styles.rankLabel}>Reading Rank</Text>
            <Text style={[styles.rankName, { color: rank.color }]}>{rank.label}</Text>
            <Text style={styles.booksCount}>📚 {userData.booksRead} books completed</Text>
            {nextRank && (
              <Text style={styles.nextText}>{booksLeft} more books for {RANKS[nextRank.rank].emoji} {RANKS[nextRank.rank].label}</Text>
            )}
            {!nextRank && <Text style={[styles.nextText, { color: '#FF6B6B' }]}>👑 Reading Champion!</Text>}
          </View>
        </View>

        {/* Progress Bar */}
        {nextRank && (
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progress to {RANKS[nextRank.rank].label}</Text>
              <Text style={styles.progressPct}>{Math.round(progressPercent)}%</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${progressPercent}%`, backgroundColor: rank.color }]} />
            </View>
            <Text style={styles.progressSub}>{userData.booksRead} / {nextRank.books} books</Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#1E3A5F' }]} onPress={() => setModalMode('book')}>
            <Text style={styles.actionEmoji}>✅</Text>
            <Text style={styles.actionText}>Finish a Book</Text>
            <Text style={styles.actionSub}>+200 XP</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#1A2E1A' }]} onPress={() => setModalMode('session')}>
            <Text style={styles.actionEmoji}>📖</Text>
            <Text style={styles.actionText}>Log Session</Text>
            <Text style={styles.actionSub}>+up to 100 XP</Text>
          </TouchableOpacity>
        </View>

        {/* Rank Ladder */}
        <Text style={styles.sectionTitle}>Rank Ladder</Text>
        <View style={styles.ladderCard}>
          {READING_RANKS.map(tier => {
            const r = RANKS[tier.rank];
            const achieved = userData.booksRead >= tier.books;
            const isCurrent = readingRank === tier.rank;
            return (
              <View key={tier.rank} style={[styles.ladderRow, isCurrent && { backgroundColor: '#0F172A', borderRadius: 8, paddingHorizontal: 8 }]}>
                <Text style={[styles.ladderEmoji, { opacity: achieved ? 1 : 0.3 }]}>{r.emoji}</Text>
                <View style={styles.ladderInfo}>
                  <Text style={[styles.ladderName, { color: achieved ? r.color : '#4B5563' }]}>{r.label}</Text>
                  <Text style={styles.ladderSub}>{tier.label}</Text>
                </View>
                {achieved && <Text style={styles.ladderCheck}>✓</Text>}
                {isCurrent && !achieved && <View style={styles.currentPill}><Text style={styles.currentPillText}>NOW</Text></View>}
              </View>
            );
          })}
        </View>

        {/* Inspire quote */}
        <View style={styles.bibleCard}>
          <Text style={styles.bibleQuote}>"The more that you read, the more things you will know."</Text>
          <Text style={styles.bibleAuthor}>— Dr. Seuss</Text>
        </View>

        {/* Reading Log */}
        <Text style={styles.sectionTitle}>Recent Reading</Text>
        <View style={styles.logCard}>
          {recentReads.length === 0 && (
            <Text style={styles.emptyText}>No reading logged yet. Open a book!</Text>
          )}
          {recentReads.map((entry, i) => (
            <View key={i} style={styles.logRow}>
              <Text style={styles.logIcon}>{entry.type === 'Bible' ? '✝️' : entry.type === 'session' ? '📖' : '📗'}</Text>
              <View style={styles.logInfo}>
                <Text style={styles.logTitle} numberOfLines={1}>{entry.title}</Text>
                <Text style={styles.logDate}>{entry.date} · {entry.type}</Text>
              </View>
              {entry.pagesRead && <Text style={styles.logPages}>{entry.pagesRead}p</Text>}
            </View>
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Modals */}
      <Modal visible={modalMode === 'book'} transparent animationType="slide" onRequestClose={() => setModalMode(null)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>📚 Log Completed Book</Text>

            <Text style={styles.modalLabel}>Book Title</Text>
            <TextInput style={styles.modalInput} value={title} onChangeText={setTitle} placeholder="Enter title..." placeholderTextColor="#475569" />

            <Text style={styles.modalLabel}>Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
              {BOOK_TYPES.map(t => (
                <TouchableOpacity key={t} style={[styles.typeChip, bookType === t && styles.typeChipActive]} onPress={() => setBookType(t)}>
                  <Text style={[styles.typeChipText, bookType === t && styles.typeChipTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.modalLabel}>Notes (optional)</Text>
            <TextInput style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]} value={notes} onChangeText={setNotes} placeholder="Key takeaways..." placeholderTextColor="#475569" multiline />

            <TouchableOpacity style={styles.logBtn} onPress={handleLogBook}>
              <Text style={styles.logBtnText}>✅ Mark Complete (+200 XP)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalMode(null)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={modalMode === 'session'} transparent animationType="slide" onRequestClose={() => setModalMode(null)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>📖 Log Reading Session</Text>

            <Text style={styles.modalLabel}>What did you read?</Text>
            <TextInput style={styles.modalInput} value={title} onChangeText={setTitle} placeholder="Book / Bible / Article..." placeholderTextColor="#475569" />

            <Text style={styles.modalLabel}>Pages read</Text>
            <TextInput style={styles.modalInput} value={pages} onChangeText={setPages} keyboardType="numeric" placeholder="e.g. 20" placeholderTextColor="#475569" />

            <TouchableOpacity style={styles.logBtn} onPress={handleLogSession}>
              <Text style={styles.logBtnText}>📖 Log Session</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalMode(null)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080B14' },
  scroll: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20 },
  sectionTitle: { color: '#94A3B8', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 16, textTransform: 'uppercase' },

  rankBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111827', borderRadius: 20, padding: 20, borderWidth: 1, marginBottom: 14 },
  rankDetails: { flex: 1, marginLeft: 16 },
  rankLabel: { color: '#64748B', fontSize: 12 },
  rankName: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  booksCount: { color: '#60A5FA', fontSize: 14, fontWeight: '600', marginTop: 4 },
  nextText: { color: '#64748B', fontSize: 12, marginTop: 4 },

  progressCard: { backgroundColor: '#111827', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#1E293B', marginBottom: 8 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { color: '#94A3B8', fontSize: 13 },
  progressPct: { color: '#F1F5F9', fontSize: 13, fontWeight: '700' },
  progressBg: { height: 8, backgroundColor: '#0F172A', borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  progressFill: { height: '100%', borderRadius: 4 },
  progressSub: { color: '#4B5563', fontSize: 11, textAlign: 'right' },

  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  actionBtn: { flex: 1, borderRadius: 14, padding: 16, alignItems: 'center' },
  actionEmoji: { fontSize: 28 },
  actionText: { color: '#F1F5F9', fontSize: 14, fontWeight: '700', marginTop: 6 },
  actionSub: { color: '#94A3B8', fontSize: 11, marginTop: 2 },

  ladderCard: { backgroundColor: '#111827', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#1E293B' },
  ladderRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  ladderEmoji: { fontSize: 22, width: 32 },
  ladderInfo: { flex: 1, marginLeft: 8 },
  ladderName: { fontSize: 14, fontWeight: '700' },
  ladderSub: { color: '#4B5563', fontSize: 12, marginTop: 2 },
  ladderCheck: { color: '#34D399', fontSize: 16, fontWeight: '700' },
  currentPill: { backgroundColor: '#7C3AED', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  currentPillText: { color: '#FFF', fontSize: 10, fontWeight: '700' },

  bibleCard: { backgroundColor: '#0F172A', borderRadius: 14, padding: 16, borderLeftWidth: 3, borderLeftColor: '#60A5FA', marginTop: 8 },
  bibleQuote: { color: '#94A3B8', fontSize: 14, fontStyle: 'italic', lineHeight: 22 },
  bibleAuthor: { color: '#60A5FA', fontSize: 12, marginTop: 6, fontWeight: '600' },

  logCard: { backgroundColor: '#111827', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#1E293B' },
  logRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  logIcon: { fontSize: 22, marginRight: 10 },
  logInfo: { flex: 1 },
  logTitle: { color: '#F1F5F9', fontSize: 14, fontWeight: '600' },
  logDate: { color: '#64748B', fontSize: 12, marginTop: 2 },
  logPages: { color: '#94A3B8', fontSize: 12 },
  emptyText: { color: '#4B5563', textAlign: 'center', paddingVertical: 12 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#111827', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { color: '#F1F5F9', fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' },
  modalLabel: { color: '#94A3B8', fontSize: 12, marginBottom: 6 },
  modalInput: { backgroundColor: '#0F172A', borderRadius: 10, padding: 12, color: '#F1F5F9', fontSize: 16, borderWidth: 1, borderColor: '#2D3748', marginBottom: 12 },
  typeRow: { marginBottom: 12 },
  typeChip: { backgroundColor: '#1E293B', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  typeChipActive: { backgroundColor: '#4F46E5' },
  typeChipText: { color: '#94A3B8', fontSize: 13 },
  typeChipTextActive: { color: '#FFF', fontWeight: '700' },
  logBtn: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  logBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  cancelBtn: { alignItems: 'center', paddingTop: 16 },
  cancelText: { color: '#EF4444', fontSize: 14 },
});
