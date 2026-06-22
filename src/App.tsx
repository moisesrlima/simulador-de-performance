import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Cpu, Plus, Zap, BookOpen, X } from 'lucide-react';
import { useSimulation } from './hooks/useSimulation';
import { BoardSilos } from './components/BoardSilos';
import { BoardSquads } from './components/BoardSquads';
import { cn, formatHours } from './lib/utils';
import { DemandType } from './types';

export default function App() {
  const { state, injectDemands, togglePlay, setSpeed, toggleAuto, reset, hireOperator, fireOperator } = useSimulation();
  const [showTheory, setShowTheory] = useState(false);

  const handleInjectSpike = () => {
    // Sazonal spike: 4 UX, 4 Content, 4 Design, 5 Complex
    // This heavy load proves that Silos stall complex demands entirely due to local queues
    const demands: {type: DemandType, isSeasonal: boolean}[] = [];
    for(let i=0; i<4; i++) demands.push({type: 'simple-ux', isSeasonal: true});
    for(let i=0; i<4; i++) demands.push({type: 'simple-content', isSeasonal: true});
    for(let i=0; i<4; i++) demands.push({type: 'simple-design', isSeasonal: true});
    for(let i=0; i<5; i++) demands.push({type: 'complex', isSeasonal: true});
    injectDemands(demands);
  };

  const speedStyles = (target: number) => cn(
    "px-3 py-1.5 text-xs font-bold rounded-md transition-colors",
    state.speedMultiplier === target 
      ? "bg-slate-800 text-white shadow-sm" 
      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
  );

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans p-6 overflow-x-hidden">
      
      {/* Header and Controls */}
      <header className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6 flex flex-col xl:flex-row justify-between items-center gap-4">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex justify-center items-center shadow-inner">
             <span className="text-white font-black text-xl leading-none">S</span>
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">Simulador de Performance</h1>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Silos vs. Squads (Kanban)</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
           <button onClick={() => setShowTheory(true)} className="flex items-center gap-2 px-4 py-2 border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-bold transition-colors mr-4">
              <BookOpen size={16} /> Entender a Teoria
           </button>
           
           <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200 mr-2">
             <button onClick={() => setSpeed(1)} className={speedStyles(1)}>1x</button>
             <button onClick={() => setSpeed(4)} className={speedStyles(4)}>4x</button>
             <button onClick={() => setSpeed(10)} className={speedStyles(10)}>10x</button>
           </div>
           
           <button 
             onClick={togglePlay} 
             className={cn(
               "flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm text-white shadow-sm transition-transform active:scale-95",
               state.isRunning ? "bg-amber-500 hover:bg-amber-600" : "bg-emerald-600 hover:bg-emerald-700"
             )}
           >
             {state.isRunning ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
             {state.isRunning ? 'Pausar' : 'Iniciar'}
           </button>

           <button 
             onClick={toggleAuto}
             className={cn(
               "flex items-center gap-2 px-4 py-2.5 border rounded-lg font-bold text-sm transition-colors",
               state.autoMode ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
             )}
           >
             <Cpu size={16} />
             Auto Mode
           </button>
           
           <button onClick={reset} className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors border border-transparent hover:border-slate-200" title="Reiniciar Simulação">
             <RotateCcw size={18} />
           </button>
        </div>
      </header>

      {/* Demand Injection Bar */}
      <div className="flex flex-wrap justify-center items-center gap-3 mb-6 bg-white py-3 px-6 rounded-full border border-slate-200 shadow-sm mx-auto">
         <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-2">Gerar Demanda:</span>
         <button onClick={() => injectDemands([{type: 'simple-ux', isSeasonal: false}])} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-full text-xs font-bold transition-colors">
            <Plus size={14} /> UX/Site
         </button>
         <button onClick={() => injectDemands([{type: 'simple-content', isSeasonal: false}])} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-full text-xs font-bold transition-colors">
            <Plus size={14} /> Conteúdo
         </button>
         <button onClick={() => injectDemands([{type: 'simple-design', isSeasonal: false}])} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200 rounded-full text-xs font-bold transition-colors">
            <Plus size={14} /> Design
         </button>
         <div className="w-px h-6 bg-slate-200 mx-2"></div>
         <button onClick={() => injectDemands([{type: 'complex', isSeasonal: false}])} className="flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 text-purple-800 hover:bg-purple-200 border border-purple-300 rounded-full text-sm font-bold shadow-sm transition-transform active:scale-95">
            <Plus size={16} /> Campanha Complexa
         </button>
         <button onClick={handleInjectSpike} className="flex items-center gap-1.5 px-4 py-1.5 bg-yellow-400 text-yellow-900 hover:bg-yellow-500 border border-yellow-500 rounded-full text-sm font-black shadow-sm transition-transform active:scale-95 ml-2">
            <Zap size={16} fill="currentColor" /> Pico Sazonal
         </button>
      </div>

      {/* Main Boards Grid */}
      <main className="grid grid-cols-1 xl:grid-cols-2 gap-6 flex-1 items-start">
        <BoardSilos 
          model={state.silos} 
          onHire={(role) => hireOperator(false, role)} 
          onFire={(role) => fireOperator(false, role)}
        />
        <BoardSquads 
          model={state.squads} 
          onHire={(role) => hireOperator(true, role)} 
          onFire={(role) => fireOperator(true, role)}
        />
      </main>

      <footer className="mt-8 text-center text-slate-400 text-sm font-medium flex justify-center items-center gap-2">
         Tick do Relógio Global: <span className="font-mono bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs">{formatHours(state.tick)}</span>
      </footer>

      {/* Theory Modal */}
      {showTheory && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
           <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
                 <h2 className="text-xl font-bold flex items-center gap-2"><BookOpen className="text-blue-600"/> A Teoria por trás do Simulador</h2>
                 <button onClick={() => setShowTheory(false)} className="text-slate-400 hover:text-slate-700 bg-white shadow-sm border border-slate-200 rounded-full p-1"><X size={20}/></button>
              </div>
              <div className="p-6 overflow-y-auto">
                 <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
                    <div>
                      <h3 className="text-base font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2">O Problema dos Silos (Como é hoje)</h3>
                      <p>Nas equipes separadas (Silos), a prioridade individual de cada time prevalece (comummente FIFO - Primeiro a chegar, primeiro a sair). Quando uma Demanda Complexa precisa cruzar UX &rarr; Conteúdo &rarr; Design, ela empaca pois:</p>
                      <ul className="list-disc pl-5 mt-2 space-y-1">
                        <li>Ao chegar no próximo time, ela <strong>cai no final da fila</strong> deles, atrás de demandas simples e não-prioritárias.</li>
                        <li>Gestores só enxergam seus times. Bloqueios muitas vezes geram gargalos que precisam da intervenção ocasional da <strong>Diretoria</strong> (ações de contratar e demitir).</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2">A Solução via Squads e Agile (Kanban)</h3>
                      <p>O modelo projeta a unificação do fluxo de valor em um <strong>Backlog Global Priorizado via RICE (Reach, Impact, Confidence, Effort)</strong>:</p>
                      <ul className="list-disc pl-5 mt-2 space-y-1">
                        <li><strong>Fila Única + RICE:</strong> As equipes visualizam o mesmo backlog, puxando as tarefas com os maiores scores de RICE, impedindo que a fragmentação destrua o fluxo da empresa.</li>
                        <li><strong>Scrum Master/Gestor como resolvedor de impedimentos:</strong> O SM de cada especialidade fica focado e dedicado em resolver demandas <strong>bloqueadas</strong> em vermelho nas pistas.</li>
                      </ul>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-blue-800">
                      <strong className="block mb-1">Como provar usando o Simulador?</strong>
                      <p>Ative o "Auto Mode" e observe o caos da Fila Local nos silos comparado à ordem do Backlog Global Priorizado (Squads). Note que o SM (Distintivo Dourado) resgata imediatamente tarefas com problemas (bordas vermelhas puncionais).</p>
                      <p className="mt-2">Se notar que o Silos travou por completo, experimente usar os botões "Acionar Diretoria" para injetar um operador temporário.</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}


