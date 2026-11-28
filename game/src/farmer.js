import { CHASE } from './config.js';

export function createFarmer() {
  return {
    chase: 0,
    t: 0,
    reset() {
      this.chase = 0;
      this.t = 0;
    },
    update(dt, speedFactor) {
      // chase drifts toward the turkey.
      // This is a placeholder for the actual logic.
      // The contract says: "moves it toward CHASE.start slowly"
      const target = CHASE.start;
      this.chase += (target - this.chase) * 0.1 * dt;
      this.t += dt;
    },
    nudge(amount) {
      this.chase += amount;
      this.chase = Math.max(0, Math.min(1, this.chase));
    },
    x() {
      // maps chase to a screen x: from -130 at chase 0 to 300 at chase 1
      return -130 + (300 - (-130)) * this.chase;
    },
    draw(ctx, t) {
      drawFarmer(ctx, t, { x: this.x(), y: 592, scale: 1 });
    }
  };
}

export function drawFarmer(ctx, t, opts) {
  const { x, y, scale = 1, chase = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (chase > 0.6) {
    ctx.rotate(6 * Math.PI / 180);
  }

  // Feet/Boots
  const step = Math.sin(t * 9) * 10;
  ctx.fillStyle = '#3b2a1e';
  ctx.beginPath();
  ctx.ellipse(-20 + step, 0, 15, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(20 - step, 0, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = '#3f5d8c';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, -10);
  ctx.quadraticCurveTo(-20, -50, -10, -60);
  ctx.moveTo(15, -10);
  ctx.quadraticCurveTo(20, -50, 10, -60);
  ctx.stroke();

  // Torso
  ctx.fillStyle = '#c9482f';
  ctx.beginPath();
  ctx.rect(-30, -100, 60, 40); // Shirt
  ctx.fill();
  ctx.fillStyle = '#3f5d8c';
  ctx.beginPath();
  ctx.rect(-35, -60, 70, 40); // Overalls
  ctx.fill();
  // Straps
  ctx.strokeStyle = '#3f5d8c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-25, -60); ctx.lineTo(-25, -90);
  ctx.moveTo(25, -60); ctx.lineTo(25, -90);
  ctx.stroke();
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(-25, -90, 4, 0, Math.PI * 2);
  ctx.arc(25, -90, 4, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  ctx.strokeStyle = '#c9482f';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Swinging arm
  ctx.moveTo(35, -80);
  ctx.quadraticCurveTo(50, -60 + Math.sin(t * 9) * 10, 40, -40);
  ctx.stroke();
  // Pitchfork arm
  ctx.strokeStyle = '#8B4513';
  ctx.beginPath();
  ctx.moveTo(-35, -80);
  ctx.lineTo(-60, -120);
  ctx.stroke();
  // Tines
  ctx.strokeStyle = '#aaa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-60, -120); ctx.lineTo(-70, -140);
  ctx.moveTo(-60, -120); ctx.lineTo(-60, -145);
  ctx.moveTo(-60, -120); ctx.lineTo(-50, -140);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#e8b58a';
  ctx.beginPath();
  ctx.arc(0, -110, 15, 0, Math.PI * 2);
  ctx.fill();
  // Nose
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(0, -108, 3, 0, Math.PI * 2);
  ctx.fill();
  // Moustache
  ctx.fillStyle = '#c8c8c8';
  ctx.beginPath();
  ctx.ellipse(-8, -105, 10, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(8, -105, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes/Brows
  ctx.fillStyle = 'black';
  ctx.beginPath();
  ctx.arc(-5, -115, 2, 0, Math.PI * 2);
  ctx.arc(5, -115, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -118); ctx.lineTo(-2, -112);
  ctx.moveTo(10, -118); ctx.lineTo(2, -112);
  ctx.stroke();

  // Hat
  ctx.fillStyle = '#e0c078';
  ctx.beginPath();
  ctx.rect(-45, -125, 90, 10);
  ctx.rect(-20, -135, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#7a4a24';
  ctx.fillRect(-20, -125, 40, 5);

  // Dust
  if (Math.abs(Math.sin(t * 9)) > 0.9) {
    ctx.fillStyle = 'rgba(200, 200, 150, 0.5)';
    ctx.beginPath();
    ctx.arc(step, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
