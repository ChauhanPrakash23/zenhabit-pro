
import React, { useState, useEffect, useCallback } from 'react';
import { format, addMonths, subMonths, isToday, startOfMonth } from 'date-fns';
import { Habit, CompletionLog, AIInsight, AppTheme } from './types';
import { HabitGrid } from './components/HabitGrid';
import { DashboardCharts } from './components/Charts';
import { HabitSettingsItem } from './components/HabitSettingsItem';
import { DEFAULT_HABITS, COLORS } from './constants';
import { getAIInsights } from './services/geminiService';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [theme, setTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('zenhabits_theme');
    return (saved as AppTheme) || 'light';
  });
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('zenhabits_habits');
    return saved ? JSON.parse(saved) : DEFAULT_HABITS;
  });
  const [logs, setLogs] = useState<CompletionLog>(() => {
    const saved = localStorage.getItem('zenhabits_logs');
    return saved ? JSON.parse(saved) : {};
  });
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');

  // Persist state
  useEffect(() => {
    localStorage.setItem('zenhabits_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('zenhabits_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('zenhabits_theme', theme);
    document.documentElement.className = theme === 'dark' ? 'dark' : '';
  }, [theme]);

  const toggleHabit = useCallback((date: string, habitId: string) => {
    setLogs(prev => {
      const dayLogs = prev[date] || {};
      const nextLogs = {
        ...prev,
        [date]: {
          ...dayLogs,
          [habitId]: !dayLogs[habitId]
        }
      };
      return nextLogs;
    });
  }, []);

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    const newHabit: Habit = {
      id: Math.random().toString(36).substr(2, 9),
      name: newHabitName,
      color: COLORS[habits.length % COLORS.length],
      type: 'daily'
    };
    setHabits([...habits, newHabit]);
    setNewHabitName('');
  };

  const updateHabit = (updatedHabit: Habit) => {
    setHabits(habits.map(h => h.id === updatedHabit.id ? updatedHabit : h));
  };

  const removeHabit = (id: string) => {
    if (confirm('Delete this habit and all its logs?')) {
      setHabits(habits.filter(h => h.id !== id));
    }
  };

  const fetchAIInsights = async () => {
    setIsAiLoading(true);
    const insight = await getAIInsights(habits, logs);
    setAiInsight(insight);
    setIsAiLoading(false);
  };

  const currentMonthCompletions = Object.keys(logs)
    .filter(date => date.startsWith(format(currentDate, 'yyyy-MM')))
    .reduce((acc, date) => {
      return acc + Object.values(logs[date]).filter(Boolean).length;
    }, 0);

  const dailyHabits = habits.filter(h => h.type === 'daily');
  const totalPossible = dailyHabits.length * 30; // Approx
  const completionPercent = totalPossible > 0 ? Math.round((currentMonthCompletions / totalPossible) * 100) : 0;

  const bgClass = {
    light: 'bg-[#FAF9F6] text-slate-800',
    dark: 'bg-slate-950 text-slate-100',
    sepia: 'bg-[#F4ECD8] text-amber-950'
  }[theme];

  return (
    <div className={`min-h-screen transition-colors duration-300 pb-20 ${bgClass}`}>
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-900/80 sepia:bg-[#FDF6E3]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sepia:border-amber-200 sticky top-0 z-30 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-none">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold dark:text-white leading-tight">ZenHabit Pro</h1>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Simplify your consistency</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 sepia:bg-amber-100/50 p-1 rounded-lg">
            <button 
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-2 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm rounded-md transition-all text-slate-500 dark:text-slate-400"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="px-4 py-1 font-semibold text-slate-700 dark:text-slate-200 min-w-[140px] text-center">
              {format(currentDate, 'MMMM yyyy')}
            </div>
            <button 
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-2 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm rounded-md transition-all text-slate-500 dark:text-slate-400"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Selector */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 sepia:bg-amber-100/50 p-1 rounded-lg mr-2">
              <button 
                onClick={() => setTheme('light')}
                className={`p-1.5 rounded-md transition-all ${theme === 'light' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                title="Light Mode"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              </button>
              <button 
                onClick={() => setTheme('sepia')}
                className={`p-1.5 rounded-md transition-all ${theme === 'sepia' ? 'bg-[#FDF6E3] text-amber-700 shadow-sm' : 'text-slate-400'}`}
                title="Sepia Mode"
              >
                <div className="w-4 h-4 rounded-sm border border-amber-300 bg-[#F4ECD8]"></div>
              </button>
              <button 
                onClick={() => setTheme('dark')}
                className={`p-1.5 rounded-md transition-all ${theme === 'dark' ? 'bg-slate-700 text-indigo-400 shadow-sm' : 'text-slate-400'}`}
                title="Dark Mode"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </button>
            </div>

            <button 
              onClick={fetchAIInsights}
              disabled={isAiLoading}
              className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 px-4 py-2 rounded-lg font-semibold transition-all"
            >
              {isAiLoading ? (
                <div className="w-5 h-5 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )}
              AI
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8 space-y-12">
        
        {/* AI Insight Section */}
        {aiInsight && (
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-indigo-950 border border-indigo-100 dark:border-indigo-800 p-6 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-start gap-4">
              <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm">
                <svg className="w-6 h-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <h2 className="text-indigo-900 dark:text-indigo-200 font-bold mb-1">Coaching Insights</h2>
                <p className="text-indigo-800/80 dark:text-indigo-300/80 text-sm leading-relaxed mb-4">{aiInsight.summary}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {aiInsight.suggestions.map((s, i) => (
                    <div key={i} className="bg-white/50 dark:bg-slate-800/50 p-3 rounded-lg border border-indigo-200/50 dark:border-indigo-700/50 text-xs font-medium text-indigo-900 dark:text-indigo-100 flex items-start gap-2">
                      <span className="text-indigo-400">•</span> {s}
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => setAiInsight(null)} className="text-indigo-400 hover:text-indigo-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Analytics Dashboard
            </h2>
          </div>
          <DashboardCharts habits={habits} logs={logs} currentDate={currentDate} theme={theme} />
        </section>

        {/* The Main Tracker Grid */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Habit Logs
            </h2>
            <form onSubmit={addHabit} className="flex gap-2 w-full md:w-auto">
              <input 
                type="text" 
                placeholder="Add a new habit..." 
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                className="flex-1 md:w-64 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
              <button 
                type="submit"
                className="bg-slate-900 dark:bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-slate-800 dark:hover:bg-indigo-700 transition-colors text-sm"
              >
                Add
              </button>
            </form>
          </div>
          <HabitGrid habits={habits} logs={logs} currentDate={currentDate} onToggle={toggleHabit} />
        </section>

        {/* Habit Settings List */}
        <section className="bg-white dark:bg-slate-900 sepia:bg-[#FDF6E3] rounded-xl border border-slate-200 dark:border-slate-800 sepia:border-amber-200 p-6 shadow-sm max-w-4xl">
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">Manage Habits</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {habits.map(habit => (
              <HabitSettingsItem 
                key={habit.id} 
                habit={habit} 
                onUpdate={updateHabit} 
                onRemove={removeHabit} 
              />
            ))}
            {habits.length === 0 && <p className="text-slate-400 italic text-sm col-span-full">No habits configured yet.</p>}
          </div>
        </section>
      </main>

      {/* Floating Action for Today */}
      <div className="fixed bottom-6 right-6 z-40">
        <button 
          onClick={() => setCurrentDate(new Date())}
          className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 shadow-xl px-6 py-3 rounded-full font-bold hover:shadow-2xl transition-all flex items-center gap-2 active:scale-95"
        >
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          Today
        </button>
      </div>
    </div>
  );
};

export default App;
