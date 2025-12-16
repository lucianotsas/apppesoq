import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import FoodTracker from './components/FoodTracker';
import ExerciseTracker from './components/ExerciseTracker';
import AIInsights from './components/AIInsights';
import { AppView, DayStats, UserSettings, FoodEntry, ExerciseEntry, WeightEntry } from './types';
import { Settings, Save, CheckCircle2, Moon, Sun, PartyPopper, TrendingUp, X, BicepsFlexed } from 'lucide-react';

const defaultSettings: UserSettings = {
  name: 'Usuario',
  targetWeight: 70,
  dailyCalorieGoal: 2000,
  dailyWaterGoal: 2500,
  theme: 'light'
};

const App: React.FC = () => {
  // State initialization with localStorage persistence attempt
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [isSaved, setIsSaved] = useState(false);
  
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem('vita_settings');
      // Merge defaults with saved data to ensure new fields (like theme) don't break old saves
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch (e) {
      return defaultSettings;
    }
  });

  const [foods, setFoods] = useState<FoodEntry[]>(() => {
    try {
      const saved = localStorage.getItem('vita_foods');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [exercises, setExercises] = useState<ExerciseEntry[]>(() => {
    try {
      const saved = localStorage.getItem('vita_exercises');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [waterIntake, setWaterIntake] = useState<number>(() => {
     try {
       const saved = localStorage.getItem('vita_water');
       const date = localStorage.getItem('vita_water_date');
       // Reset water if new day
       if (date !== new Date().toDateString()) return 0;
       return saved ? parseInt(saved) : 0;
     } catch (e) { return 0; }
  });

  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(() => {
    try {
      const saved = localStorage.getItem('vita_weight');
      return saved ? JSON.parse(saved) : [
          { date: new Date(Date.now() - 86400000 * 5).toISOString(), weight: 78 },
          { date: new Date(Date.now() - 86400000 * 2).toISOString(), weight: 77.5 },
          { date: new Date().toISOString(), weight: 77.2 }
      ];
    } catch (e) { return []; }
  });

  // Theme effect
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Effects for Persistence
  useEffect(() => {
      localStorage.setItem('vita_settings', JSON.stringify(settings));
      triggerSave();
  }, [settings]);

  useEffect(() => {
      localStorage.setItem('vita_foods', JSON.stringify(foods));
      triggerSave();
  }, [foods]);

  useEffect(() => {
      localStorage.setItem('vita_exercises', JSON.stringify(exercises));
      triggerSave();
  }, [exercises]);

  useEffect(() => {
      localStorage.setItem('vita_water', waterIntake.toString());
      localStorage.setItem('vita_water_date', new Date().toDateString());
      triggerSave();
  }, [waterIntake]);

  useEffect(() => {
      localStorage.setItem('vita_weight', JSON.stringify(weightHistory));
      triggerSave();
  }, [weightHistory]);

  const triggerSave = () => {
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
  }

  // Handlers
  const addFood = (food: FoodEntry) => setFoods([...foods, food]);
  const removeFood = (id: string) => setFoods(foods.filter(f => f.id !== id));
  
  const addExercise = (ex: ExerciseEntry) => setExercises([...exercises, ex]);
  const removeExercise = (id: string) => setExercises(exercises.filter(e => e.id !== id));
  
  const addWater = (amount: number) => setWaterIntake(prev => prev + amount);

  // Filter for today's stats
  const todayStats: DayStats = {
      date: new Date().toISOString(),
      waterIntake,
      foods: foods.filter(f => new Date(f.timestamp).toDateString() === new Date().toDateString()),
      exercises: exercises.filter(e => new Date(e.timestamp).toDateString() === new Date().toDateString())
  };

  // Render Logic
  const renderView = () => {
    switch (view) {
      case AppView.DASHBOARD:
        return <Dashboard 
            stats={todayStats} 
            settings={settings} 
            weightHistory={weightHistory} 
            addWater={addWater}
            setView={setView}
        />;
      case AppView.FOOD:
        return <FoodTracker foods={todayStats.foods} addFood={addFood} removeFood={removeFood} />;
      case AppView.EXERCISE:
        return <ExerciseTracker exercises={todayStats.exercises} addExercise={addExercise} removeExercise={removeExercise} />;
      case AppView.AI_INSIGHTS:
        return <AIInsights stats={todayStats} settings={settings} weightHistory={weightHistory} />;
      case AppView.SETTINGS:
        return <SettingsView settings={settings} setSettings={setSettings} weightHistory={weightHistory} setWeightHistory={setWeightHistory} />;
      default:
        return <Dashboard 
            stats={todayStats} 
            settings={settings} 
            weightHistory={weightHistory} 
            addWater={addWater}
            setView={setView}
        />;
    }
  };

  return (
    <div className="min-h-screen flex bg-emerald-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navigation currentView={view} setView={setView} />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 max-w-5xl mx-auto w-full overflow-y-auto h-screen relative">
        <div className={`fixed top-4 right-4 z-50 transition-all duration-300 transform ${isSaved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
             <div className="bg-emerald-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-2 text-sm font-medium">
                <CheckCircle2 size={16} />
                <span>Guardado</span>
             </div>
        </div>
        {renderView()}
      </main>
    </div>
  );
};

// --- Helper for Phrases ---
const LOSS_PHRASES = [
    "¡Increíble esfuerzo! Se nota tu dedicación.",
    "¡Vas por excelente camino! Sigue así.",
    "Cada gramo cuenta, y tú lo estás logrando.",
    "¡Esa es la actitud! Tu cuerpo te lo agradece.",
    "Impresionante. La constancia trae resultados."
];

const GAIN_PHRASES = [
    "El progreso no es lineal. ¡Sigue fuerte!",
    "Un tropiezo no es caída. Mañana será mejor.",
    "La disciplina es la clave. No te rindas.",
    "Recuerda por qué empezaste. ¡Tú puedes!",
    "El peso fluctúa, pero tu voluntad permanece."
];

const getRandomPhrase = (type: 'loss' | 'gain') => {
    const list = type === 'loss' ? LOSS_PHRASES : GAIN_PHRASES;
    return list[Math.floor(Math.random() * list.length)];
};

// Sub-component for Settings
const SettingsView: React.FC<{
    settings: UserSettings; 
    setSettings: (s: UserSettings) => void;
    weightHistory: WeightEntry[];
    setWeightHistory: (w: WeightEntry[]) => void;
}> = ({ settings, setSettings, weightHistory, setWeightHistory }) => {
    
    // Explicitly initialize with current settings prop
    const [localName, setLocalName] = useState(settings.name);
    const [localGoal, setLocalGoal] = useState(settings.targetWeight);
    const [localCal, setLocalCal] = useState(settings.dailyCalorieGoal);
    
    // Get last weight for placeholder/default
    const lastWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : 0;
    const [currentWeightInput, setCurrentWeightInput] = useState<string>('');

    // Feedback Modal State
    const [feedback, setFeedback] = useState<{show: boolean, type: 'loss' | 'gain', phrase: string, diff: number}>({
        show: false, type: 'loss', phrase: '', diff: 0
    });

    // Ensure local state updates if props change (though typically this view mounts fresh)
    useEffect(() => {
        setLocalName(settings.name);
        setLocalGoal(settings.targetWeight);
        setLocalCal(settings.dailyCalorieGoal);
    }, [settings]);

    const handleSave = () => {
        setSettings({
            ...settings,
            name: localName,
            targetWeight: localGoal,
            dailyCalorieGoal: localCal
        });
        // We rely on the App useEffect to trigger the "Saved" notification
    };

    const handleUpdateWeight = () => {
        const valToParse = currentWeightInput || lastWeight.toString();
        const newWeight = parseFloat(valToParse);
        
        if(!isNaN(newWeight) && newWeight > 0) {
            setWeightHistory([...weightHistory, { date: new Date().toISOString(), weight: newWeight }]);
            setCurrentWeightInput(''); // Clear input
            
            // Calculate Difference and Trigger Feedback
            if (lastWeight > 0) {
                const diff = newWeight - lastWeight;
                const type = diff < 0 ? 'loss' : 'gain';
                setFeedback({
                    show: true,
                    type,
                    phrase: getRandomPhrase(type),
                    diff: Math.abs(diff)
                });
            }
        }
    }

    const toggleTheme = () => {
        setSettings({
            ...settings,
            theme: settings.theme === 'light' ? 'dark' : 'light'
        });
    };

    return (
        <div className="max-w-xl mx-auto space-y-8 pb-20 md:pb-0 animate-fade-in relative">
             {/* Feedback Modal */}
             {feedback.show && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
                    <div className={`
                        relative w-full max-w-sm p-8 rounded-3xl shadow-2xl text-center transform transition-all scale-100
                        ${feedback.type === 'loss' ? 'bg-emerald-50 dark:bg-emerald-900' : 'bg-white dark:bg-slate-800'}
                    `}>
                        <button 
                            onClick={() => setFeedback({...feedback, show: false})}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                        >
                            <X size={24} />
                        </button>
                        
                        <div className={`
                            mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-6
                            ${feedback.type === 'loss' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600 dark:bg-slate-700 dark:text-blue-400'}
                        `}>
                            {feedback.type === 'loss' ? <PartyPopper size={40} /> : <BicepsFlexed size={40} />}
                        </div>
                        
                        <h3 className={`text-2xl font-bold mb-2 ${feedback.type === 'loss' ? 'text-emerald-800 dark:text-emerald-100' : 'text-slate-800 dark:text-white'}`}>
                            {feedback.type === 'loss' ? '¡Felicidades!' : '¡Ánimo!'}
                        </h3>
                        
                        <p className="text-lg font-medium text-slate-600 dark:text-slate-300 mb-6 italic">
                            "{feedback.phrase}"
                        </p>
                        
                        <div className="inline-block px-4 py-2 bg-slate-900/5 dark:bg-white/10 rounded-xl">
                            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                Diferencia: {feedback.type === 'loss' ? '-' : '+'}{feedback.diff.toFixed(1)} kg
                            </span>
                        </div>

                        <button 
                            onClick={() => setFeedback({...feedback, show: false})}
                            className={`
                                mt-8 w-full py-3 rounded-xl font-bold text-white shadow-lg transform transition hover:-translate-y-1
                                ${feedback.type === 'loss' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200 dark:shadow-none' : 'bg-slate-700 hover:bg-slate-600'}
                            `}
                        >
                            Continuar
                        </button>
                    </div>
                </div>
             )}

             <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-200 rounded-full mb-4 transition-colors">
                    <Settings size={32} />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Ajustes</h2>
            </div>

            {/* Theme Toggle */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex justify-between items-center transition-colors">
                 <div>
                     <h3 className="font-semibold text-lg text-slate-700 dark:text-slate-200">Apariencia</h3>
                     <p className="text-sm text-slate-500 dark:text-slate-400">Cambia entre modo claro y oscuro</p>
                 </div>
                 <button 
                    onClick={toggleTheme}
                    className="p-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                 >
                     {settings.theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                 </button>
            </div>

            {/* Profile Settings */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 space-y-4 transition-colors">
                <h3 className="font-semibold text-lg text-slate-700 dark:text-slate-200">Perfil y Metas</h3>
                <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Nombre</label>
                    <input 
                        type="text" 
                        value={localName} 
                        onChange={e => setLocalName(e.target.value)} 
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-colors" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Meta de Calorías Diarias</label>
                    <input 
                        type="number" 
                        value={localCal} 
                        onChange={e => setLocalCal(parseInt(e.target.value))} 
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-colors" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Peso Objetivo (kg)</label>
                    <input 
                        type="number" 
                        value={localGoal} 
                        onChange={e => setLocalGoal(parseFloat(e.target.value))} 
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-colors" 
                    />
                </div>
                <button onClick={handleSave} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center space-x-2">
                    <Save size={18} /> <span>Guardar Perfil</span>
                </button>
            </div>

             {/* Update Weight */}
             <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 space-y-4 transition-colors">
                <h3 className="font-semibold text-lg text-slate-700 dark:text-slate-200">Actualizar Peso Hoy</h3>
                <div className="flex space-x-3">
                    <div className="flex-1 relative">
                        <input 
                            type="number" 
                            placeholder={lastWeight ? `Actual: ${lastWeight} kg` : "Ej: 75.5"} 
                            value={currentWeightInput}
                            onChange={e => setCurrentWeightInput(e.target.value)}
                            className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-colors" 
                        />
                         {lastWeight && !currentWeightInput && (
                            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                <span className="text-xs text-slate-400">Último: {lastWeight}kg</span>
                            </div>
                        )}
                    </div>
                    <button onClick={handleUpdateWeight} className="bg-slate-800 dark:bg-slate-600 text-white px-6 rounded-lg hover:bg-slate-700 dark:hover:bg-slate-500 transition-colors font-medium">
                        Actualizar
                    </button>
                </div>
             </div>
        </div>
    );
};

export default App;