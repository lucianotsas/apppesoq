import React, { useEffect, useState } from 'react';
import { Sparkles, RefreshCcw } from 'lucide-react';
import { DayStats, UserSettings, WeightEntry } from '../types';
import { getDailyHealthInsight } from '../services/geminiService';

interface AIInsightsProps {
  stats: DayStats;
  settings: UserSettings;
  weightHistory: WeightEntry[];
}

const AIInsights: React.FC<AIInsightsProps> = ({ stats, settings, weightHistory }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const fetchInsight = async () => {
    setLoading(true);
    const result = await getDailyHealthInsight(stats, settings, weightHistory);
    setInsight(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchInsight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[50vh] animate-fade-in px-6">
       <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-1 rounded-3xl shadow-xl w-full">
           <div className="bg-white dark:bg-slate-800 rounded-[22px] p-8 text-center relative overflow-hidden transition-colors">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
                
                <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full mb-6">
                    <Sparkles size={32} />
                </div>
                
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Tu Coach Virtual</h2>
                
                <div className="min-h-[120px] flex items-center justify-center my-6">
                    {loading ? (
                        <div className="flex flex-col items-center space-y-3 text-slate-400 dark:text-slate-500">
                             <RefreshCcw size={24} className="animate-spin" />
                             <span className="text-sm">Analizando tus hábitos...</span>
                        </div>
                    ) : (
                        <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed italic">
                            "{insight}"
                        </p>
                    )}
                </div>

                <button 
                    onClick={fetchInsight}
                    disabled={loading}
                    className="text-emerald-600 dark:text-emerald-400 text-sm font-semibold hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline disabled:opacity-50"
                >
                    Generar nuevo consejo
                </button>
           </div>
       </div>
       <p className="mt-8 text-slate-400 dark:text-slate-500 text-sm text-center max-w-md">
           La inteligencia artificial analiza tus registros de comida, ejercicio y peso para darte recomendaciones personalizadas.
       </p>
    </div>
  );
};

export default AIInsights;