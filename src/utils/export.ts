import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Workout } from '../db/database';

export type ExportFormat = 'csv' | 'json' | 'pdf';

// ── CSV ───────────────────────────────────────────────────────────────────────

const intensityLabel = (v: string | null | undefined) =>
  v === 'green' ? 'легко' : v === 'yellow' ? 'средне' : v === 'red' ? 'тяжело' : '';

function toCSV(workouts: Workout[]): string {
  const lines: string[] = ['date,duration_min,exercise,set_number,reps,weight_kg,rir,intensity,notes'];
  for (const w of workouts) {
    if (w.exercises.length === 0) {
      lines.push(`${w.date},${w.duration_minutes},,,,,,,,"${w.notes ?? ''}"`);
    }
    for (const ex of w.exercises) {
      if (ex.sets.length === 0) {
        lines.push(`${w.date},${w.duration_minutes},"${ex.name}",,,,,,,"${w.notes ?? ''}"`);
      }
      for (const s of ex.sets) {
        lines.push(`${w.date},${w.duration_minutes},"${ex.name}",${s.set_number},${s.reps},${s.weight_kg},${s.rir ?? ''},${intensityLabel(s.intensity)},"${w.notes ?? ''}"`);
      }
    }
  }
  return lines.join('\n');
}

// ── JSON ──────────────────────────────────────────────────────────────────────

function toJSON(workouts: Workout[]): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    totalWorkouts: workouts.length,
    totalExercises: workouts.reduce((s, w) => s + w.exercises.length, 0),
    totalSets: workouts.reduce((s, w) => s + w.exercises.reduce((ss, e) => ss + e.sets.length, 0), 0),
    workouts,
  };
  return JSON.stringify(payload, null, 2);
}

// ── PDF (простой текстовый, без зависимостей) ─────────────────────────────────

function toPDFText(workouts: Workout[], from: string, to: string): string {
  // Простой HTML — открывается в браузере/PDF viewer как отчёт
  let html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
  body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
  h1 { color: #1565C0; } h2 { color: #333; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { background: #f5f5f5; text-align: left; padding: 6px 10px; font-size: 13px; }
  td { padding: 5px 10px; border-bottom: 1px solid #eee; font-size: 13px; }
  .meta { color: #666; font-size: 13px; margin-bottom: 24px; }
</style></head><body>
<h1>Workout Logger — Отчёт</h1>
<div class="meta">Период: ${from} — ${to} | Тренировок: ${workouts.length} |
Подходов: ${workouts.reduce((s, w) => s + w.exercises.reduce((ss, e) => ss + e.sets.length, 0), 0)}</div>`;

  for (const w of workouts) {
    html += `<h2>${w.date} — ${w.duration_minutes} мин</h2>`;
    if (w.notes) html += `<p style="color:#666;font-size:13px">Заметки: ${w.notes}</p>`;
    if (w.exercises.length > 0) {
      html += `<table><tr><th>Упражнение</th><th>Подход</th><th>Повторы</th><th>Вес (кг)</th><th>RIR</th><th>Интенсивность</th></tr>`;
      const dotStyle = (v: string | null | undefined) => {
        const c = v === 'green' ? '#4CAF50' : v === 'yellow' ? '#FFC107' : v === 'red' ? '#F44336' : null;
        return c ? `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c};margin-right:4px"></span>${intensityLabel(v)}` : '—';
      };
      for (const ex of w.exercises) {
        for (const s of ex.sets) {
          html += `<tr><td>${ex.name}</td><td>${s.set_number}</td><td>${s.reps}</td><td>${s.weight_kg || '—'}</td><td>${s.rir ?? '—'}</td><td>${dotStyle(s.intensity)}</td></tr>`;
        }
      }
      html += `</table>`;
    }
  }
  html += `</body></html>`;
  return html;
}

// ── Main export function ──────────────────────────────────────────────────────

export async function exportAndShare(
  workouts: Workout[],
  format: ExportFormat,
  from: string,
  to: string
): Promise<void> {
  if (workouts.length === 0) throw new Error('Нет тренировок за выбранный период');

  const dir = FileSystem.cacheDirectory + 'exports/';
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });

  let content: string;
  let fileName: string;
  let mimeType: string;

  switch (format) {
    case 'csv':
      content = toCSV(workouts);
      fileName = `workouts_${from}_${to}.csv`;
      mimeType = 'text/csv';
      break;
    case 'json':
      content = toJSON(workouts);
      fileName = `workouts_${from}_${to}.json`;
      mimeType = 'application/json';
      break;
    case 'pdf':
      content = toPDFText(workouts, from, to);
      fileName = `workouts_${from}_${to}.html`;
      mimeType = 'text/html';
      break;
  }

  const filePath = dir + fileName;
  await FileSystem.writeAsStringAsync(filePath, content, { encoding: FileSystem.EncodingType.UTF8 });
  await Sharing.shareAsync(filePath, { mimeType, dialogTitle: 'Поделиться тренировками' });
}
