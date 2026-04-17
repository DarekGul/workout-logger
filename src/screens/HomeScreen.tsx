import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getAllWorkouts, deleteWorkout, Workout } from '../db/database';
import { colors, typography } from '../utils/theme';

export default function HomeScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const navigation = useNavigation<any>();

  useFocusEffect(
    useCallback(() => {
      setWorkouts(getAllWorkouts());
    }, [])
  );

  const handleDelete = (id: number) => {
    Alert.alert('Удалить?', 'Тренировка будет удалена безвозвратно', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить', style: 'destructive',
        onPress: () => {
          deleteWorkout(id);
          setWorkouts(getAllWorkouts());
        },
      },
    ]);
  };

  const totalSets = workouts.reduce(
    (s, w) => s + w.exercises.reduce((ss, e) => ss + e.sets.length, 0), 0
  );

  return (
    <View style={styles.container}>
      {/* Stats bar */}
      {workouts.length > 0 && (
        <View style={styles.statsRow}>
          <StatPill label="Тренировок" value={workouts.length} />
          <StatPill label="Упражнений" value={workouts.reduce((s, w) => s + w.exercises.length, 0)} />
          <StatPill label="Подходов" value={totalSets} />
        </View>
      )}

      <FlatList
        data={workouts}
        keyExtractor={w => String(w.id)}
        contentContainerStyle={workouts.length === 0 ? styles.emptyContainer : { padding: 16, gap: 10 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💪</Text>
            <Text style={styles.emptyTitle}>Нет тренировок</Text>
            <Text style={styles.emptyText}>Нажми + чтобы добавить первую</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Workout', { workoutId: item.id })}
            onLongPress={() => handleDelete(item.id!)}
          >
            <View style={styles.cardTop}>
              <Text style={styles.cardDate}>{formatDate(item.date)}</Text>
              <Text style={styles.cardDuration}>{item.duration_minutes} мин</Text>
            </View>
            <Text style={styles.cardSub}>
              {item.exercises.length} упражнений ·{' '}
              {item.exercises.reduce((s, e) => s + e.sets.length, 0)} подходов
            </Text>
            {item.notes ? (
              <Text style={styles.cardNotes} numberOfLines={1}>{item.notes}</Text>
            ) : null}
          </TouchableOpacity>
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Workout', { workoutId: null })}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillValue}>{value}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingVertical: 12, paddingHorizontal: 16,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  pill: { alignItems: 'center' },
  pillValue: { fontSize: 20, fontWeight: '800', color: colors.primary },
  pillLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
  card: {
    backgroundColor: colors.surface, borderRadius: 12,
    padding: 16, borderWidth: 1, borderColor: colors.border,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  cardDate: { fontSize: 15, fontWeight: '700', color: colors.text },
  cardDuration: { fontSize: 14, color: colors.primary, fontWeight: '600' },
  cardSub: { fontSize: 13, color: colors.muted },
  cardNotes: { fontSize: 12, color: colors.muted, marginTop: 4, fontStyle: 'italic' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: colors.muted },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    elevation: 6,
  },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 32 },
});
