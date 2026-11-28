import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import * as ART from './art.js';
import { STAGES } from './config.js';

export function drawHud(ctx, state) {
  const { score, metres, lives, stageName, progress, chase, muted, t } = state;
  const isNear = chase > 0.72;

  // Top bar: 86 px tall, rgba(20,12,8,0.55)
  ctx.fillStyle = 'rgba(20,12,8,0.55)';
  ctx.fillRect(0, 0, 1280, 86);

  // Score: (26, 44), bold 30px cream #ffe9c7
  ctx.fillStyle = '#ffe9c7';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE: ${score}`, 26, 44);
  // Corn: (238, 34), radius 13
  ART.drawCorn(ctx, 238, 34, 0, t); // Assuming drawCorn uses radius/pos appropriately

  // Metres: (26, 74), 20px #f0d7a8
  ctx.fillStyle = '#f0d7a8';
  ctx.font = '20px sans-serif';
  ctx.fillText(`${metres}m`, 26, 74);

  // Stage name: (640, 36), bold 24px cream; Progress bar: 240px wide at y 50
  ctx.fillStyle = '#ffe9c7';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(stageName, 640, 36);
  ctx.fillStyle = '#444';
  ctx.fillRect(520, 50, 240, 6);
  ctx.fillStyle = '#e67e22';
  ctx.fillRect(520, 50, 240 * progress, 6);

  // Lives (feathers): 3 feathers at x 1150, 1196, 1242 with y 40, radius 14
  for (let i = 0; i < 3; i++) {
    const alpha = i < lives ? 1 : 0.25;
    ctx.globalAlpha = alpha;
    ART.drawFeather(ctx, 1150 + i * 46, 40, 0, 0, '#e67e22');
  }
  ctx.globalAlpha = 1;

  // Mute icon
  if (muted) {
    ctx.font = '24px sans-serif';
    ctx.fillText('🔇', 1250, 700);
  }

  // Chase strip
  const chaseX = 20;
  const chaseY = 650;
  const chaseW = 300;
  const chaseH = 46;

  // Strip panel: dark translucent rounded box, thin cream border
  ctx.fillStyle = 'rgba(20,12,8,0.55)';
  ctx.strokeStyle = '#ffe9c7';
  ctx.lineWidth = 1;
  ART.roundRect(ctx, chaseX, chaseY, chaseW, chaseH, 10);
  ctx.fill();
  ctx.stroke();

  if (isNear) {
    ctx.fillStyle = 'red';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText("HE'S CLOSING IN!", chaseX, chaseY - 10);
  }

  // Farmer & Turkey in chase strip
  // Farmer: scale 0.32, x 150 to 40, feet on y chaseY + chaseH - 6
  // Turkey: scale 0.36, x fixed at chaseX + chaseW - 70, feet on y chaseY + chaseH - 6
  const feetY = chaseY + chaseH - 6;
  const farmerX = chaseX + 150 - (chase * 110); // Grows from 150 to 40 as chase grows (0 to 1)
  const turkeyX = chaseX + chaseW - 70;
  
  drawFarmer(ctx, t, { x: farmerX, y: feetY, scale: 0.32 });
  drawTurkey(ctx, t, { x: turkeyX, y: feetY - 92, scale: 0.36, ducking: false, scared: false, runPhase: t * 5 });
}

export function drawTitle(ctx, t, best) {
  // Backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#e67e22');
  grad.addColorStop(1, '#f1c40f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Title
  ctx.save();
  ctx.translate(640, 200);
  ctx.rotate(-0.035);
  ctx.fillStyle = '#ffe9c7';
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 10;
  ctx.font = 'bold 120px sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeText('TURKEY RUN', 0, 0);
  ctx.fillText('TURKEY RUN', 0, 0);
  
  ctx.font = '34px sans-serif';
  ctx.fillStyle = '#ffe9c7';
  ctx.letterSpacing = '5px';
  ctx.fillText('ESCAPE THE FARM', 0, 60);
  ctx.restore();

  // Backdrop props
  ART.drawProp(ctx, 'barn', 1050, 596, 0.45, STAGES[0]);
  ART.drawProp(ctx, 'haystack', 250, 596, 0.7, STAGES[0]);

  // Characters
  drawTurkey(ctx, t, { x: 190, y: 512, ducking: false, scared: true, runPhase: 0 });
  drawFarmer(ctx, t, { x: 1010, y: 604, scale: 1.25 });

  // UI
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 604, 1280, 116);
  
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';

  // Control legend
  ctx.font = '19px sans-serif';
  ctx.fillText('SPACE jump  ·  DOWN duck  ·  LEFT brake  ·  RIGHT sprint  ·  P pause  ·  M mute', 640, 632);
  
  // Press space
  ctx.font = 'bold 36px sans-serif';
  ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.2));
  ctx.fillText('Press SPACE to run', 640, 682);
  ctx.globalAlpha = 1;

  // Best
  ctx.fillStyle = '#ffe9c7';
  ctx.font = '20px sans-serif';
  ctx.fillText(`BEST ${best}`, 640, 712);
}

export function drawCaught(ctx, t, stats) {
  ctx.fillStyle = 'rgba(150, 0, 0, 0.5)';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.save();
  ctx.translate(640, 360);
  ctx.rotate(0.05);
  ctx.fillStyle = '#b03a2e';
  ctx.strokeStyle = '#ffe9c7';
  ctx.lineWidth = 5;
  ctx.fillRect(-300, -50, 600, 100);
  ctx.strokeRect(-300, -50, 600, 100);
  
  ctx.fillStyle = '#ffe9c7';
  ctx.font = 'bold 80px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAUGHT!', 0, 25);
  ctx.restore();

  ctx.fillStyle = 'rgba(20,12,8,0.78)';
  ctx.strokeStyle = '#ffe9c7';
  ctx.lineWidth = 2;
  ART.roundRect(ctx, 410, 395, 460, 150, 10);
  ctx.fill();
  ctx.stroke();
  
  ctx.fillStyle = '#ffe9c7';
  ctx.font = '28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCORE  ${stats.score}`, 640, 435);
  ctx.fillText(`METRES ${stats.metres} m`, 640, 475);
  ctx.fillText(`BEST   ${stats.best}`, 640, 515);

  if (stats.reason) {
    ctx.font = '26px sans-serif';
    ctx.fillText(stats.reason, 640, 320);
  }
  
  ctx.fillStyle = 'white';
  ctx.font = '26px sans-serif';
  ctx.fillText('Press SPACE to try again', 640, 640);
}

export function drawEscaped(ctx, t, stats) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; // Snow/Gold light
  ctx.fillRect(0, 0, 1280, 720);

  ctx.fillStyle = '#d4af37';
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 4;
  ctx.font = 'bold 100px sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeText('ESCAPED!', 640, 300);
  ctx.fillText('ESCAPED!', 640, 300);

  ctx.fillStyle = 'rgba(20,12,8,0.78)';
  ctx.strokeStyle = '#ffe9c7';
  ctx.lineWidth = 2;
  ART.roundRect(ctx, 410, 395, 460, 150, 10);
  ctx.fill();
  ctx.stroke();
  
  ctx.fillStyle = '#ffe9c7';
  ctx.font = '28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCORE  ${stats.score}`, 640, 435);
  ctx.fillText(`METRES ${stats.metres} m`, 640, 475);
  ctx.fillText(`BEST   ${stats.best}`, 640, 515);

  ctx.fillStyle = 'white';
  ctx.font = '26px sans-serif';
  ctx.fillText('Press SPACE to run again', 640, 640);
}
