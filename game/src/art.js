// game/src/art.js

export function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

export function bump(ctx, t) {
    return 0.94 + Math.sin(t * 10) * 0.06;
}

export function drawSky(ctx, stage) {
    ctx.save();

    if (stage.id === 'kitchen') {
        // Tiles
        for (let x = 0; x < 1280; x += 64) {
            for (let y = 0; y < 720; y += 64) {
                const grad = ctx.createLinearGradient(0, y, 0, y + 64);
                grad.addColorStop(0, '#efe6d4');
                grad.addColorStop(1, '#d8cdb8');
                ctx.fillStyle = grad;
                ctx.fillRect(x, y, 64, 64);
                ctx.strokeStyle = '#c0b8a8';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, 64, 64);
            }
        }
        // Window
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(120, 90, 260, 210);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 10;
        ctx.strokeRect(120, 90, 260, 210);
        ctx.beginPath();
        ctx.moveTo(120 + 260/2, 90); ctx.lineTo(120 + 260/2, 300);
        ctx.moveTo(120, 90 + 210/2); ctx.lineTo(380, 90 + 210/2);
        ctx.stroke();
        // Shelf
        ctx.fillStyle = '#5D4037';
        ctx.fillRect(800, 250, 400, 20);
        for(let i=0; i<3; i++) {
                ctx.fillStyle = '#f0f0f0';
                ctx.fillRect(850 + i*100, 200, 40, 50);
        }
        // Lamps
        const drawPendant = (x) => {
            ctx.fillStyle = '#333'; ctx.fillRect(x, 0, 5, 200);
            ctx.fillStyle = '#555';
            ctx.beginPath(); ctx.moveTo(x - 40, 200); ctx.lineTo(x + 45, 200);
            ctx.lineTo(x + 25, 250); ctx.lineTo(x - 20, 250); ctx.fill();
            ctx.fillStyle = 'rgba(255, 200, 100, 0.5)';
            ctx.beginPath(); ctx.arc(x + 2.5, 250, 100, 0, Math.PI * 2); ctx.fill();
        }
        drawPendant(760); drawPendant(1120);
        // Vignette
        const grad = ctx.createRadialGradient(640, 360, 200, 640, 360, 800);
        grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(50,30,0,0.5)');
        ctx.fillStyle = grad; ctx.fillRect(0,0,1280,720);
    } else if (stage.id === 'barn') {
        // Planks
        for(let i=0; i<1280; i+=80) {
            ctx.fillStyle = i%160 === 0 ? '#4a3524' : '#2e2016';
            ctx.fillRect(i, 0, 80, 720);
        }
        // Door
        ctx.fillStyle = '#3e2a1a';
        roundRect(ctx, 50, 300, 200, 400, 20); ctx.fill();
        ctx.strokeStyle = '#22150a'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(50, 300); ctx.lineTo(250, 700);
        ctx.moveTo(50, 700); ctx.lineTo(250, 300); ctx.stroke();
        // Hayloft
        ctx.fillStyle = '#22150a'; ctx.fillRect(900, 50, 300, 100);
        // Lanterns
        drawProp(ctx, 'lantern', 300, 400, 2, stage);
        drawProp(ctx, 'lantern', 900, 400, 2, stage);
    } else {
        const grad = ctx.createLinearGradient(0, 0, 0, 720);
        grad.addColorStop(0, stage.sky[0]);
        grad.addColorStop(1, stage.sky[1]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1280, 720);
        
        // Sun
        ctx.fillStyle = 'rgba(255, 255, 200, 0.8)';
        ctx.beginPath();
        ctx.arc(980, 150, 90, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 200, 0.1)';
        ctx.beginPath();
        ctx.arc(980, 150, 120, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(980, 150, 150, 0, Math.PI * 2);
        ctx.fill();

        // Clouds
        for (let i = 0; i < 5; i++) {
            const offset = (Date.now() / 1000 * (10 + i * 5)) % 1400 - 100;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(offset, 100 + i * 50, 30, 0, Math.PI * 2);
            ctx.arc(offset + 30, 100 + i * 50, 40, 0, Math.PI * 2);
            ctx.arc(offset + 60, 100 + i * 50, 30, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Haze
        ctx.fillStyle = 'rgba(255, 200, 100, 0.1)';
        ctx.fillRect(0, 500, 1280, 92);
    }
    ctx.restore();
}

export function drawParallax(ctx, stage, camX) {
    const tileW = 320;
    const startX = -tileW - (camX % tileW);
    
    // Far (0.08)
    ctx.save();
    ctx.fillStyle = stage.accent;
    ctx.globalAlpha = 0.3;
    for (let x = startX; x < 1280 + tileW; x += tileW) {
        if (stage.id === 'kitchen' || stage.id === 'barn') {
            ctx.fillRect(x, 500, tileW, 92);
        } else {
            ctx.beginPath();
            ctx.arc(x + 80, 592, 100, Math.PI, 0);
            ctx.arc(x + 240, 592, 80, Math.PI, 0);
            ctx.fill();
        }
    }
    ctx.restore();

    // Middle (0.25)
    ctx.save();
    ctx.fillStyle = '#444';
    for (let x = startX; x < 1280 + tileW; x += tileW) {
        if (stage.id === 'kitchen') {
            drawProp(ctx, 'table', x + 160, 550, 1, stage);
            drawProp(ctx, 'crate', x + 50, 550, 0.8, stage);
        } else if (stage.id === 'barn') {
            ctx.fillStyle = '#4a3524';
            ctx.fillRect(x + 50, 400, 20, 200); // Stall
            ctx.fillRect(x + 250, 400, 20, 200); // Stall
        } else {
            ctx.fillRect(x + 50, 450, 40, 142);
        }
    }
    ctx.restore();

    // Near (0.55)
    ctx.save();
    ctx.fillStyle = '#666';
    for (let x = startX; x < 1280 + tileW; x += tileW) {
        if (stage.id === 'kitchen') {
            drawProp(ctx, 'potrack', x + 160, 300, 0.8, stage);
        } else if (stage.id === 'barn') {
            drawProp(ctx, 'haystack', x + 200, 580, 0.8, stage);
            ctx.fillStyle = '#5d4037';
            ctx.fillRect(x + 20, 500, 280, 20); // Beam
        } else {
            ctx.fillRect(x + 10, 550, 20, 42);
            ctx.fillRect(x + 280, 550, 20, 42);
        }
    }
    ctx.restore();
}

export function drawGround(ctx, stage, camX) {
    ctx.save();
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, 592, 1280, 128);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(0, 592, 1280, 6);
    
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    const offset = camX % 64;
    for(let i = -64; i < 1280; i += 64) {
        ctx.fillRect(i - offset, 592, 2, 128);
    }
    const grad = ctx.createLinearGradient(0, 592, 0, 720);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 592, 1280, 128);
    ctx.restore();
}

export function drawProp(ctx, kind, x, y, scale, stage) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 50 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = stage.accent || '#888';
    
    switch(kind) {
        case 'barn':
            ctx.fillStyle = '#A02020';
            roundRect(ctx, -130, -220, 260, 220, 10);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.fillRect(-120, -210, 240, 20);
            ctx.fillRect(-10, -220, 20, 220);
            break;
        case 'haystack':
            ctx.fillStyle = '#DAA520';
            ctx.beginPath();
            ctx.arc(0, -30, 40, Math.PI, 0);
            ctx.fill();
            ctx.strokeStyle = '#8B4513';
            ctx.lineWidth = 3;
            for(let i=0; i<6; i++) {
                ctx.beginPath();
                ctx.moveTo(-30 + i*12, -20);
                ctx.lineTo(-40 + i*12, -50);
                ctx.stroke();
            }
            break;
        case 'tree':
            ctx.fillStyle = '#4B3621';
            ctx.fillRect(-10, -80, 20, 80);
            ctx.fillStyle = '#D2691E';
            ctx.beginPath(); ctx.arc(-20, -100, 30, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(20, -110, 35, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(0, -140, 30, 0, Math.PI*2); ctx.fill();
            break;
        case 'fence':
            ctx.fillStyle = '#5D4037';
            ctx.fillRect(-60, -60, 10, 60);
            ctx.fillRect(50, -60, 10, 60);
            ctx.fillRect(-60, -50, 120, 10);
            ctx.fillRect(-60, -20, 120, 10);
            break;
        case 'lantern':
            ctx.fillStyle = '#333';
            ctx.fillRect(-10, -80, 20, 10);
            ctx.fillRect(-5, -70, 10, 50);
            ctx.fillStyle = '#FFD700';
            ctx.beginPath(); ctx.arc(0, -30, 15, 0, Math.PI*2); ctx.fill();
            break;
        case 'sack':
            ctx.fillStyle = '#D2B48C';
            ctx.beginPath(); ctx.ellipse(0, -30, 30, 30, 0, 0, Math.PI*2); ctx.fill();
            break;
        case 'crate':
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(-40, -80, 80, 80);
            ctx.strokeStyle = '#5D4037';
            ctx.strokeRect(-40, -80, 80, 80);
            break;
        case 'oven':
            ctx.fillStyle = '#78909c';
            roundRect(ctx, -150, -260, 300, 260, 20); ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath(); ctx.arc(0, -100, 60, Math.PI, 0); ctx.fill();
            ctx.fillStyle = '#FF4500';
            ctx.beginPath(); ctx.arc(0, -100, 40, Math.PI, 0); ctx.fill();
            break;
        case 'potrack':
            ctx.fillStyle = '#555';
            ctx.fillRect(-100, -200, 200, 10);
            for(let i=0; i<4; i++) {
                ctx.fillRect(-80 + i*50, -190, 5, 20);
                ctx.fillStyle = '#CD7F32';
                ctx.beginPath(); ctx.arc(-80 + i*50, -160, 15, 0, Math.PI*2); ctx.fill();
                ctx.fillStyle = '#555';
            }
            break;
        case 'table':
            ctx.fillStyle = '#5D4037';
            ctx.fillRect(-100, -60, 200, 20);
            ctx.fillRect(-80, -40, 20, 40);
            ctx.fillRect(60, -40, 20, 40);
            ctx.fillStyle = '#FFF';
            ctx.fillRect(-105, -70, 210, 10);
            break;
        case 'pumpkin':
            ctx.fillStyle = '#FF8C00';
            ctx.beginPath(); ctx.ellipse(0, -30, 30, 25, 0, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#228B22';
            ctx.beginPath(); ctx.moveTo(0,-50); ctx.quadraticCurveTo(5,-60,10,-55); ctx.stroke();
            break;
    }
    ctx.restore();
}

export function drawCorn(ctx, x, y, r, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    const b = bump(ctx, t);
    ctx.scale(b, b);
    ctx.fillStyle = '#FFD700';
    roundRect(ctx, -8, -20, 16, 40, 5);
    ctx.fill();
    ctx.fillStyle = '#228B22';
    ctx.beginPath();
    ctx.moveTo(-8, -10); ctx.lineTo(-20, -30); ctx.lineTo(-5, -5); ctx.fill();
    ctx.restore();
}

export function drawFeather(ctx, x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(15, 20, 0, 60);
    ctx.quadraticCurveTo(-15, 20, 0, 0);
    ctx.fill();
    ctx.restore();
}
