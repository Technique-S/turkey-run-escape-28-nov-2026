// Hand-drawn canvas art for the turkey, the farmer, the hazards and both stages.
(function () {
  const TR = window.TR;
  const A = TR.art = {};
  const P = TR.P;

  A.roundRect = function (c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };

  A.ellipse = function (c, x, y, rx, ry, fill, rot) {
    c.save();
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.restore();
  };

  A.star = function (c, x, y, r, points, fill) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / points;
      const rr = i % 2 ? r * 0.46 : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (!i) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };

  // Sky, hills, farmyard or kitchen wall, and the ground the turkey runs on.
  A.background = function (c, w) {
    const stage = w.stage;
    const scroll = w.scroll;
    const t = w.time;
    const C = TR.C;
    let g = c.createLinearGradient(0, 0, 0, C.GROUND);
    if (stage === 'farm') {
      g.addColorStop(0, P.skyTop); g.addColorStop(0.46, P.skyMid); g.addColorStop(1, P.skyLow);
    } else {
      g.addColorStop(0, '#5b3a44'); g.addColorStop(0.55, '#9c6555'); g.addColorStop(1, '#d6a276');
    }
    c.fillStyle = g;
    c.fillRect(0, 0, C.W, C.GROUND);

    if (stage === 'farm') {
      A.star(c, 1045, 132, 58, 12, 'rgba(255,225,140,0.30)');
      A.ellipse(c, 1045, 132, 44, 44, '#ffd98b');
      A.ellipse(c, 1045, 132, 34, 34, '#fff1bd');
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 430 - scroll * 0.08) % 1800 + 1800) % 1800 - 250;
        const cy = 96 + (i % 2) * 64;
        c.fillStyle = 'rgba(255,236,205,0.22)';
        A.ellipse(c, cx, cy, 92, 24, 'rgba(255,236,205,0.22)');
        A.ellipse(c, cx + 58, cy - 10, 60, 20, 'rgba(255,236,205,0.22)');
      }
      c.fillStyle = P.hillsFar;
      c.beginPath(); c.moveTo(0, 430);
      for (let x = 0; x <= C.W; x += 40) {
        const px = x + scroll * 0.10;
        c.lineTo(x, 400 - Math.sin(px / 190) * 42 - Math.sin(px / 73) * 12);
      }
      c.lineTo(C.W, C.GROUND); c.lineTo(0, C.GROUND); c.fill();
      c.fillStyle = P.hillsNear;
      c.beginPath(); c.moveTo(0, 470);
      for (let x = 0; x <= C.W; x += 36) {
        const px = x + scroll * 0.22;
        c.lineTo(x, 470 - Math.sin(px / 130 + 2) * 26 - Math.cos(px / 61) * 9);
      }
      c.lineTo(C.W, C.GROUND); c.lineTo(0, C.GROUND); c.fill();

      // A red barn and silo slide past slowly in the far distance.
      const bx = 780 - ((scroll * 0.32) % 1900);
      A.barn(c, bx, 425, 0.82);
      A.barn(c, bx + 1900, 425, 0.82);
      A.silo(c, bx + 200, 425, 0.8);
      A.silo(c, bx + 2100, 425, 0.8);

      // Fence posts and autumn leaves closer to the camera.
      for (let i = -1; i < 14; i++) {
        const fx = i * 116 - (scroll * 0.55 % 116);
        c.fillStyle = '#7a533c';
        c.fillRect(fx, 478, 13, 84);
        c.fillStyle = '#a87955';
        c.fillRect(fx - 2, 476, 17, 9);
        c.fillStyle = '#8e6247';
        c.fillRect(fx, 500, 116, 9);
        c.fillRect(fx, 531, 116, 9);
      }
      for (let i = 0; i < 16; i++) {
        const lx = ((i * 137 + t * 23 - scroll * 0.4) % 1400 + 1400) % 1400 - 60;
        const ly = 250 + ((i * 97 + t * 41) % 330);
        c.save(); c.translate(lx, ly); c.rotate(t * 0.7 + i);
        A.ellipse(c, 0, 0, 8, 4, i % 3 ? '#e8a13f' : '#c4553b');
        c.restore();
      }
      c.fillStyle = P.grass;
      c.fillRect(0, C.GROUND - 14, C.W, 26);
      g = c.createLinearGradient(0, C.GROUND - 8, 0, C.H);
      g.addColorStop(0, P.dirt); g.addColorStop(1, '#71472f');
      c.fillStyle = g;
      c.fillRect(0, C.GROUND, C.W, C.H - C.GROUND);
      c.strokeStyle = 'rgba(255,224,170,0.13)';
      c.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const x = i * 110 - (scroll % 110);
        c.beginPath(); c.moveTo(x, C.GROUND + 22); c.lineTo(x + 62, C.H); c.stroke();
      }
    } else {
      // Kitchen: warm tiled wall, a window onto dusk, shelves and a chequered floor.
      c.fillStyle = '#c48b70';
      c.fillRect(0, 0, C.W, 350);
      c.strokeStyle = 'rgba(255,232,200,0.32)';
      c.lineWidth = 2;
      for (let x = 0; x <= C.W; x += 80) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 350); c.stroke(); }
      for (let y = 0; y <= 350; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(C.W, y); c.stroke(); }
      // Window with the same sunset outside.
      A.roundRect(c, 860, 70, 300, 205, 14);
      c.fillStyle = '#f7d79b'; c.fill();
      c.save(); c.clip();
      const sg = c.createLinearGradient(0, 70, 0, 275);
      sg.addColorStop(0, '#4e3049'); sg.addColorStop(0.6, '#e88452'); sg.addColorStop(1, '#ffca80');
      c.fillStyle = sg; c.fillRect(860, 70, 300, 205);
      A.ellipse(c, 1080, 162, 27, 27, '#ffe0a0');
      c.fillStyle = '#55424e';
      c.beginPath(); c.moveTo(860, 245); c.lineTo(940, 190); c.lineTo(1010, 245); c.lineTo(1090, 195); c.lineTo(1160, 246); c.lineTo(1160, 275); c.lineTo(860, 275); c.fill();
      c.restore();
      c.strokeStyle = '#f3dfbb'; c.lineWidth = 12; c.strokeRect(860, 70, 300, 205);
      c.beginPath(); c.moveTo(1010, 70); c.lineTo(1010, 275); c.moveTo(860, 175); c.lineTo(1160, 175); c.stroke();
      // Shelf with jars and a hanging pan.
      c.fillStyle = '#7d4b38'; c.fillRect(80, 176, 390, 16);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = ['#d8b45f', '#a9c5a0', '#d98b6a', '#e8d19b', '#b68cb0'][i];
        A.roundRect(c, 105 + i * 72, 128 + (i % 2) * 6, 44, 48, 6); c.fill();
        c.fillStyle = '#f6e7c9'; c.fillRect(105 + i * 72, 122 + (i % 2) * 6, 44, 8);
      }
      c.strokeStyle = '#5a4035'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(585, 20); c.lineTo(585, 110); c.stroke();
      A.ellipse(c, 585, 138, 42, 30, '#4b4348');
      A.ellipse(c, 585, 134, 32, 21, '#6a5d60');
      c.fillStyle = '#7d4b38'; c.fillRect(560, 96, 50, 13);
      c.fillStyle = '#f1d9b4'; c.fillRect(0, 337, C.W, 26);
      c.fillStyle = '#a76a51'; c.fillRect(0, 363, C.W, 8);
      g = c.createLinearGradient(0, 371, 0, C.H);
      g.addColorStop(0, '#e8d3b3'); g.addColorStop(1, '#c69d7f');
      c.fillStyle = g; c.fillRect(0, 371, C.W, C.H - 371);
      const tile = 72;
      for (let row = 0; row < 6; row++) {
        for (let col = -1; col < 20; col++) {
          if ((row + col) % 2) continue;
          const x = col * tile - (scroll % tile);
          const y = 371 + row * tile;
          c.fillStyle = 'rgba(168,95,72,0.45)';
          c.fillRect(x, y, tile, tile);
        }
      }
    }
  };

  A.barn = function (c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = P.barn; c.fillRect(0, 0, 210, 145);
    c.beginPath(); c.moveTo(-12, 0); c.lineTo(105, -72); c.lineTo(222, 0); c.closePath();
    c.fillStyle = '#8d2f2c'; c.fill();
    c.fillStyle = P.cream;
    c.fillRect(85, 52, 62, 93);
    c.strokeStyle = P.cream; c.lineWidth = 7;
    c.beginPath(); c.moveTo(85, 52); c.lineTo(147, 145); c.moveTo(147, 52); c.lineTo(85, 145); c.stroke();
    c.strokeStyle = '#f3d5a5'; c.lineWidth = 5;
    c.strokeRect(20, 32, 42, 38); c.strokeRect(168, 32, 34, 38);
    c.fillStyle = '#f3d5a5'; c.fillRect(100, -34, 12, 30);
    c.restore();
  };

  A.silo = function (c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#d8c9b4'; c.fillRect(0, 20, 66, 125);
    c.fillStyle = '#8b6252';
    c.beginPath(); c.ellipse(33, 20, 33, 16, 0, Math.PI, 0); c.fill();
    c.strokeStyle = '#a58f79'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 50 + i * 25); c.lineTo(66, 50 + i * 25); c.stroke(); }
    c.restore();
  };

  // The hero: a round wild turkey with a fan tail, red wattle, scarf and running legs.
  A.turkey = function (c, x, y, s, t, opts) {
    const o = opts || {};
    const duck = o.duck ? 0.72 : 1;
    const run = Math.sin(t * 13);
    c.save(); c.translate(x, y); c.scale(s, s);
    A.ellipse(c, 0, 4, 52, 11, 'rgba(40,25,20,0.28)');
    c.translate(0, -6); c.scale(1, duck);
    // Tail fan behind the body.
    const feathers = ['#8e3b30', '#c65b32', '#e3943c', '#d8b450', '#a85438', '#7e4536'];
    for (let i = 0; i < 6; i++) {
      const a = -2.55 + i * 0.50;
      const fx = Math.cos(a) * 44, fy = Math.sin(a) * 47 - 34;
      c.save(); c.translate(fx, fy); c.rotate(a + Math.PI / 2);
      A.ellipse(c, 0, 0, 14, 42, feathers[i]);
      A.ellipse(c, 0, -8, 8, 14, '#f2d9a0');
      A.ellipse(c, 0, -8, 4, 8, '#5a3029');
      c.restore();
    }
    // Legs.
    c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#e39b45';
    for (let i = 0; i < 2; i++) {
      const swing = run * (i ? -1 : 1) * 16;
      c.beginPath(); c.moveTo(-8 + i * 19, -36);
      c.lineTo(-8 + i * 19 + swing, -13);
      c.lineTo(-4 + i * 19 + swing + 10, -2 + Math.max(0, -run) * (i ? 7 : 0));
      c.stroke();
    }
    // Body.
    const bg = c.createLinearGradient(0, -90, 0, -20);
    bg.addColorStop(0, '#9c6142'); bg.addColorStop(1, '#633a2c');
    A.ellipse(c, 0, -57, 41, 40, bg, -0.15);
    c.save(); c.translate(-14, -56); c.rotate(-0.55 + (o.wing ? 0.5 : 0));
    A.ellipse(c, 0, 0, 24, 15, '#7c4832');
    c.strokeStyle = '#a46b45'; c.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-16, i * 6); c.lineTo(15, i * 6); c.stroke(); }
    c.restore();
    // Neck and head: one continuous blue neck joining the head to the body.
    c.strokeStyle = '#5a7f9c'; c.lineWidth = 22; c.lineCap = 'round';
    c.beginPath(); c.moveTo(16, -73); c.quadraticCurveTo(28, -90, 33, -98); c.stroke();
    c.strokeStyle = '#66899f'; c.lineWidth = 16;
    c.beginPath(); c.moveTo(18, -76); c.quadraticCurveTo(29, -92, 33, -99); c.stroke();
    A.ellipse(c, 34, -104, 21, 20, '#66899f');
    A.ellipse(c, 25, -112, 8, 7, '#54788f');
    // Beak and wattle.
    c.fillStyle = '#f6bd4e';
    c.beginPath(); c.moveTo(47, -105); c.lineTo(73, -98); c.lineTo(47, -92); c.closePath(); c.fill();
    c.fillStyle = '#d2413d';
    c.beginPath(); c.moveTo(42, -90); c.quadraticCurveTo(54, -79, 45, -73); c.quadraticCurveTo(37, -79, 42, -90); c.fill();
    A.ellipse(c, 40, -108, 5, 5.6, '#fff8e7');
    A.ellipse(c, 41, -108, 2.5, 3.1, '#24191c');
    c.strokeStyle = '#42252a'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(25, -119); c.lineTo(37, -116); c.stroke();
    // Little red neck scarf: the escape uniform.
    c.fillStyle = '#d9413d';
    c.beginPath(); c.moveTo(17, -82); c.lineTo(35, -89); c.lineTo(31, -76); c.lineTo(22, -72); c.closePath(); c.fill();
    c.fillStyle = '#b52f30';
    c.beginPath(); c.moveTo(26, -77); c.lineTo(17, -55); c.lineTo(32, -69); c.closePath(); c.fill();
    c.restore();
  };

  // The pursuer: plaid shirt, denim overalls, straw hat, pitchfork and a scowl.
  A.farmer = function (c, x, y, s, t, angry) {
    c.save(); c.translate(x, y); c.scale(s, s);
    A.ellipse(c, 0, 3, 58, 12, 'rgba(40,25,20,0.32)');
    const stride = Math.sin(t * 10) * 11;
    c.strokeStyle = '#3b4657'; c.lineWidth = 15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-12, -68); c.lineTo(-12 + stride, -20); c.lineTo(-8 + stride + 12, -5); c.stroke();
    c.beginPath(); c.moveTo(14, -68); c.lineTo(14 - stride, -20); c.lineTo(18 - stride + 12, -5); c.stroke();
    c.fillStyle = '#4a3328';
    A.roundRect(c, -25 + stride, -14, 30, 14, 5); c.fill();
    A.roundRect(c, 2 - stride, -14, 30, 14, 5); c.fill();
    // Plaid torso and denim bib.
    c.fillStyle = '#b24f45';
    A.roundRect(c, -34, -150, 68, 86, 16); c.fill();
    c.strokeStyle = 'rgba(255,218,180,0.42)'; c.lineWidth = 4;
    for (let i = -1; i < 2; i++) {
      c.beginPath(); c.moveTo(-33, -142 + i * 22); c.lineTo(33, -142 + i * 22); c.stroke();
      c.beginPath(); c.moveTo(-20 + i * 20, -150); c.lineTo(-20 + i * 20, -64); c.stroke();
    }
    c.fillStyle = '#456485';
    A.roundRect(c, -24, -128, 48, 62, 8); c.fill();
    c.fillRect(-29, -126, 58, 13);
    c.fillStyle = '#e8c25d'; c.fillRect(-4, -128, 8, 10);
    // Pitchfork arm.
    c.strokeStyle = '#b24f45'; c.lineWidth = 13;
    c.beginPath(); c.moveTo(25, -135); c.lineTo(52 + stride * 0.3, -112); c.stroke();
    c.strokeStyle = '#e0b383'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(52 + stride * 0.3, -112); c.lineTo(60 + stride * 0.3, -96); c.stroke();
    c.strokeStyle = '#8c9498'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(58 + stride * 0.3, -100); c.lineTo(69 + stride * 0.3, -40); c.stroke();
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.moveTo(69 + stride * 0.3 + i * 8, -46); c.lineTo(69 + stride * 0.3 + i * 9, -22); c.stroke();
    }
    // Head, ears, scowl and straw hat.
    c.fillStyle = '#e0ad82';
    A.ellipse(c, 0, -171, 24, 26, '#e0ad82');
    A.ellipse(c, -23, -171, 5, 8, '#d49c72'); A.ellipse(c, 23, -171, 5, 8, '#d49c72');
    c.fillStyle = '#f0c093';
    A.ellipse(c, 5, -162, 15, 9, '#e8b68a');
    c.strokeStyle = '#55382f'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-15, -179); c.lineTo(-3, -175); c.moveTo(6, -175); c.lineTo(17, -179); c.stroke();
    A.ellipse(c, -7, -168, 3, 3, '#302126'); A.ellipse(c, 11, -168, 3, 3, '#302126');
    if (angry) {
      c.strokeStyle = '#8d2f2c'; c.lineWidth = 2;
      c.beginPath(); c.arc(6, -153, 6, 0.15, Math.PI - 0.15); c.stroke();
    }
    c.fillStyle = '#d9a94e';
    c.beginPath(); c.ellipse(0, -192, 41, 9, 0, 0, Math.PI * 2); c.fill();
    A.roundRect(c, -24, -219, 48, 29, 9); c.fill();
    c.fillStyle = '#8b5d38'; c.fillRect(-24, -199, 48, 6);
    c.restore();
  };

  A.oven = function (c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    A.ellipse(c, 0, 2, 56, 10, 'rgba(45,25,20,0.3)');
    c.fillStyle = '#53565c';
    A.roundRect(c, -50, -118, 100, 118, 9); c.fill();
    c.fillStyle = '#888d92';
    A.roundRect(c, -45, -114, 90, 16, 5); c.fill();
    for (let i = 0; i < 4; i++) A.ellipse(c, -30 + i * 20, -106, 5, 5, '#d7d5cb');
    c.fillStyle = '#efb27a'; c.fillRect(-36, -96, 72, 6);
    const glow = c.createRadialGradient(0, -50, 5, 0, -50, 54);
    glow.addColorStop(0, '#ffdc81'); glow.addColorStop(0.55, '#f4772f'); glow.addColorStop(1, '#8d2d1c');
    A.roundRect(c, -40, -86, 80, 73, 7);
    c.fillStyle = glow; c.fill();
    c.strokeStyle = '#d9d5c8'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#3a2b27'; c.fillRect(-30, -22, 60, 6);
    c.strokeStyle = '#d3d1c6'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-35, -83); c.lineTo(35, -83); c.stroke();
    const flick = 10 + Math.sin(t * 12) * 4;
    c.fillStyle = 'rgba(255,229,143,0.65)';
    c.beginPath(); c.moveTo(-18, -24); c.lineTo(-8, -24 - flick); c.lineTo(2, -24); c.lineTo(13, -24 - flick * 0.8); c.lineTo(22, -24); c.closePath(); c.fill();
    c.fillStyle = '#3d4045'; c.fillRect(-42, 0, 14, 5); c.fillRect(28, 0, 14, 5);
    c.restore();
  };

  A.knife = function (c, x, y, angle, s) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(s, s);
    c.shadowColor = 'rgba(30,20,25,0.35)'; c.shadowBlur = 9; c.shadowOffsetY = 5;
    c.fillStyle = '#5b3530';
    A.roundRect(c, -6, 42, 12, 44, 5); c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = '#d5b25e'; c.fillRect(-8, 36, 16, 8);
    const blade = c.createLinearGradient(-24, 0, 24, 0);
    blade.addColorStop(0, '#9ba6ad'); blade.addColorStop(0.45, '#f4f9fb'); blade.addColorStop(1, '#a9b4bb');
    c.fillStyle = blade;
    c.beginPath(); c.moveTo(-23, 38); c.lineTo(-17, -44); c.quadraticCurveTo(0, -72, 17, -44); c.lineTo(23, 38); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-5, 32); c.lineTo(-3, -42); c.stroke();
    c.restore();
  };

  A.corn = function (c, x, y, s, spin) {
    c.save(); c.translate(x, y); c.rotate(spin || 0); c.scale(s, s);
    c.fillStyle = '#d99a35';
    c.beginPath(); c.ellipse(0, 0, 11, 19, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffd55e';
    for (let row = -1; row <= 1; row++) for (let col = -1; col <= 1; col++) {
      A.ellipse(c, col * 6 + (row % 2 ? 3 : 0), row * 9, 3.1, 4, '#ffd55e');
    }
    c.fillStyle = '#6a8b4b';
    c.beginPath(); c.moveTo(-5, -17); c.quadraticCurveTo(-12, -27, -15, -24); c.quadraticCurveTo(-7, -22, -2, -16); c.fill();
    c.restore();
  };

  A.hay = function (c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    A.ellipse(c, 0, 2, 45, 9, 'rgba(40,25,20,0.25)');
    A.roundRect(c, -42, -52, 84, 52, 12); c.fillStyle = '#d5a64f'; c.fill();
    c.strokeStyle = '#a77837'; c.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-38, -44 + i * 9); c.lineTo(38, -44 + i * 9); c.stroke(); }
    c.strokeStyle = '#8c5e33'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-24, -51); c.lineTo(-24, 0); c.moveTo(24, -51); c.lineTo(24, 0); c.stroke();
    c.restore();
  };

  A.pumpkin = function (c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    A.ellipse(c, -8, 0, 10, 15, '#d97632'); A.ellipse(c, 8, 0, 10, 15, '#e88b3d');
    A.ellipse(c, 0, 0, 13, 16, '#ea8236');
    c.strokeStyle = '#b45d2a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(-5, 0, 0, 15); c.stroke();
    c.fillStyle = '#5f7a43'; c.fillRect(-2, -23, 4, 9);
    c.restore();
  };

  // Raycast-style physical key cap. A gradient body, a hairline top highlight and
  // stacked shadow layers make the control legible in a STILL screenshot, where a
  // plain text hint reads as instruction rather than as part of the game.
  A.keycap = function (c, x, y, w, h, label) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 2.5; c.shadowOffsetY = 1.5;
    const body = c.createLinearGradient(0, y, 0, y + h);
    body.addColorStop(0, '#121212'); body.addColorStop(1, '#0d0d0d');
    A.roundRect(c, x, y, w, h, 5);
    c.fillStyle = body; c.fill();
    c.restore();
    A.roundRect(c, x + 0.5, y + 0.5, w - 1, h - 1, 5);
    c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,0.16)'; c.stroke();
    A.roundRect(c, x + 1.5, y + 1.5, w - 3, h - 3, 4);
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(x + 6, y + 2, w - 12, 1);
    c.fillStyle = '#f4f1ea';
    c.font = '600 12px "Inter", "Trebuchet MS", system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, x + w / 2, y + h / 2 + 1);
    c.restore();
  };

  A.button = function (c, b, label) {
    c.save();
    const hover = TR.input.mouse.x >= b.x && TR.input.mouse.x <= b.x + b.w &&
      TR.input.mouse.y >= b.y && TR.input.mouse.y <= b.y + b.h;
    c.shadowColor = 'rgba(20,10,15,0.4)'; c.shadowBlur = 12; c.shadowOffsetY = 6;
    A.roundRect(c, b.x, b.y, b.w, b.h, 14);
    c.fillStyle = hover ? '#ffdb79' : '#f4bf55'; c.fill();
    c.shadowColor = 'transparent';
    c.lineWidth = 4; c.strokeStyle = '#7b3f2c'; c.stroke();
    c.fillStyle = '#5b2b24'; c.font = 'bold 28px ' + TR.C.HUD_FONT;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    c.restore();
  };
})();
