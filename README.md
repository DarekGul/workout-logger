# Workout Logger

Мобильное приложение для Android — логи тренировок с экспортом в AI.

## Скачать

[![Download APK](https://img.shields.io/badge/Download-APK%20v1.2-brightgreen?style=for-the-badge&logo=android)](https://github.com/DarekGul/workout-logger/releases/download/v1.2/workout-logger-v1.2.apk)

> Открой ссылку на Android → скачается APK → установи (при необходимости разреши установку из неизвестных источников)

## Стек

- **React Native** + **Expo SDK 54**
- **expo-sqlite** — локальная база данных
- **React Navigation** — навигация
- **EAS Build** — облачная сборка APK

## Функционал

### Тренировки
- Создание тренировки с датой, длительностью, заметками
- Добавление упражнений и подходов
- Для каждого подхода: повторы, вес, **RIR** (reps in reserve — сколько до отказа), **интенсивность** 🟢🟡🔴
- Просмотр истории тренировок
- Удаление (долгий тап)

### Экспорт
Выгрузка тренировок за период в три формата:

| Формат | Для кого | Содержит |
|--------|----------|----------|
| CSV | AI-анализ (лучший) | Плоская таблица: дата, упражнение, подход, вес, RIR, интенсивность |
| JSON | AI-анализ | Полная вложенная структура сессии |
| HTML | Люди | Читаемый отчёт с таблицами |

После экспорта открывается стандартный ShareSheet — файл можно отправить в любую нейросеть для анализа прогресса.

## Структура проекта

```
src/
├── db/
│   └── database.ts       # SQLite: схема, типы, все запросы
├── screens/
│   ├── HomeScreen.tsx     # Список тренировок + статистика
│   ├── WorkoutScreen.tsx  # Создание / просмотр тренировки
│   └── ExportScreen.tsx   # Выбор периода, формата, экспорт
└── utils/
    ├── export.ts          # CSV / JSON / HTML генераторы
    └── theme.ts           # Цвета и типографика (тёмная тема)
```

## База данных

```sql
workouts        — id, date, duration_minutes, notes
exercises       — id, workout_id, name
exercise_sets   — id, exercise_id, set_number, reps, weight_kg, rir, intensity
```

## Сборка APK

```bash
# Установить зависимости
npm install

# Авторизация (нужен EXPO_TOKEN из expo.dev)
export EXPO_TOKEN=ваш_токен

# Собрать APK (preview = internal distribution)
eas build --platform android --profile preview --non-interactive
```

Готовый APK появится на `expo.dev/accounts/darekgul/projects/workout-logger-rn`.

## Версии

| Версия | Что сделано |
|--------|-------------|
| v1.0 | Базовый функционал, SQLite, экспорт CSV/JSON/HTML |
| v1.1 | RIR + интенсивность 🟢🟡🔴 для каждого подхода |
| v1.2 | Фикс экспорта (expo-file-system/legacy), загрузка прошлых тренировок |
