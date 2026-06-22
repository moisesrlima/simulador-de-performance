import React from 'react';
import { ModelState, OperatorRole } from '../types';
import { MetricsHeader } from './MetricsHeader';
import { TEAM_COLORS } from '../lib/constants';
import { DemandCard } from './DemandCard';
import { OperatorAvatar } from './OperatorAvatar';
import { Layers } from 'lucide-react';

export function BoardSquads({ 
  model, 
  onHire, 
  onFire 
}: { 
  model: ModelState, 
  onHire: (role: OperatorRole) => void, 
  onFire: (role: OperatorRole) => void 
}) {
  // Sort the global waiting queue: RICE score only! Complex or Simple, the RICE rules prioritizing
  const globalWaitingQueue = model.demands
    .filter(d => d.status === 'waiting')
    .sort((a, b) => b.riceScore - a.riceScore);

  const getOperators = (role: OperatorRole) => model.operators.filter(o => o.role === role);

  return (
    <div className="flex flex-col h-full bg-slate-50/50 rounded-xl">
      <MetricsHeader 
        model={model} 
        title="Modelo Novo: Squads & Fluxo" 
        description="Fila única central. Entregas complexas ganham prioridade máxima de ponta a ponta." 
      />
      
      <div className="flex flex-col gap-4 flex-1">
        
        {/* Fila Única Priorizada */}
        <div className="flex flex-col bg-white border border-slate-200 rounded-xl p-4 shadow-sm min-h-[160px] relative">
          <div className="flex justify-between items-center mb-3">
             <div className="flex items-center gap-2">
                <Layers className="text-slate-400" size={18} />
                <h3 className="font-bold text-sm tracking-tight text-slate-700">Backlog Global Priorizado (Por RICE)</h3>
             </div>
             <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full tabular-nums">
                {globalWaitingQueue.length} aguardando
             </span>
          </div>

          <div className="flex flex-wrap gap-2 content-start flex-1 p-2 bg-slate-50 rounded-lg border border-dashed border-slate-200 overflow-y-auto">
             {globalWaitingQueue.map(demand => (
               <DemandCard key={demand.id} demand={demand} />
             ))}
             {globalWaitingQueue.length === 0 && (
               <div className="w-full flex items-center justify-center text-sm font-medium text-slate-400 py-8">
                 Backlog limpo. Fluxo perfeito! ✨
               </div>
             )}
          </div>
        </div>

        {/* War Room / Quadro de Execução */}
        <div className="flex flex-col flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
           <div className="bg-slate-800 text-white px-4 py-3 border-b flex items-center justify-between">
              <h3 className="font-bold text-sm tracking-wide uppercase">Área de Execução Integrada</h3>
              <span className="text-[10px] text-slate-300 font-medium">Equipes atuando em paralelo</span>
           </div>
           
           <div className="flex flex-1 divide-x divide-slate-100 flex-col xl:flex-row">
              {['ux', 'content', 'design'].map((role) => {
                 const typedRole = role as OperatorRole;
                 const config = TEAM_COLORS[typedRole];
                 const ops = getOperators(typedRole);
                 const sm = ops.find(o => o.isSm);
                 const regularOps = ops.filter(o => !o.isSm);

                 return (
                    <div key={role} className="flex-1 flex flex-col p-4 bg-slate-50/30">
                       <h4 className={`text-xs font-bold uppercase text-center mb-6 tracking-wide ${config.text}`}>
                          {config.label}
                       </h4>
                       <div className="flex flex-wrap justify-center gap-3">
                          {sm && <OperatorAvatar key={sm.id} operator={sm} activeDemand={model.demands.find(d => d.id === sm.currentDemandId)} />}
                          {regularOps.map(op => {
                             const activeDemand = model.demands.find(d => d.id === op.currentDemandId);
                             return <OperatorAvatar key={op.id} operator={op} activeDemand={activeDemand} />;
                          })}
                       </div>

                       <div className="mt-auto pt-4 flex flex-col gap-2">
                          <div className="border-t border-dashed border-slate-200" />
                          <div className="flex gap-2 justify-center">
                             <button onClick={() => onFire(typedRole)} className="px-2 py-0.5 rounded text-[10px] uppercase font-bold border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 transition-colors">- Demitir</button>
                             <button onClick={() => onHire(typedRole)} className="px-2 py-0.5 rounded text-[10px] uppercase font-bold border border-slate-200 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">+ Contratar</button>
                          </div>
                          <div className="text-[9px] text-center text-slate-400 uppercase tracking-widest font-bold mt-1">Diretoria</div>
                       </div>
                    </div>
                 );
              })}
           </div>
        </div>

      </div>
    </div>
  );
}
