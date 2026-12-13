// Cast Outfits & Custom 2D Props for "The Shed at Dulwich" (V7 9:16 Tontorpai Standard)

export const OUTFITS = {
  oobah: {
    skin: '#fbd6b8',
    skinShadow: '#e4b08c',
    cheek: '#ff8da1',
    shirt: '#2563eb',
    shirtShade: '#1d4ed8',
    pattern: 'plaid',
    patternColor: 'rgba(255, 255, 255, 0.22)',
    collar: '#ffffff',
    pants: '#2c3547',
    shoes: '#1e1b26',
    hair: '#4a2e1f',
    hairStyle: 'tuft',
    accessory: 'none',
    accentColor: '#ffe047',
    rimColor: 'rgba(255, 245, 210, 0.45)',
    phoneColor: '#111827',
    screenColor: '#38bdf8',
  },
  oobahChef: {
    skin: '#fbd6b8',
    skinShadow: '#e4b08c',
    cheek: '#ff8da1',
    shirt: '#1e293b',
    shirtShade: '#0f172a',
    pattern: 'apron',
    accentColor: '#f8fafc',
    collar: '#ffffff',
    pants: '#111827',
    shoes: '#090d16',
    hair: '#4a2e1f',
    hairStyle: 'parted',
    accessory: 'none',
    rimColor: 'rgba(255, 215, 130, 0.55)',
  },
  friend1: {
    skin: '#f6cfa9',
    skinShadow: '#dda880',
    cheek: '#ff8da1',
    shirt: '#10b981',
    shirtShade: '#059669',
    pattern: 'stripe',
    patternColor: 'rgba(255, 255, 255, 0.25)',
    collar: '#ecfdf5',
    pants: '#334155',
    shoes: '#1e293b',
    hair: '#241a24',
    hairStyle: 'parted',
    accessory: 'glasses',
    phoneColor: '#0f172a',
    screenColor: '#facc15',
    scaleX: 0.96,
    scaleY: 0.97,
  },
  friend2: {
    skin: '#fde0c5',
    skinShadow: '#e4ba98',
    cheek: '#ff8da1',
    shirt: '#f97316',
    shirtShade: '#ea580c',
    pattern: 'vest',
    vestColor: '#312e81',
    collar: '#fff7ed',
    pants: '#1e293b',
    shoes: '#0f172a',
    hair: '#3d2219',
    hairStyle: 'bob',
    accessory: 'none',
    phoneColor: '#0f172a',
    screenColor: '#4ade80',
    scaleX: 0.93,
    scaleY: 0.94,
  },
  vipRich: {
    skin: '#fae0c8',
    skinShadow: '#dfba9a',
    cheek: '#ff96a8',
    shirt: '#7c2d12',
    shirtShade: '#581c0c',
    pattern: 'vest',
    vestColor: '#1e1b2e',
    collar: '#ffffff',
    pants: '#111827',
    shoes: '#090d16',
    hair: '#6b7280',
    hairStyle: 'elder',
    accessory: 'scarf',
    accentColor: '#ef4444',
    phoneColor: '#facc15',
    screenColor: '#fef08a',
    scaleX: 1.08,
    scaleY: 1.02,
  },
  vipCeleb: {
    skin: '#fce2cc',
    skinShadow: '#e4be9f',
    cheek: '#ff8da1',
    shirt: '#db2777',
    shirtShade: '#9d174d',
    pattern: 'none',
    collar: '#fdf2f8',
    pants: '#500724',
    shoes: '#1f101b',
    hair: '#d97706',
    hairStyle: 'bun',
    accessory: 'glasses',
    accentColor: '#fde047',
    phoneColor: '#ec4899',
    screenColor: '#ffffff',
    scaleX: 0.94,
    scaleY: 0.96,
  },
};

/**
 * Custom 2D FX Overlay Card (floating phone ring icons, TripAdvisor #1 badge, sparkle burst)
 */
export function drawFxCard(ctx, _outfit, opts = {}) {
  const type = opts.fxType || 'none';
  if (type === 'none') return;
  const t = opts.phase || 0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'rank_one') {
    const pop = 0.92 + 0.08 * Math.sin(t * 2.8);
    ctx.translate(300, 480);
    ctx.scale(pop, pop);

    // Golden TripAdvisor-style award medallion
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ffe047';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(-215, -165, 430, 330, 34);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2dd4bf';
    ctx.font = '800 34px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LONDON RESTAURANTS', 0, -96);

    ctx.fillStyle = '#ffe047';
    ctx.font = '800 112px "Kanit", sans-serif';
    ctx.fillText('#1', 0, 12);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px "Kanit", sans-serif';
    ctx.fillText('★★★★★ (แซง 18,000+ ร้าน!)', 0, 98);
  } else if (type === 'phone_ring') {
    const shake = Math.sin(t * 9.0) * 0.16;
    ctx.translate(300, 470);
    ctx.rotate(shake);

    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#231726';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(-195, -110, 390, 220, 30);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 50px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('📞 1,000+ สาย!', 0, -14);

    ctx.fillStyle = '#ffe047';
    ctx.font = '800 36px "Kanit", sans-serif';
    ctx.fillText('ขอจองโต๊ะด่วน!!', 0, 52);
  } else if (type === 'five_stars') {
    const bob = Math.sin(t * 3.0) * 14;
    ctx.translate(300, 470 + bob);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#ffe047';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(-210, -90, 420, 180, 26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe047';
    ctx.font = '800 54px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★★★★★', 0, -14);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px "Kanit", sans-serif';
    ctx.fillText('"อร่อยล้ำลึก! จองซ้ำ!"', 0, 48);
  }

  ctx.restore();
}
