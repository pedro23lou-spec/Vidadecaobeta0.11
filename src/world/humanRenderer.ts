import type { CityResidentAppearance, ResidentGender } from '../types/game';

export interface DrawHumanResidentParams {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  gender: ResidentGender;
  appearance: CityResidentAppearance;
  isVendorOnDuty?: boolean;
  timeSec?: number;
  walkCycle?: number;
  isMoving?: boolean;
  scale?: number;
  isHighlighted?: boolean;
  highlightColor?: string;
}

export function drawHumanResident({
  ctx,
  x,
  y,
  gender,
  appearance,
  isVendorOnDuty = false,
  timeSec = 0,
  walkCycle = 0,
  isMoving = false,
  scale = 1,
  isHighlighted = false,
  highlightColor = '#F59E0B',
}: DrawHumanResidentParams): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = isMoving ? Math.abs(Math.sin(walkCycle)) * 2.2 : Math.sin(timeSec * 2.4) * 0.7;
  const leftLegOff = isMoving ? Math.sin(walkCycle) * 3.2 : 0;
  const rightLegOff = isMoving ? -Math.sin(walkCycle) * 3.2 : 0;
  const armSwing = isMoving ? Math.sin(walkCycle) * 3.0 : Math.sin(timeSec * 1.8) * 0.6;

  // Selection ring
  if (isHighlighted) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 14, 18, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 32, 16, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 13, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs & Shoes
  ctx.fillStyle = appearance.pantsColor;
  ctx.fillRect(-6, 3 + leftLegOff * 0.4, 5, 10);
  ctx.fillRect(1, 3 + rightLegOff * 0.4, 5, 10);
  ctx.fillStyle = appearance.shoeColor;
  ctx.beginPath();
  ctx.ellipse(-3.5, 13 + leftLegOff * 0.4, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(3.5, 13 + rightLegOff * 0.4, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  ctx.fillStyle = appearance.skinTone;
  ctx.beginPath();
  ctx.roundRect(-11.5, -9 - bob + armSwing * 0.5, 4, 11, 2);
  ctx.roundRect(7.5, -9 - bob - armSwing * 0.5, 4, 11, 2);
  ctx.fill();

  // Torso / Shirt (slightly tapered waist for female silhouettes)
  const torsoW = gender === 'feminino' ? 16 : 18;
  ctx.fillStyle = appearance.shirtColor;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-torsoW / 2, -11 - bob, torsoW, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Vendor Apron when on duty at the ice cream cart
  if (isVendorOnDuty) {
    ctx.fillStyle = appearance.apronColor ?? '#FEF3C7';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-torsoW / 2 + 2, -6 - bob, torsoW - 4, 12, 2.5);
    ctx.fill();
    ctx.stroke();
    // Little ice cream cone emblem on apron
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(0, -1 - bob, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Long hair back layer (for female long_wave)
  if (appearance.hairStyle === 'long_wave') {
    ctx.fillStyle = appearance.hairColor;
    ctx.beginPath();
    ctx.roundRect(-11.5, -27 - bob, 23, 21, 9);
    ctx.fill();
  }

  // Head
  ctx.fillStyle = appearance.skinTone;
  ctx.strokeStyle = '#2B2520';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, -19.5 - bob, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair front styles
  ctx.fillStyle = appearance.hairColor;
  if (appearance.hairStyle === 'short_classic') {
    ctx.beginPath();
    ctx.arc(0, -22 - bob, 9.6, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9.5, -24 - bob, 19, 4);
  } else if (appearance.hairStyle === 'curly_crop') {
    for (const cx of [-6, -2, 2, 6]) {
      ctx.beginPath();
      ctx.arc(cx, -26 - bob, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (appearance.hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-9, -22 - bob);
    ctx.lineTo(-6, -31 - bob);
    ctx.lineTo(-1, -26 - bob);
    ctx.lineTo(2, -32 - bob);
    ctx.lineTo(6, -26 - bob);
    ctx.lineTo(9, -29 - bob);
    ctx.lineTo(9.5, -21 - bob);
    ctx.closePath();
    ctx.fill();
  } else if (appearance.hairStyle === 'bob_cut') {
    ctx.beginPath();
    ctx.arc(0, -21.5 - bob, 10.4, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.fillRect(-10.2, -22 - bob, 3.6, 10);
    ctx.fillRect(6.6, -22 - bob, 3.6, 10);
  } else if (appearance.hairStyle === 'ponytail') {
    ctx.beginPath();
    ctx.arc(0, -22 - bob, 9.6, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8.5, -22 - bob, 4, 6.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // long_wave top fringe
    ctx.beginPath();
    ctx.arc(0, -22 - bob, 9.8, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Eyes & warm smile
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(-3.2, -19.2 - bob, 1.35, 0, Math.PI * 2);
  ctx.arc(3.2, -19.2 - bob, 1.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -16.8 - bob, 2.7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Accessories
  if (appearance.accessory === 'glasses') {
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-6.2, -21.2 - bob, 5, 3.8);
    ctx.strokeRect(1.2, -21.2 - bob, 5, 3.8);
    ctx.beginPath();
    ctx.moveTo(-1.2, -19.5 - bob);
    ctx.lineTo(1.2, -19.5 - bob);
    ctx.stroke();
  } else if (appearance.accessory === 'mustache') {
    ctx.fillStyle = appearance.hairColor;
    ctx.beginPath();
    ctx.ellipse(-2, -17.3 - bob, 2.6, 1.1, -0.15, 0, Math.PI * 2);
    ctx.ellipse(2, -17.3 - bob, 2.6, 1.1, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (appearance.accessory === 'bow') {
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.arc(-5.5, -28 - bob, 2.6, 0, Math.PI * 2);
    ctx.arc(-2, -28 - bob, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vendor Ice Cream Cap overrides regular cap when working the cart
  if (isVendorOnDuty) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#DB2777';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-9, -31 - bob, 18, 6.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(-10, -26 - bob, 20, 2.5);
  } else if (appearance.accessory === 'cap') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(0, -24.5 - bob, 9.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, -25.5 - bob, 13, 3);
  }

  ctx.restore();
}
