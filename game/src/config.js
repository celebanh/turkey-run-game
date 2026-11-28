export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const GROUND_Y = 592;
export const GRAVITY = 2600;
export const JUMP_SPEED = 1010;
export const RUN_SLOW = 330;
export const RUN_FAST = 560;
export const RUN_NORMAL = 430;
export const LIVES = 3;
export const INVULN = 1.3;
export const CHASE = { start: 0.30, rise: 0.05, fall: 0.14, hitJump: 0.09, near: 0.72 };
export const SCORE = { corn: 10, metres: 1, stageBonus: 250 };
export const TURKEY = { x: 360, w: 74, h: 92, duckW: 96, duckH: 56 };

export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    goalMetres: 420,
    scroll: RUN_NORMAL,
    sky: ['#f6c46a', '#e98a3c'],
    ground: '#6b4a2a',
    accent: '#c0392b',
    hazards: [
      { kind: 'haybale', weight: 3 },
      { kind: 'fence', weight: 2 },
      { kind: 'branch', weight: 2 },
      { kind: 'pumpkin', weight: 2 }
    ],
    cornRows: 3
  },
  {
    id: 'barn',
    name: 'The Barn',
    goalMetres: 470,
    scroll: RUN_NORMAL + 40,
    sky: ['#e98a3c', '#d35400'],
    ground: '#4a301e',
    accent: '#a04000',
    hazards: [
      { kind: 'beam', weight: 3 },
      { kind: 'sack', weight: 2 },
      { kind: 'pitchfork', weight: 2 },
      { kind: 'dog', weight: 2 }
    ],
    cornRows: 2
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    goalMetres: 520,
    scroll: RUN_NORMAL + 80,
    sky: ['#7f8c8d', '#2c3e50'],
    ground: '#34495e',
    accent: '#e74c3c',
    hazards: [
      { kind: 'flame', weight: 3 },
      { kind: 'knife', weight: 2 },
      { kind: 'tray', weight: 2 },
      { kind: 'pot', weight: 2 }
    ],
    cornRows: 1
  }
];
