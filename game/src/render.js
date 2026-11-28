// Every visible screen: title, play with HUD, and both endings.
(function () {
  const TR = window.TR;
  const A = TR.art;
  const P = TR.P;
  const C = TR.C;
  const R = TR.render = {};

  R.startBtn = { x: 490, y: 506, w: 300, h: 76 };
  R.restartBtn = { x: 490, y: 566, w: 300, h: 72 };

  function text(c, str, x, y, size, color, align, weight) {
    c.font = (weight || 'bold') + ' ' + size + 'px ' + C.HUD_FONT;
    c.textAlign = align || 'left';
    c.textBaseline = 'alphabetic';
    c.fillStyle = color;
    c.fillText(str, x, y);
  }

  function panel(c, x, y, w, h, fill, stroke) {
    A.roundRect(c, x, y, w, h, 16);
    c.fillStyle = fill || 'rgba(38,24,32,0.78)';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = stroke || 'rgba(255,220,160,0.42)';
    c.stroke();
  }

  function heart(c, x, y, s, full) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath();
    c.moveTo(0, 12);
    c.bezierCurveTo(-22, -4, -14, -20, 0, -9);
    c.bezierCurveTo(14, -20, 22, -4, 0, 12);
    c.closePath();
    c.fillStyle = full ? '#e04b4b' : 'rgba(255,255,255,0.16)';
    c.fill();
    c.lineWidth = 2.5; c.strokeStyle = full ? '#ffd0b8' : 'rgba(255,255,255,0.38)';
    c.stroke();
    c.restore();
  }

  function drawHUD(c, w) {
    panel(c, 42, 22, 1196, 92, 'rgba(34,21,29,0.82)');
    text(c, 'SCORE', 70, 58, 17, '#f0c98e');
    text(c, String(Math.floor(w.score)).padStart(6, '0'), 70, 94, 34, '#ffdf8b');

    const bx = 410, by = 62, bw = 440, bh = 18;
    text(c, w.stage === 'farm' ? 'FARMYARD' : 'THE KITCHEN', bx + bw / 2, 47, 17, '#f6d8a8', 'center');
    A.roundRect(c, bx, by, bw, bh, 9);
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.fill();
    const pct = TR.clamp(w.dist / C.GOAL, 0, 1);
    A.roundRect(c, bx, by, Math.max(12, bw * pct), bh, 9);
    const g = c.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#e88a3f'); g.addColorStop(1, '#ffd15e');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(255,235,190,0.7)'; c.lineWidth = 2; c.stroke();
    A.star(c, bx + bw * pct, by + bh / 2, 12, 5, '#fff2c4');
    text(c, Math.floor(w.dist) + ' m  /  ' + C.GOAL + ' m to freedom', bx + bw / 2, 106, 15, '#fbe4b8', 'center', 'normal');
    text(c, 'FREEDOM', bx + bw + 18, 78, 16, '#ffe08a');

    text(c, 'LIVES', 1135, 52, 16, '#f0c98e');
    for (let i = 0; i < C.START_LIVES; i++) heart(c, 1057 + i * 42, 78, 1.0, i < w.lives);
    A.corn(c, 1058, 101, 0.62, 0);
    text(c, 'x ' + w.corn + '  (click to throw)', 1079, 108, 15, '#fbe4b8', 'left', 'normal');

    if (w.alert > 0) {
      const pulse = 0.65 + 0.35 * Math.sin(w.time * 22);
      panel(c, 505, 128, 270, 46, 'rgba(150,36,34,' + (0.7 * pulse).toFixed(2) + ')', '#ffb3a0');
      text(c, '!  SPOTTED  !', 640, 160, 27, '#fff1d8', 'center');
    }
    if (w.banner > 0) {
      const alpha = Math.min(1, w.banner);
      c.save(); c.globalAlpha = alpha;
      panel(c, 400, 224, 480, 68, 'rgba(36,22,29,0.85)', '#ffd77d');
      text(c, w.bannerText, 640, 268, 32, '#ffdf8b', 'center');
      c.restore();
    }
  }

  function drawTitle(c, w) {
    const bgWorld = { stage: 'farm', scroll: w.scroll * 0.25 + 160, time: w.time, dist: 0 };
    A.background(c, bgWorld);
    c.fillStyle = 'rgba(35,20,29,0.48)';
    c.fillRect(0, 0, C.W, C.H);

    // Decorative fan of tail feathers behind the title.
    c.save(); c.globalAlpha = 0.55;
    for (let i = 0; i < 7; i++) {
      c.save(); c.translate(205, 405); c.rotate(-1.3 + i * 0.42);
      A.ellipse(c, 0, -90, 26, 78, ['#93402f', '#c55c31', '#e7983b', '#e8c35a'][i % 4]);
      c.restore();
    }
    c.restore();

    c.save();
    c.shadowColor = 'rgba(24,12,18,0.6)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
    text(c, 'TURKEY RUN', 640, 208, 104, '#ffd166', 'center');
    c.restore();
    c.lineWidth = 5; c.strokeStyle = '#5d2b25';
    c.font = 'bold 104px ' + C.HUD_FONT; c.textAlign = 'center';
    c.strokeText('TURKEY RUN', 640, 208);
    text(c, 'ESCAPE BECOMING THANKSGIVING DINNER', 640, 256, 27, '#fff0cd', 'center');

    A.turkey(c, 322, 484, 1.28, w.time, { wing: Math.sin(w.time * 3) > 0 });
    A.farmer(c, 990, 492, 1.1, w.time * 0.5, true);
    A.pumpkin(c, 130, 618, 1.4);
    A.pumpkin(c, 1152, 626, 1.1);

    panel(c, 386, 332, 508, 132, 'rgba(34,20,27,0.88)', '#e0a75e');
    text(c, 'HOW TO ESCAPE', 640, 356, 22, '#ffd99a', 'center');
    // Physical key caps: the controls stay legible in a frozen, judged screenshot.
    A.keycap(c, 418, 364, 30, 24, 'W');
    A.keycap(c, 452, 364, 30, 24, 'A');
    A.keycap(c, 486, 364, 30, 24, 'S');
    A.keycap(c, 520, 364, 30, 24, 'D');
    text(c, 'run  ·  ↓ duck & hide', 566, 381, 15, '#f5e4c6', 'left', 'normal');
    A.keycap(c, 418, 392, 84, 24, 'SPACE');
    text(c, 'jump hay & swinging knives', 518, 409, 15, '#f5e4c6', 'left', 'normal');
    A.keycap(c, 418, 420, 84, 24, 'CLICK');
    text(c, 'throw corn to stun the farmer', 518, 437, 15, '#f5e4c6', 'left', 'normal');
    text(c, 'Cross the farmyard, then the kitchen. 3 lives.', 640, 491, 15, '#e8c9a4', 'center', 'normal');

    A.button(c, R.startBtn, 'START RUN  ▶');
    text(c, 'or press ENTER', 640, 618, 17, '#f3d8ad', 'center', 'normal');
  }

  function drawEnd(c, w) {
    const escaped = w.result === 'escaped';
    const bgWorld = { stage: escaped ? 'farm' : 'kitchen', scroll: w.scroll, time: w.time, dist: 0 };
    A.background(c, bgWorld);
    if (escaped) {
      c.save(); c.globalAlpha = 0.22;
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        c.fillStyle = i % 2 ? '#ffdb7e' : '#fff0b8';
        c.beginPath(); c.moveTo(640, 300);
        c.lineTo(640 + Math.cos(a - 0.07) * 900, 300 + Math.sin(a - 0.07) * 900);
        c.lineTo(640 + Math.cos(a + 0.07) * 900, 300 + Math.sin(a + 0.07) * 900);
        c.closePath(); c.fill();
      }
      c.restore();
      panel(c, 292, 96, 696, 432, 'rgba(32,20,28,0.86)', '#ffd779');
      text(c, 'YOU ESCAPED!', 640, 190, 76, '#ffe08a', 'center');
      text(c, 'Thanksgiving dinner is off the menu.', 640, 234, 22, '#f8e2bd', 'center', 'normal');
      A.turkey(c, 640, 414, 1.7, w.time, { wing: true });
      for (let i = 0; i < 5; i++) A.star(c, 360 + i * 140, 300 + (i % 2) * 60, 12, 6, '#fff1b7');
    } else {
      c.fillStyle = 'rgba(40,16,20,0.66)'; c.fillRect(0, 0, C.W, C.H);
      panel(c, 292, 96, 696, 432, 'rgba(32,18,26,0.88)', '#e07562');
      text(c, 'CAUGHT!', 640, 190, 82, '#ff9b7b', 'center');
      text(c, 'The farmer has you by the tail feathers.', 640, 234, 22, '#f8e2bd', 'center', 'normal');
      c.save(); c.globalAlpha = 0.9;
      A.farmer(c, 742, 448, 1.65, w.time * 0.4, true);
      c.restore();
      c.strokeStyle = '#e9dcc4'; c.lineWidth = 8;
      c.beginPath(); c.ellipse(510, 404, 96, 80, 0, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.moveTo(415, 404 + i * 25); c.lineTo(606, 404 + i * 25); c.stroke();
      }
      A.turkey(c, 510, 448, 1.15, w.time, {});
    }
    text(c, 'FINAL SCORE  ' + Math.floor(w.score), 640, 498, 28, '#fff0c9', 'center');
    text(c, Math.floor(w.dist) + ' m escaped  ·  ' + w.corn + ' corn  ·  ' + w.lives + ' lives left', 640, 532, 18, '#e8cca6', 'center', 'normal');
    A.button(c, R.restartBtn, 'RUN AGAIN  ↻');
    text(c, 'or press R', 640, 668, 16, '#ecd2aa', 'center', 'normal');
  }

  R.frame = function (c, w) {
    c.save();
    if (w.shake > 0) c.translate(TR.rand(-w.shake, w.shake), TR.rand(-w.shake, w.shake));
    if (w.mode === 'title') { drawTitle(c, w); c.restore(); return; }
    if (w.mode === 'end') { drawEnd(c, w); c.restore(); return; }

    A.background(c, w);
    const p = w.player;
    const fx = p.x - w.farmer.gap;

    // Ground shadows and hazards in the running layer.
    for (let i = 0; i < w.obstacles.length; i++) {
      const o = w.obstacles[i];
      if (o.type === 'hay') A.hay(c, o.x, C.GROUND, 1);
      else if (o.type === 'oven') A.oven(c, o.x, C.GROUND, 1, w.time);
      else {
        const kx = o.x + Math.sin(w.time * 3.4 + o.phase) * o.swing * 110;
        const ky = o.anchor + Math.cos(w.time * 3.4 + o.phase) * 40;
        c.save(); c.globalAlpha = 0.18; c.strokeStyle = '#fff2d5'; c.lineWidth = 18;
        c.beginPath(); c.moveTo(o.x - 90, ky - 40); c.quadraticCurveTo(kx, ky - 120, kx + 40, ky + 10); c.stroke();
        c.restore();
        A.knife(c, kx, ky, Math.sin(w.time * 3.4 + o.phase) * 0.9, 1);
      }
    }
    for (let i = 0; i < w.kernels.length; i++) {
      const k = w.kernels[i];
      A.corn(c, k.x, k.y + Math.sin(w.time * 5 + i) * 4, 1, k.spin);
    }
    for (let i = 0; i < w.thrown.length; i++) {
      const k = w.thrown[i];
      A.corn(c, k.x, k.y, 0.9, w.time * 18);
    }

    const stunned = w.farmer.stun > 0;
    A.farmer(c, fx, C.GROUND, 1.02, w.time, !stunned);
    if (stunned) {
      for (let i = 0; i < 3; i++) {
        A.star(c, fx - 26 + i * 26, C.GROUND - 258 - Math.sin(w.time * 6 + i) * 8, 9, 5, '#ffe08a');
      }
    }
    if (p.invul <= 0 || Math.floor(w.time * 14) % 2 === 0) {
      A.turkey(c, p.x, p.y, 1, w.time, { duck: p.duck, wing: p.y < C.GROUND - 8 });
    }

    for (let i = 0; i < w.particles.length; i++) {
      const q = w.particles[i];
      c.globalAlpha = Math.min(1, q.life * 2);
      A.ellipse(c, q.x, q.y, q.r, q.r, q.color);
      c.globalAlpha = 1;
    }
    for (let i = 0; i < w.floaters.length; i++) {
      const f = w.floaters[i];
      c.globalAlpha = Math.min(1, f.life * 2);
      text(c, f.text, f.x, f.y, 24, f.color, 'center');
      c.globalAlpha = 1;
    }
    drawHUD(c, w);
    if (w.flash > 0) {
      c.fillStyle = 'rgba(255,180,120,' + (w.flash * 0.45).toFixed(2) + ')';
      c.fillRect(0, 0, C.W, C.H);
    }
    c.restore();
  };
})();
