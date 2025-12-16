import React from 'react';
import { LayoutDashboard, Utensils, Activity, Settings, Sparkles } from 'lucide-react';
import { AppView } from '../types';

interface NavigationProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { view: AppView.DASHBOARD, icon: LayoutDashboard, label: 'Inicio' },
    { view: AppView.FOOD, icon: Utensils, label: 'Comidas' },
    { view: AppView.EXERCISE, icon: Activity, label: 'Actividad' },
    { view: AppView.AI_INSIGHTS, icon: Sparkles, label: 'Coach IA' },
    { view: AppView.SETTINGS, icon: Settings, label: 'Ajustes' },
  ];

  return (
    <>
      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 px-4 py-2 md:hidden z-50 safe-area-bottom transition-colors duration-300">
        <div className="flex justify-between items-center max-w-md mx-auto">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`flex flex-col items-center p-2 transition-colors duration-200 ${
                currentView === item.view 
                  ? 'text-emerald-600 dark:text-emerald-400' 
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <item.icon size={24} strokeWidth={currentView === item.view ? 2.5 : 2} />
              <span className="text-[10px] mt-1 font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 p-6 z-50 transition-colors duration-300">
        <div className="mb-10 flex items-center space-x-2 text-emerald-600 dark:text-emerald-400">
          <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
            <span className="text-xl font-bold">V</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">VitaBalance</span>
        </div>
        
        <div className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                currentView === item.view 
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-semibold' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        
        <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-700">
            <p className="text-xs text-slate-400 dark:text-slate-500 text-center">v1.1.0 • AI Powered</p>
        </div>
      </nav>
    </>
  );
};

export default Navigation;