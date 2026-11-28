import { TURKEY, GROUND_Y, GRAVITY, JUMP_SPEED } from './config.js';
import { drawFeather } from './art.js';

export function createTurkey() {
  return {
    x: TURKEY.x,
    y: GROUND_Y - TURKEY.h,
    w: TURKEY.w,
    h: TURKEY.h,
    vy: 0,
    onGround: true,
    ducking: false,
    hurtTimer: 0,
    runPhase: 0,
    reset() {
      this.x = TURKEY.x;
      this.y = GROUND_Y - TURKEY.h;
      this.vy = 0;
      this.onGround = true;
      this.ducking = false;
      this.hurtTimer = 0;
    },
    jump() {
      if (this.onGround) {
        this.vy = -JUMP_SPEED;
        this.onGround = false;
      }
    },
    update(dt, wantsDuck) {
      if (!this.onGround) {
        this.vy += GRAVITY * dt;
        this.y += this.vy * dt;
      }
      if (this.y >= GROUND_Y - (this.ducking ? TURKEY.duckH : TURKEY.h)) {
        this.y = GROUND_Y - (this.ducking ? TURKEY.duckH : TURKEY.h);
        this.vy = 0;
        this.onGround = true;
      }
      this.ducking = wantsDuck && this.onGround;
      this.runPhase += dt * 10;
    },
    hitbox() {
      return {
        x: this.x,
        y: this.y,
        w: this.ducking ? TURKEY.duckW : TURKEY.w,
        h: this.ducking ? TURKEY.duckH : TURKEY.h
      };
    },
    draw(ctx, t, speedFactor) {
      drawTurkey(ctx, t, {
        x: this.x,
        y: this.y,
        ducking: this.ducking,
        scared: this.hurtTimer > 0,
        runPhase: this.runPhase
      });
    }
  };
}

export function drawTurkey(ctx, t, opts) {
  const { x, y, ducking, scared, runPhase, scale = 1 } = opts;
  const w = 74;
  const h = 92;

  ctx.save();
  // Translate to feet (opts.x, opts.y + 92), scale, then draw in box (0, -92) to (74, 0)
  ctx.translate(x, y + h);
  ctx.scale(scale, scale);
  
  // Offset to make feet (0,0) relative to local drawing
  const originX = 0;
  const originY = -h;

  if (ducking) {
    ctx.scale(1.25, 0.62);
    ctx.translate(0, h * 0.38); // Adjust position when ducking
  }

  // Legs
  const legOffset = Math.sin(runPhase) * 6;
  ctx.strokeStyle = '#e0a030';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Left leg
  ctx.moveTo(originX + 34, originY + 84);
  ctx.lineTo(originX + 34 + legOffset, originY + 92);
  // Right leg
  ctx.moveTo(originX + 44, originY + 84);
  ctx.lineTo(originX + 44 + legOffset, originY + 92);
  ctx.stroke();

  // Tail Fan
  for (let i = 0; i < 9; i++) {
    const angle = (-80 + (i * 160) / 8) * Math.PI / 180;
    const colors = ['#b06a2c', '#d98a3f', '#e8c17a'];
    ctx.fillStyle = colors[i % 3];
    ctx.save();
    ctx.translate(originX + 30, originY + 46);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -23, 8, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1f';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Pale tip
    ctx.fillStyle = '#f5e0b8';
    ctx.beginPath();
    ctx.arc(0, -42, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body
  const bodyGrad = ctx.createLinearGradient(0, originY + 24, 0, originY + 84);
  bodyGrad.addColorStop(0, '#9c6231');
  bodyGrad.addColorStop(1, '#5d3a1f');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(originX + 40, originY + 54, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly
  ctx.fillStyle = '#b57a44';
  ctx.beginPath();
  ctx.ellipse(originX + 40, originY + 65, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing
  ctx.fillStyle = '#8a5527';
  ctx.beginPath();
  ctx.ellipse(originX + 34, originY + 58, 13, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d3a1f';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(originX + 25, originY + 50); ctx.lineTo(originX + 43, originY + 55);
  ctx.moveTo(originX + 25, originY + 58); ctx.lineTo(originX + 43, originY + 63);
  ctx.moveTo(originX + 25, originY + 66); ctx.lineTo(originX + 43, originY + 71);
  ctx.stroke();

  // Neck
  ctx.strokeStyle = '#7a4a2a';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(originX + 44, originY + 30);
  ctx.quadraticCurveTo(originX + 56, originY + 18, originX + 56, originY + 18);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#93a7b0';
  ctx.beginPath();
  ctx.arc(originX + 58, originY + 14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d3a1f';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Snood
  ctx.strokeStyle = '#e74c3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(originX + 60, originY + 5);
  ctx.quadraticCurveTo(originX + 62, originY + 12, originX + 62, originY + 12);
  ctx.stroke();

  // Wattle
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(originX + 63, originY + 24, 5, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(originX + 67, originY + 12);
  ctx.lineTo(originX + 75, originY + 15);
  ctx.lineTo(originX + 67, originY + 18);
  ctx.fill();

  // Eye
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(originX + 60, originY + 11, scared ? 5.5 : 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'black';
  ctx.beginPath();
  ctx.arc(originX + 62, originY + 11, scared ? 1.6 : 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(originX + 63, originY + 9, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Tie
  ctx.fillStyle = '#e0a030';
  ctx.beginPath();
  ctx.moveTo(originX + 46, originY + 30);
  ctx.lineTo(originX + 52, originY + 28);
  ctx.lineTo(originX + 46, originY + 34);
  ctx.lineTo(originX + 40, originY + 32);
  ctx.fill();

  ctx.restore();
}
