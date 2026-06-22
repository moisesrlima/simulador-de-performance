import React from 'react';
import { Operator, Demand } from '../types';
import { TEAM_COLORS } from '../lib/constants';
import { cn } from '../lib/utils';
import { DemandCard } from './DemandCard';

interface OperatorAvatarProps {
  key?: React.Key;
  operator: Operator;
  activeDemand?: Demand;
}

export function OperatorAvatar({ operator, activeDemand }: OperatorAvatarProps) {
  const config = TEAM_COLORS[operator.role];

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={cn(
        "relative w-12 h-12 rounded-full flex items-center justify-center border-2 shadow-sm transition-all",
        activeDemand ? config.ring : "border-gray-200 bg-gray-50",
        activeDemand && "ring-4 ring-offset-1",
        operator.isSm && "shadow-md bg-rose-50 border-rose-200"
      )}>
        {/* Simple Operator Icon */}
        <span className="text-xl relative" role="img" aria-label="operator">
           {operator.role === 'ux' ? '👩🏽‍💻' : operator.role === 'content' ? '🧑🏼‍✏️' : '👨🏻‍🎨'}
        </span>
        
        {operator.isSm && (
           <div className="absolute -top-2 -left-2 bg-gradient-to-r from-rose-500 to-red-600 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full shadow-sm z-20">
              SM / Gestor
           </div>
        )}

        {/* Busy Indicator Badge */}
        <div className={cn(
          "absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white",
          activeDemand ? "bg-red-500 animate-pulse" : "bg-green-500"
        )} />
      </div>
      
      {/* Active Work Slot */}
      <div className="h-10 w-full flex justify-center items-center">
        {activeDemand ? (
          <DemandCard demand={activeDemand} compact />
        ) : (
          <span className="text-[10px] text-gray-400 font-medium">Ocioso</span>
        )}
      </div>
    </div>
  );
}
