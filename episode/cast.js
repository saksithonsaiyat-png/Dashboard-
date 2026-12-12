// Cast outfits & 2D Comic/Metaphor FX Cards for "Debt 500k to 0 in 720 Days" (16:9 V6)

export const OUTFITS = {
  heroHome: {
    skin: '#f6cfa9',
    skinShadow: '#dfa980',
    cheek: '#ff8da1',
    shirt: '#5a6b82',
    shirtShade: '#3e4c60',
    pattern: 'none',
    collar: '#e2e8f0',
    pants: '#2b303d',
    shoes: '#1c1f28',
    hair: '#221c24',
    hairStyle: 'tuft',
    accessory: 'none',
    rimColor: 'rgba(255, 240, 210, 0.34)',
  },
  heroOffice: {
    skin: '#f6cfa9',
    skinShadow: '#dfa980',
    cheek: '#ff8da1',
    shirt: '#e8eff8',
    shirtShade: '#c6d4e6',
    pattern: 'none',
    collar: '#ffffff',
    pants: '#252c3b',
    shoes: '#1a1a22',
    hair: '#221c24',
    hairStyle: 'parted',
    accessory: 'tie',
    accentColor: '#3b6ea5',
    rimColor: 'rgba(255, 250, 240, 0.38)',
  },
  heroRider: {
    skin: '#f6cfa9',
    skinShadow: '#dfa980',
    cheek: '#ff8da1',
    shirt: '#16a34a',
    shirtShade: '#117a37',
    pattern: 'rider',
    collar: '#14532d',
    pants: '#1e293b',
    shoes: '#0f172a',
    hair: '#221c24',
    hairStyle: 'tuft',
    accessory: 'helmet',
    accentColor: '#22c55e',
    rimColor: 'rgba(255, 205, 110, 0.42)',
  },
  heroTech: {
    skin: '#f6cfa9',
    skinShadow: '#dfa980',
    cheek: '#ff8da1',
    shirt: '#2563eb',
    shirtShade: '#1d4ed8',
    pattern: 'tech',
    collar: '#dbeafe',
    pants: '#1e293b',
    shoes: '#111827',
    hair: '#221c24',
    hairStyle: 'tuft',
    accessory: 'cap',
    accentColor: '#f59e0b',
    rimColor: 'rgba(255, 248, 220, 0.4)',
  },
  heroHospital: {
    skin: '#ecd2be',
    skinShadow: '#cfb19b',
    cheek: '#f4a2a2',
    shirt: '#93c5fd',
    shirtShade: '#60a5fa',
    pattern: 'hospital',
    collar: '#eff6ff',
    pants: '#93c5fd',
    shoes: '#cbd5e1',
    hair: '#221c24',
    hairStyle: 'tuft',
    accessory: 'none',
    rimColor: 'rgba(220, 245, 255, 0.38)',
  },
  heroSunrise: {
    skin: '#f8d4b2',
    skinShadow: '#e0ad84',
    cheek: '#ff8da1',
    shirt: '#f8fafc',
    shirtShade: '#cbd5e1',
    pattern: 'plaid',
    patternColor: 'rgba(59, 130, 246, 0.22)',
    collar: '#ffffff',
    pants: '#334155',
    shoes: '#1e293b',
    hair: '#221c24',
    hairStyle: 'parted',
    accessory: 'none',
    rimColor: 'rgba(255, 215, 130, 0.55)',
  },
  scamFriend: {
    skin: '#f2c49b',
    skinShadow: '#d8a277',
    cheek: '#ff96a8',
    shirt: '#7c3aed',
    shirtShade: '#5b21b6',
    pattern: 'plaid',
    patternColor: 'rgba(255, 224, 71, 0.24)',
    collar: '#fef08a',
    pants: '#1e1b2e',
    shoes: '#11111a',
    hair: '#3b2416',
    hairStyle: 'parted',
    accessory: 'glasses',
    accentColor: '#fbbf24',
    scaleX: 1.04,
  },
  banker: {
    skin: '#f5cfb0',
    skinShadow: '#dcaf8b',
    cheek: '#ff96a8',
    shirt: '#1e3a5f',
    shirtShade: '#152945',
    pattern: 'none',
    collar: '#ffffff',
    pants: '#111827',
    shoes: '#0f172a',
    hair: '#374151',
    hairStyle: 'parted',
    accessory: 'tie',
    accentColor: '#ef4444',
    scaleX: 1.05,
  },
  customer: {
    skin: '#fae0c8',
    skinShadow: '#e2bfa0',
    cheek: '#ff96a8',
    shirt: '#ec4899',
    shirtShade: '#be185d',
    pattern: 'none',
    collar: '#fdf2f8',
    pants: '#4c1d95',
    shoes: '#312e81',
    hair: '#2d1b24',
    hairStyle: 'bob',
    accessory: 'none',
    scaleX: 0.94,
    scaleY: 0.96,
  },
};

/**
 * Floating 2D Infographic / Metaphor Cards (drawn in 600x1000 logical coordinates)
 */
export function drawFxCard(ctx, _outfit, opts = {}) {
  const type = opts.fxType || 'none';
  if (type === 'none') return;
  const t = opts.phase || 0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'bank_300') {
    ctx.translate(300, 480);
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#241726';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.roundRect(-145, -230, 290, 460, 34); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-122, -190, 244, 380);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 28px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ยอดเงินคงเหลือ', 0, -105);

    ctx.fillStyle = '#ff5252';
    ctx.font = '800 66px "Kanit", sans-serif';
    ctx.fillText('300.00 ฿', 0, -25);

    ctx.fillStyle = 'rgba(239,68,68,0.22)';
    ctx.beginPath(); ctx.roundRect(-102, 24, 204, 68, 16); ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 24px "Kanit", sans-serif';
    ctx.fillText('หนี้รวม -500,000 ฿', 0, 66);
  } else if (type === 'cut_expenses') {
    const bob = Math.sin(t * 2.5) * 10;
    ctx.translate(300, 480 + bob);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#ff5252';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.roundRect(-220, -170, 440, 340, 28); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffe047';
    ctx.font = '800 38px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✂️ ตัดรายจ่ายรั่วไหล', 0, -102);

    ctx.font = '700 32px "Kanit", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('❌ กาแฟแก้วละ 80 ฿', 0, -24);
    ctx.fillText('❌ แอปดูหนัง / เพลง', 0, 38);
    ctx.fillText('✅ ข้าวไข่ต้ม + น้ำเปล่า', 0, 108);
  } else if (type === 'scam_crash') {
    ctx.translate(300, 480);
    ctx.fillStyle = '#1a0b12';
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.roundRect(-210, -180, 420, 360, 28); ctx.fill(); ctx.stroke();

    // Chart line crashing down
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-165, 70);
    ctx.lineTo(-80, 10);
    ctx.lineTo(-10, -85);
    ctx.stroke();

    ctx.strokeStyle = '#ff3b30';
    ctx.beginPath();
    ctx.moveTo(-10, -85);
    ctx.lineTo(65, 95);
    ctx.lineTo(160, 125);
    ctx.stroke();

    ctx.fillStyle = '#ff3b30';
    ctx.font = '800 44px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('เว็บปลิว! -35,000 ฿', 0, -112);
  } else if (type === 'wage_compare') {
    ctx.translate(300, 480);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.roundRect(-220, -185, 440, 370, 28); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ค่าแรงต่อชั่วโมง', 0, -125);

    // Old bar
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-130, 40, 90, 80);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 28px "Kanit", sans-serif';
    ctx.fillText('45 ฿', -85, 22);
    ctx.fillText('วิ่งส่งอาหาร', -85, 152);

    // New bar
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(35, -75, 95, 195);
    ctx.fillStyle = '#ffe047';
    ctx.font = '800 34px "Kanit", sans-serif';
    ctx.fillText('350 ฿', 82, -92);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 26px "Kanit", sans-serif';
    ctx.fillText('ซ่อมแอร์/สกิล', 82, 152);
  } else if (type === 'hospital_bill') {
    const pulse = 0.85 + 0.15 * Math.sin(t * 5);
    ctx.translate(300, 480);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#fff5f5';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.roundRect(-195, -160, 390, 320, 24); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.font = '800 44px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏥 บิลค่ารักษา', 0, -82);

    ctx.fillStyle = '#1e293b';
    ctx.font = '700 32px "Kanit", sans-serif';
    ctx.fillText('รายได้หยุด = 0 ฿', 0, 0);
    ctx.fillStyle = '#dc2626';
    ctx.fillText('แต่ดอกเบี้ยยังวิ่งต่อ!', 0, 56);
    ctx.fillStyle = '#0f766e';
    ctx.font = '800 30px "Kanit", sans-serif';
    ctx.fillText('กฎใหม่: นอนให้ครบ 7 ชม.', 0, 118);
  } else if (type === 'zero_phone') {
    ctx.translate(300, 480);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ffe047';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.roundRect(-155, -235, 310, 470, 36); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#064e3b';
    ctx.fillRect(-130, -195, 260, 390);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 32px "Kanit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✓ ทำรายการสำเร็จ', 0, -110);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 26px "Kanit", sans-serif';
    ctx.fillText('ยอดหนี้คงเหลือ', 0, -35);

    ctx.fillStyle = '#ffe047';
    ctx.font = '800 88px "Kanit", sans-serif';
    ctx.fillText('0.00 ฿', 0, 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px "Kanit", sans-serif';
    ctx.fillText('DAY 720 • อิสระแล้ว!', 0, 145);
  }

  ctx.restore();
}
