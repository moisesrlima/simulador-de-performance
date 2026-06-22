import React from 'react';
import { Demand, DemandType, DemandStage } from '../types';
import { TEAM_COLORS, WORK_TIMES } from '../lib/constants';
import { MonitorPlay, FileText, PenTool, Layers, Zap, ShieldAlert } from 'lucide-react';
import { cn } from '../lib/utils';

interface DemandCardProps {
  key?: React.Key;
  demand: Demand;
  compact?: boolean;
}

export function DemandCard({ demand, compact = false }: DemandCardProps) {
  let colorConfig = TEAM_COLORS.ux;
  let Icon = MonitorPlay;

  if (demand.type === 'simple-content') {
    colorConfig = TEAM_COLORS.content;
    Icon = FileText;
  } else if (demand.type === 'simple-design') {
    colorConfig = TEAM_COLORS.design;
    Icon = PenTool;
  } else if (demand.type === 'complex') {
    colorConfig = TEAM_COLORS.complex;
    Icon = Layers;
  }

  // If complex and in a specific stage, we can show a mini indicator of current stage
  const getStageInitial = (stage: DemandStage) => {
    switch (stage) {
      case 'needs-ux': return 'U';
      case 'needs-content': return 'C';
      case 'needs-design': return 'D';
      default: return '✓';
    }
  };

  return (
    <div
      className={cn(
        "relative flex flex-col justify-center border rounded-md shadow-sm overflow-hidden shrink-0 transition-all",
        colorConfig.bg,
        colorConfig.border,
        colorConfig.text,
        compact ? "p-1.5 w-16" : "p-2 w-32"
      )}
      title={`${demand.type} - Criado em: ${demand.createdAt}h`}
    >
      <div className="flex items-center justify-between z-10 w-full font-medium">
          <div className="flex items-center gap-1">
            <Icon size={compact ? 12 : 14} />
            {!compact && <span className="text-xs truncate">{demand.id}</span>}
            {demand.status === 'blocked' && <ShieldAlert size={compact ? 12 : 14} className="text-red-600" title="Impedimento!" />}
         </div>
         <div className="flex items-center gap-1">
            <div className="text-[9px] font-black bg-white/50 text-slate-700 px-1 py-0.5 rounded-sm shadow-sm" title="RICE Score">
               {demand.riceScore} R
            </div>
            {demand.isSeasonal && <Zap size={12} className="text-yellow-500 fill-yellow-400 drop-shadow-sm" />}
         </div>
      </div>
      
      {demand.status === 'blocked' && (
         <div className="absolute inset-0 border-[3px] border-red-500 rounded-md animate-pulse pointer-events-none" />
      )}

      {demand.type === 'complex' && !compact && demand.status !== 'done' && (
        <div className="text-[10px] mt-1 opacity-80 font-bold">
           Estágio: {getStageInitial(demand.stage)}
        </div>
      )}

      {(demand.status === 'in-progress' || demand.status === 'blocked') && (
        <div className="absolute bottom-0 left-0 h-1 bg-black/10 w-full">
           <div 
             className={cn("h-full transition-all duration-300", demand.status === 'blocked' ? "bg-red-500" : colorConfig.fill)} 
             style={{ width: `${demand.status === 'blocked' ? ((WORK_TIMES.unblock - demand.blockedWorkRemaining) / WORK_TIMES.unblock) * 100 : ((demand.totalWorkNeeded - demand.workRemaining) / demand.totalWorkNeeded) * 100}%` }}
           />
        </div>
      )}
    </div>
  );
}
