import { VIEW, GROUND_Y, CHASE, SCORE, STAGES, LIVES, INVULN } from './config.js';
import * as ART from './art.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { drawHazard, hazardBox } from './hazards.js';
import { drawHud, drawTitle, drawCaught, drawEscaped } from './hud.js';

/**
 * 1. Seeded RNG utility functions
 */
function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function pickWeighted(list, rnd) {
  let total = 0;
  for (const entry of list) total += entry.weight;
  let val = rnd() * total;
  for (const entry of list) {
    if (val < entry.weight) return entry;
    val -= entry.weight;
  }
  return list[0];
}

function between(rnd, lo, hi) {
  return lo + rnd() * (hi - lo);
}

/**
 * 2. Create the game object
 */
export function createGame(seed, audio = {
  unlock: () => {}, jump: () => {}, corn: () => {}, hit: () => {},
  caught: () => {}, escaped: () => {}, tick: () => {}, setMuted: () => {}
}) {
  const rnd = mulberry32(seed);
  
  /**
   * 3. Game state
   */
  const state = {
    screen: 'title', 
    score: 0, 
    metres: 0, 
    lives: LIVES, 
    chase: CHASE.start,
    stageIndex: 0, 
    progress: 0, 
    muted: false, 
    best: 0,
    stats: null, 
    camX: 0, 
    turkey: createTurkey(), 
    farmer: createFarmer(),
    hazards: [], 
    corn: [], 
    feathers: [], 
    shake: 0, 
    invuln: 0, 
    spawnTimer: 1.2
  };

  /**
   * 4. Reset functionality
   */
  function reset() {
    Object.assign(state, {
      screen: 'title', 
      score: 0, 
      metres: 0, 
      lives: LIVES, 
      chase: CHASE.start,
      stageIndex: 0, 
      progress: 0, 
      muted: false, 
      best: state.best || 0,
      stats: null, 
      camX: 0, 
      turkey: createTurkey(), 
      farmer: createFarmer(),
      hazards: [], 
      corn: [], 
      feathers: [], 
      shake: 0, 
      invuln: 0, 
      spawnTimer: 1.2
    });
  }
  reset();

  /**
   * 6. Step function logic
   */
  function stepWorld(dt, input) {
    const stage = STAGES[state.stageIndex];
    const scroll = stage.scroll;
    
    // Update basic movement and progression
    state.camX += scroll * dt;
    state.metres += scroll / 40 * dt;
    state.progress = Math.min(1, state.metres / stage.goalMetres);
    state.score += SCORE.metres * dt;

    // Update entities
    state.turkey.update(dt, input.duck);
    if (input.jump) state.turkey.jump();
    const speedFactor = input.sprint ? 1 : input.slow ? 0.7 : 0.85;
    state.farmer.update(dt, speedFactor);

    // Chase dynamics
    if (input.slow) state.chase += CHASE.rise * dt;
    else if (input.sprint) state.chase -= CHASE.fall * dt;
    else state.chase += (CHASE.start - state.chase) * 0.02 * dt;
    state.chase = Math.max(0, Math.min(1, state.chase));
    state.farmer.chase = state.chase;

    // Hazard spawning
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const kind = pickWeighted(stage.hazards, rnd).kind;
      const box = hazardBox(kind);
      let y = GROUND_Y - box.h;
      let spawnDelay = 0;
      
      // Specific hazard positioning
      if (kind === 'branch' || kind === 'beam') { y = 496 - box.h + between(rnd, 0, 16); }
      else if (kind === 'flame') { box.h = 110; y = GROUND_Y - 110; }
      else if (kind === 'pitchfork' || kind === 'pot') { y = 40; spawnDelay = 0.7; }
      else if (kind === 'knife') { y = 462 + between(rnd, 0, 10); }
      
      let x = VIEW.width + 140;
      if (x - state.turkey.x < 200) x = VIEW.width + 140;
      
      state.hazards.push({
        type: kind, x, y, w: box.w, h: box.h, spent: false,
        phase: rnd() * 6.28, spawnDelay, vy: 0, spin: 0
      });
      state.spawnTimer = between(rnd, 1.05, 1.65) * (1 - state.stageIndex * 0.08);
    }

    // Corn spawning
    if (state.metres % 100 < 5 && state.corn.length === 0) {
      for(let i=0; i<between(rnd, 3, 5); i++) {
        state.corn.push({ x: VIEW.width + 120 + i*30, y: between(rnd, 340, 470), r: 14, taken: false });
      }
    }

    // Hazard motion
    for (const h of state.hazards) {
      h.x -= scroll * dt * (h.type === 'dog' ? 1.8 : (h.type === 'pumpkin' || h.type === 'tray' ? 1.35 : 1));
      if (h.spawnDelay > 0) {
        h.spawnDelay -= dt;
        if (h.spawnDelay <= 0) h.vy = 0;
      } else if (h.type === 'pitchfork' || h.type === 'pot') {
        h.vy += 1800 * dt;
        h.y += h.vy * dt;
        if (h.y > GROUND_Y - h.h) { h.y = GROUND_Y - h.h; h.vy = 0; }
      }
      if (h.type === 'beam') h.y += Math.sin(Date.now()/500 + h.phase) * 12;
      if (h.type === 'flame') h.y = GROUND_Y - h.h + Math.sin(Date.now()/100) * 10;
      if (h.type === 'knife') h.spin += 10 * dt;
    }

    // Collisions and game physics
    const turkeyBox = state.turkey.hitbox();
    for (const h of state.hazards) {
      if (h.spent) continue;
      if (state.invuln <= 0 && turkeyBox.x < h.x + h.w && turkeyBox.x + turkeyBox.w > h.x && turkeyBox.y < h.y + h.h && turkeyBox.y + turkeyBox.h > h.y) {
        state.lives -= 1; 
        state.invuln = INVULN; 
        state.chase += CHASE.hitJump;
        state.shake = 0.35; 
        h.spent = true; 
        audio.hit();
        for(let i=0; i<10; i++) state.feathers.push({ x: turkeyBox.x, y: turkeyBox.y, vx: between(rnd, -200, 200), vy: between(rnd, -500, 0), rot: 0, life: 1 });
      }
    }
    for (const c of state.corn) {
      if (!c.taken && turkeyBox.x < c.x + c.r && turkeyBox.x + turkeyBox.w > c.x - c.r && turkeyBox.y < c.y + c.r && turkeyBox.y + turkeyBox.h > c.y - c.r) {
        c.taken = true; state.score += SCORE.corn; audio.corn();
      }
    }

    // Cleanup and state updates
    state.invuln -= dt; state.shake *= 0.9;
    state.hazards = state.hazards.filter(h => h.x > -320);
    state.corn = state.corn.filter(c => c.x > -320 && !c.taken);
    
    // Feather update
    for (const f of state.feathers) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 2600 * dt;
      f.life -= dt;
    }
    state.feathers = state.feathers.filter(f => f.life > 0);
    
    // End conditions
    if (state.lives <= 0 || state.chase >= 1) {
      state.screen = 'caught';
      state.stats = { 
        score: Math.floor(state.score), 
        metres: Math.floor(state.metres), 
        best: state.best, 
        reason: state.stageIndex === 2 ? 'Into the oven!' : 'The farmer grabbed you!' 
      };
      audio.caught(); 
      if (state.score > state.best) state.best = Math.floor(state.score);
    } else if (state.metres >= stage.goalMetres) {
      state.score += SCORE.stageBonus; state.stageIndex += 1;
      if (state.stageIndex >= STAGES.length) {
        state.screen = 'escaped'; 
        state.stats = { score: Math.floor(state.score), metres: Math.floor(state.metres), best: state.best };
        audio.escaped();
      } else { state.metres = 0; state.progress = 0; state.hazards = []; state.corn = []; state.spawnTimer = 1.2; }
    }
    audio.tick(state.chase);
  }

  return {
    state,
    reset,
    
    /**
     * 5. Start functionality
     */
    start: () => { 
      reset(); 
      state.screen = 'play'; 
    },
    
    /**
     * 6. Step function
     */
    step(dt, input) {
      if (state.screen !== 'play') return;
      stepWorld(dt, input);
    },
    
    /**
     * 7. Draw function
     */
    draw(ctx, t) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      ctx.save();
      const shakeX = state.shake * (rnd() - 0.5) * 28;
      const shakeY = state.shake * (rnd() - 0.5) * 28;
      ctx.translate(shakeX, shakeY);
      
      // Draw background/world
      const stage = STAGES[state.stageIndex];
      ART.drawSky(ctx, stage);
      ART.drawParallax(ctx, stage, state.camX);
      ART.drawGround(ctx, stage, state.camX);

      // Props
      const propKindsAll = {
        farmyard: ['barn', 'haystack', 'tree', 'fence'],
        barn: ['lantern', 'sack', 'crate'],
        kitchen: ['oven', 'potrack', 'table']
      }[stage.id];
      const fixedProps = {
        farmyard: { kind: 'barn', x: 1040, y: GROUND_Y, scale: 0.5 },
        barn: { kind: 'potrack', x: 640, y: 150, scale: 1 },
        kitchen: { kind: 'oven', x: 1010, y: GROUND_Y, scale: 0.72 }
      };

      const fixed = fixedProps[stage.id];
      const propKinds = propKindsAll.filter(k => k !== (fixed ? fixed.kind : ''));

      if (fixed) ART.drawProp(ctx, fixed.kind, fixed.x - (state.camX % 640), fixed.y, fixed.scale, stage);

      const scales = { barn: 0.62, tree: 0.8, haystack: 0.85, fence: 1, lantern: 1, sack: 1, crate: 1, oven: 0.72, potrack: 1, table: 0.9 };
      for (let i = -1; i < 4; i++) {
        const x = (320 + i * 640) - (state.camX % 640);
        const kind = propKinds[((i % propKinds.length) + propKinds.length) % propKinds.length];
        ART.drawProp(ctx, kind, x, GROUND_Y, scales[kind] || 1, stage);
      }

      for (const h of state.hazards) drawHazard(ctx, h, t);
      for (const c of state.corn) ART.drawCorn(ctx, c.x, c.y, c.r, c.taken);
      
      state.farmer.draw(ctx, t);
      if (!(state.invuln > 0 && Math.floor(state.invuln * 10) % 2 === 0)) state.turkey.draw(ctx, t);
      
      for(const f of state.feathers) ART.drawFeather(ctx, f.x, f.y, f.rot, 0.5, '#e67e22');
      
      ctx.restore();
      if (state.screen === 'play') drawHud(ctx, { score: Math.round(state.score), metres: Math.round(state.metres), lives: state.lives, stageName: stage.name, stageIndex: state.stageIndex, progress: state.progress, chase: state.chase, muted: state.muted, t });
      else if (state.screen === 'title') drawTitle(ctx, t, state.best);
      else if (state.screen === 'caught') drawCaught(ctx, t, state.stats);
      else if (state.screen === 'escaped') drawEscaped(ctx, t, state.stats);
    },
    
    /**
     * 8. Staging functionality
     */
    stageShot(name, opts = {}) {
      reset();

      const runAutopilot = () => {
        const turkeyBox = state.turkey.hitbox();
        const relevantHazards = state.hazards.filter(h => h.x + h.w > turkeyBox.x && h.x - (turkeyBox.x + turkeyBox.w) < 420);
        relevantHazards.sort((a,b) => a.x - b.x);
        
        let input = { duck: false, sprint: true, jump: false, slow: false };
        const h = relevantHazards[0];
        if (h) {
          const overhead = (h.type === 'branch' || h.type === 'beam' || h.type === 'knife');
          if (overhead) {
            if (h.x < turkeyBox.x + turkeyBox.w + 30 && h.x + h.w > turkeyBox.x) input.duck = true;
          } else {
            const d = h.x - (turkeyBox.x + turkeyBox.w);
            if (state.turkey.onGround && d >= 40 && d <= 150) input.jump = true;
          }
        }
        stepWorld(1/60, input);
      };

      if (name === 'start') {
        state.screen = 'title';
        return 'title';
      } else if (name === 'play') {
        for (let attempt = 0; attempt < 6; attempt++) {
          state.screen = 'play';
          state.stageIndex = (opts.stage || 1) - 1;
          state.hazards = []; state.corn = [];
          state.spawnTimer = 1.2;
          
          for (let s = 0; s < 3 * 60; s++) {
            if (state.hazards.length > 0) break;
            stepWorld(1/60, { duck: false, sprint: true, jump: false, slow: false });
          }
          
          for (let s = 0; s < 16 * 60; s++) {
            runAutopilot();
            if (state.screen !== 'play') break;
          }
          
          if (state.screen === 'play') return 'play';
          if (attempt < 5) reset();
        }
        return state.screen;
      } else if (name === 'end') {
        let bestScore = 0, bestMetres = 0;
        for (let pass = 0; pass < 3; pass++) {
          reset();
          state.screen = 'play';
          for (let s = 0; s < 26 * 60; s++) {
            runAutopilot();
            bestScore = Math.max(bestScore, state.score);
            bestMetres = Math.max(bestMetres, state.metres);
            if (state.screen !== 'play') break;
          }
          if (state.screen === 'escaped' || (bestMetres >= 200 && bestScore >= 300)) break;
        }
        if (opts.result === 'caught') {
          state.screen = 'caught';
          state.stats = { 
            score: Math.round(bestScore), 
            metres: Math.round(bestMetres), 
            best: Math.max(state.best, Math.round(bestScore)), 
            reason: state.stageIndex === 2 ? 'Into the oven!' : 'The farmer grabbed you!' 
          };
          return 'caught';
        } else {
          state.screen = 'escaped';
          state.stats = { 
            score: Math.round(bestScore), 
            metres: Math.round(bestMetres), 
            best: Math.max(state.best, Math.round(bestScore)),
            reason: '' 
          };
          return 'escaped';
        }
      }
    }
  };
}
