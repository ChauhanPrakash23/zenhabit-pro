
import React from 'react';
import { Habit, CompletionLog } from '../types';
import { format, eachDayOfInterval, startOfMonth, endOfMonth, isToday } from 'date-fns';

interface HabitGridProps {
  habits: Habit[];
  logs: CompletionLog;
  currentDate: Date;
  onToggle: (date: string, habitId: string) => void;
}

export const HabitGrid: React.FC<HabitGridProps> = ({ habits, logs, currentDate, onToggle }) => {
  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const dailyHabits = habits.filter(h => h.type === 'daily');

  return (
    <div className="overflow-x-auto bg-white dark:bg-slate-900 sepia:bg-[#FDF6E3] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 sepia:border-amber-200">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-800/50 sepia:bg-amber-100/30">
            <th className="sticky left-0 bg-slate-50 dark:bg-slate-800 z-10 p-4 border-b border-r dark:border-slate-700 sepia:border-amber-200 font-semibold text-slate-600 dark:text-slate-300 w-48">Daily Habit</th>
            {days.map(day => (
              <th key={day.toISOString()} className={`p-2 border-b dark:border-slate-700 sepia:border-amber-200 text-center text-xs font-medium min-w-[32px] ${isToday(day) ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`}>
                <div>{format(day, 'E')[0]}</div>
                <div>{format(day, 'd')}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dailyHabits.map(habit => (
            <tr key={habit.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 group">
              <td className="sticky left-0 bg-white dark:bg-slate-900 sepia:bg-[#FDF6E3] group-hover:bg-slate-50 dark:group-hover:bg-slate-800/50 z-10 p-4 border-b border-r dark:border-slate-700 sepia:border-amber-200 font-medium flex items-center gap-2">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: habit.color }}></div>
                <span className="truncate dark:text-slate-200">{habit.name}</span>
              </td>
              {days.map(day => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const isCompleted = logs[dateKey]?.[habit.id] || false;
                return (
                  <td key={dateKey} className="p-1 border-b dark:border-slate-700 sepia:border-amber-200 text-center align-middle">
                    <button
                      onClick={() => onToggle(dateKey, habit.id)}
                      className={`w-6 h-6 rounded-md border transition-all flex items-center justify-center
                        ${isCompleted 
                          ? 'border-transparent shadow-sm' 
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'}
                      `}
                      style={{ 
                        backgroundColor: isCompleted ? habit.color : undefined,
                        opacity: isCompleted ? 1 : 0.5
                      }}
                    >
                      {isCompleted && (
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
          {dailyHabits.length === 0 && (
            <tr>
              <td colSpan={days.length + 1} className="p-8 text-center text-slate-400 italic">
                No daily habits added yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
