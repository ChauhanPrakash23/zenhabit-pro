
export type HabitType = 'daily' | 'weekly';

export type AppTheme = 'light' | 'dark' | 'sepia';

export interface Habit {
  id: string;
  name: string;
  color: string;
  type: HabitType;
}

export interface CompletionLog {
  [date: string]: {
    [habitId: string]: boolean;
  };
}

export interface AIInsight {
  summary: string;
  suggestions: string[];
}
