// Game rules: movement, the farmer's chase, hazards, scoring and the two endings.
(function () {
  const TR = window.TR;
  const C = TR.C;
  const A = TR.audio;
  const W = TR.world = {};

  W.newWorld = function () {
    return {
      mode: 'title',
      result: null,
      time: 0,
      scroll: 0,
      stage: 'farm',
      dist: 0,
      score: 0,
      lives: C.START_LIVES,
      corn: C.START_CORN,
      player: { x: C.PLAYER_X, y: C.GROUND, vy: 0, duck: false, invul: 0, dash: 0 },
      farmer: { gap: 330, stun: 0, searching: 0 },
      obstacles: [],
      kernels: [],
      thrown: [],
      particles: [],
      floaters: [],
      spawnTimer: 1.1,
      cornTimer: 0.6,
      shake: 0,
      flash: 0,
      alert: 0,
      banner: 0,
      bannerText: '',
      stepTimer: 0,
      shot: null
    };
  };

  W.startRun = function (w) {
    w.mode = 'play';
    w.result = null;
    w.time = 0;
    w.scroll = 0;
    w.stage = 'farm';
    w.dist = 0;
    w.score = 0;
    w.lives = C.START_LIVES;
    w.corn = C.START_CORN;
    w.player = { x: C.PLAYER_X, y: C.GROUND, vy: 0, duck: false, invul: 0, dash: 0 };
    w.farmer = { gap: 330, stun: 0, searching: 0 };
    w.obstacles = []; w.kernels = []; w.thrown = []; w.particles = []; w.floaters = [];
    w.spawnTimer = 1.1; w.cornTimer = 0.6;
    w.shake = 0; w.flash = 0; w.alert = 0;
    W.banner(w, 'RUN, TURKEY, RUN!');
    A.cluck();
  };

  W.banner = function (w, text) {
    w.bannerText = text;
    w.banner = 2.4;
  };

  W.float = function (w, x, y, text, color) {
    w.floaters.push({ x: x, y: y, text: text, color: color || '#fff3c4', life: 1.1 });
  };

  W.burst = function (w, x, y, color, count) {
    for (let i = 0; i < (count || 14); i++) {
      w.particles.push({
        x: x, y: y,
        vx: TR.rand(-190, 190), vy: TR.rand(-260, 60),
        r: TR.rand(2, 6), life: TR.rand(0.4, 0.9), color: color
      });
    }
  };

  function obstacle(type, x, w) {
    const o = { type: type, x: x, phase: TR.rand(0, 6), hit: false };
    if (type === 'knife') { o.anchor = TR.rand(250, 350); o.swing = TR.rand(0.8, 1.15); }
    if (type === 'oven' && x < 700 && w.stage === 'kitchen') o.x = x + 180;
    return o;
  }

  function loseLife(w, reason) {
    if (w.player.invul > 0) return;
    w.lives -= 1;
    w.player.invul = 1.9;
    w.shake = 18;
    w.flash = 0.35;
    w.farmer.gap = Math.max(w.farmer.gap, 270);
    W.burst(w, w.player.x, w.player.y - 60, '#ff8c4f', 22);
    W.float(w, w.player.x - 30, w.player.y - 130, reason, '#ffd2c2');
    A.thud();
    if (w.lives <= 0) W.end(w, 'caught');
  }

  W.end = function (w, result) {
    w.mode = 'end';
    w.result = result;
    if (result === 'escaped') {
      w.score += w.lives * 120 + w.corn * 15;
      A.fanfare();
      for (let i = 0; i < 30; i++) {
        W.burst(w, TR.rand(160, 1120), TR.rand(110, 460), TR.pick(['#ffd35a', '#ff7e5e', '#ffe9b0']), 7);
      }
    } else {
      A.caught();
    }
  };

  function killFarmerGap(w, dt) {
    const f = w.farmer;
    const target = Math.max(148, 330 - w.dist * 0.15);
    f.gap += (target - f.gap) * dt * 0.42;
    if (f.stun > 0) {
      f.stun -= dt;
      f.gap += 95 * dt;
    }
    if (TR.input.down('ArrowLeft') || TR.input.down('KeyA')) f.gap -= 52 * dt;
    if (TR.input.down('ArrowRight') || TR.input.down('KeyD')) f.gap += 34 * dt;
    if (f.searching > 0) { f.searching -= dt; f.gap += 28 * dt; }
    if (f.gap < 175 && w.alert <= 0) A.warn();
    if (f.gap < 175) w.alert = 0.85;
    if (f.gap < 52) loseLife(w, 'CAUGHT!');
  }

  function handleInput(w, dt) {
    const p = w.player;
    const left = TR.input.down('ArrowLeft') || TR.input.down('KeyA');
    const right = TR.input.down('ArrowRight') || TR.input.down('KeyD');
    const jump = TR.input.down('Space') || TR.input.down('ArrowUp') || TR.input.down('KeyW');
    const duck = TR.input.down('ArrowDown') || TR.input.down('KeyS');
    if (left) p.x -= (p.dash > 0 ? 640 : 310) * dt;
    if (right) p.x += (p.dash > 0 ? 640 : 310) * dt;
    p.x = TR.clamp(p.x, C.PLAYER_MIN, C.PLAYER_MAX);
    if (jump && p.y >= C.GROUND - 1 && !duck) { p.vy = C.JUMP; A.jump(); }
    p.duck = duck && p.y >= C.GROUND - 1;
    if (p.dash > 0) p.dash -= dt;
    if (TR.input.takeClick() && w.corn > 0 && p.dash <= 0) {
      w.corn -= 1;
      w.thrown.push({ x: p.x + 34, y: p.y - 92, vx: -780 });
      p.dash = 0.12;
      A.throwCorn();
    }
  }

  function spawn(w, dt) {
    w.spawnTimer -= dt;
    w.cornTimer -= dt;
    const difficulty = Math.min(1, w.dist / C.GOAL);
    if (w.spawnTimer <= 0) {
      let type;
      if (w.stage === 'farm') type = TR.pick(['hay', 'knife', 'hay', 'oven']);
      else type = TR.pick(['knife', 'oven', 'knife', 'hay', 'oven']);
      w.obstacles.push(obstacle(type, C.W + 90, w));
      w.spawnTimer = TR.rand(1.05, 1.65) - difficulty * 0.34;
    }
    if (w.cornTimer <= 0) {
      const high = Math.random() < 0.35;
      w.kernels.push({
        x: C.W + 60,
        y: high ? C.GROUND - 172 : C.GROUND - 58,
        spin: 0
      });
      w.cornTimer = TR.rand(0.95, 1.7);
    }
  }

  function collide(w, dt, speed) {
    const p = w.player;
    const head = p.duck ? p.y - 52 : p.y - 142;
    for (let i = w.obstacles.length - 1; i >= 0; i--) {
      const o = w.obstacles[i];
      o.x -= speed * dt;
      let hit = false;
      if (o.type === 'hay') {
        hit = Math.abs(o.x - p.x) < 58 && p.y > C.GROUND - 28;
      } else if (o.type === 'oven') {
        hit = Math.abs(o.x - p.x) < 64 && p.y > C.GROUND - 96;
      } else {
        const kx = o.x + Math.sin(w.time * 3.4 + o.phase) * o.swing * 110;
        const ky = o.anchor + Math.cos(w.time * 3.4 + o.phase) * 40;
        hit = Math.abs(kx - p.x) < 40 && head < ky + 34 && p.y > ky - 40;
      }
      if (hit && p.invul <= 0) {
        loseLife(w, o.type === 'knife' ? 'SLICED!' : o.type === 'oven' ? 'TOO HOT!' : 'BUMP!');
        o.hit = true;
      }
      if (o.x < -160) w.obstacles.splice(i, 1);
    }
    for (let i = w.kernels.length - 1; i >= 0; i--) {
      const k = w.kernels[i];
      k.x -= speed * dt;
      k.spin += dt * 5;
      if (Math.abs(k.x - p.x) < 42 && Math.abs(k.y - (p.y - 75)) < 72) {
        w.corn += 1;
        w.score += 25;
        W.float(w, k.x, k.y - 22, '+25', '#ffe07a');
        W.burst(w, k.x, k.y, '#ffd25e', 7);
        A.pickup();
        w.kernels.splice(i, 1);
      } else if (k.x < -60) w.kernels.splice(i, 1);
    }
    const farmerX = p.x - w.farmer.gap;
    for (let i = w.thrown.length - 1; i >= 0; i--) {
      const k = w.thrown[i];
      k.x += k.vx * dt;
      if (k.x <= farmerX + 30) {
        w.farmer.stun = 2.5;
        w.farmer.gap += 130;
        w.score += 60;
        W.float(w, farmerX, C.GROUND - 220, 'DISTRACTED! +60', '#ffe07a');
        W.burst(w, farmerX, C.GROUND - 160, '#ffd25e', 14);
        A.cluck();
        w.thrown.splice(i, 1);
      } else if (k.x < -60) w.thrown.splice(i, 1);
    }
    // Ducking behind a hay bale makes the farmer lose the trail.
    const hayNear = w.obstacles.some(function (o) { return o.type === 'hay' && Math.abs(o.x - (p.x - 70)) < 90; });
    if (p.duck && hayNear && w.farmer.searching <= 0) {
      w.farmer.searching = 1.4;
      W.float(w, p.x - 20, p.y - 150, 'HIDDEN', '#bfe5a7');
    }
  }

  W.update = function (w, dt) {
    dt = Math.min(dt, 0.05);
    if (w.mode === 'title') {
      w.time += dt;
      if (TR.input.takeClick() || TR.input.down('Enter')) W.startRun(w);
      return;
    }
    if (w.mode === 'end') {
      w.time += dt;
      for (let i = w.particles.length - 1; i >= 0; i--) {
        const q = w.particles[i];
        q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.life -= dt;
        if (q.life <= 0) w.particles.splice(i, 1);
      }
      if (TR.input.takeClick() || TR.input.down('KeyR') || TR.input.down('Enter')) W.startRun(w);
      return;
    }

    w.time += dt;
    const speed = Math.min(C.MAX_SPEED, C.BASE_SPEED + w.dist * 0.10);
    w.scroll += speed * dt;
    w.dist += speed * dt * 0.056;
    w.score += speed * dt * 0.055;
    if (w.stage === 'farm' && w.dist >= C.KITCHEN_AT) {
      w.stage = 'kitchen';
      W.banner(w, 'INTO THE KITCHEN!');
      w.flash = 0.3;
      A.warn();
    }
    handleInput(w, dt);
    const p = w.player;
    if (p.invul > 0) p.invul -= dt;
    p.vy += C.GRAVITY * dt;
    p.y += p.vy * dt;
    if (p.y >= C.GROUND) { p.y = C.GROUND; p.vy = 0; }
    if (p.y < C.GROUND - 1) p.duck = false;
    w.stepTimer -= dt;
    if (p.y >= C.GROUND - 1 && w.stepTimer <= 0 && !p.duck) { A.step(); w.stepTimer = 0.23; }
    killFarmerGap(w, dt);
    spawn(w, dt);
    collide(w, dt, speed);
    if (w.alert > 0) w.alert -= dt;
    if (w.banner > 0) w.banner -= dt;
    if (w.shake > 0) w.shake = Math.max(0, w.shake - dt * 38);
    if (w.flash > 0) w.flash = Math.max(0, w.flash - dt * 1.6);
    for (let i = w.floaters.length - 1; i >= 0; i--) {
      const f = w.floaters[i];
      f.y -= 48 * dt; f.life -= dt;
      if (f.life <= 0) w.floaters.splice(i, 1);
    }
    for (let i = w.particles.length - 1; i >= 0; i--) {
      const q = w.particles[i];
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 520 * dt; q.life -= dt;
      if (q.life <= 0) w.particles.splice(i, 1);
    }
    if (w.mode === 'play' && w.dist >= C.GOAL) W.end(w, 'escaped');
  };

  // Deterministic states used by the game's own screenshot mode and by play testing.
  W.forceShot = function (w, name) {
    w.shot = name;
    w.time = 11.7;
    w.scroll = 720;
    w.stage = 'farm';
    w.dist = 318;
    w.score = 1480;
    w.lives = 3;
    w.corn = 5;
    w.player = { x: C.PLAYER_X, y: C.GROUND - 118, vy: -230, duck: false, invul: 0, dash: 0 };
    w.farmer = { gap: 188, stun: 0, searching: 0 };
    w.obstacles = []; w.kernels = []; w.thrown = []; w.particles = []; w.floaters = [];
    w.alert = 0.8; w.banner = 0; w.shake = 0; w.flash = 0;
    if (name === 'title') {
      w.mode = 'title';
      return;
    }
    if (name === 'escaped') {
      w.mode = 'end';
      w.result = 'escaped';
      w.score = 5240;
      w.dist = C.GOAL;
      w.lives = 2;
      for (let i = 0; i < 12; i++) {
        W.burst(w, 170 + i * 83, 150 + (i % 4) * 78, TR.pick(['#ffd35a', '#ff7e5e', '#ffe9b0']), 9);
      }
      return;
    }
    w.mode = 'play';
    if (name === 'kitchen') {
      w.stage = 'kitchen';
      w.dist = 812;
      w.score = 4120;
      w.lives = 2;
      w.corn = 7;
      w.player = { x: C.PLAYER_X, y: C.GROUND, vy: 0, duck: true, invul: 0, dash: 0 };
      w.farmer = { gap: 224, stun: 0.9, searching: 0 };
      w.obstacles.push(obstacle('oven', 690, w));
      w.obstacles.push(obstacle('knife', 1020, w));
      w.obstacles[1].anchor = 282;
      w.obstacles[1].swing = 0.9;
      w.obstacles[1].phase = 1.6;
      w.kernels.push({ x: 560, y: C.GROUND - 62, spin: 0.3 });
      w.kernels.push({ x: 880, y: C.GROUND - 168, spin: 1.1 });
      w.bannerText = '';
    } else {
      w.obstacles.push(obstacle('hay', 600, w));
      w.obstacles.push(obstacle('knife', 960, w));
      w.obstacles.push(obstacle('oven', 1150, w));
      w.obstacles[1].anchor = 265;
      w.obstacles[1].swing = 1.0;
      w.obstacles[1].phase = 0.7;
      w.kernels.push({ x: 520, y: C.GROUND - 72, spin: 0.2 });
      w.kernels.push({ x: 830, y: C.GROUND - 160, spin: 1.4 });
      W.burst(w, w.player.x - 30, C.GROUND - 12, '#d9b47f', 10);
    }
  };
})();
