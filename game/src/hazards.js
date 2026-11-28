export const HAZARD_ART = {
  haybale: (ctx, w, h) => {
    ctx.fillStyle = '#DAA520';
    ctx.fillRect(-w/2, -h/2, w, h);
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 4;
    ctx.strokeRect(-w/2, -h/2, w, h);
    // Bindings
    ctx.strokeRect(-w/4, -h/2, w/2, h);
    // Strokes
    ctx.beginPath();
    ctx.moveTo(-w/2, -h/4); ctx.lineTo(w/2, h/4);
    ctx.moveTo(-w/2, h/4); ctx.lineTo(w/2, -h/4);
    ctx.stroke();
  },
  fence: (ctx, w, h) => {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-w/2, -h/2, w, h); // Posts
    ctx.fillStyle = '#A0522D';
    ctx.fillRect(-w/2, -h/4, w, h/6); // Rails
    ctx.fillRect(-w/2, -h/12, w, h/6);
    ctx.fillRect(-w/2, h/6, w, h/6);
  },
  branch: (ctx, w, h) => {
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(-w/2, -h/10, w, h/5); // Limb
    ctx.fillStyle = '#228B22';
    ctx.beginPath(); // Leaves
    ctx.ellipse(0, -h/4, w/3, h/2, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  pumpkin: (ctx, w, h) => {
    ctx.fillStyle = '#FF8C00';
    ctx.beginPath();
    ctx.ellipse(0, 0, w/2, h/2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D35400';
    ctx.lineWidth = 2;
    for(let i=1; i<4; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, (w/2)*(i/4), h/2, 0, 0, Math.PI*2);
        ctx.stroke();
    }
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(-w/10, -h/2, w/5, h/8); // Stem
  },
  beam: (ctx, w, h) => {
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(-w/2, -h/2, w, h);
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(-w/3, -h/2, w/6, h); // Iron band
    ctx.fillRect(w/6, -h/2, w/6, h);
  },
  sack: (ctx, w, h) => {
    ctx.fillStyle = '#D2B48C';
    ctx.beginPath();
    ctx.ellipse(0, 0, w/2, h/2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#A0522D';
    ctx.fillRect(-w/6, -h/2.5, w/3, h/10); // Tie
  },
  pitchfork: (ctx, w, h) => {
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(-w/10, -h/2, w/5, h); // Shaft
    ctx.fillStyle = '#aaa';
    ctx.fillRect(-w/2, h/2-h/4, w, h/8); // Tine bar
    ctx.fillRect(-w/2, h/2-h/4, w/6, h/4);
    ctx.fillRect(-w/12, h/2-h/4, w/6, h/4);
    ctx.fillRect(w/2-w/6, h/2-h/4, w/6, h/4);
  },
  dog: (ctx, w, h) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(-w/2, -h/2, w, h/2); // Body
    ctx.fillRect(-w/3, -h/4, w/4, h/2); // Ears
    ctx.fillRect(w/6, -h/4, w/4, h/2);
    ctx.fillStyle = '#FF4500';
    ctx.fillRect(-w/6, 0, w/4, h/6); // Tongue
  },
  flame: (ctx, w, h) => {
    ctx.fillStyle = '#FFFF00'; // Bright core
    ctx.beginPath();
    ctx.arc(0, 0, w/4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF4500'; // Outer
    ctx.beginPath();
    ctx.moveTo(0, -h/2); ctx.lineTo(-w/2, h/2); ctx.lineTo(w/2, h/2); ctx.closePath();
    ctx.fill();
  },
  knife: (ctx, w, h) => {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-w/2, -h/4, w/3, h/2); // Handle
    ctx.fillStyle = '#ccc';
    ctx.fillRect(-w/6, -h/6, w/2, h/3); // Blade
  },
  tray: (ctx, w, h) => {
    ctx.fillStyle = '#aaa';
    ctx.fillRect(-w/2, -h/2, w, h);
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-w/3, -h/4, w/6, h/2); // Cookie 1
    ctx.fillRect(w/6, -h/4, w/6, h/2); // Cookie 2
  },
  pot: (ctx, w, h) => {
    ctx.fillStyle = '#CD7F32';
    ctx.beginPath();
    ctx.arc(0, 0, w/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-w/2-w/8, -h/4, w/8, h/2); // Handle 1
    ctx.fillRect(w/2, -h/4, w/8, h/2); // Handle 2
  }
};

export function drawHazard(ctx, hazard, t) {
  const kind = hazard.type || hazard.kind;
  const { x, y, w, h } = hazard;
  ctx.save();
  ctx.translate(x, y);
  if (HAZARD_ART[kind]) {
    HAZARD_ART[kind](ctx, w, h);
  }
  ctx.restore();
}

export function hazardBox(kind) {
  const sizes = {
    haybale: { w: 84, h: 62 },
    fence: { w: 60, h: 84 },
    branch: { w: 200, h: 70 },
    pumpkin: { w: 70, h: 58 },
    beam: { w: 190, h: 74 },
    sack: { w: 78, h: 64 },
    pitchfork: { w: 44, h: 96 },
    dog: { w: 96, h: 62 },
    flame: { w: 92, h: 150 },
    knife: { w: 78, h: 34 },
    tray: { w: 96, h: 40 },
    pot: { w: 62, h: 62 }
  };
  return sizes[kind] || { w: 50, h: 50 };
}
