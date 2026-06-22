import { useState, useCallback, useEffect, useRef } from 'react';
import { GlobalState, ModelState, Demand, Operator, OperatorRole, DemandType, DemandStage } from '../types';
import { WORK_TIMES, OPERATORS_PER_ROLE } from '../lib/constants';
import { generateId } from '../lib/utils';

const createInitialOperators = (): Operator[] => {
  const ops: Operator[] = [];
  const roles: OperatorRole[] = ['ux', 'content', 'design'];
  roles.forEach(role => {
    // 1 SM/Gestor per team
    ops.push({ id: `sm-${role}`, role, isSm: true, currentDemandId: null });
    // 4 operators per team
    for (let i = 1; i <= 4; i++) {
        ops.push({ id: `op-${role}-${i}`, role, isSm: false, currentDemandId: null });
    }
  });
  return ops;
};

const createInitialModelState = (isSquads: boolean): ModelState => ({
  isSquads,
  demands: [],
  operators: createInitialOperators(),
  metrics: { completedCount: 0, totalLeadTime: 0 },
});

// Pure function to process one tick for a model
const processModelTick = (model: ModelState, tick: number): ModelState => {
  const newDemands = [...model.demands.map(d => ({ ...d }))];
  const newOperators = [...model.operators.map(o => ({ ...o }))];

  // 1. Process active work
  newOperators.forEach(op => {
    if (op.currentDemandId) {
      const dIdx = newDemands.findIndex(d => d.id === op.currentDemandId);
      if (dIdx > -1) {
        const demand = newDemands[dIdx];

        if (op.isSm) {
           demand.blockedWorkRemaining -= 1;
           if (demand.blockedWorkRemaining <= 0) {
               demand.status = 'waiting';
               demand.enteredQueueAt = tick; // goes back to queue priority
               op.currentDemandId = null;
           }
           return; // SM done this tick
        }

        // Impediment chance: Silos (8%) têm mais chance de falhas de handoff. Squads (2%) é mais alinhado.
        const blockChance = model.isSquads ? 0.02 : 0.08;
        if (Math.random() < blockChance && demand.blockedAtStage !== demand.stage) {
           demand.status = 'blocked';
           demand.blockedWorkRemaining = WORK_TIMES.unblock;
           demand.blockedAtStage = demand.stage;
           op.currentDemandId = null; // Free the operator immediately
           return; 
        }

        demand.workRemaining -= 1;

        if (demand.workRemaining <= 0) {
          // Finished current stage
          op.currentDemandId = null; // free operator

          if (demand.type.startsWith('simple-')) {
            demand.stage = 'done';
            demand.status = 'done';
            demand.completedAt = tick;
          } else if (demand.type === 'complex') {
            if (demand.stage === 'needs-ux') {
              const nextWork = model.isSquads ? WORK_TIMES.squads['complex-stage'] : WORK_TIMES.silos['complex-stage'];
              demand.stage = 'needs-content';
              demand.status = 'waiting';
              demand.enteredQueueAt = tick;
              demand.workRemaining = nextWork;
              demand.totalWorkNeeded = nextWork;
            } else if (demand.stage === 'needs-content') {
              const nextWork = model.isSquads ? WORK_TIMES.squads['complex-stage'] : WORK_TIMES.silos['complex-stage'];
              demand.stage = 'needs-design';
              demand.status = 'waiting';
              demand.enteredQueueAt = tick;
              demand.workRemaining = nextWork;
              demand.totalWorkNeeded = nextWork;
            } else if (demand.stage === 'needs-design') {
              demand.stage = 'done';
              demand.status = 'done';
              demand.completedAt = tick;
            }
          }
        }
      }
    }
  });

  // 2. Assign idle operators
  newOperators.forEach(op => {
    if (!op.currentDemandId) {
      let eligible: Demand[] = [];
      
      if (op.isSm) {
         const workingIds = newOperators.filter(o => o.isSm && o.currentDemandId).map(o => o.currentDemandId);
         let blockedList = newDemands.filter(d => d.status === 'blocked' && !workingIds.includes(d.id));
         
         // In Silos, SM only unblocks their own team's stage. In Squads, they might have a slightly broader view but let's stick to craft alignment for simplicity.
         if (!model.isSquads) {
            blockedList = blockedList.filter(d => d.blockedAtStage === `needs-${op.role}`);
         } else {
            blockedList = blockedList.filter(d => d.blockedAtStage === `needs-${op.role}`); // Even in squads, craft SM unblocks craft issues
         }
         eligible = blockedList;
      } else {
         eligible = newDemands.filter(d => d.status === 'waiting' && d.stage === `needs-${op.role}`);
      }

      if (eligible.length > 0) {
        eligible.sort((a, b) => {
          if (model.isSquads && !op.isSm) {
            // Priority to RICE in Squads
            return b.riceScore - a.riceScore;
          } else {
            // Pure FIFO in Silos (or when unblocking, unblock oldest)
            return a.enteredQueueAt - b.enteredQueueAt;
          }
        });

        const picked = eligible[0];
        const dIdx = newDemands.findIndex(d => d.id === picked.id);
        
        if (!op.isSm) {
           newDemands[dIdx].status = 'in-progress';
           if (newDemands[dIdx].startedAt === null) {
             newDemands[dIdx].startedAt = tick;
           }
        }
        
        op.currentDemandId = picked.id;
      }
    }
  });

  // Update metrics incrementally based on newly completed to avoid huge recalculations
  let metrics = { ...model.metrics };
  const newlyCompleted = newDemands.filter(d => d.status === 'done' && d.completedAt === tick);
  newlyCompleted.forEach(d => {
    metrics.completedCount += 1;
    metrics.totalLeadTime += (tick - d.createdAt);
  });

  return { ...model, demands: newDemands, operators: newOperators, metrics };
};

export function useSimulation() {
  const [state, setState] = useState<GlobalState>({
    tick: 0,
    isRunning: false,
    speedMultiplier: 1, // 1 = 1000ms, 2 = 500ms, 4 = 250ms, 10 = 100ms
    autoMode: false,
    silos: createInitialModelState(false),
    squads: createInitialModelState(true),
  });

  const tickRef = useRef<number>(0);

  // Expose an action to add demands
  const injectDemands = useCallback((demandsConfig: { type: DemandType, isSeasonal: boolean }[]) => {
    setState(prev => {
      const newDemandsSilos: Demand[] = [];
      const newDemandsSquads: Demand[] = [];

      demandsConfig.forEach(config => {
        const idSilos = generateId();
        const idSquads = generateId(); // Ensure unique keys per model
        
        // Base RICE score: Reach, Impact, Confidence / Effort proxy
        const riceScore = Math.floor(Math.random() * 80) + 20;

        let initialWorkSilos = WORK_TIMES.silos['complex-stage'];
        let initialWorkSquads = WORK_TIMES.squads['complex-stage'];
        let initialStage: DemandStage = 'needs-ux';
        
        if (config.type === 'simple-ux') { initialWorkSilos = WORK_TIMES['simple-ux']; initialWorkSquads = WORK_TIMES['simple-ux']; initialStage = 'needs-ux'; }
        if (config.type === 'simple-content') { initialWorkSilos = WORK_TIMES['simple-content']; initialWorkSquads = WORK_TIMES['simple-content']; initialStage = 'needs-content'; }
        if (config.type === 'simple-design') { initialWorkSilos = WORK_TIMES['simple-design']; initialWorkSquads = WORK_TIMES['simple-design']; initialStage = 'needs-design'; }

        const baseDemand = {
          type: config.type,
          stage: initialStage,
          status: 'waiting' as const,
          createdAt: prev.tick,
          enteredQueueAt: prev.tick,
          startedAt: null,
          completedAt: null,
          isSeasonal: config.isSeasonal,
          blockedWorkRemaining: 0,
          blockedAtStage: null,
          riceScore,
        };

        newDemandsSilos.push({ ...baseDemand, id: idSilos, workRemaining: initialWorkSilos, totalWorkNeeded: initialWorkSilos });
        newDemandsSquads.push({ ...baseDemand, id: idSquads, workRemaining: initialWorkSquads, totalWorkNeeded: initialWorkSquads });
      });

      return {
        ...prev,
        silos: { ...prev.silos, demands: [...prev.silos.demands, ...newDemandsSilos] },
        squads: { ...prev.squads, demands: [...prev.squads.demands, ...newDemandsSquads] }
      };
    });
  }, []);

  // Main simulation loop
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    if (state.isRunning) {
      const baseMs = 1000;
      const currentMs = baseMs / state.speedMultiplier;

      intervalId = setInterval(() => {
        setState(prev => {
          const nextTick = prev.tick + 1;
          
          let nextState = {
            ...prev,
            tick: nextTick,
            silos: processModelTick(prev.silos, nextTick),
            squads: processModelTick(prev.squads, nextTick),
          };

          // Auto mode generation
          if (nextState.autoMode && nextTick % 12 === 0) {
            // Generate a random mix every 'day' (12 hours)
            const r = Math.random();
            const toAdd: {type: DemandType, isSeasonal: boolean}[] = [];
            if (r < 0.3) toAdd.push({type: 'simple-ux', isSeasonal: false});
            else if (r < 0.6) toAdd.push({type: 'simple-content', isSeasonal: false});
            else if (r < 0.8) toAdd.push({type: 'simple-design', isSeasonal: false});
            else toAdd.push({type: 'complex', isSeasonal: false});
            
            // Re-apply injection logically without calling `injectDemands` to avoid double state updates
            const newDemandsSilos: Demand[] = [];
            const newDemandsSquads: Demand[] = [];
            toAdd.forEach(config => {
              const idSilos = generateId();
              const idSquads = generateId();
              let initialWorkSilos = WORK_TIMES.silos['complex-stage'];
              let initialWorkSquads = WORK_TIMES.squads['complex-stage'];
              let initialStage: DemandStage = 'needs-ux';
              if (config.type === 'simple-ux') { initialWorkSilos = WORK_TIMES['simple-ux']; initialWorkSquads = WORK_TIMES['simple-ux']; initialStage = 'needs-ux'; }
              if (config.type === 'simple-content') { initialWorkSilos = WORK_TIMES['simple-content']; initialWorkSquads = WORK_TIMES['simple-content']; initialStage = 'needs-content'; }
              if (config.type === 'simple-design') { initialWorkSilos = WORK_TIMES['simple-design']; initialWorkSquads = WORK_TIMES['simple-design']; initialStage = 'needs-design'; }

              const riceScore = Math.floor(Math.random() * 80) + 20;
              const baseDemand = {
                type: config.type, stage: initialStage, status: 'waiting' as const,
                createdAt: nextTick, enteredQueueAt: nextTick, startedAt: null, completedAt: null,
                isSeasonal: config.isSeasonal,
                blockedWorkRemaining: 0,
                blockedAtStage: null,
                riceScore,
              };
              newDemandsSilos.push({ ...baseDemand, id: idSilos, workRemaining: initialWorkSilos, totalWorkNeeded: initialWorkSilos });
              newDemandsSquads.push({ ...baseDemand, id: idSquads, workRemaining: initialWorkSquads, totalWorkNeeded: initialWorkSquads });
            });
            nextState.silos.demands = [...nextState.silos.demands, ...newDemandsSilos];
            nextState.squads.demands = [...nextState.squads.demands, ...newDemandsSquads];
          }

          return nextState;
        });
      }, currentMs);
    }

    return () => clearInterval(intervalId);
  }, [state.isRunning, state.speedMultiplier]);

  const togglePlay = () => setState(p => ({ ...p, isRunning: !p.isRunning }));
  const setSpeed = (speed: number) => setState(p => ({ ...p, speedMultiplier: speed }));
  const toggleAuto = () => setState(p => ({ ...p, autoMode: !p.autoMode }));
  const reset = () => setState({
    tick: 0, isRunning: false, speedMultiplier: 1, autoMode: false,
    silos: createInitialModelState(false), squads: createInitialModelState(true)
  });

  const hireOperator = useCallback((isSquads: boolean, role: OperatorRole) => {
     setState(prev => {
        const nextState = { ...prev };
        const targetModel = isSquads ? nextState.squads : nextState.silos;
        targetModel.operators = [
            ...targetModel.operators, 
            { id: `temp-${generateId()}`, role, isSm: false, currentDemandId: null }
        ];
        return nextState;
     });
  }, []);

  const fireOperator = useCallback((isSquads: boolean, role: OperatorRole) => {
     setState(prev => {
        const nextState = { ...prev };
        const targetModel = isSquads ? nextState.squads : nextState.silos;
        const availableOps = targetModel.operators.filter(o => o.role === role && !o.isSm && o.currentDemandId === null);
        
        if (availableOps.length > 0) {
            const victimId = availableOps[availableOps.length - 1].id;
            targetModel.operators = targetModel.operators.filter(o => o.id !== victimId);
        }
        return nextState;
     });
  }, []);

  return {
    state,
    injectDemands,
    togglePlay,
    setSpeed,
    toggleAuto,
    reset,
    hireOperator,
    fireOperator
  };
}
