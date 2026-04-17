import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('workoutlogger.db');

export function initDB() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 0,
      notes TEXT
    );
    CREATE TABLE IF NOT EXISTS exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workout_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS exercise_sets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id INTEGER NOT NULL,
      set_number INTEGER NOT NULL,
      reps INTEGER NOT NULL DEFAULT 0,
      weight_kg REAL NOT NULL DEFAULT 0,
      rir INTEGER DEFAULT NULL,
      intensity TEXT DEFAULT NULL,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
    );
  `);
  // Миграция: добавить колонки если их нет (для старых БД)
  try { db.execSync('ALTER TABLE exercise_sets ADD COLUMN rir INTEGER DEFAULT NULL'); } catch {}
  try { db.execSync('ALTER TABLE exercise_sets ADD COLUMN intensity TEXT DEFAULT NULL'); } catch {}
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type Intensity = 'green' | 'yellow' | 'red' | null;

export interface ExerciseSet {
  id?: number;
  exercise_id?: number;
  set_number: number;
  reps: number;
  weight_kg: number;
  rir?: number | null;
  intensity?: Intensity;
}

export interface Exercise {
  id?: number;
  workout_id?: number;
  name: string;
  sets: ExerciseSet[];
}

export interface Workout {
  id?: number;
  date: string;
  duration_minutes: number;
  notes?: string;
  exercises: Exercise[];
}

// ── Queries ───────────────────────────────────────────────────────────────────

export function getAllWorkouts(): Workout[] {
  const workouts = db.getAllSync<any>(
    'SELECT * FROM workouts ORDER BY date DESC'
  );
  return workouts.map(w => ({
    ...w,
    exercises: getExercisesForWorkout(w.id),
  }));
}

export function getWorkoutsForPeriod(from: string, to: string): Workout[] {
  const workouts = db.getAllSync<any>(
    'SELECT * FROM workouts WHERE date BETWEEN ? AND ? ORDER BY date ASC',
    [from, to]
  );
  return workouts.map(w => ({
    ...w,
    exercises: getExercisesForWorkout(w.id),
  }));
}

function getExercisesForWorkout(workoutId: number): Exercise[] {
  const exercises = db.getAllSync<any>(
    'SELECT * FROM exercises WHERE workout_id = ?',
    [workoutId]
  );
  return exercises.map(e => ({
    ...e,
    sets: db.getAllSync<ExerciseSet>(
      'SELECT * FROM exercise_sets WHERE exercise_id = ? ORDER BY set_number ASC',
      [e.id]
    ),
  }));
}

export function insertWorkout(workout: Omit<Workout, 'id' | 'exercises'>): number {
  const result = db.runSync(
    'INSERT INTO workouts (date, duration_minutes, notes) VALUES (?, ?, ?)',
    [workout.date, workout.duration_minutes, workout.notes ?? null]
  );
  return result.lastInsertRowId;
}

export function insertExercise(exercise: { workout_id: number; name: string }): number {
  const result = db.runSync(
    'INSERT INTO exercises (workout_id, name) VALUES (?, ?)',
    [exercise.workout_id, exercise.name]
  );
  return result.lastInsertRowId;
}

export function insertSet(set: Omit<ExerciseSet, 'id'>): void {
  db.runSync(
    'INSERT INTO exercise_sets (exercise_id, set_number, reps, weight_kg, rir, intensity) VALUES (?, ?, ?, ?, ?, ?)',
    [set.exercise_id!, set.set_number, set.reps, set.weight_kg, set.rir ?? null, set.intensity ?? null]
  );
}

export function getWorkoutById(id: number): Workout | null {
  const w = db.getFirstSync<any>('SELECT * FROM workouts WHERE id = ?', [id]);
  if (!w) return null;
  return { ...w, exercises: getExercisesForWorkout(w.id) };
}

export function deleteWorkout(id: number): void {
  db.runSync('DELETE FROM workouts WHERE id = ?', [id]);
}
