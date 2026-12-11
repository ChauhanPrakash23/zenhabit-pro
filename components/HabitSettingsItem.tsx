
import React, { useState } from 'react';
import { Habit, HabitType } from '../types';
import { COLORS } from '../constants';

interface HabitSettingsItemProps {
  habit: Habit;
  onUpdate: (updatedHabit: Habit) => void;
  onRemove: (id: string) => void;
}

export const HabitSettingsItem: React.FC<HabitSettingsItemProps> = ({ habit, onUpdate, onRemove }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(habit.name);
  const [editedColor, setEditedColor] = useState(habit.color);
  const [editedType, setEditedType] = useState<HabitType>(habit.type);

  const handleSave = () => {
    if (!editedName.trim()) return;
    onUpdate({
      ...habit,
      name: editedName,
      color: editedColor,
      type: editedType,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedName(habit.name);
    setEditedColor(habit.color);
    setEditedType(habit.type);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="p-4 bg-white dark:bg-slate-800 sepia:bg-amber-50 rounded-lg border border-indigo-200 dark:border-indigo-900 shadow-sm space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={editedName}
            onChange={(e) => setEditedName(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium dark:text-white"
            placeholder="Habit name"
            autoFocus
          />
          
          <div className="flex flex-wrap gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setEditedColor(color)}
                className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                  editedColor === color ? 'border-slate-800 dark:border-white scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>

          <div className="flex items-center gap-4 py-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Type:</span>
            <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-md gap-1">
              {(['daily', 'weekly'] as HabitType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setEditedType(type)}
                  className={`px-3 py-1 text-xs font-bold rounded capitalize transition-all ${
                    editedType === type 
                      ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-50 dark:border-slate-700">
          <button
            onClick={handleCancel}
            className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-sm transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 sepia:bg-amber-100/50 rounded-lg border border-slate-100 dark:border-slate-800 sepia:border-amber-200 group transition-all hover:border-slate-200 dark:hover:border-slate-700">
      <div className="flex items-center gap-3">
        <div className="w-4 h-4 rounded-full shadow-inner" style={{ backgroundColor: habit.color }}></div>
        <div className="flex flex-col">
          <span className="font-medium text-slate-700 dark:text-slate-200 leading-none mb-1">{habit.name}</span>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">{habit.type}</span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setIsEditing(true)}
          className="opacity-0 group-hover:opacity-100 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all p-1.5 rounded-md hover:bg-white dark:hover:bg-slate-800"
          title="Edit Habit"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
        <button
          onClick={() => onRemove(habit.id)}
          className="opacity-0 group-hover:opacity-100 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-all p-1.5 rounded-md hover:bg-white dark:hover:bg-slate-800"
          title="Delete Habit"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
};
