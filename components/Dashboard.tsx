import React, { useMemo, useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { DayStats, UserSettings, WeightEntry, AppView } from '../types';
import { Droplet, Flame, Trophy, TrendingDown, Plus, Activity, Calendar, ArrowRight, GripVertical } from 'lucide-react';

interface DashboardProps {
  stats: DayStats;
  settings: UserSettings;
  weightHistory: WeightEntry[];
  addWater: (amount: number) => void;
  setView: (view: AppView) => void;
}

type WidgetType = 'calories' | 'water' | 'weight';

const Dashboard: React.FC<DashboardProps> = ({ stats, settings, weightHistory, addWater, setView }) => {
  // --- Calculation Logic ---
  const totalCalories = useMemo(() => stats.foods.reduce((acc, f) => acc + f.calories, 0), [stats.foods]);
  const totalBurned = useMemo(() => stats.exercises.reduce((acc, e) => acc + e.caloriesBurned, 0), [stats.exercises]);
  const netCalories = totalCalories - totalBurned;
  
  const currentWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : settings.targetWeight + 5;
  const progressToGoal = Math.max(0, Math.min(100, (netCalories / settings.dailyCalorieGoal) * 100));

  const weightDiff = currentWeight - settings.targetWeight;
  const isLosing = weightDiff > 0;
  
  const estimatedWeeks = useMemo(() => {
    if (!isLosing) return 0;
    return Math.ceil(weightDiff / 0.5);
  }, [weightDiff, isLosing]);

  const projectedDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + (estimatedWeeks * 7));
    return d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  }, [estimatedWeeks]);

  const chartData = useMemo(() => {
     if (weightHistory.length === 0) return [];
     return weightHistory.slice(-7).map(w => ({
         date: new Date(w.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
         kg: w.weight
     }));
  }, [weightHistory]);

  // --- Drag and Drop Logic ---
  const [widgetOrder, setWidgetOrder] = useState<WidgetType[]>(() => {
      try {
        const saved = localStorage.getItem('vita_dashboard_order');
        return saved ? JSON.parse(saved) : ['calories', 'water', 'weight'];
      } catch (e) {
        return ['calories', 'water', 'weight'];
      }
  });

  const [draggedItem, setDraggedItem] = useState<number | null>(null);

  useEffect(() => {
      localStorage.setItem('vita_dashboard_order', JSON.stringify(widgetOrder));
  }, [widgetOrder]);

  const handleDragStart = (e: React.DragEvent, index: number) => {
      setDraggedItem(index);
      e.dataTransfer.effectAllowed = "move";
      // Optional: Set a custom drag image if needed, but default is usually fine
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
      e.preventDefault(); // Necessary to allow dropping
      e.dataTransfer.dropEffect = "move";
  };

  const handleDragEnd = () => {
      // Crucial: Always reset the dragged state when drag finishes (whether dropped or cancelled)
      setDraggedItem(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
      e.preventDefault();
      
      if (draggedItem === null) return;
      if (draggedItem === dropIndex) {
          setDraggedItem(null);
          return;
      }

      const newOrder = [...widgetOrder];
      const itemToMove = newOrder[draggedItem];
      
      // Remove from old position
      newOrder.splice(draggedItem, 1);
      // Insert at new position
      newOrder.splice(dropIndex, 0, itemToMove);
      
      setWidgetOrder(newOrder);
      setDraggedItem(null);
  };


  // --- Render Widgets Helpers ---
  const renderCalories = () => (
    <div className="h-full bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 relative overflow-hidden transition-colors flex flex-col justify-between select-none">
      <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100 dark:bg-orange-900/20 rounded-full -mr-8 -mt-8 opacity-50 pointer-events-none"></div>
      <div className="flex items-center space-x-3 mb-4">
         <div className="p-2.5 bg-orange-50 dark:bg-orange-900/30 text-orange-500 dark:text-orange-400 rounded-xl">
            <Flame size={22} />
         </div>
         <h3 className="font-bold text-slate-700 dark:text-slate-200">Calorías</h3>
      </div>
      <div className="flex justify-between items-end relative z-10">
        <div>
          <span className="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">{netCalories}</span>
          <span className="text-sm text-slate-500 dark:text-slate-400 ml-1 font-medium">/ {settings.dailyCalorieGoal} kcal</span>
        </div>
        <div className="flex flex-col items-end space-y-1">
             <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Ingeridas: {totalCalories}</span>
             <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Quemadas: -{totalBurned}</span>
        </div>
      </div>
      <div className="mt-4 h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div 
            className="h-full bg-orange-400 rounded-full transition-all duration-1000" 
            style={{ width: `${progressToGoal}%` }}
        ></div>
      </div>
    </div>
  );

  const renderWater = () => (
    <div className="h-full bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 relative overflow-hidden group transition-colors flex flex-col justify-between select-none">
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full -mr-10 -mb-10 transition-transform group-hover:scale-110 duration-500 pointer-events-none"></div>
      <div className="flex items-center justify-between mb-4 relative z-10">
         <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 rounded-xl">
                <Droplet size={22} />
            </div>
            <h3 className="font-bold text-slate-700 dark:text-slate-200">Hidratación</h3>
         </div>
         <button 
            onClick={() => addWater(250)}
            className="bg-blue-100 dark:bg-blue-800 hover:bg-blue-200 dark:hover:bg-blue-700 text-blue-700 dark:text-blue-200 rounded-full p-2 transition-colors shadow-sm cursor-pointer active:scale-95"
            onMouseDown={(e) => e.stopPropagation()} // Prevent drag start when clicking button
         >
            <Plus size={18} />
         </button>
      </div>
      <div className="relative z-10">
          <span className="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">{stats.waterIntake}</span>
          <span className="text-sm text-slate-500 dark:text-slate-400 ml-1 font-medium">/ {settings.dailyWaterGoal} ml</span>
      </div>
       <div className="flex space-x-1.5 mt-4 relative z-10">
          {[...Array(5)].map((_, i) => {
              const fillPercentage = Math.min(100, Math.max(0, (stats.waterIntake - (i * (settings.dailyWaterGoal / 5))) / (settings.dailyWaterGoal / 5) * 100));
              return (
                  <div key={i} className="h-8 flex-1 bg-blue-50 dark:bg-slate-700 rounded-md overflow-hidden flex flex-col justify-end">
                      <div className="bg-blue-500 w-full transition-all duration-500" style={{ height: `${fillPercentage}%`}}></div>
                  </div>
              )
          })}
       </div>
    </div>
  );

  const renderWeight = () => (
    <div className="flex flex-col space-y-4 h-full select-none">
        {/* Weight Card */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-md shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 flex-1 transition-colors flex flex-col">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                        <Trophy size={20} />
                    </div>
                    <h3 className="font-bold text-slate-700 dark:text-slate-200">Peso Actual</h3>
                </div>
                {isLosing && (
                     <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/40 px-2 py-1 rounded-full flex items-center">
                         <TrendingDown size={14} className="mr-1"/> 
                         {weightDiff.toFixed(1)} kg
                     </span>
                )}
            </div>
            
            <div className="flex items-baseline space-x-2 mb-2">
                <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{currentWeight}</span>
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">kg</span>
            </div>
            
            <div className="h-[50px] w-full mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="kg" stroke="#10b981" fillOpacity={1} fill="url(#colorWeight)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Projection / Insights Small Card */}
        {isLosing ? (
             <div className="bg-slate-800 dark:bg-slate-700 p-5 rounded-2xl shadow-lg text-white relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center space-x-2 mb-2 text-emerald-300">
                         <Calendar size={18} />
                         <span className="text-xs font-bold uppercase tracking-wider">Proyección</span>
                    </div>
                    <p className="text-sm text-slate-300 dark:text-slate-200 mb-1">Si mantienes el ritmo:</p>
                    <div className="flex items-center space-x-2">
                        <span className="text-lg font-bold">Meta: {projectedDate}</span>
                        <ArrowRight size={16} className="text-emerald-400" />
                    </div>
                </div>
                 <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-4 translate-y-4">
                    <Trophy size={80} />
                 </div>
             </div>
        ) : (
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-800 flex items-center justify-center text-center">
                <p className="text-sm text-emerald-800 dark:text-emerald-200 font-medium">¡Has alcanzado tu meta! 🎉</p>
            </div>
        )}
    </div>
  );

  return (
    <div className="space-y-6 pb-20 md:pb-0 animate-fade-in">
      <header className="flex justify-between items-end mb-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Hola, {settings.name}</h1>
          <p className="text-slate-600 dark:text-slate-400 font-medium mt-1">Organiza tu día a tu gusto.</p>
        </div>
        <div className="text-right">
           <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/40 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 shadow-sm">
             {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}
           </span>
        </div>
      </header>

      {/* Draggable Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {widgetOrder.map((widgetType, index) => (
             <div 
                key={widgetType}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                onDrop={(e) => handleDrop(e, index)}
                className={`
                    relative group transition-all duration-200 ease-out cursor-grab active:cursor-grabbing
                    ${draggedItem === index ? 'opacity-50 scale-[0.98] ring-2 ring-emerald-400 ring-offset-2 dark:ring-offset-slate-900 rounded-2xl' : 'opacity-100 hover:-translate-y-1'}
                `}
             >
                {/* Drag Handle Indicator (Visible on Hover) */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 dark:bg-slate-800/80 p-1 rounded-md backdrop-blur-sm shadow-sm pointer-events-none">
                     <GripVertical size={16} />
                </div>

                {/* Content */}
                <div className="h-full">
                    {widgetType === 'calories' && renderCalories()}
                    {widgetType === 'water' && renderWater()}
                    {widgetType === 'weight' && renderWeight()}
                </div>
             </div>
          ))}
      </div>

      {/* Quick Actions (Fixed at bottom) */}
      <div className="grid grid-cols-2 gap-4 mt-6">
          <button 
            onClick={() => setView(AppView.FOOD)}
            className="p-4 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-200 dark:shadow-none hover:shadow-xl hover:bg-emerald-700 transition-all active:scale-95 flex items-center justify-center space-x-3 group"
          >
             <div className="bg-emerald-500 p-1.5 rounded-lg group-hover:bg-emerald-600 transition-colors">
                 <Plus size={20} />
             </div>
             <span className="font-bold tracking-tight">Registrar Comida</span>
          </button>
          <button 
             onClick={() => setView(AppView.EXERCISE)}
             className="p-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl hover:border-emerald-200 dark:hover:border-emerald-700 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all active:scale-95 flex items-center justify-center space-x-3"
          >
             <Activity size={24} />
             <span className="font-bold tracking-tight">Registrar Actividad</span>
          </button>
      </div>

    </div>
  );
};

export default Dashboard;