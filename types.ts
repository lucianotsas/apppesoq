export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  timestamp: number;
}

export interface ExerciseEntry {
  id: string;
  type: string;
  durationMinutes: number;
  caloriesBurned: number;
  timestamp: number;
}

export interface WeightEntry {
  date: string; // ISO String YYYY-MM-DD
  weight: number;
}

export interface UserSettings {
  name: string;
  targetWeight: number;
  dailyCalorieGoal: number;
  dailyWaterGoal: number; // in ml
  theme: 'light' | 'dark';
}

export interface DayStats {
  date: string;
  waterIntake: number; // in ml
  foods: FoodEntry[];
  exercises: ExerciseEntry[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  FOOD = 'FOOD',
  EXERCISE = 'EXERCISE',
  SETTINGS = 'SETTINGS',
  AI_INSIGHTS = 'AI_INSIGHTS'
}