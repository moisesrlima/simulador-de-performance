export const WORK_TIMES = {
  'simple-ux': 8,
  'simple-content': 8,
  'simple-design': 8,
  silos: {
    'complex-stage': 10, // Penalty: Context switching, re-explaining briefing, handoff waste
  },
  squads: {
    'complex-stage': 5, // Bonus: Shared context, dedicated focus, immediate communication
  },
  unblock: 5, // Time required to resolve an impediment
};

export const OPERATORS_PER_ROLE = 2;

export const TEAM_COLORS = {
  ux: {
    bg: 'bg-blue-100',
    border: 'border-blue-300',
    text: 'text-blue-800',
    badge: 'bg-blue-500 text-white',
    ring: 'ring-blue-500',
    fill: 'bg-blue-500',
    label: 'UX & Site'
  },
  content: {
    bg: 'bg-emerald-100',
    border: 'border-emerald-300',
    text: 'text-emerald-800',
    badge: 'bg-emerald-500 text-white',
    ring: 'ring-emerald-500',
    fill: 'bg-emerald-500',
    label: 'Conteúdo & Redes'
  },
  design: {
    bg: 'bg-orange-100',
    border: 'border-orange-300',
    text: 'text-orange-800',
    badge: 'bg-orange-500 text-white',
    ring: 'ring-orange-500',
    fill: 'bg-orange-500',
    label: 'Design & Vídeos'
  },
  complex: {
    bg: 'bg-purple-100',
    border: 'border-purple-300',
    text: 'text-purple-900',
    badge: 'bg-purple-600 text-white',
    ring: 'ring-purple-600',
    fill: 'bg-purple-600',
    label: 'Campanha Complexa'
  }
};
