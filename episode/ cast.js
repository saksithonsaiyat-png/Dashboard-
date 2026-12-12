// Cast outfits & 2D effect cards for "Fake Chess Master"
export const OUTFITS = {
  hero: {
    name: 'พระเอก',
    skin: '#f6cfa9',
    shirt: '#3b6ea5',
    collar: '#ffffff',
    pants: '#2c3340',
    shoes: '#1f232b',
    hair: '#221c24',
    hairStyle: 'short',
    glasses: true,
    glassesGlint: false,
    stout: false,
  },
  father: {
    name: 'พ่อตา',
    skin: '#e8bc94',
    shirt: '#5c4b3b',
    collar: '#d9ccb8',
    pants: '#362e28',
    shoes: '#221b17',
    hair: '#6e737b',
    hairStyle: 'slick',
    moustache: '#5a5e66',
    stout: true,
  },
  girlfriend: {
    name: 'แฟน',
    skin: '#f9d8ba',
    shirt: '#d96c8a',
    collar: '#fff0f5',
    dress: '#d96c8a',
    pants: '#d96c8a',
    shoes: '#6e3447',
    hair: '#2b1d24',
    hairStyle: 'long',
    stout: false,
  },
};

/**
 * Draw standalone 2D effect cards (sweat drops, question marks, phone screen glow,
 * battery dead icon, chess knight confusion, glasses reflection glint).
 */
export function drawFxCard(ctx, type, opts = {}) {
  const t = opts.t || 0;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'question_knight') {
    // Floating "?" and confused chess knight doodle
    const bob = Math.sin(t * 6) * 14;
    ctx.translate(300, 420 + bob);
    ctx.fillStyle = '#ffe047';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 14;
    ctx.font = '800 180px Kanit, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('?', -95, -20);
    ctx.fillText('?', -95, -20);

    ctx.fillStyle = '#ff4d4f';
    ctx.font = '800 130px Kanit, sans-serif';
    ctx.strokeText('?', 105, -60);
    ctx.fillText('?', 105, -60);

    // Simple cute knight silhouette
    ctx.fillStyle = '#f5ecd7';
    ctx.beginPath();
    ctx.moveTo(-45, 110);
    ctx.lineTo(45, 110);
    ctx.lineTo(35, 30);
    ctx.quadraticCurveTo(55, -35, 10, -75);
    ctx.lineTo(-10, -95);
    ctx.lineTo(-22, -65);
    ctx.quadraticCurveTo(-65, -40, -55, -5);
    ctx.lineTo(-15, -5);
    ctx.quadraticCurveTo(-30, 45, -45, 110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 'sweat') {
    const drop = (t * 160) % 90;
    ctx.translate(300, 380 + drop);
    ctx.fillStyle = '#5cd6ff';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, -45);
    ctx.quadraticCurveTo(32, 10, 0, 42);
    ctx.quadraticCurveTo(-32, 10, 0, -45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 'ai_phone') {
    // Glowing blue phone screen with chess AI engine arrows
    ctx.translate(300, 500);
    ctx.fillStyle = '#141923';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(-120, -210, 240, 420, 32);
    ctx.fill();
    ctx.stroke();

    // Screen
    ctx.fillStyle = '#0d2238';
    ctx.fillRect(-100, -175, 200, 350);

    // Mini 4x4 grid
    const sz = 42;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#d8e9f5' : '#4a80a8';
        ctx.fillRect(-84 + c * sz, -110 + r * sz, sz, sz);
      }
    }
    // AI Best Move Green Arrow
    ctx.strokeStyle = '#2ef28b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-20, 35);
    ctx.lineTo(42, -55);
    ctx.stroke();
    ctx.fillStyle = '#2ef28b';
    ctx.beginPath();
    ctx.arc(42, -55, 14, 0, Math.PI * 2);
    ctx.fill();

    // AI label
    ctx.fillStyle = '#5cd6ff';
    ctx.font = '800 34px Kanit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHESS AI 3500', 0, -132);
    ctx.fillStyle = '#2ef28b';
    ctx.font = '700 28px Kanit, sans-serif';
    ctx.fillText('BEST: Nf3 → e5', 0, 115);
  } else if (type === 'battery_dead') {
    // Red flashing 0% battery warning
    const blink = Math.floor(t * 8) % 2 === 0;
    ctx.translate(300, 480);
    ctx.fillStyle = '#111318';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(-125, -215, 250, 430, 32);
    ctx.fill();
    ctx.stroke();

    // Battery outline
    ctx.strokeStyle = blink ? '#ff3b30' : '#7a1c1c';
    ctx.lineWidth = 14;
    ctx.strokeRect(-75, -45, 140, 80);
    ctx.fillStyle = blink ? '#ff3b30' : '#7a1c1c';
    ctx.fillRect(65, -20, 18, 30);

    // 0% text
    ctx.fillStyle = '#ff3b30';
    ctx.font = '800 58px Kanit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('0% ดับ!', 0, 105);
  } else if (type === 'glasses_glint') {
    // Comic blue phone reflection on glasses
    const pulse = 0.75 + 0.25 * Math.sin(t * 10);
    ctx.translate(300, 460);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#5cd6ff';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(-130, -45, 110, 75, 16);
    ctx.roundRect(20, -45, 110, 75, 16);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.lineTo(20, -10);
    ctx.stroke();

    // White diagonal shine
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-105, 15);
    ctx.lineTo(-55, -30);
    ctx.moveTo(45, 15);
    ctx.lineTo(95, -30);
    ctx.stroke();
  } else if (type === 'sparkle') {
    const s = 0.8 + 0.3 * Math.sin(t * 9);
    ctx.translate(300, 420);
    ctx.scale(s, s);
    ctx.fillStyle = '#ffe047';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 75 : 22;
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
