import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { getWorkoutsForPeriod } from '../db/database';
import { exportAndShare, ExportFormat } from '../utils/export';
import { colors } from '../utils/theme';

const FORMATS: { key: ExportFormat; label: string; desc: string; tag: string }[] = [
  { key: 'csv', label: 'CSV', desc: 'Лучший для AI — плоская таблица (дата, упражнение, подход, вес)', tag: 'AI' },
  { key: 'json', label: 'JSON', desc: 'Полная вложенная структура со всей сессией', tag: 'AI' },
  { key: 'pdf', label: 'HTML/PDF', desc: 'Читаемый отчёт — открывается в браузере или PDF viewer', tag: 'Люди' },
];

const PERIODS = [
  { label: '7 дней', days: 7 },
  { label: '30 дней', days: 30 },
  { label: '3 месяца', days: 90 },
  { label: 'Весь год', days: 365 },
];

export default function ExportScreen() {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [periodDays, setPeriodDays] = useState(30);
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const to = new Date();
      const from = new Date();
      from.setDate(to.getDate() - periodDays);
      const fromStr = from.toISOString().split('T')[0];
      const toStr = to.toISOString().split('T')[0];
      const workouts = getWorkoutsForPeriod(fromStr, toStr);
      await exportAndShare(workouts, format, fromStr, toStr);
    } catch (e: any) {
      Alert.alert('Ошибка', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 16 }}>

      {/* Период */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Период</Text>
        <View style={styles.grid}>
          {PERIODS.map(p => (
            <TouchableOpacity
              key={p.days}
              style={[styles.chip, periodDays === p.days && styles.chipActive]}
              onPress={() => setPeriodDays(p.days)}
            >
              <Text style={[styles.chipText, periodDays === p.days && styles.chipTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Формат */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Формат файла</Text>
        {FORMATS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.formatRow, format === f.key && styles.formatRowActive]}
            onPress={() => setFormat(f.key)}
          >
            <View style={styles.formatLeft}>
              <View style={styles.radio}>
                {format === f.key && <View style={styles.radioDot} />}
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.formatLabel}>{f.label}</Text>
                  <View style={styles.tag}><Text style={styles.tagText}>{f.tag}</Text></View>
                </View>
                <Text style={styles.formatDesc}>{f.desc}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Подсказка */}
      <View style={styles.hint}>
        <Text style={styles.hintText}>
          💡 После экспорта откроется меню «Поделиться» — отправь файл нейросети для анализа тренировок
        </Text>
      </View>

      {/* Кнопка */}
      <TouchableOpacity
        style={[styles.exportBtn, loading && { opacity: 0.6 }]}
        onPress={handleExport}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.exportBtnText}>Экспортировать и поделиться</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  section: {
    backgroundColor: colors.surface, borderRadius: 14,
    padding: 16, borderWidth: 1, borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: colors.muted,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface2,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.muted },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  formatRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  formatRowActive: {},
  formatLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, flex: 1 },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginTop: 2,
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  formatLabel: { fontSize: 15, fontWeight: '700', color: colors.text },
  formatDesc: { fontSize: 12, color: colors.muted, marginTop: 2 },
  tag: {
    backgroundColor: 'rgba(130,177,255,0.15)', borderRadius: 4,
    paddingHorizontal: 6, paddingVertical: 1,
  },
  tagText: { fontSize: 10, color: colors.primary, fontWeight: '700' },
  hint: {
    backgroundColor: 'rgba(130,177,255,0.08)',
    borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: 'rgba(130,177,255,0.2)',
  },
  hintText: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  exportBtn: {
    backgroundColor: colors.primary, borderRadius: 14,
    padding: 16, alignItems: 'center',
  },
  exportBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
