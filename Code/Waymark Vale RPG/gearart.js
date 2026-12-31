"use strict";
// Draws gear: what the hero wears and holds, and the icon for everything in the pack.
// The same painters do both, so what you see in the pack is what you see on the road.

// ------------------------------------------------------------------ Weapons (grip at 0,0, pointing up)

function gearGlow(art, x1, y1, x2, y2, width) {
  if (!art.glow) return;
  const pulse = prefersReducedMotion ? 1 : Math.round((0.8 + Math.sin(performance.now() / 260) * 0.2) * 20) / 20;
  ctx.save();
  ctx.lineCap = "round";
  strokeLine(x1, y1, x2, y2, colorWithAlpha(art.glow, 0.16 * pulse), width + 7);
  strokeLine(x1, y1, x2, y2, colorWithAlpha(art.glow, 0.3 * pulse), width + 3);
  ctx.restore();
}

// A double-edged blade: one face to the light, one away, and a fuller down the middle.
function bladeShape(w, from, to, color, point = 4) {
  fillPolygon(shade(color, 0.25), -w, from, 0, from, 0, to, -w * 0.8, to + point);
  fillPolygon(shade(color, -0.18), 0, from, w, from, w * 0.8, to + point, 0, to);
  strokeLine(0, from, 0, to + point + 1, shade(color, -0.34), Math.max(0.4, w * 0.28));
}

function hiltShape(art, guard, grip) {
  ctx.fillStyle = art.c2 || "#c79a4e";
  ctx.fillRect(-guard, -3.6, guard * 2, 2.2);
  ctx.fillStyle = shade(art.c2 || "#c79a4e", 0.35);
  ctx.fillRect(-guard, -3.6, guard * 2, 0.7);
  ctx.fillStyle = art.c3 || "#4b301c";
  ctx.fillRect(-1.2, -1.4, 2.4, grip);
  ctx.fillStyle = shade(art.c3 || "#4b301c", 0.3);
  for (let y = -0.6; y < grip - 1.6; y += 1.5) ctx.fillRect(-1.2, y, 2.4, 0.4);
  fillCircle(0, grip - 0.6, 1.7, art.gem || art.c2 || "#c79a4e");
}

function shaftShape(art, from, to, width = 2.4) {
  const color = art.c3 || "#5a3b20";
  strokeLine(0, from, 0, to, color, width);
  strokeLine(-width * 0.24, from, -width * 0.24, to, shade(color, 0.28), width * 0.26);
  if (art.thorn) for (let y = from - 4; y > to + 2; y -= 5) fillPolygon(art.thorn, -width * 0.4, y, -width * 1.6, y - 1.6, -width * 0.4, y - 2), fillPolygon(art.thorn, width * 0.4, y - 2, width * 1.6, y - 3.6, width * 0.4, y - 4);
}

function axeBit(art, x, y, s, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ctx.fillStyle = art.c1;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(6, -4, 10, -8);
  ctx.quadraticCurveTo(13, 0, 10, 7);
  ctx.quadraticCurveTo(6, 2.6, 0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(art.c1, 0.5);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.quadraticCurveTo(13, 0, 10, 7);
  ctx.stroke();
  strokeLine(1.5, -0.5, 7, -0.6, shade(art.c1, -0.3), 0.8);
  ctx.restore();
}

const GEAR_WEAPONS = {
  sword(art) {
    gearGlow(art, 0, -4, 0, -23, 3);
    bladeShape(1.9, -3, -25, art.c1);
    hiltShape(art, 5, 6);
  },
  shortsword(art) {
    bladeShape(2, -3, -18, art.c1, 3);
    hiltShape(art, 3.6, 5);
  },
  greatsword(art) {
    gearGlow(art, 0, -4, 0, -32, 4);
    bladeShape(2.7, -3, -34, art.c1, 5);
    hiltShape(art, 6.6, 9);
    fillPolygon(art.c2 || "#8a6a3a", -2.8, -7, -4.4, -9, -2.6, -9.6, 2.6, -9.6, 4.4, -9, 2.8, -7);
  },
  rapier(art) {
    gearGlow(art, 0, -4, 0, -26, 1.4);
    bladeShape(0.95, -3, -28, art.c1, 3);
    ctx.strokeStyle = art.c2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -1, 4.2, 3.4, 0, Math.PI * 0.85, TAU + 0.4);
    ctx.stroke();
    ctx.fillStyle = art.c3;
    ctx.fillRect(-1, -2, 2, 6.4);
    fillCircle(0, 5, 1.5, art.c2);
    if (art.thorn) for (let y = -8; y > -22; y -= 4.5) fillPolygon(art.thorn, 0.6, y, 2.8, y - 1.6, 0.6, y - 2);
  },
  curved(art) {
    ctx.fillStyle = art.c1;
    ctx.beginPath();
    ctx.moveTo(-1.6, -3);
    ctx.quadraticCurveTo(-2.4, -14, 5.4, -23);
    ctx.quadraticCurveTo(4.6, -12, 2, -3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = shade(art.c1, -0.35);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-0.6, -4);
    ctx.quadraticCurveTo(-0.8, -13, 4.2, -21);
    ctx.stroke();
    hiltShape(art, 3.8, 5);
  },
  dagger(art) {
    gearGlow(art, 0, -4, 0, -11, 2);
    bladeShape(1.8, -3, -13.5, art.c1, 4);
    hiltShape(art, 3.2, 4.4);
  },
  sickle(art) {
    gearGlow(art, 4, -17, 9, -15, 2);
    shaftShape(art, 4, -6, 2.2);
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(4.4, -11, 6.4, Math.PI * 0.72, Math.PI * 1.98);
    ctx.stroke();
    ctx.strokeStyle = shade(art.c1, 0.45);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(4.4, -11, 5.4, Math.PI * 0.8, Math.PI * 1.98);
    ctx.stroke();
    fillCircle(0, -6, 1.6, art.c2 || "#8a6a3a");
  },
  axe(art) {
    shaftShape(art, 6, -23);
    axeBit(art, 0, -17, 0.9);
    fillPolygon(shade(art.c1, -0.3), 0, -19, -4, -17.6, 0, -15.6);
    ctx.fillStyle = art.c2;
    ctx.fillRect(-1.5, -13.6, 3, 1.4);
  },
  handaxe(art) {
    shaftShape(art, 4, -15, 2.2);
    axeBit(art, 0, -12, 0.62);
  },
  greataxe(art) {
    shaftShape(art, 9, -28, 2.8);
    axeBit(art, 0, -22, 1.05);
    axeBit(art, 0, -22, 1.05, -1);
    fillPolygon(shade(art.c1, 0.2), -1.4, -28, 1.4, -28, 0, -33);
  },
  hammer(art) {
    gearGlow(art, -5, -18, 6, -18, 4);
    shaftShape(art, 5, -20);
    ctx.fillStyle = art.c1;
    ctx.fillRect(-3, -21, 9, 6);
    ctx.fillStyle = shade(art.c1, 0.35);
    ctx.fillRect(-3, -21, 9, 1.6);
    ctx.fillStyle = shade(art.c1, -0.3);
    ctx.fillRect(5, -22, 2, 8);
    fillPolygon(shade(art.c1, -0.12), -3, -20, -8, -18, -3, -16);
    if (art.c2) {
      ctx.fillStyle = art.c2;
      ctx.fillRect(-1.5, -14.6, 3, 1.4);
    }
  },
  maul(art) {
    gearGlow(art, -7, -25, 7, -25, 8);
    shaftShape(art, 9, -28, 2.8);
    ctx.fillStyle = art.c1;
    ctx.fillRect(-8, -30, 16, 9);
    ctx.fillStyle = shade(art.c1, 0.35);
    ctx.fillRect(-8, -30, 16, 2.2);
    ctx.fillStyle = shade(art.c1, -0.32);
    ctx.fillRect(-9.4, -31, 2.6, 11);
    ctx.fillRect(6.8, -31, 2.6, 11);
    if (art.c2) fillPolygon(art.c2, 1.4, -29, -2, -25, 0, -25, -1.4, -21.6, 2.2, -26, 0.2, -26);
  },
  mace(art) {
    gearGlow(art, 0, -17, 0, -20, 8);
    shaftShape(art, 5, -16);
    fillCircle(0, -18.5, 4, art.c1);
    for (const a of [-1.2, -0.4, 0.4, 1.2]) fillPolygon(shade(art.c1, a < 0 ? 0.3 : -0.25), a * 2.6 - 0.7, -23.6, a * 2.6 + 0.7, -23.6, a * 4.4 + 0.9, -18.5, a * 2.6 + 0.7, -13.4, a * 2.6 - 0.7, -13.4, a * 4.4 - 0.9, -18.5);
    fillCircle(-1.4, -20, 1.1, shade(art.c1, 0.55));
  },
  morningstar(art) {
    shaftShape(art, 6, -17);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      fillPolygon("#d9dfe4", Math.cos(a - 0.3) * 4, -20 + Math.sin(a - 0.3) * 4, Math.cos(a) * 8, -20 + Math.sin(a) * 8, Math.cos(a + 0.3) * 4, -20 + Math.sin(a + 0.3) * 4);
    }
    fillCircle(0, -20, 4.6, art.c1);
    fillCircle(-1.5, -21.5, 1.4, shade(art.c1, 0.5));
  },
  flail(art) {
    shaftShape(art, 6, -14);
    for (let i = 0; i < 4; i += 1) {
      ctx.strokeStyle = "#8b959e";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(1.4 + i * 1.7, -15.4 + i * 1.5, 1.1, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TAU;
      fillPolygon("#d9dfe4", 9 + Math.cos(a - 0.35) * 3, -7.4 + Math.sin(a - 0.35) * 3, 9 + Math.cos(a) * 6, -7.4 + Math.sin(a) * 6, 9 + Math.cos(a + 0.35) * 3, -7.4 + Math.sin(a + 0.35) * 3);
    }
    fillCircle(9, -7.4, 3.6, art.c1);
    fillCircle(7.8, -8.6, 1.1, shade(art.c1, 0.5));
  },
  pick(art) {
    shaftShape(art, 5, -20);
    ctx.fillStyle = art.c1;
    ctx.beginPath();
    ctx.moveTo(-1.8, -21);
    ctx.quadraticCurveTo(8, -21, 11, -12);
    ctx.quadraticCurveTo(6, -17, -1.8, -16.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(art.c1, -0.25);
    ctx.fillRect(-5.6, -21, 4.4, 4.6);
  },
  spear(art) {
    gearGlow(art, 0, -26, 0, -34, 3);
    shaftShape(art, 14, -26, 2);
    fillPolygon(shade(art.c1, 0.2), 0, -36, -2.8, -29, 0, -25);
    fillPolygon(shade(art.c1, -0.2), 0, -36, 2.8, -29, 0, -25);
    ctx.fillStyle = "#8a6a3a";
    ctx.fillRect(-1.4, -25.4, 2.8, 2);
  },
  javelin(art) {
    gearGlow(art, 0, -12, 0, -26, 1.6);
    shaftShape(art, 10, -20, 1.7);
    fillPolygon(art.c1, 0, -28, -1.9, -21, 0, -19, 1.9, -21);
    ctx.fillStyle = art.glow || "#c4452a";
    ctx.fillRect(-1.2, -1.6, 2.4, 3);
  },
  trident(art) {
    shaftShape(art, 14, -24, 2);
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5, -33);
    ctx.quadraticCurveTo(-5.4, -24, 0, -24);
    ctx.quadraticCurveTo(5.4, -24, 5, -33);
    ctx.moveTo(0, -23);
    ctx.lineTo(0, -34);
    ctx.stroke();
    for (const x of [-5, 0, 5]) fillPolygon(shade(art.c1, 0.3), x - 1.7, -32.6, x + 1.7, -32.6, x, -37);
  },
  halberd(art) {
    shaftShape(art, 14, -30, 2.2);
    axeBit(art, 0, -25, 0.86);
    fillPolygon(shade(art.c1, -0.2), 0, -27, -6, -24, 0, -22.6);
    fillPolygon(shade(art.c1, 0.25), -1.5, -29, 1.5, -29, 0, -40);
    fillPolygon(art.c2, -1.2, -20, 1.2, -20, 2.4, -14.6, 0, -16, -2.4, -14.6);
  },
  whip(art) {
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.bezierCurveTo(1, -17, 15, -16, 12, -5);
    ctx.bezierCurveTo(10, 3, 4, -2, 8, -7);
    ctx.stroke();
    ctx.setLineDash([1.2, 1.4]);
    ctx.strokeStyle = shade(art.c1, 0.4);
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = art.c3;
    ctx.fillRect(-1.5, -4, 3, 9);
    fillCircle(0, 5, 1.8, "#c79a4e");
  },
  club(art) {
    fillPolygon(art.c1, -1.2, 5, 1.2, 5, 3.4, -14, 1.6, -17.6, -1.8, -17.4, -3.2, -14);
    strokeLine(-0.8, 3, -1.8, -14, shade(art.c1, 0.28), 0.8);
    fillEllipse(1.2, -12, 0.9, 1.4, shade(art.c1, -0.35));
  },
  greatclub(art) {
    fillPolygon(art.c1, -1.6, 9, 1.6, 9, 5.4, -22, 2.6, -28, -3, -27.6, -5.2, -22);
    strokeLine(-1, 7, -3, -23, shade(art.c1, 0.28), 1.2);
    ctx.fillStyle = art.c2;
    ctx.fillRect(-4.6, -17, 9.2, 1.8);
    ctx.fillRect(-5, -23, 10.2, 1.8);
    for (const y of [-16, -22]) for (const x of [-3, 0, 3]) fillCircle(x, y, 0.8, "#dfe5ea");
  },
  staff(art) {
    gearGlow(art, 0, -24, 0, -30, 5);
    shaftShape({ ...art, c3: art.c1 }, 9, -27, 2.8);
    ctx.fillStyle = art.c2;
    for (const y of [-4, -16]) ctx.fillRect(-1.8, y, 3.6, 1.2);
    if (art.glow) {
      fillPolygon(shade(art.c1, -0.2), -3.4, -31, -1, -25, 1, -25, 3.4, -31, 1.4, -28, -1.4, -28);
      fillCircle(0, -30, 2.8, art.glow);
      fillCircle(-0.8, -30.8, 1, "#ffffff");
    } else {
      fillCircle(0, -27.6, 2.2, shade(art.c1, -0.15));
      fillCircle(-0.5, -28.2, 0.8, shade(art.c1, 0.3));
    }
  },
  bow(art, span = 15) {
    gearGlow(art, 4, -span * 0.6, 4, span * 0.6, 3);
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(240,236,220,0.85)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-1.6, -span);
    ctx.lineTo(-1.6, span);
    ctx.stroke();
    for (const [color, width, off] of [[art.c1, 2.5, 0], [shade(art.c1, 0.35), 0.7, -0.6]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(-1.6 + off, -span);
      ctx.quadraticCurveTo(9 + off, -span * 0.6, 5 + off, 0);
      ctx.quadraticCurveTo(9 + off, span * 0.6, -1.6 + off, span);
      ctx.stroke();
    }
    ctx.lineCap = "butt";
    ctx.fillStyle = art.c2;
    ctx.fillRect(3.6, -2.6, 3.2, 5.2);
  },
  longbow(art) {
    GEAR_WEAPONS.bow(art, 22);
  },
  crossbow(art) {
    ctx.fillStyle = art.c1;
    ctx.fillRect(-1.7, -13, 3.4, 23);
    ctx.fillStyle = shade(art.c1, 0.3);
    ctx.fillRect(-1.7, -13, 0.9, 23);
    fillPolygon(shade(art.c1, -0.15), -1.7, 4, -1.7, 11, 4, 11, 1.7, 4);
    ctx.strokeStyle = art.c2;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, -6);
    ctx.quadraticCurveTo(0, -17, 11, -6);
    ctx.stroke();
    strokeLine(-11, -6, 0, -3, "#efe9d8", 0.6);
    strokeLine(11, -6, 0, -3, "#efe9d8", 0.6);
    strokeLine(0, -3, 0, -14.6, "#d9d3bf", 1);
  },
  dart(art) {
    for (const [a, x] of [[-0.35, -2], [0, 0], [0.35, 2]]) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(a);
      strokeLine(0, 3, 0, -8, "#6b4527", 1);
      fillPolygon(art.c1, 0, -13, -1.2, -8, 1.2, -8);
      fillPolygon(art.c2, 0, 1, -1.8, 4.4, 0, 3.6, 1.8, 4.4);
      ctx.restore();
    }
  },
};

function drawGearWeapon(art) {
  if (art.size) ctx.scale(art.size, art.size);
  (GEAR_WEAPONS[art.shape] || GEAR_WEAPONS.sword)(art);
}

// ------------------------------------------------------------------ Shields

function drawEmblem(kind, x, y, color) {
  if (kind === "star") {
    const points = [];
    for (let i = 0; i < 10; i += 1) points.push(x + Math.sin((i / 10) * TAU) * (i % 2 ? 1.6 : 3.8), y - Math.cos((i / 10) * TAU) * (i % 2 ? 1.6 : 3.8));
    fillPolygon(color, points);
  } else if (kind === "eye") {
    fillEllipse(x, y, 4.4, 2.6, "#f4ecd0");
    fillCircle(x, y, 1.9, "#3a8a6a");
    fillCircle(x, y, 0.9, "#0f0d14");
  } else if (kind === "flake") {
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI;
      strokeLine(x - Math.sin(a) * 4, y - Math.cos(a) * 4, x + Math.sin(a) * 4, y + Math.cos(a) * 4, color, 0.9);
    }
    fillCircle(x, y, 1, "#ffffff");
  } else if (kind === "flame") {
    fillPolygon(color, x, y - 5, x + 3.2, y + 0.6, x + 2, y + 4, x - 2, y + 4, x - 3.2, y + 0.6, x - 1, y - 1);
    fillPolygon("#fff0a0", x, y - 0.6, x + 1.4, y + 2.4, x, y + 4, x - 1.4, y + 2.4);
  }
}

function drawGearShield(art, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (art.glow) fillCircle(0, 1, 12, colorWithAlpha(art.glow, 0.2));
  if (art.shape === "round") {
    fillCircle(0, 0, 8.6, shade(art.c2, -0.35));
    fillCircle(0, 0, 7.8, art.c2);
    fillCircle(0, 0, 6.4, art.c1);
    ctx.fillStyle = shade(art.c1, 0.22);
    ctx.beginPath();
    ctx.arc(0, 0, 6.4, Math.PI * 0.9, Math.PI * 1.7);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) fillCircle(Math.cos((i / 8) * TAU) * 7.1, Math.sin((i / 8) * TAU) * 7.1, 0.6, "#eef2f5");
    if (art.emblem) drawEmblem(art.emblem, 0, 0, art.c2);
    else {
      fillCircle(0, 0, 2.5, art.boss || "#e0e6ea");
      fillCircle(-0.7, -0.7, 0.9, "#ffffff");
    }
  } else {
    const kite = art.shape === "kite";
    const outline = (inset, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-7 + inset, -7 + inset);
      if (kite) ctx.quadraticCurveTo(0, -10.4 + inset, 7 - inset, -7 + inset);
      else ctx.lineTo(7 - inset, -7 + inset);
      ctx.lineTo(7 - inset, 1.6);
      ctx.quadraticCurveTo(5.4 - inset, 8 - inset, 0, (kite ? 14 : 11) - inset * 1.4);
      ctx.quadraticCurveTo(-5.4 + inset, 8 - inset, -7 + inset, 1.6);
      ctx.closePath();
      ctx.fill();
    };
    outline(0, kite ? art.c2 : "#3d2a1a");
    outline(1.4, art.c1);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = shade(art.c1, 0.16);
    ctx.fillRect(-7, -11, 7, 26);
    if (!kite) for (const px of [-3.4, 0, 3.4]) strokeLine(px, -7, px, 11, shade(art.c1, -0.3), 0.6);
    ctx.restore();
    if (kite) drawEmblem(art.emblem, 0, -0.5, art.c2);
    else {
      ctx.fillStyle = art.c2;
      ctx.fillRect(-1, -5.6, 2, 14);
      ctx.fillRect(-5.6, -1.8, 11.2, 2);
      fillCircle(0, -0.8, 1.9, shade(art.c2, 0.3));
    }
  }
  ctx.restore();
}

function drawOffhand(x, y, flip, look) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  drawPersonWeapon(0, 0, 0.22, look.offhand);
  ctx.restore();
}

// ------------------------------------------------------------------ Armor

// Fills a box with an armor's texture. `s` is how coarse the weave is.
function paintArmorTexture(art, x0, y0, x1, y1, s = 1) {
  const w = x1 - x0;
  const h = y1 - y0;
  const cx = (x0 + x1) / 2;
  const dark = shade(art.c1, -0.32);
  const lit = shade(art.c1, 0.3);
  ctx.fillStyle = art.c1;
  ctx.fillRect(x0, y0, w, h);
  if (art.pattern === "quilt") {
    for (let d = -h; d < w + h; d += 3.4 * s) {
      strokeLine(x0 + d, y0, x0 + d + h, y1, dark, 0.5 * s);
      strokeLine(x0 + d, y1, x0 + d + h, y0, dark, 0.5 * s);
    }
    ctx.fillStyle = art.c2;
    ctx.fillRect(cx - 0.7 * s, y0, 1.4 * s, h);
  } else if (art.pattern === "studs" || art.pattern === "leather") {
    strokeLine(cx, y0, cx, y1, dark, 0.8 * s);
    if (art.pattern === "studs") {
      let odd = false;
      for (let y = y0 + 2 * s; y < y1; y += 2.8 * s) {
        for (let x = x0 + (odd ? 1.5 : 0) * s; x < x1; x += 3 * s) fillCircle(x, y, 0.62 * s, art.c2);
        odd = !odd;
      }
    } else {
      for (const y of [0.3, 0.6]) strokeLine(x0, y0 + h * y, x1, y0 + h * y, dark, 1.6 * s);
      for (const y of [0.3, 0.6]) fillCircle(cx, y0 + h * y, 1 * s, art.c2);
      ctx.setLineDash([1.2 * s, 1.2 * s]);
      strokeLine(cx - 1.6 * s, y0, cx - 1.6 * s, y1, art.c2, 0.4 * s);
      strokeLine(cx + 1.6 * s, y0, cx + 1.6 * s, y1, art.c2, 0.4 * s);
      ctx.setLineDash([]);
    }
  } else if (art.pattern === "fur") {
    let i = 0;
    for (let y = y0; y < y1 + 2 * s; y += 2.6 * s) {
      for (let x = x0 - (i % 2) * s; x < x1 + 2 * s; x += 2.2 * s) {
        i += 1;
        fillPolygon([dark, lit, art.c2][i % 3], x, y, x + 1.6 * s, y, x + 0.5 * s, y + 3 * s);
      }
    }
    strokeLine(x0, y0 + h * 0.2, x1, y1 - h * 0.1, "#3a2617", 1.5 * s);
  } else if (art.pattern === "scales") {
    let odd = false;
    for (let y = y1; y > y0 - 2 * s; y -= 2.3 * s) {
      for (let x = x0 - (odd ? 1.4 : 0) * s; x < x1 + 2 * s; x += 2.8 * s) {
        fillCircle(x, y, 1.6 * s, art.c2);
        fillCircle(x, y - 0.35 * s, 1.35 * s, art.c1);
        fillCircle(x - 0.4 * s, y - 0.7 * s, 0.45 * s, lit);
      }
      odd = !odd;
    }
  } else if (art.pattern === "mail") {
    ctx.lineWidth = 0.45 * s;
    let odd = false;
    for (let y = y0 + s; y < y1 + s; y += 1.7 * s) {
      ctx.strokeStyle = odd ? dark : shade(art.c1, 0.4);
      ctx.beginPath();
      for (let x = x0 - (odd ? 1 : 0) * s; x < x1 + 2 * s; x += 2 * s) {
        ctx.moveTo(x + 0.9 * s, y);
        ctx.arc(x, y, 0.9 * s, 0, Math.PI);
      }
      ctx.stroke();
      odd = !odd;
    }
    ctx.fillStyle = art.c2;
    ctx.fillRect(x0, y1 - 2.2 * s, w, 2.2 * s);
    ctx.fillRect(cx - 2.2 * s, y0, 4.4 * s, 1.6 * s);
  } else if (art.pattern === "splint") {
    let i = 0;
    for (let x = x0; x < x1; x += 2.6 * s) {
      ctx.fillStyle = i % 2 ? art.c1 : shade(art.c1, 0.16);
      ctx.fillRect(x, y0, 2.1 * s, h);
      ctx.fillStyle = dark;
      ctx.fillRect(x + 2.1 * s, y0, 0.5 * s, h);
      i += 1;
    }
    for (const y of [0.24, 0.56, 0.86]) {
      ctx.fillStyle = art.c2;
      ctx.fillRect(x0, y0 + h * y, w, 1.7 * s);
      for (let x = x0 + s; x < x1; x += 2.6 * s) fillCircle(x, y0 + h * y + 0.85 * s, 0.42 * s, "#e6ebef");
    }
  } else {
    // Breastplates and full plate.
    ctx.fillStyle = lit;
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.16, y0 + h * 0.32, w * 0.2, h * 0.26, 0, 0, TAU);
    ctx.fill();
    strokeLine(cx, y0, cx, y0 + h * 0.62, dark, 0.7 * s);
    strokeLine(x0, y0 + h * 0.62, x1, y0 + h * 0.62, dark, 0.9 * s);
    ctx.fillStyle = art.c2;
    ctx.fillRect(x0, y0 + h * 0.65, w, 1.6 * s);
    if (art.pattern === "plate") {
      for (const y of [0.78, 0.9]) strokeLine(x0, y0 + h * y, x1, y0 + h * y, dark, 0.7 * s);
      ctx.strokeStyle = art.c2;
      ctx.lineWidth = 0.9 * s;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.28, y0 + 0.5 * s);
      ctx.quadraticCurveTo(cx, y0 + 5 * s, cx + w * 0.28, y0 + 0.5 * s);
      ctx.stroke();
      fillPolygon(art.c2, cx, y0 + h * 0.3, cx + 1.7 * s, y0 + h * 0.4, cx, y0 + h * 0.52, cx - 1.7 * s, y0 + h * 0.4);
    }
  }
  ctx.fillStyle = "rgba(10,8,14,0.2)";
  ctx.fillRect(cx + w * 0.2, y0, w * 0.3 + 1, h);
}

function drawGearArmor(plan, look, g, facing, profile) {
  const art = look.gear.armor;
  const { top, bottom, sh } = g;
  ctx.save();
  torsoPath(g);
  ctx.clip();
  paintArmorTexture(art, -sh - 3, top + 1, sh + 3, bottom + 1, 0.9);
  ctx.restore();
  if (art.glow && !prefersReducedMotion) {
    torsoPath(g);
    ctx.strokeStyle = colorWithAlpha(art.glow, Math.round((0.3 + Math.sin(performance.now() / 400) * 0.15) * 50) / 50);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  const cap = art.pauldron;
  if (cap) {
    const rx = sh * 0.46 + (look.armorType === "heavy" ? 1.3 : 0.2);
    const y = top + 5 + g.slope;
    for (const x of profile ? [0.5] : [-sh, sh]) {
      const color = x > 0.5 ? shade(cap, -0.16) : cap;
      fillEllipse(x, y + 0.8, rx + 0.5, rx * 0.8, shade(color, -0.35));
      fillEllipse(x, y, rx, rx * 0.74, color);
      if (look.armorType === "heavy") fillEllipse(x, y - rx * 0.24, rx * 0.7, rx * 0.3, shade(color, 0.3));
    }
  } else if (art.pattern === "fur") {
    for (const x of profile ? [0] : [-sh * 0.8, sh * 0.8]) for (let i = -2; i <= 2; i += 1) fillCircle(x + i * 1.3, top + 3.4 + g.slope + Math.abs(i) * 0.5, 1.5, i % 2 ? art.c2 : shade(art.c1, 0.2));
  }
}

// ------------------------------------------------------------------ Head

function drawGearHead(art, h, facing, profile) {
  const { headY, rx, ry } = h;
  const back = facing === "up";
  const dark = shade(art.c1, -0.32);
  const lit = shade(art.c1, 0.32);
  if (art.shape === "helm") {
    ctx.fillStyle = art.c1;
    ctx.beginPath();
    ctx.ellipse(0, headY - ry * 0.1, rx + 1.4, ry + 1, 0, Math.PI, TAU);
    ctx.lineTo(rx + 1.4, headY + ry * 0.24);
    ctx.lineTo(-rx - 1.4, headY + ry * 0.24);
    ctx.closePath();
    ctx.fill();
    fillEllipse(-rx * 0.4, headY - ry * 0.62, rx * 0.3, ry * 0.26, lit);
    ctx.fillStyle = art.c2;
    ctx.fillRect(-1.1, headY - ry - 1.2, 2.2, ry * 1.1);
    ctx.fillStyle = dark;
    ctx.fillRect(-rx - 1.6, headY - ry * 0.24, rx * 2 + 3.2, 1.8);
    for (let x = -rx; x <= rx; x += rx / 2) fillCircle(x, headY - ry * 0.24 + 0.9, 0.5, "#eef2f5");
    if (!back) {
      ctx.fillStyle = art.c2;
      ctx.fillRect(profile ? rx * 0.72 : -0.8, headY - ry * 0.2, 1.6, ry * 0.7);
    }
  } else if (art.shape === "greathelm") {
    if (art.glow) fillCircle(0, headY - ry * 0.2, rx + 6, colorWithAlpha(art.glow, 0.22));
    ctx.fillStyle = art.c1;
    ctx.beginPath();
    ctx.moveTo(-rx - 1.5, headY + ry + 0.6);
    ctx.lineTo(-rx - 1.5, headY - ry * 0.4);
    ctx.quadraticCurveTo(-rx, headY - ry - 2, 0, headY - ry - 2.4);
    ctx.quadraticCurveTo(rx, headY - ry - 2, rx + 1.5, headY - ry * 0.4);
    ctx.lineTo(rx + 1.5, headY + ry + 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lit;
    ctx.fillRect(-rx - 1.5, headY - ry * 0.4, 1.8, ry * 1.4);
    for (const x of [-0.8, -0.27, 0.27, 0.8]) fillPolygon(art.c2, x * rx - 1.1, headY - ry * 0.86, x * rx, headY - ry - 4.4, x * rx + 1.1, headY - ry * 0.86);
    if (!back) {
      ctx.fillStyle = "#1a1216";
      ctx.fillRect(profile ? rx * 0.1 : -rx * 0.8, headY - ry * 0.18, profile ? rx * 1.3 : rx * 1.6, 1.6);
      fillCircle(profile ? rx * 0.6 : 0, headY - ry * 0.6, 1.5, "#ff5a3a");
    }
  } else if (art.shape === "widehat") {
    fillEllipse(0, headY - ry * 0.46, rx * 1.9, 3.1, dark);
    fillEllipse(0, headY - ry * 0.54, rx * 1.8, 2.5, art.c1);
    ctx.fillStyle = art.c1;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.86, headY - ry * 0.56);
    ctx.quadraticCurveTo(-rx * 0.8, headY - ry - 6, 0, headY - ry - 5);
    ctx.quadraticCurveTo(rx * 0.8, headY - ry - 6, rx * 0.86, headY - ry * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = art.c2;
    ctx.fillRect(-rx * 0.86, headY - ry * 0.82, rx * 1.72, 1.8);
    ctx.strokeStyle = art.c2;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.6, headY - ry * 0.8);
    ctx.quadraticCurveTo(-rx - 5, headY - ry - 5, -rx - 8, headY - ry);
    ctx.stroke();
  } else {
    const y = headY - ry * 0.48;
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = art.shape === "band" ? 2.6 : art.shape === "goggles" ? 1.8 : 1.4;
    ctx.beginPath();
    ctx.ellipse(0, art.shape === "goggles" ? headY - ry * 0.12 : y, rx + 0.5, 1.8, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
    ctx.stroke();
    if (back) return;
    if (art.shape === "goggles") {
      for (const x of profile ? [rx * 0.55] : [-rx * 0.42, rx * 0.42]) {
        fillCircle(x, headY + ry * 0.04, 2.5, dark);
        fillCircle(x, headY + ry * 0.04, 1.8, art.c2);
        fillCircle(x - 0.5, headY + ry * 0.04 - 0.5, 0.6, "#ffffff");
      }
      return;
    }
    const at = profile ? rx * 0.7 : 0;
    if (art.glow) fillCircle(at, y + 1.4, 4, colorWithAlpha(art.glow, 0.3));
    for (const dx of profile || art.shape === "band" ? [0] : [-3.4, 0, 3.4]) fillPolygon(art.c2, at + dx, y - 1 - (dx ? 0 : 0.8), at + dx + 1.4, y + 1.5, at + dx, y + 3.4, at + dx - 1.4, y + 1.5);
  }
}

// ------------------------------------------------------------------ Hands, feet, belt, neck, cloak

function drawGearCuff(art, plan, x0, y0, x1, y1) {
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  const [ax, ay] = at(art.shape === "gauntlets" || art.bare ? 0.56 : 0.76);
  const [bx, by] = at(0.96);
  strokeLine(ax, ay, bx, by, art.c1, plan.armW + 1.2);
  strokeLine(ax - 0.4, ay, bx - 0.4, by, shade(art.c1, 0.3), 0.9);
  const [cx, cy] = at(0.62);
  if (art.shape !== "gloves") strokeLine(cx - plan.armW * 0.7, cy, cx + plan.armW * 0.7, cy, art.c2, 1);
  if (art.glow) fillCircle((ax + bx) / 2, (ay + by) / 2, 1, art.glow);
}

function drawGearBoot(art, left, fy, fw, profile, outward) {
  const mid = left + fw / 2 - (profile ? fw * 0.14 : outward);
  ctx.fillStyle = art.c1;
  ctx.fillRect(mid - fw * 0.36, fy - 7.4, fw * 0.72, 5);
  ctx.fillStyle = shade(art.c1, 0.25);
  ctx.fillRect(mid - fw * 0.36, fy - 7.4, fw * 0.2, 5);
  ctx.fillStyle = shade(art.c1, -0.45);
  ctx.fillRect(left, fy - 0.8, fw, 0.8);
  if (art.trim === "fur") fillEllipse(mid, fy - 7.4, fw * 0.5, 1.6, art.c2);
  else {
    ctx.fillStyle = art.c2;
    ctx.fillRect(mid - fw * 0.42, fy - 8, fw * 0.84, 1.3);
  }
  if (art.trim === "wings") {
    const side = profile ? -1 : outward < 0 ? -1 : 1;
    for (let i = 0; i < 3; i += 1) fillPolygon(i % 2 ? "#ffffff" : art.c2, mid + side * fw * 0.3, fy - 5 + i, mid + side * (fw * 0.3 + 5 - i), fy - 8 + i * 1.8, mid + side * fw * 0.3, fy - 3.6 + i * 0.6);
  } else if (art.trim === "curl") fillCircle(left + (profile || outward > 0 ? fw : 0), fy - 3.4, 1.1, art.c2);
  else if (art.trim === "spring") for (let i = 0; i < 2; i += 1) strokeLine(left + 0.6, fy - 1.4 - i * 1.2, left + fw - 0.6, fy - 2 - i * 1.2, art.c2, 0.6);
}

function drawGearBody(plan, look, g, facing, profile) {
  const { gear } = look;
  const back = facing === "up";
  const { top, bottom, sh, wa } = g;
  const waist = bottom - 4.2;
  const half = Math.max(wa, sh * 0.72) + 0.4;
  if (gear.ranged && gear.quiver && !back) strokeLine(-sh * 0.7, top + 2, sh * 0.6, waist, "#4a3020", 1.5);
  if (gear.belt) {
    const art = gear.belt;
    if (art.shape === "bandolier") {
      strokeLine(back ? -sh * 0.8 : sh * 0.8, top + 2.4, back ? half * 0.8 : -half * 0.8, waist + 1, art.c1, 2.8);
      if (!back) for (let i = 1; i < 5; i += 1) {
        const x = sh * 0.8 + (-half * 0.8 - sh * 0.8) * (i / 5);
        const y = top + 2.4 + (waist - 1.4 - top) * (i / 5);
        ctx.fillStyle = ["#d8604c", "#8fdcff", "#8fd04a", "#ffd23a"][i - 1];
        ctx.fillRect(x - 0.9, y - 1.8, 1.8, 3);
      }
    }
    ctx.fillStyle = art.c1;
    ctx.fillRect(-half, waist, half * 2, 2.8);
    ctx.fillStyle = shade(art.c1, 0.28);
    ctx.fillRect(-half, waist, half * 2, 0.7);
    if (!back) {
      const x = profile ? half * 0.5 : 0;
      ctx.fillStyle = art.c2;
      ctx.fillRect(x - 2.4, waist - 0.8, 4.8, 4.4);
      fillCircle(x, waist + 1.4, 1.3, art.gem || shade(art.c1, -0.3));
    }
  }
  if (gear.neck && !back) {
    const art = gear.neck;
    const cx = profile ? sh * 0.4 : 0;
    if (art.shape === "brooch") {
      fillCircle(cx + (profile ? 0 : -sh * 0.45), top + 4, 1.9, art.c1);
      fillCircle(cx + (profile ? 0 : -sh * 0.45), top + 4, 1.1, art.c2);
    } else {
      if (art.glow) fillCircle(cx, top + 7, 4.4, colorWithAlpha(art.glow, 0.3));
      strokeLine(cx - (profile ? 0.8 : sh * 0.4), top + 1, cx, top + 6, art.c1, 0.8);
      strokeLine(cx + (profile ? 0.8 : sh * 0.4), top + 1, cx, top + 6, art.c1, 0.8);
      if (art.shape === "beads") for (const [bx, by] of [[-0.3, 3.2], [-0.16, 5], [0, 6.4], [0.16, 5], [0.3, 3.2]]) fillCircle(cx + bx * (profile ? 3 : sh), top + by, 1.2, art.c2);
      else {
        fillCircle(cx, top + 7.2, 2, art.c1);
        fillCircle(cx, top + 7.2, 1.2, art.c2);
      }
    }
  }
  if (gear.trinket && !back) {
    const art = gear.trinket;
    const x = profile ? -half * 0.4 : half * 0.7;
    if (art.shape === "wand") {
      strokeLine(x - 1, waist + 5, x + 1.6, waist - 4, art.c1, 1.3);
      fillCircle(x + 1.8, waist - 4.6, 1.3, art.c2);
    } else if (art.shape === "lantern") {
      fillCircle(x, waist + 5, 5, colorWithAlpha(art.glow, 0.28));
      ctx.fillStyle = art.c1;
      ctx.fillRect(x - 1.8, waist + 2.6, 3.6, 5);
      ctx.fillStyle = art.c2;
      ctx.fillRect(x - 1, waist + 3.6, 2, 3);
    }
  }
  if (gear.trinket?.shape === "globe") {
    const bob = prefersReducedMotion ? 0 : Math.sin(performance.now() / 600) * 2;
    fillCircle(-sh - 8, top - 6 + bob, 8, colorWithAlpha("#ffe48a", 0.25));
    fillCircle(-sh - 8, top - 6 + bob, 3.2, gear.trinket.c1);
    fillCircle(-sh - 9, top - 7 + bob, 1.1, "#ffffff");
  }
}

function cloakTrim(art, left, right, y, s = 1) {
  const w = right - left;
  const steps = 5;
  for (let i = 0; i < steps; i += 1) {
    const x = left + (w * (i + 0.5)) / steps;
    if (art.trim === "flames") fillPolygon(i % 2 ? art.c2 : "#ff6a2a", x - 1.6 * s, y, x, y - 5.4 * s, x + 1.6 * s, y);
    else if (art.trim === "leaves") fillEllipse(x, y - 2 * s, 1.7 * s, 0.9 * s, i % 2 ? art.c2 : shade(art.c2, -0.25), i % 2 ? 0.6 : -0.6);
    else if (art.trim === "stars") fillCircle(x, y - (i % 2 ? 6 : 2.6) * s, 0.8 * s, art.c2);
    else if (art.trim === "runes") strokeLine(x - 0.9 * s, y - 1.2 * s, x + 0.5 * s, y - 3.6 * s, art.c2, 0.9 * s);
  }
  if (art.trim !== "flames" && art.trim !== "leaves") strokeLine(left, y, right, y, art.c2, 0.9 * s);
}

function drawGearCloakBack(art, g, top, reach, spread) {
  cloakTrim(art, -g.sh - 0.6 - spread, g.sh + 0.6 + spread, reach);
  if (art.trim === "stars") for (const [x, y] of [[-0.5, 0.3], [0.3, 0.2], [0, 0.5], [0.6, 0.6], [-0.4, 0.7]]) fillCircle(x * g.sh, top + (reach - top) * y, 0.6, "#e8d8ff");
  if (art.trim === "fur") for (const x of [-1, -0.6, -0.2, 0.2, 0.6, 1]) fillCircle(g.sh * x * 0.92, top + 2 + Math.abs(x), 2.4, x < 0 ? art.c2 : shade(art.c2, -0.1));
}

function drawGearCloakFront(art, g, top, reach, profile) {
  if (art.trim === "fur") {
    for (const x of profile ? [-0.8, -0.2, 0.4] : [-1, -0.66, -0.33, 0.33, 0.66, 1]) fillCircle(g.sh * x, top + 1.8 + Math.abs(x) * 1.6, 2.3, x < 0 ? art.c2 : shade(art.c2, -0.1));
    return;
  }
  if (profile) cloakTrim(art, -g.sh - 6, -2, reach, 0.8);
  else {
    // The cloak's own edge shows down each side.
    for (const side of [-1, 1]) {
      strokeLine(side * (g.sh + 0.6), top + 6, side * (g.sh + 1.6), reach, art.c1, 2);
      strokeLine(side * (g.sh + 1.4), top + 6, side * (g.sh + 2.4), reach, art.c2, 0.6);
    }
  }
}

// The bow, the quiver and the pack ride behind the shoulders.
function drawGearOnBack(plan, look, g, view) {
  const { gear } = look;
  const { top, bottom, sh } = g;
  const h = bottom - top;
  if (view === "side") {
    if (gear.pack) {
      const w = 8;
      const x = -sh - w + 2;
      ctx.fillStyle = shade(gear.pack.c1, -0.15);
      ctx.fillRect(x, top + 3, w, h * 0.72);
      ctx.fillStyle = gear.pack.c1;
      ctx.fillRect(x, top + 3, w, h * 0.3);
      ctx.fillStyle = gear.pack.c2;
      ctx.fillRect(x + 1, top + 3 + h * 0.3, w - 2, 1);
    }
  } else if (gear.pack) {
    const w = sh * (view === "up" ? 1.3 : 2.1);
    const y = top + (view === "up" ? 4 : 3);
    const tall = h * (gear.pack.shape === "sack" ? 0.8 : 0.74);
    if (gear.pack.glow && view === "up") fillEllipse(0, y + tall / 2, w * 0.7, tall * 0.7, colorWithAlpha(gear.pack.glow, 0.25));
    if (gear.pack.shape === "sack") fillEllipse(0, y + tall * 0.55, w / 2, tall / 2, gear.pack.c1);
    else {
      ctx.fillStyle = gear.pack.c1;
      ctx.fillRect(-w / 2, y, w, tall);
    }
    if (view === "up") {
      ctx.fillStyle = shade(gear.pack.c1, 0.16);
      ctx.fillRect(-w / 2 + (gear.pack.shape === "sack" ? 2 : 0), y, w - (gear.pack.shape === "sack" ? 4 : 0), tall * 0.36);
      ctx.fillStyle = gear.pack.c2;
      ctx.fillRect(-w * 0.28, y + tall * 0.3, 1.3, 4);
      ctx.fillRect(w * 0.28 - 1.3, y + tall * 0.3, 1.3, 4);
      if (gear.pack.shape === "pack") fillEllipse(0, y - 0.6, w * 0.46, 1.9, "#8f8468");
    }
  }
  if (!gear.ranged) return;
  const back = view === "up";
  if (gear.quiver) {
    ctx.save();
    ctx.translate(back ? sh * 0.5 : view === "side" ? -sh - 1 : -sh * 0.72, top + (back ? 6 : 3));
    ctx.rotate(back ? 0.35 : -0.35);
    ctx.fillStyle = "#4a3020";
    ctx.fillRect(-2, -3, 4, back ? 13 : 6);
    for (const x of [-1.3, 0, 1.3]) {
      strokeLine(x, -3, x, -7, "#c9b27a", 0.7);
      fillPolygon(gear.quiver.c2, x - 1, -9, x + 1, -9, x + 0.6, -5.6, x - 0.6, -5.6);
    }
    ctx.restore();
  }
  ctx.save();
  ctx.translate(back ? 0 : view === "side" ? -sh * 0.9 : sh * 0.2, top + h * 0.42);
  ctx.rotate(back ? -0.7 : 0.7);
  if (["crossbow", "handaxe", "dagger", "hammer"].includes(gear.ranged.shape)) ctx.scale(0.8, 0.8);
  drawGearWeapon(gear.ranged);
  ctx.restore();
}

// ------------------------------------------------------------------ Dressing the hero

const gearArtCache = new Map();

// Rusty things are browner, and fine ones have gilt on them.
function artOf(item) {
  const art = item && GEAR_ART[item.id];
  if (!art) return null;
  const grade = /^(Rusty|Worn|Cracked|Fine|Masterwork) /.exec(item.name || "")?.[1];
  if (!grade) return art;
  const key = `${item.id}:${grade}`;
  if (!gearArtCache.has(key)) {
    const poor = ["Rusty", "Worn", "Cracked"].includes(grade);
    const rust = (color) => (color ? shade(mixColors(color, "#7a4a28", 0.42), -0.12) : color);
    gearArtCache.set(key, poor ? { ...art, c1: rust(art.c1), pauldron: rust(art.pauldron), sleeve: art.sleeve && shade(art.sleeve, -0.15) } : { ...art, c1: shade(art.c1, 0.14), c2: "#e8c060", gem: grade === "Masterwork" ? "#7fd0e6" : art.gem });
  }
  return gearArtCache.get(key);
}

function mixColors(a, b, t) {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

const HAT_CLIPS = { helm: "helm", greathelm: "greathelm", widehat: "widehat" };

function dressInGear(look, equipped = getEquippedItem) {
  const hide = player.gear?.hide || {};
  const art = (slot) => (hide[slot] ? null : artOf(equipped(slot)));
  const armor = equipped("armor");
  const off = equipped("shield");
  const main = equipped("weapon");
  const bow = equipped("ranged");
  const gear = { head: art("head"), neck: art("neck"), cloak: art("cloak"), armor: art("armor"), hands: art("hands"), belt: art("belt"), feet: art("feet"), trinket: art("trinket"), pack: art("pack"), ranged: art("ranged"), ring: art("ring1") || art("ring2") };
  if (gear.ranged && bow?.ammo) gear.quiver = GEAR_ART[ammoFor(bow)?.id] || null;
  look.gear = gear;
  look.armorType = hide.armor ? null : armor?.armorType || null;
  look.shield = off?.type === "shield" ? { id: off.id, art: artOf(off) } : null;
  look.offhand = off?.type === "weapon" ? artOf(off) || GEAR_ART.shortsword : null;
  look.weapon = main ? artOf(main) || GEAR_ART.longsword : "none";
  if (gear.head) look.headwear = HAT_CLIPS[gear.head.shape] || "none";
  if (gear.cloak) {
    look.cloak = "long";
    look.cape = gear.cloak.c1;
  }
  return look;
}

// ------------------------------------------------------------------ Light and sparks around the hero

const GEAR_SPARKS = {
  fire: { colors: ["#ff7a2f", "#ffd08a", "#ff4a1a"], vy: -34, every: 70 },
  cold: { colors: ["#c8f0ff", "#8fdcff", "#ffffff"], vy: 14, every: 110 },
  radiant: { colors: ["#ffe48a", "#fff8d0"], vy: -12, every: 130 },
  lightning: { colors: ["#cfe0ff", "#9fb8ff", "#ffffff"], vy: 0, every: 120, dart: 60 },
  poison: { colors: ["#8fd04a", "#5a9a2a"], vy: 22, every: 170 },
  force: { colors: ["#d79aff", "#f0d8ff"], vy: -16, every: 150 },
  blood: { colors: ["#c43a4a", "#7a1f2a"], vy: 26, every: 260 },
  shadow: { colors: ["#6a4a9a", "#a86bd0"], vy: -8, every: 120 },
};
const gearSparkAt = {};

function gearAura(cam) {
  const fx = gearFx();
  const x = player.x - cam.x;
  const y = player.y - cam.y;
  if (fx.light) renderState.frameLights.push({ x, y: y - 14, r: 90 * fx.light, color: "#ffe0a0", a: 0.75 });
  const now = performance.now();
  for (const slot of ["weapon", "shield", "armor", "cloak", "head", "ranged"]) {
    const item = getEquippedItem(slot);
    const art = item && itemActive(item) && !player.gear?.hide[slot] ? GEAR_ART[item.id] : null;
    const kind = GEAR_SPARKS[art?.fx];
    if (!kind) continue;
    if (slot === "weapon") renderState.frameLights.push({ x: x + 12, y: y - 16, r: 58, color: art.glow, a: 0.5 });
    if (prefersReducedMotion || now - (gearSparkAt[slot] || 0) < kind.every) continue;
    gearSparkAt[slot] = now;
    const side = player.facing === "left" || player.facing === "up" ? -1 : 1;
    const spread = slot === "weapon" ? 5 : 16;
    const px = player.x + (slot === "weapon" ? side * 14 : slot === "shield" ? -side * 13 : 0) + (Math.random() - 0.5) * spread;
    const py = player.y - (slot === "weapon" ? 6 + Math.random() * 22 : slot === "cloak" ? -6 + Math.random() * 10 : slot === "head" ? 40 : 12 + Math.random() * 14);
    addParticle({ type: "spark", color: kind.colors[Math.floor(Math.random() * kind.colors.length)], x: px, y: py, vx: (Math.random() - 0.5) * (kind.dart || 10), vy: kind.vy * (0.6 + Math.random() * 0.8) + (kind.dart ? (Math.random() - 0.5) * kind.dart : 0), gravity: 0, life: 0.55, size: 1.7 });
  }
}

{
  const base = drawPlayer;
  drawPlayer = function drawPlayerInGear(cam) {
    gearAura(cam);
    // Displacement: a second you, a little to one side.
    if (gearFx().displace && !player.gear.hide.cloak && !prefersReducedMotion && (!combatState || combatState.displacedAt !== combatState.round)) {
      ctx.save();
      ctx.globalAlpha = 0.26;
      drawHeroFigure(player.x - cam.x + Math.sin(performance.now() / 500) * 9, player.y - cam.y + 15, player.facing, 0);
      ctx.restore();
    }
    base(cam);
  };
}

// ------------------------------------------------------------------ Icons

const ICON_SIZE = 72;
const iconCache = new Map();
let grainTile = null;

function iconGrain() {
  if (grainTile) return grainTile;
  grainTile = document.createElement("canvas");
  grainTile.width = grainTile.height = 64;
  const g = grainTile.getContext("2d");
  const random = mulberry32(77);
  for (let i = 0; i < 900; i += 1) {
    g.fillStyle = random() < 0.5 ? "rgba(255,250,230,0.13)" : "rgba(10,6,2,0.15)";
    g.fillRect(random() * 64, random() * 64, 1 + random() * 2.4, 0.8);
  }
  return grainTile;
}

const ICON_PAINTERS = {
  armor(art) {
    ctx.beginPath();
    ctx.moveTo(-6, -15);
    ctx.quadraticCurveTo(0, -10, 6, -15);
    ctx.lineTo(13, -11);
    ctx.lineTo(11, 0);
    ctx.lineTo(12, 14);
    ctx.quadraticCurveTo(0, 18, -12, 14);
    ctx.lineTo(-11, 0);
    ctx.lineTo(-13, -11);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    paintArmorTexture(art, -14, -15, 14, 18, 1.5);
    ctx.restore();
    const sleeve = art.pauldron || art.sleeve;
    for (const side of [-1, 1]) {
      const color = side > 0 ? shade(sleeve, -0.15) : sleeve;
      if (!art.pauldron) strokeLine(side * 12, -9, side * 16, 0, color, 6);
      else for (const [dy, r] of [[4, 5], [0, 6.4]]) {
        fillEllipse(side * 13.4, -9 + dy, r, r * 0.76, shade(color, -0.3));
        fillEllipse(side * 13.4, -10 + dy, r, r * 0.7, color);
      }
    }
  },
  cloak(art) {
    ctx.fillStyle = art.c1;
    ctx.beginPath();
    ctx.moveTo(-6, -15);
    ctx.lineTo(6, -15);
    ctx.quadraticCurveTo(13, 0, 15, 15);
    ctx.quadraticCurveTo(0, 20, -15, 15);
    ctx.quadraticCurveTo(-13, 0, -6, -15);
    ctx.fill();
    for (const [x, c] of [[-8, 0.14], [-2, -0.2], [4, 0.1], [9, -0.25]]) fillPolygon(shade(art.c1, c), x * 0.3, -14, x * 0.3 + 1, -14, x + 2, 16.4, x - 1, 16.4);
    cloakTrim(art, -14, 14, 16, 1.4);
    if (art.trim === "fur") for (let i = -3; i <= 3; i += 1) fillCircle(i * 2.7, -14 + Math.abs(i) * 0.8, 3.1, i % 2 ? art.c2 : shade(art.c2, -0.12));
    if (art.trim === "stars") for (const [x, y] of [[-6, 2], [4, -4], [7, 6], [-2, 9], [0, -8]]) fillCircle(x, y, 0.9, "#f0e4ff");
    fillCircle(0, -13, 2, art.trim === "fur" ? "#c79a4e" : art.c2);
  },
  boots(art) {
    for (const [dx, tint] of [[-9, -0.2], [2, 0]]) {
      ctx.save();
      ctx.translate(dx, 0);
      const c = shade(art.c1, tint);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-3.4, -12);
      ctx.lineTo(4, -12);
      ctx.lineTo(4, 4);
      ctx.quadraticCurveTo(12, 5, 12, 12);
      ctx.lineTo(-4, 12);
      ctx.closePath();
      ctx.fill();
      strokeLine(-1.8, -10, -2, 9, shade(c, 0.3), 1.4);
      ctx.fillStyle = shade(art.c1, -0.5);
      ctx.fillRect(-4.4, 11.4, 16.6, 2);
      if (art.trim === "fur") for (let i = 0; i < 4; i += 1) fillCircle(-3 + i * 2.4, -12, 2.4, art.c2);
      else {
        ctx.fillStyle = art.c2;
        ctx.fillRect(-4.2, -13.4, 9, 2.8);
      }
      if (art.trim === "wings") for (let i = 0; i < 3; i += 1) fillPolygon(i % 2 ? "#ffffff" : art.c2, -2, -2 + i * 2, -11 + i * 2, -9 + i * 3, -2, 1 + i * 1.4);
      if (art.trim === "curl") {
        ctx.strokeStyle = art.c2;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(11.4, 6, 3, Math.PI * 0.6, Math.PI * 1.9);
        ctx.stroke();
      }
      if (art.trim === "spring") for (let i = 0; i < 3; i += 1) strokeLine(-3.6, 13.4 + i * 1.6, 11, 14.4 + i * 1.6, art.c2, 1);
      ctx.restore();
    }
  },
  gloves(art) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 7, 0);
      ctx.scale(side, 1);
      const c = side > 0 ? shade(art.c1, -0.16) : art.c1;
      ctx.lineCap = "round";
      for (let i = 0; i < 4; i += 1) strokeLine(-3.6 + i * 2.5, -3, -4.4 + i * 3, -12 + Math.abs(i - 1.5) * 1.4, c, 2.4);
      strokeLine(-3, 3, -7.6, -3, c, 2.8);
      ctx.fillStyle = c;
      ctx.fillRect(-4.6, -4, 9.6, 10);
      fillPolygon(art.c2, -4.8, 6, 5.2, 6, 6.4, 12, -6, 12);
      ctx.fillStyle = shade(c, 0.28);
      ctx.fillRect(-3.6, -3, 2, 8);
      if (art.shape === "gauntlets") for (let i = 0; i < 3; i += 1) strokeLine(-4.6, -3 + i * 3, 5, -3 + i * 3, shade(c, -0.35), 0.9);
      ctx.restore();
    }
  },
  bracers(art) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 7.4, side * 1.4);
      ctx.rotate(side * 0.16);
      fillPolygon(art.c1, -5, -11, 5, -11, 4, 11, -4, 11);
      fillPolygon(shade(art.c1, 0.3), -4, -10, -1.4, -10, -1, 10, -3, 10);
      ctx.fillStyle = art.c2;
      for (const y of [-10.6, 8.6]) ctx.fillRect(-5, y, 10, 2.2);
      fillPolygon(art.c2, 0, -5, 2.6, 0, 0, 5, -2.6, 0);
      ctx.restore();
    }
  },
  belt(art) {
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 8, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = shade(art.c1, 0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -1.4, 14.6, 8.4, 0, 0, TAU);
    ctx.stroke();
    if (art.rope) for (let i = 0; i < 18; i += 1) strokeLine(Math.cos((i / 18) * TAU) * 12, Math.sin((i / 18) * TAU) * 6, Math.cos((i / 18) * TAU + 0.16) * 16, Math.sin((i / 18) * TAU + 0.16) * 10, shade(art.c1, -0.3), 0.8);
    ctx.fillStyle = art.c2;
    ctx.fillRect(-5, 3.4, 10, 9.4);
    fillCircle(0, 8, 2.9, art.gem || shade(art.c1, -0.3));
    fillCircle(-0.8, 7.2, 0.9, "rgba(255,255,255,0.8)");
  },
  bandolier(art) {
    strokeLine(-13, -13, 13, 13, art.c1, 7);
    strokeLine(-14, -11, 11, 14, shade(art.c1, 0.3), 1);
    ["#d8604c", "#8fdcff", "#8fd04a", "#ffd23a"].forEach((color, i) => {
      const at = -8 + i * 5.4;
      ctx.save();
      ctx.translate(at, at);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = color;
      ctx.fillRect(-1.7, -5.4, 3.4, 8);
      ctx.fillStyle = "#c9a46a";
      ctx.fillRect(-1.1, -7.4, 2.2, 2.4);
      ctx.fillStyle = art.c2;
      ctx.fillRect(-2.3, -1, 4.6, 1.6);
      ctx.restore();
    });
  },
  amulet(art) {
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.quadraticCurveTo(-8, 0, 0, 3);
    ctx.quadraticCurveTo(8, 0, 10, -14);
    ctx.stroke();
    fillCircle(0, 8, 7, shade(art.c1, -0.25));
    fillCircle(-0.4, 7.6, 6.2, art.c1);
    fillCircle(0, 8, 4, art.c2);
    fillCircle(-1.4, 6.6, 1.3, "#ffffff");
  },
  beads(art) {
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -2, 11, 12, 0, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 7; i += 1) {
      const a = Math.PI * (0.08 + (i / 6) * 0.84);
      const r = i === 3 ? 4 : 3;
      fillCircle(Math.cos(a) * 11, -2 + Math.sin(a) * 12, r, shade(art.c2, -0.2));
      fillCircle(Math.cos(a) * 11 - 0.8, -2.8 + Math.sin(a) * 12, r * 0.45, "#ffe0a0");
    }
  },
  brooch(art) {
    fillEllipse(0, 0, 13, 10, shade(art.c1, -0.25));
    fillEllipse(-0.5, -0.6, 12, 9, art.c1);
    for (let i = 0; i < 10; i += 1) fillCircle(Math.cos((i / 10) * TAU) * 10, Math.sin((i / 10) * TAU) * 7.4, 1, "#ffffff");
    fillEllipse(0, 0, 6.4, 5, art.c2);
    fillEllipse(-2, -1.8, 2, 1.2, "#ffffff");
  },
  ring(art) {
    ctx.strokeStyle = shade(art.c1, -0.3);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 4, 9, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.strokeStyle = shade(art.c1, 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 4, 10, Math.PI * 0.9, Math.PI * 1.35);
    ctx.stroke();
    fillPolygon(shade(art.c2, -0.25), -5, -8, 0, -14, 5, -8, 0, -2);
    fillPolygon(art.c2, -5, -8, 0, -14, 0, -2);
    fillPolygon("#ffffff", -2.6, -9, -0.6, -12, -0.6, -8.6);
  },
  wand(art) {
    ctx.rotate(Math.PI / 4);
    fillPolygon(art.c1, -1.8, 17, 1.8, 17, 1, -12, -1, -12);
    strokeLine(-0.6, 15, -0.4, -11, shade(art.c1, 0.35), 0.8);
    ctx.fillStyle = "#c79a4e";
    for (const y of [4, 11]) ctx.fillRect(-2.2, y, 4.4, 1.6);
    fillCircle(0, -15, 7, colorWithAlpha(art.c2, 0.3));
    fillPolygon(art.c2, 0, -21, 3, -15, 0, -11, -3, -15);
    fillPolygon("#ffffff", -0.6, -19, 0.6, -15.4, -1.6, -15);
  },
  stone(art) {
    fillEllipse(0, 1, 13, 10, shade(art.c1, -0.25));
    fillEllipse(-1, 0, 12, 9, art.c1);
    fillEllipse(-4, -4, 4, 2, shade(art.c1, 0.4));
    for (let i = 0; i < 4; i += 1) fillEllipse(Math.cos((i / 4) * TAU + 0.78) * 3, 1 + Math.sin((i / 4) * TAU + 0.78) * 3, 2.6, 1.8, art.c2, (i / 4) * TAU + 0.78);
  },
  globe(art) {
    fillCircle(0, 0, 15, colorWithAlpha(art.c1, 0.3));
    fillCircle(0, 0, 10.6, art.c2);
    fillCircle(-0.6, -0.6, 9.2, art.c1);
    fillCircle(-3.4, -3.4, 3, "#ffffff");
    ctx.strokeStyle = shade(art.c2, -0.2);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 4, -0.4, 0, TAU);
    ctx.stroke();
  },
  lantern(art) {
    ctx.strokeStyle = art.c1;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -10, 5, Math.PI, TAU);
    ctx.stroke();
    fillPolygon(art.c1, -7, -6, 7, -6, 4, -11, -4, -11);
    ctx.fillStyle = art.c2;
    ctx.fillRect(-6, -6, 12, 15);
    fillEllipse(0, 3, 3, 5, "#ffffff");
    ctx.fillStyle = art.c1;
    for (const x of [-7, -0.6, 5.6]) ctx.fillRect(x, -6, 1.4, 15);
    ctx.fillRect(-8, 9, 16, 3.4);
  },
  pack(art) {
    ctx.strokeStyle = art.c2;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -11, 4, Math.PI, TAU);
    ctx.stroke();
    fillEllipse(0, -10, 10, 3.4, "#8f8468");
    ctx.fillStyle = art.c1;
    ctx.fillRect(-11, -9, 22, 24);
    ctx.fillStyle = shade(art.c1, 0.16);
    ctx.fillRect(-11, -9, 22, 9);
    ctx.fillStyle = shade(art.c1, -0.25);
    ctx.fillRect(-7, 5, 14, 8);
    ctx.fillStyle = art.c2;
    for (const x of [-7, 4.6]) ctx.fillRect(x, -9, 2.4, 13);
    for (const x of [-7.6, 4]) {
      ctx.fillStyle = "#e0c890";
      ctx.fillRect(x, 0.6, 3.6, 3);
    }
  },
  sack(art) {
    ctx.fillStyle = art.c1;
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.quadraticCurveTo(-17, 4, -11, 15);
    ctx.quadraticCurveTo(0, 19, 11, 15);
    ctx.quadraticCurveTo(17, 4, 4, -8);
    ctx.closePath();
    ctx.fill();
    fillPolygon(shade(art.c1, 0.25), -6, -14, -2, -11, 2, -14.6, 6, -12, 4, -8, -4, -8);
    ctx.fillStyle = "#e0b457";
    ctx.fillRect(-5, -9, 10, 2.4);
    for (const [x, y] of [[-5, 4], [4, 1], [0, 9], [7, 9], [-7, 11]]) fillCircle(x, y, 1.1, art.c2);
    fillEllipse(-6, 3, 2, 6, shade(art.c1, 0.2), 0.4);
  },
  potion(art) {
    ctx.fillStyle = "rgba(220,236,240,0.55)";
    ctx.fillRect(-3, -13, 6, 9);
    fillCircle(0, 5, 11, "rgba(220,236,240,0.5)");
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 5, 9.6, 0, TAU);
    ctx.clip();
    ctx.fillStyle = art.c1;
    ctx.fillRect(-12, 0, 24, 18);
    fillEllipse(0, 0, 10, 2, shade(art.c1, 0.35));
    for (const [x, y, r] of [[-3, 6, 1.6], [3, 9, 1.1], [1, 4, 0.8], [5, 5, 1.3]]) fillCircle(x, y, r, art.c2);
    ctx.restore();
    strokeLine(-6.4, 0, -7.4, 6, "rgba(255,255,255,0.85)", 1.6);
    ctx.fillStyle = "#a5784a";
    ctx.fillRect(-3.4, -17, 6.8, 4.6);
    ctx.fillStyle = "#c79a4e";
    ctx.fillRect(-4, -12.6, 8, 1.6);
  },
  vial(art) {
    ctx.fillStyle = "rgba(220,236,240,0.55)";
    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.lineTo(4, -12);
    ctx.lineTo(4, -5);
    ctx.lineTo(10, 13);
    ctx.lineTo(-10, 13);
    ctx.lineTo(-4, -5);
    ctx.closePath();
    ctx.fill();
    fillPolygon(art.c1, -5.6, 1, 5.6, 1, 8.8, 11.8, -8.8, 11.8);
    fillPolygon(shade(art.c1, 0.35), -5.6, 1, 5.6, 1, 6, 2.6, -6, 2.6);
    for (const [x, y] of [[-3, 7], [2, 5], [4, 9.6], [0, 9]]) fillCircle(x, y, 1.1, art.c2);
    strokeLine(-3, -4, -7.4, 9, "rgba(255,255,255,0.8)", 1.2);
    ctx.fillStyle = "#7a5a3a";
    ctx.fillRect(-4.6, -16, 9.2, 4.4);
  },
  scroll(art) {
    ctx.rotate(-0.3);
    ctx.fillStyle = art.c1;
    ctx.fillRect(-9, -11, 18, 22);
    for (let y = -6; y < 8; y += 3) strokeLine(-6, y, 5 - ((y * 3) % 4), y, "#7a6238", 0.9);
    for (const y of [-12, 12]) {
      ctx.fillStyle = shade(art.c1, -0.18);
      ctx.fillRect(-11, y - 2.4, 22, 4.8);
      ctx.fillStyle = shade(art.c1, 0.3);
      ctx.fillRect(-11, y - 2.4, 22, 1.2);
      for (const x of [-12, 12]) fillCircle(x, y, 2, art.c2);
    }
    fillCircle(4, 4, 3.8, art.c2);
    drawEmblem("flame", 4, 3.4, "#ffd08a");
  },
  ammo(art) {
    for (const [a, x] of [[0.5, -5], [0.78, 0], [1.06, 5]]) {
      ctx.save();
      ctx.translate(x * 0.5, 0);
      ctx.rotate(a);
      const len = art.bolt ? 11 : 16;
      strokeLine(0, len, 0, -len, art.bolt ? art.c2 : "#8a6238", art.bolt ? 2.2 : 1.5);
      if (art.glow) fillCircle(0, -len - 1, 5, colorWithAlpha(art.glow, 0.35));
      fillPolygon(art.c1, 0, -len - 6, -2.6, -len, 0, -len + 1.4, 2.6, -len);
      for (const s of [-1, 1]) fillPolygon(s < 0 ? art.c2 : shade(art.c2, -0.2), 0, len - 7, s * 3, len - 4, s * 3, len + 2, 0, len);
      ctx.restore();
    }
  },
};
ICON_PAINTERS.gauntlets = ICON_PAINTERS.gloves;

function paintIconShape(item, art) {
  if (!art) {
    const color = item.tint || { hide: "#a07a50", trophy: "#e4d8b8", food: "#c9824a", scrap: "#9a938a", ore: "#8f8a94", valuable: "#e0b457", relic: "#b8a888", reagent: "#7fae62", writing: "#e4d4a4" }[item.cat] || RARITY[itemRarity(item)].color;
    const fill = ctx.createLinearGradient(4, 2, 20, 22);
    fill.addColorStop(0, shade(color.length === 7 ? color : "#c9b38a", 0.4));
    fill.addColorStop(0.5, color);
    fill.addColorStop(1, shade(color.length === 7 ? color : "#c9b38a", -0.4));
    const path = new Path2D(ICON_PATHS[itemIconName(item)]);
    ctx.translate(-18, -18);
    ctx.scale(1.5, 1.5);
    ctx.fillStyle = fill;
    ctx.fill(path, "evenodd");
    ctx.save();
    ctx.clip(path, "evenodd");
    fillEllipse(8, 7, 7, 4, "rgba(255,255,255,0.16)", -0.6);
    for (let i = 0; i < 6; i += 1) strokeLine(3 + i * 4, 24, 9 + i * 4, 0, "rgba(20,10,4,0.13)", 0.7);
    ctx.restore();
    return;
  }
  if (GEAR_WEAPONS[art.shape] && item.type === "weapon") {
    ctx.rotate(art.shape === "bow" || art.shape === "longbow" ? 0.5 : Math.PI / 4);
    drawGearWeapon({ ...art, size: null });
  } else if (item.type === "shield") drawGearShield(art, 0, 0);
  else if (["helm", "greathelm", "widehat", "circlet", "band", "goggles"].includes(art.shape)) drawGearHead(art, { headY: 0, rx: 8, ry: 9 }, "down", false);
  else (ICON_PAINTERS[art.shape] || ICON_PAINTERS.stone)(art);
}

// Paints big, trims to what was painted, then outlines it and lays grain over it.
function paintItemIcon(item) {
  const art = artOf(item);
  const big = document.createElement("canvas");
  big.width = big.height = 256;
  const g = big.getContext("2d", { willReadFrequently: true });
  withContext(g, () => {
    ctx.translate(128, 128);
    ctx.scale(3, 3);
    paintIconShape(item, art);
  });
  const pixels = g.getImageData(0, 0, 256, 256).data;
  let [x0, y0, x1, y1] = [256, 256, 0, 0];
  for (let y = 0; y < 256; y += 1) for (let x = 0; x < 256; x += 1) if (pixels[(y * 256 + x) * 4 + 3] > 90) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  if (x1 <= x0) [x0, y0, x1, y1] = [64, 64, 192, 192];
  const fit = Math.min((ICON_SIZE - 10) / (x1 - x0 + 1), (ICON_SIZE - 10) / (y1 - y0 + 1));
  const layer = document.createElement("canvas");
  layer.width = layer.height = ICON_SIZE;
  const l = layer.getContext("2d");
  l.imageSmoothingQuality = "high";
  l.save();
  l.translate(ICON_SIZE / 2, ICON_SIZE / 2);
  l.scale(fit, fit);
  l.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
  l.drawImage(big, 0, 0);
  l.restore();
  const shadow = document.createElement("canvas");
  shadow.width = shadow.height = ICON_SIZE;
  const s = shadow.getContext("2d");
  s.drawImage(layer, 0, 0);
  // Glows and halos cast no outline.
  const solid = s.getImageData(0, 0, ICON_SIZE, ICON_SIZE);
  for (let i = 3; i < solid.data.length; i += 4) if (solid.data[i] < 120) solid.data[i] = 0;
  s.putImageData(solid, 0, 0);
  s.globalCompositeOperation = "source-in";
  s.fillStyle = "#120b06";
  s.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
  l.globalCompositeOperation = "source-atop";
  l.drawImage(iconGrain(), 0, 0, ICON_SIZE, ICON_SIZE);
  const light = l.createLinearGradient(0, 0, ICON_SIZE, ICON_SIZE);
  light.addColorStop(0, "rgba(255,246,214,0.26)");
  light.addColorStop(0.5, "rgba(255,246,214,0)");
  light.addColorStop(1, "rgba(8,4,14,0.3)");
  l.fillStyle = light;
  l.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
  const out = document.createElement("canvas");
  out.width = out.height = ICON_SIZE;
  const o = out.getContext("2d");
  if (art?.glow) {
    const halo = o.createRadialGradient(ICON_SIZE / 2, ICON_SIZE / 2, 4, ICON_SIZE / 2, ICON_SIZE / 2, ICON_SIZE / 2);
    halo.addColorStop(0, colorWithAlpha(art.glow, 0.55));
    halo.addColorStop(1, colorWithAlpha(art.glow, 0));
    o.fillStyle = halo;
    o.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
  }
  for (let i = 0; i < 8; i += 1) o.drawImage(shadow, Math.cos((i / 8) * TAU) * 1.7, Math.sin((i / 8) * TAU) * 1.7 + 0.5);
  o.drawImage(layer, 0, 0);
  return out.toDataURL();
}

function itemIconUrl(item) {
  const key = `${item.id}|${/^(Rusty|Worn|Cracked|Fine|Masterwork|Torn|Prime) /.exec(item.name || "")?.[1] || ""}`;
  if (!iconCache.has(key)) iconCache.set(key, paintItemIcon(item));
  return iconCache.get(key);
}

itemIconSvg = function itemIconPainted(item) {
  return `<img class="item-icon" src="${itemIconUrl(item)}" alt="" draggable="false">`;
};
