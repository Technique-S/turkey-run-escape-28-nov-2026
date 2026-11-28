// Keyboard and mouse input: arrows or WASD to move, Space to jump, Down to duck, click to throw corn.
(function () {
  const TR = window.TR;
  const keys = Object.create(null);
  const mouse = { x: 0, y: 0, clicked: false };

  const blocked = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, Space: 1 };

  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (blocked[e.code]) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () {
    for (const k in keys) keys[k] = false;
  });

  function position(e) {
    const c = document.getElementById('stage');
    const r = c.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * TR.C.W / r.width;
    mouse.y = (e.clientY - r.top) * TR.C.H / r.height;
  }
  window.addEventListener('mousemove', position);
  window.addEventListener('mousedown', function (e) {
    position(e);
    mouse.clicked = true;
  });

  TR.input = {
    keys: keys,
    mouse: mouse,
    down: function (code) { return !!keys[code]; },
    takeClick: function () { const c = mouse.clicked; mouse.clicked = false; return c; },
    inBox: function (b) {
      return mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    }
  };
})();
