import React, { useState } from 'react';
import { FoodEntry } from '../types';
import { Plus, Loader2, Sparkles, Trash2, Apple } from 'lucide-react';
import { estimateCalories } from '../services/geminiService';

interface FoodTrackerProps {
  foods: FoodEntry[];
  addFood: (food: FoodEntry) => void;
  removeFood: (id: string) => void;
}

const FoodTracker: React.FC<FoodTrackerProps> = ({ foods, addFood, removeFood }) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleSmartAdd = async () => {
    if (!input.trim()) return;
    setIsAnalyzing(true);
    setError('');

    const result = await estimateCalories(input);
    
    setIsAnalyzing(false);
    if (result) {
      addFood({
        id: Date.now().toString(),
        name: result.name,
        calories: result.calories,
        timestamp: Date.now()
      });
      setInput('');
    } else {
      setError('No pude estimar las calorías. Intenta ser más específico o agrega tu API Key.');
    }
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const parts = input.split(' ');
    const lastPart = parts[parts.length - 1];
    const calories = parseInt(lastPart);
    
    if (!isNaN(calories)) {
         const name = parts.slice(0, -1).join(' ');
         addFood({
            id: Date.now().toString(),
            name: name || 'Comida',
            calories: calories,
            timestamp: Date.now()
         });
         setInput('');
    } else {
        handleSmartAdd();
    }
  };

  const totalCalories = foods.reduce((acc, f) => acc + f.calories, 0);

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0 animate-fade-in">
      <div className="mb-8 text-center">
         <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 dark:bg-orange-900/30 text-orange-500 dark:text-orange-400 rounded-full mb-4 shadow-sm">
             <Apple size={32} />
         </div>
         <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Registro de Alimentos</h2>
         <p className="text-slate-500 dark:text-slate-400 font-medium">¿Qué has comido hoy?</p>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 mb-6 transition-colors">
        <form onSubmit={handleManualAdd} className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ej: Ensalada cesar con pollo y un jugo de naranja..."
            className="w-full p-4 pr-12 rounded-xl bg-slate-50 dark:bg-slate-700 border-0 text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-600 transition-all resize-none h-24"
            disabled={isAnalyzing}
          />
          {error && <p className="text-red-500 text-xs mt-2 ml-1 font-medium">{error}</p>}
          
          <div className="flex justify-between items-center mt-4">
             <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                Tip: Escribe la comida y la IA calculará las calorías.
             </span>
             <button
                type="button"
                onClick={handleSmartAdd}
                disabled={isAnalyzing || !input.trim()}
                className="ml-auto flex items-center space-x-2 bg-emerald-600 text-white px-6 py-2.5 rounded-full hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-emerald-200 dark:shadow-none font-medium"
             >
                {isAnalyzing ? (
                    <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Analizando...</span>
                    </>
                ) : (
                    <>
                        <Sparkles size={18} />
                        <span>Registrar Inteligente</span>
                    </>
                )}
             </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 px-2 flex justify-between items-center">
            <span>Hoy</span>
            <span className="text-sm font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full">Total: {totalCalories} kcal</span>
        </h3>
        
        {foods.length === 0 ? (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50">
                <p className="font-medium">No hay comidas registradas hoy.</p>
            </div>
        ) : (
            foods.slice().reverse().map((food) => (
            <div key={food.id} className="group bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm flex justify-between items-center hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
                <div className="flex items-center space-x-4">
                   <div className="w-10 h-10 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center font-bold text-xs border border-orange-100 dark:border-orange-900/30">
                      {food.calories}
                   </div>
                   <div>
                        <h4 className="font-bold text-slate-700 dark:text-slate-200 capitalize">{food.name}</h4>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {new Date(food.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                   </div>
                </div>
                <button 
                    onClick={() => removeFood(food.id)}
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

export default FoodTracker;