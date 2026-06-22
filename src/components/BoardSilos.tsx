import React from 'react';
import { ModelState, OperatorRole } from '../types';
import { MetricsHeader } from './MetricsHeader';
import { TEAM_COLORS } from '../lib/constants';
import { DemandCard } from './DemandCard';
import { OperatorAvatar } from './OperatorAvatar';
import { cn } from '../lib/utils';
import { AlertCircle } from 'lucide-react';

export function BoardSilos({ 
  model, 
  onHire, 
  onFire 
}: { 
  model: ModelState, 
  onHire: (role: OperatorRole) => void, 
  onFire: (role: OperatorRole) => void 
}) {
  const renderLane = (role: OperatorRole) => {
    const config = TEAM_COLORS[role];
    const operators = model.operators.filter(o => o.role === role);
    const regularOps = operators.filter(o => !o.isSm);
    const sm = operators.find(o => o.isSm);
    
    let queue = model.demands.filter(d => d.stage === `needs-${role}` && d.status === 'waiting')
         .sort((a, b) => a.enteredQueueAt - b.enteredQueueAt);

    const isQueueOverloaded = queue.length > 8;

    return (
      <div className={cn("flex flex-col p-4 rounded-xl border bg-white shadow-sm overflow-hidden", config.border)} key={role}>
        <div className="flex justify-between items-center mb-3">
           <h3 className={cn("font-bold text-sm tracking-tight px-3 py-1 rounded-full", config.badge)}>
              {config.label}
           </h3>
           <span className="text-xs font-medium text-gray-500 tabular-nums">{queue.length} aguardando</span>
        </div>

        <div className="flex flex-col xl:flex-row gap-4 min-h-[140px]">
          {/* Fila Area */}
          <div className="flex-1 bg-gray-50 rounded-lg p-3 border border-dashed border-gray-200 relative overflow-visible">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Fila (FIFO Local)</div>
            <div className="flex flex-wrap gap-2 content-start">
               {queue.map(demand => (
                 <DemandCard key={demand.id} demand={demand} />
               ))}
               {queue.length === 0 && (
                 <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-gray-400">
                   Fila vazia
                 </div>
               )}
            </div>
            {isQueueOverloaded && (
               <div className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 shadow-sm" title="Gargalo detectado!">
                  <AlertCircle size={16} />
               </div>
            )}
          </div>

          {/* Operators Area */}
          <div className="xl:w-64 bg-gray-50 rounded-lg p-3 border border-gray-100 flex flex-col items-center">
             <div className="flex flex-wrap justify-center gap-4 w-full">
               {sm && <OperatorAvatar key={sm.id} operator={sm} activeDemand={model.demands.find(d => d.id === sm.currentDemandId)} />}
               {regularOps.map(op => {
                  const activeDemand = model.demands.find(d => d.id === op.currentDemandId);
                  return <OperatorAvatar key={op.id} operator={op} activeDemand={activeDemand} />;
               })}
             </div>

             {/* Director Action Panel */}
             <div className="mt-4 pt-3 border-t border-dashed border-slate-200 w-full flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Ação da Diretoria</span>
                <div className="flex gap-2">
                   <button onClick={() => onFire(role)} className="px-2 py-0.5 rounded text-xs border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition-colors" title="Remover Operador Ocioso">Remover</button>
                   <button onClick={() => onHire(role)} className={cn("px-2 py-0.5 rounded text-xs font-bold transition-colors shadow-sm", isQueueOverloaded ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 animate-pulse" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100")}>+ Contratar Temp</button>
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-red-50/10 rounded-xl">
      <MetricsHeader 
        model={model} 
        title="Modelo Antigo: Silos" 
        description="Filas isoladas e handoff longo. A complexidade trava no final da fila." 
      />
      
      <div className="flex flex-col gap-4 flex-1">
        {renderLane('ux')}
        {renderLane('content')}
        {renderLane('design')}
      </div>
    </div>
  );
}
