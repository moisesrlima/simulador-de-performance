export type OperatorRole = 'ux' | 'content' | 'design';
export type DemandStatus = 'waiting' | 'in-progress' | 'blocked' | 'done';
export type DemandStage = 'needs-ux' | 'needs-content' | 'needs-design' | 'done';
export type DemandType = 'simple-ux' | 'simple-content' | 'simple-design' | 'complex';

export interface Demand {
  id: string;
  type: DemandType;
  stage: DemandStage;
  status: DemandStatus;
  createdAt: number;
  enteredQueueAt: number;
  startedAt: number | null;
  completedAt: number | null;
  workRemaining: number;
  totalWorkNeeded: number;
  isSeasonal: boolean;
  blockedWorkRemaining: number;
  blockedAtStage: string | null;
  riceScore: number;
}

export interface Operator {
  id: string;
  role: OperatorRole;
  isSm: boolean;
  currentDemandId: string | null;
}

export interface ModelMetrics {
  completedCount: number;
  totalLeadTime: number;
}

export interface ModelState {
  isSquads: boolean;
  demands: Demand[];
  operators: Operator[];
  metrics: ModelMetrics;
}

export interface GlobalState {
  tick: number;
  isRunning: boolean;
  speedMultiplier: number;
  autoMode: boolean;
  silos: ModelState;
  squads: ModelState;
}
