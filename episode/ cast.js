// Cast outfits & 2D FX card drawer (100% matched to engine/card.js)
export const OUTFITS = {
  hero: {
    skin: '#f8d2b0',
    skinShadow: '#e6b28a',
    cheek: '#ff8da1',
    shirt: '#3b6ea5',
    shirtShade: '#284f7a',
    collar: '#ffffff',
    pants: '#2c3340',
    shoes: '#1f232b',
    hair: '#221c24',
    hairStyle: 'parted',
    accessory: 'glasses',
    accentColor: '#ffe047',
    phoneColor: '#141923',
    screenColor: '#47d1ff',
    scaleX: 1.0,
    scaleY: 1.0,
  },
  father: {
    skin: '#ebc098',
    skinShadow: '#d4a074',
    cheek: '#e88b8b',
    shirt: '#5c4b3b',
    shirtShade: '#423529',
    collar: '#e8dcc8',
    pants: '#362e28',
    shoes: '#221b17',
    hair: '#6c727a',
    hairStyle: 'tuft',
    accessory: 'none',
    accentColor: '#d9a845',
    scaleX: 1.12,
    scaleY: 1.02,
  },
  girlfriend: {
    skin: '#fce0c5',
    skinShadow: '#ebc0a0',
    cheek: '#ff8da1',
    shirt: '#d96c8a',
    shirtShade: '#b54c6a',
    collar: '#fff0f5',
    pants: '#a84260',
    shoes: '#5e283b',
    hair: '#2b1d24',
    hairStyle: 'bob',
    accessory: 'none',
    accentColor: '#ffe047',
    scaleX: 0.94,
    scaleY: 0.95,
  },
};

/**
 * Custom drawer passed to `new Card({ drawer: drawFxCard })`
 * Draws floating 2D comic overlays in 600x1000 logical coordinates.
 */
export function drawFxCard(ctx, _outfit, opts = {}) {
  const type = opts.fxType || 'none';
  if (type === 'none') return;
  const t = opts.phase || 0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'question_knight') {
    const bob = Math.sin(t * 2.5) * 16;
    ctx.translate(300, 460 + bob);
    ctx.fillStyle = '#ffe047';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 14;
    ctx.font = '800 170px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('?', -95, -20);
    ctx.fillText('?', -95, -20);

    ctx.fillStyle = '#ff4d4f';
    ctx.font = '800 125px "Kanit", sans-serif';
    ctx.strokeText('?', 105, -55);
    ctx.fillText('?', 105, -55);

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
  } else if (type === 'ai_phone') {
    ctx.translate(300, 500);
    ctx.fillStyle = '#141923';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(-125, -210, 250, 420, 32);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0d2238';
    ctx.fillRect(-102, -175, 204, 350);

    const sz = 42;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#d8e9f5' : '#4a80a8';
        ctx.fillRect(-84 + c * sz, -110 + r * sz, sz, sz);
      }
    }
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

    ctx.fillStyle = '#5cd6ff';
    ctx.font = '800 32px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHESS AI 3500', 0, -132);
    ctx.fillStyle = '#2ef28b';
    ctx.font = '700 28px "Kanit", sans-serif';
    ctx.fillText('BEST: Nf3 → e5', 0, 118);
  } else if (type === 'battery_dead') {
    const blink = Math.floor(t * 3.5) % 2 === 0;
    ctx.translate(300, 500);
    ctx.fillStyle = '#111318';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(-125, -215, 250, 430, 32);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = blink ? '#ff3b30' : '#7a1c1c';
    ctx.lineWidth = 14;
    ctx.strokeRect(-75, -45, 140, 80);
    ctx.fillStyle = blink ? '#ff3b30' : '#7a1c1c';
    ctx.fillRect(65, -20, 18, 30);

    ctx.fillStyle = '#ff3b30';
    ctx.font = '800 56px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('0% ดับ!', 0, 110);
  } else if (type === 'glasses_glint') {
    const pulse = 0.78 + 0.22 * Math.sin(t * 4);
    ctx.translate(300, 480);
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

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-105, 15);
    ctx.lineTo(-55, -30);
    ctx.moveTo(45, 15);
    ctx.lineTo(95, -30);
    ctx.stroke();
  } else if (type === 'sparkle') {
    const s = 0.85 + 0.25 * Math.sin(t * 3.5);
    ctx.translate(300, 460);
    ctx.scale(s, s);
    ctx.fillStyle = '#ffe047';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 78 : 24;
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
