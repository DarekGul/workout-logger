import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView,
  TouchableOpacity, StyleSheet, Alert
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  insertWorkout, insertExercise, insertSet,
  getWorkoutById, Exercise, ExerciseSet, Intensity
} from '../db/database';
import { colors } from '../utils/theme';

type IntensityOption = { value: Intensity; color: string; label: string };
const INTENSITY_OPTIONS: IntensityOption[] = [
  { value: 'green',  color: '#4CAF50', label: 'Легко'   },
  { value: 'yellow', color: '#FFC107', label: 'Средне'  },
  { value: 'red',    color: '#F44336', label: 'Тяжело'  },
];

interface LocalSet { reps: string; weight: string; rir: string; intensity: Intensity; }
interface LocalExercise { name: string; sets: LocalSet[]; }

export default function WorkoutScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const workoutId: number | null = route.params?.workoutId ?? null;
  const isNew = !workoutId;

  const [duration, setDuration] = useState('60');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState<LocalExercise[]>([]);
  const [newExName, setNewExName] = useState('');

  // Загружаем существующую тренировку
  useEffect(() => {
    if (!workoutId) return;
    const w = getWorkoutById(workoutId);
    if (!w) return;
    setDuration(String(w.duration_minutes));
    setNotes(w.notes ?? '');
    setExercises(w.exercises.map(ex => ({
      name: ex.name,
      sets: ex.sets.map(s => ({
        reps: String(s.reps),
        weight: String(s.weight_kg),
        rir: s.rir != null ? String(s.rir) : '',
        intensity: s.intensity ?? null,
      })),
    })));
  }, [workoutId]);

  const emptySet = (): LocalSet => ({ reps: '10', weight: '0', rir: '', intensity: null });

  const addExercise = () => {
    if (!newExName.trim()) return;
    setExercises(prev => [...prev, { name: newExName.trim(), sets: [emptySet()] }]);
    setNewExName('');
  };

  const addSet = (exIdx: number) => {
    setExercises(prev => {
      const copy = [...prev];
      copy[exIdx] = { ...copy[exIdx], sets: [...copy[exIdx].sets, emptySet()] };
      return copy;
    });
  };

  const removeSet = (exIdx: number, setIdx: number) => {
    setExercises(prev => {
      const copy = [...prev];
      const sets = [...copy[exIdx].sets];
      sets.splice(setIdx, 1);
      copy[exIdx] = { ...copy[exIdx], sets };
      return copy;
    });
  };

  const updateSet = (exIdx: number, setIdx: number, field: 'reps' | 'weight' | 'rir', value: string) => {
    setExercises(prev => {
      const copy = prev.map(e => ({ ...e, sets: [...e.sets] }));
      copy[exIdx].sets[setIdx] = { ...copy[exIdx].sets[setIdx], [field]: value };
      return copy;
    });
  };

  const updateIntensity = (exIdx: number, setIdx: number, value: Intensity) => {
    setExercises(prev => {
      const copy = prev.map(e => ({ ...e, sets: [...e.sets] }));
      copy[exIdx].sets[setIdx] = { ...copy[exIdx].sets[setIdx], intensity: value };
      return copy;
    });
  };

  const removeExercise = (exIdx: number) => {
    setExercises(prev => prev.filter((_, i) => i !== exIdx));
  };

  const save = () => {
    const workoutId = insertWorkout({
      date: new Date().toISOString().split('T')[0],
      duration_minutes: parseInt(duration) || 0,
      notes: notes.trim() || undefined,
    });
    for (const ex of exercises) {
      const exId = insertExercise({ workout_id: workoutId, name: ex.name });
      ex.sets.forEach((s, idx) => {
        insertSet({
          exercise_id: exId,
          set_number: idx + 1,
          reps: parseInt(s.reps) || 0,
          weight_kg: parseFloat(s.weight) || 0,
          rir: s.rir.trim() !== '' ? parseInt(s.rir) : null,
          intensity: s.intensity,
        });
      });
    }
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {/* Длительность */}
      <View style={styles.field}>
        <Text style={styles.label}>Длительность (мин)</Text>
        <TextInput
          style={styles.input}
          value={duration}
          onChangeText={setDuration}
          keyboardType="number-pad"
          placeholderTextColor={colors.muted}
        />
      </View>

      {/* Заметки */}
      <View style={styles.field}>
        <Text style={styles.label}>Заметки</Text>
        <TextInput
          style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Опционально..."
          placeholderTextColor={colors.muted}
        />
      </View>

      {/* Упражнения */}
      {exercises.map((ex, exIdx) => (
        <View key={exIdx} style={styles.exCard}>
          <View style={styles.exHeader}>
            <Text style={styles.exName}>{ex.name}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity onPress={() => addSet(exIdx)} style={styles.exBtn}>
                <Text style={styles.exBtnText}>+ подход</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => removeExercise(exIdx)} style={[styles.exBtn, { borderColor: colors.error }]}>
                <Text style={[styles.exBtnText, { color: colors.error }]}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Заголовки */}
          <View style={styles.setRow}>
            <Text style={[styles.setLabel, { width: 24 }]}>#</Text>
            <Text style={[styles.setLabel, { flex: 1.2 }]}>Повт</Text>
            <Text style={[styles.setLabel, { flex: 1.2 }]}>Вес кг</Text>
            <Text style={[styles.setLabel, { flex: 0.8 }]}>RIR</Text>
            <Text style={[styles.setLabel, { width: 72 }]}>Интенс.</Text>
            <View style={{ width: 24 }} />
          </View>

          {ex.sets.map((s, sIdx) => (
            <View key={sIdx} style={[styles.setRow, { marginBottom: 8 }]}>
              <Text style={[styles.setNum, { width: 24 }]}>{sIdx + 1}</Text>
              <TextInput
                style={[styles.setInput, { flex: 1.2 }]}
                value={s.reps}
                onChangeText={v => updateSet(exIdx, sIdx, 'reps', v)}
                keyboardType="number-pad"
              />
              <TextInput
                style={[styles.setInput, { flex: 1.2 }]}
                value={s.weight}
                onChangeText={v => updateSet(exIdx, sIdx, 'weight', v)}
                keyboardType="decimal-pad"
              />
              <TextInput
                style={[styles.setInput, { flex: 0.8 }]}
                value={s.rir}
                onChangeText={v => updateSet(exIdx, sIdx, 'rir', v)}
                keyboardType="number-pad"
                placeholder="—"
                placeholderTextColor={colors.muted}
              />
              {/* Кружки интенсивности */}
              <View style={{ width: 72, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 }}>
                {INTENSITY_OPTIONS.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() => updateIntensity(exIdx, sIdx, s.intensity === opt.value ? null : opt.value)}
                    style={[
                      styles.intensityDot,
                      { backgroundColor: opt.color },
                      s.intensity === opt.value ? styles.intensityDotActive : styles.intensityDotInactive,
                    ]}
                  />
                ))}
              </View>
              <TouchableOpacity onPress={() => removeSet(exIdx, sIdx)} style={{ width: 24, alignItems: 'center' }}>
                <Text style={{ color: colors.error, fontSize: 14 }}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ))}

      {/* Добавить упражнение */}
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, { flex: 1, marginBottom: 0 }]}
          value={newExName}
          onChangeText={setNewExName}
          placeholder="Название упражнения"
          placeholderTextColor={colors.muted}
          onSubmitEditing={addExercise}
        />
        <TouchableOpacity onPress={addExercise} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Сохранить / Новая запись */}
      {isNew && (
        <TouchableOpacity style={styles.saveBtn} onPress={save}>
          <Text style={styles.saveBtnText}>Сохранить тренировку</Text>
        </TouchableOpacity>
      )}
      {!isNew && (
        <View style={[styles.saveBtn, { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border }]}>
          <Text style={[styles.saveBtnText, { color: colors.muted }]}>Просмотр — только чтение</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  field: { marginBottom: 14 },
  label: { fontSize: 12, color: colors.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: {
    backgroundColor: colors.surface, borderRadius: 10, padding: 12,
    color: colors.text, fontSize: 15, borderWidth: 1, borderColor: colors.border,
  },
  exCard: {
    backgroundColor: colors.surface, borderRadius: 12,
    padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border,
  },
  exHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  exName: { fontSize: 15, fontWeight: '700', color: colors.text, flex: 1 },
  exBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  exBtnText: { fontSize: 12, color: colors.primary },
  setRow: { flexDirection: 'row', gap: 8, marginBottom: 6, alignItems: 'center' },
  setLabel: { fontSize: 11, color: colors.muted, textTransform: 'uppercase' },
  setNum: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  setInput: {
    backgroundColor: colors.surface2, borderRadius: 8, padding: 8,
    color: colors.text, fontSize: 14, borderWidth: 1, borderColor: colors.border, textAlign: 'center',
  },
  addRow: { flexDirection: 'row', gap: 10, marginBottom: 20, alignItems: 'center' },
  intensityDot: {
    width: 20, height: 20, borderRadius: 10,
  },
  intensityDotActive: {
    opacity: 1,
    borderWidth: 2,
    borderColor: '#fff',
  },
  intensityDotInactive: {
    opacity: 0.3,
  },
  addBtn: {
    width: 48, height: 48, borderRadius: 10,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  addBtnText: { fontSize: 24, color: '#fff', lineHeight: 28 },
  saveBtn: {
    backgroundColor: colors.primary, borderRadius: 12,
    padding: 16, alignItems: 'center',
  },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
