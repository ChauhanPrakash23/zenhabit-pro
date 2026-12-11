
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Habit, CompletionLog, AppTheme } from '../types';
import { format, eachDayOfInterval, startOfMonth, endOfMonth, eachWeekOfInterval } from 'date-fns';

interface ChartsProps {
  habits: Habit[];
  logs: CompletionLog;
  currentDate: Date;
  theme: AppTheme;
}

export const DashboardCharts: React.FC<ChartsProps> = ({ habits, logs, currentDate, theme }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Theme-aware colors
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const tickColor = isDark ? '#64748b' : '#94a3b8';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? '#1e293b' : '#e2e8f0';

  // 1. Completion Trend (Daily totals)
  const trendData = useMemo(() => {
    return days.map(day => {
      const dateKey = format(day, 'yyyy-MM-dd');
      const dayLogs = logs[dateKey] || {};
      const completedCount = Object.values(dayLogs).filter(Boolean).length;
      return {
        date: format(day, 'dd'),
        count: completedCount
      };
    });
  }, [days, logs]);

  // 2. Habit Breakdown
  const habitBreakdown = useMemo(() => {
    return habits.map(habit => {
      let count = 0;
      days.forEach(day => {
        const dateKey = format(day, 'yyyy-MM-dd');
        if (logs[dateKey]?.[habit.id]) count++;
      });
      return {
        name: habit.name,
        value: count,
        color: habit.color
      };
    }).filter(h => h.value > 0);
  }, [habits, logs, days]);

  // 3. Weekly Progress
  const weeklyData = useMemo(() => {
    const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd });
    return weeks.map((weekStart, idx) => {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      let total = 0;
      const weekInterval = eachDayOfInterval({ start: weekStart, end: weekEnd });
      weekInterval.forEach(d => {
        const dateKey = format(d, 'yyyy-MM-dd');
        total += Object.values(logs[dateKey] || {}).filter(Boolean).length;
      });

      return {
        name: `W${idx + 1}`,
        completions: total
      };
    });
  }, [monthStart, monthEnd, logs]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="bg-white dark:bg-slate-900 sepia:bg-[#FDF6E3] p-6 rounded-xl border border-slate-200 dark:border-slate-800 sepia:border-amber-200 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">Daily Trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#93C5FD" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#93C5FD" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="date" fontSize={10} axisLine={false} tickLine={false} tick={{fill: tickColor}} />
              <YAxis fontSize={10} axisLine={false} tickLine={false} tick={{fill: tickColor}} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  borderRadius: '8px', 
                  border: `1px solid ${tooltipBorder}`, 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  color: isDark ? '#f1f5f9' : '#0f172a'
                }}
              />
              <Area type="monotone" dataKey="count" stroke="#3B82F6" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 sepia:bg-[#FDF6E3] p-6 rounded-xl border border-slate-200 dark:border-slate-800 sepia:border-amber-200 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">Habit Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={habitBreakdown}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {habitBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  borderRadius: '8px', 
                  border: `1px solid ${tooltipBorder}`
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 sepia:bg-[#FDF6E3] p-6 rounded-xl border border-slate-200 dark:border-slate-800 sepia:border-amber-200 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">Weekly Volume</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{fill: tickColor}} />
              <YAxis fontSize={10} axisLine={false} tickLine={false} tick={{fill: tickColor}} />
              <Tooltip 
                cursor={{ fill: isDark ? '#1e293b' : '#f8fafc' }}
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  borderRadius: '8px', 
                  border: `1px solid ${tooltipBorder}`, 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                }}
              />
              <Bar dataKey="completions" fill="#FCA5A5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
