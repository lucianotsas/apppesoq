import React, { useState } from 'react';
import { ExerciseEntry } from '../types';
import { Dumbbell, Loader2, Sparkles, Trash2, Clock } from 'lucide-react';
import { estimateExercise } from '../services/geminiService';

interface ExerciseTrackerProps {
  exercises: ExerciseEntry[];
  addExercise: (exercise: ExerciseEntry) => void;
  removeExercise: (id: string) => void;
}

const ExerciseTracker: React.FC<ExerciseTrackerProps> = ({ exercises, addExercise, removeExercise }) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleSmartAdd = async () => {
    if (!input.trim()) return;
    setIsAnalyzing(true);
    setError('');

    const result = await estimateExercise(input);
    
    setIsAnalyzing(false);
    if (result) {
      addExercise({
        id: Date.now().toString(),
        type: result.type,
        caloriesBurned: result.caloriesBurned,
        durationMinutes: result.durationMinutes,
        timestamp: Date.now()
      });
      setInput('');
    } else {
      setError('No pude estimar el ejercicio. Intenta detallar más (ej: "Correr 30 minutos").');
    }
  };

  const totalBurned = exercises.reduce((acc, e) => acc + e.caloriesBurned, 0);

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0 animate-fade-in">
       <div className="mb-8 text-center">
         <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 rounded-full mb-4 shadow-sm">
             <Dumbbell size={32} />
         </div>
         <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Registro de Actividad</h2>
         <p className="text-slate-500 dark:text-slate-400 font-medium">Cada movimiento cuenta.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 mb-6 transition-colors">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ej: 30 minutos de yoga, Caminata rápida de 2km, Natación..."
            className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-700 border-0 text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-600 transition-all resize-none h-24"
            disabled={isAnalyzing}
          />
          {error && <p className="text-red-500 text-xs mt-2 ml-1 font-medium">{error}</p>}
          
          <div className="flex justify-end mt-4">
             <button
                onClick={handleSmartAdd}
                disabled={isAnalyzing || !input.trim()}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-blue-200 dark:shadow-none font-medium"
             >
                {isAnalyzing ? (
                    <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Calculando...</span>
                    </>
                ) : (
                    <>
                        <Sparkles size={18} />
                        <span>Agregar Actividad</span>
                    </>
                )}
             </button>
          </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 px-2 flex justify-between items-center">
            <span>Actividades de Hoy</span>
            <span className="text-sm font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full">Total: -{totalBurned} kcal</span>
        </h3>
        
        {exercises.length === 0 ? (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50">
                <p className="font-medium">¡Muévete! Registra tu primera actividad.</p>
            </div>
        ) : (
            exercises.slice().reverse().map((ex) => (
            <div key={ex.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm flex justify-between items-center hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
                <div className="flex items-center space-x-4">
                   <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex flex-col items-center justify-center border border-blue-100 dark:border-blue-900/30">
                      <span className="text-xs font-bold leading-none">{ex.durationMinutes}</span>
                      <span className="text-[10px] leading-none">min</span>
                   </div>
                   <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200 capitalize">{ex.type}</h4>
                        <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400">
                             <span className="flex items-center"><Clock size={12} className="mr-1"/> {new Date(ex.timestamp).toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'})}</span>
                             <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{ex.caloriesBurned} kcal quemadas</span>
                        </div>
                   </div>
                </div>
                <button 
                    onClick={() => removeExercise(ex.id)}
                    className="text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 p-2 transition-colors bg-slate-50 dark:bg-slate-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                >
                    <Trash2 size={18} />
                </button>
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default ExerciseTracker;