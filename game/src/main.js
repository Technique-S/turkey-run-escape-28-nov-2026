// Entry point: start the loop, or freeze one real in-game frame for the screenshot tool.
(function () {
  const TR = window.TR;
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const world = TR.world.newWorld();
  const query = new URLSearchParams(window.location.search);
  const shot = query.get('shot');

  window.__turkey = { world: world, shotReady: false };

  function drawOnce() {
    TR.render.frame(ctx, world);
    window.__turkey.shotReady = true;
  }

  if (shot) {
    TR.world.forceShot(world, shot);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { requestAnimationFrame(drawOnce); });
    } else {
      requestAnimationFrame(drawOnce);
    }
    return;
  }

  function unlock() {
    TR.audio.unlock();
    window.removeEventListener('mousedown', unlock);
    window.removeEventListener('keydown', unlock);
  }
  window.addEventListener('mousedown', unlock);
  window.addEventListener('keydown', unlock);

  let previous = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    TR.world.update(world, dt);
    TR.render.frame(ctx, world);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
