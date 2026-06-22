import React from 'react';
import { ModelState, OperatorRole } from '../types';
import { TEAM_COLORS } from '../lib/constants';
import { DemandCard } from './DemandCard';
import { OperatorAvatar } from './OperatorAvatar';
import { formatHours } from '../lib/utils';
import { Clock, CheckCircle, Database } from 'lucide-react';

export function MetricsHeader({ model, title, description }: { model: ModelState, title: string, description: string }) {
  const avgLeadTime = model.metrics.completedCount === 0 
    ? 0 
    : Math.round(model.metrics.totalLeadTime / model.metrics.completedCount);

  const wipCount = model.demands.filter(d => d.status !== 'done').length;

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-4 flex justify-between items-center bg-gradient-to-br from-white to-gray-50">
      <div>
        <h2 className="text-xl font-bold text-gray-900 tracking-tight">{title}</h2>
        <p className="text-xs text-gray-500 font-medium">{description}</p>
      </div>
      <div className="flex gap-6">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1 text-gray-500 mb-1">
             <Database size={14} />
             <span className="text-xs font-semibold uppercase tracking-wider">Fila / WIP</span>
          </div>
          <span className="text-2xl font-black text-gray-800 tabular-nums">{wipCount}</span>
        </div>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1 text-gray-500 mb-1">
             <CheckCircle size={14} />
             <span className="text-xs font-semibold uppercase tracking-wider">Entregas</span>
          </div>
          <span className="text-2xl font-black text-emerald-600 tabular-nums">{model.metrics.completedCount}</span>
        </div>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1 text-gray-500 mb-1">
             <Clock size={14} />
             <span className="text-xs font-semibold uppercase tracking-wider">Tempo Médio</span>
          </div>
          <span className="text-2xl font-black text-blue-600 tabular-nums">{formatHours(avgLeadTime)}</span>
        </div>
      </div>
    </div>
  );
}
