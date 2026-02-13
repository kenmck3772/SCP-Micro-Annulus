import React from 'react';
import { Module } from '../types';
import { CheckCircle, Circle, PlayCircle, BookOpen, Activity, AlertTriangle } from 'lucide-react';

interface SidebarProps {
  modules: Module[];
  currentModuleIndex: number;
  completedModules: string[];
  onSelectModule: (index: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ modules, currentModuleIndex, completedModules, onSelectModule }) => {
  
  const getIcon = (module: Module, isCompleted: boolean, isActive: boolean) => {
    if (isCompleted) return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (isActive) {
        if (module.type === 'simulation') return <Activity className="w-5 h-5 text-blue-500 dark:text-blue-400" />;
        if (module.type === 'quiz') return <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400" />;
        return <PlayCircle className="w-5 h-5 text-blue-500 dark:text-blue-400" />;
    }
    return <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600" />;
  };

  return (
    <div className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 flex flex-col h-full flex-shrink-0 transition-colors duration-300">
      <div className="p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
                <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-bold text-slate-900 dark:text-slate-100 text-lg">Well Integrity</h1>
        </div>
        <div className="flex justify-between items-center mb-1">
          <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-black">Progress</p>
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
            {Math.round((completedModules.length / modules.length) * 100)}%
          </span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
                className="bg-blue-600 dark:bg-blue-500 h-full transition-all duration-700 ease-out" 
                style={{ width: `${(completedModules.length / modules.length) * 100}%` }}
            />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {modules.map((module, index) => {
          const isActive = index === currentModuleIndex;
          const isCompleted = completedModules.includes(module.id);

          return (
            <button
              key={module.id}
              onClick={() => onSelectModule(index)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                isActive 
                  ? 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 shadow-sm' 
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <div className="flex-shrink-0">
                {getIcon(module, isCompleted, isActive)}
              </div>
              <div className="flex-1 overflow-hidden">
                <h3 className={`text-sm font-bold truncate ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                  {module.title}
                </h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-tighter">
                    {module.type}
                  </span>
                  <span className="text-[10px] text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-tighter">
                    {module.duration}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-600 text-center uppercase tracking-widest">
            Expert Certification Path
        </div>
      </div>
    </div>
  );
};